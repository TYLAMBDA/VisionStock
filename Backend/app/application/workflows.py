from __future__ import annotations

import hashlib
from dataclasses import asdict
from datetime import datetime, timezone
from uuid import uuid4

from app.domain.models import (
    AlertStatus,
    AuditLog,
    ConfidenceScore,
    ConfirmationDecision,
    ConfirmationStatus,
    Inventory,
    MediaRef,
    OperatorRef,
    PendingConfirmationItem,
    Product,
    Quantity,
    RecognitionConfirmation,
    RecognitionResultItem,
    RecognitionTask,
    RecognitionTaskStatus,
    StockOperationStatus,
    StockOperationType,
)
from app.domain.ports import RecognitionProviderAdapter
from app.domain.services import (
    AlertEvaluationService,
    ConfirmationPolicyService,
    RecognitionMappingService,
    StockExecutionService,
    TraceLinkService,
)
from app.infrastructure.config import settings
from app.infrastructure.repositories.in_memory import InMemoryStores
from app.shared.contract import ErrorCodes
from app.shared.errors import AppError


class RecognitionWorkflowService:
    def __init__(self, stores: InMemoryStores, recognition_adapter: RecognitionProviderAdapter):
        self.stores = stores
        self.recognition_adapter = recognition_adapter
        self.mapping_service = RecognitionMappingService()
        self.confirmation_policy = ConfirmationPolicyService(
            auto_confirm_threshold=settings.auto_confirm_threshold,
            manual_review_threshold=settings.manual_review_threshold,
        )
        self.stock_execution = StockExecutionService()
        self.alert_evaluation = AlertEvaluationService()
        self.trace_link = TraceLinkService()

    async def create_recognition_task(
        self,
        source_uri: str,
        user_id: str,
        role: str,
        correlation_id: str,
        idempotency_key: str,
        *,
        source_type: str = 'image_single',
        scenario: str = 'inbound',
        input_checksum: str | None = None,
        capture_time: str | None = None,
    ) -> dict:
        existing = await self.stores.get_idempotent_result(idempotency_key)
        if existing is not None:
            return existing

        if await self.stores.exists_idempotency(idempotency_key):
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key already used with another command')

        now = datetime.now(timezone.utc).isoformat()
        task = RecognitionTask(
            id=str(uuid4()),
            source_uri=source_uri,
            created_by=user_id,
            created_at=now,
            status=RecognitionTaskStatus.CREATED,
            items=[],
            business_mode=scenario,
            trace_id=correlation_id,
            idempotency_key=idempotency_key,
            input_source_type=source_type,
            input_ref=source_uri,
            input_checksum=input_checksum or self._checksum(source_uri),
            capture_time=capture_time,
        )

        async def _create_txn():
            await self.stores.save_task(task)
            await self.stores.save_audit_log(
                AuditLog(
                    id=str(uuid4()),
                    action='recognition.task.created',
                    actor_id=user_id,
                    role=role,
                    correlation_id=correlation_id,
                    detail={
                        'task_id': task.id,
                        'source_uri': task.source_uri,
                        'source_type': source_type,
                        'scenario': scenario,
                        'trace_link': self.trace_link.build_trace_link(correlation_id, 'recognition_task', task.id),
                    },
                    created_at=now,
                )
            )

        await self.stores.run_in_transaction(_create_txn)

        task.status = RecognitionTaskStatus.QUEUED
        provider_task_id = await self.recognition_adapter.submit(task.id, source_uri, source_type)
        task.provider_task_id = provider_task_id
        task.status = RecognitionTaskStatus.RUNNING

        result_payload = None
        for attempt in range(settings.recognition_max_retries + 1):
            queried = await self.recognition_adapter.query(provider_task_id)
            status = queried.get('status')
            if status in {'queued', 'running'}:
                task.retry_count = attempt
                continue
            if status == 'completed':
                result_payload = queried
                break
            if status == 'timeout':
                task.status = RecognitionTaskStatus.TIMEOUT
                task.error_code = 'REC_TIMEOUT'
                task.error_message = 'recognition timed out'
                if attempt < settings.recognition_max_retries:
                    continue
                raise AppError(ErrorCodes.REC_500, 502, 'recognition timeout')
            task.status = RecognitionTaskStatus.FAILED
            task.error_code = queried.get('error_code', 'REC_MODEL_UNAVAILABLE')
            task.error_message = queried.get('error_message', 'recognition failed')
            raise AppError(ErrorCodes.REC_500, 502, task.error_message)

        if result_payload is None:
            task.status = RecognitionTaskStatus.TIMEOUT
            task.error_code = 'REC_TIMEOUT'
            task.error_message = 'recognition timeout with retries exhausted'
            raise AppError(ErrorCodes.REC_500, 502, task.error_message)

        normalized_items = await self.recognition_adapter.normalize(task, result_payload)
        deduped_items, duplicate_count = self._dedup_continuous_frames(normalized_items)

        result_hash = self._build_result_hash(task.id, deduped_items)
        if not await self.stores.try_mark_result_hash(result_hash):
            raise AppError(ErrorCodes.REQ_409, 409, 'duplicate recognition callback blocked')

        active_products = await self.stores.list_active_product_ids()
        mapped_items, unmapped_items = self.mapping_service.map_candidates(deduped_items, active_products)

        pending_rows = self._build_pending_items(
            task=task,
            mapped_items=mapped_items,
            unmapped_items=unmapped_items,
            trace_id=correlation_id,
            operator_id=user_id,
        )

        task.items = deduped_items
        task.status = RecognitionTaskStatus.COMPLETED

        async def _result_txn():
            await self.stores.save_pending_confirmation_items(pending_rows)
            await self.stores.save_audit_log(
                AuditLog(
                    id=str(uuid4()),
                    action='recognition.result.accepted',
                    actor_id=user_id,
                    role=role,
                    correlation_id=correlation_id,
                    detail={
                        'task_id': task.id,
                        'accepted_count': len(deduped_items),
                        'duplicate_count': duplicate_count,
                        'pending_count': len(pending_rows),
                        'normalization_version': result_payload.get('normalization_version', 'v1'),
                        'model_name': result_payload.get('model_name'),
                        'model_version': result_payload.get('model_version'),
                    },
                    created_at=datetime.now(timezone.utc).isoformat(),
                )
            )

        await self.stores.run_in_transaction(_result_txn)

        await self.stores.enqueue_async_effect(
            effect_type='pending_confirmation_ready',
            payload={'task_id': task.id, 'pending_count': len(pending_rows), 'trace_id': correlation_id},
        )

        response = {
            **asdict(task),
            'accepted_count': len(deduped_items),
            'duplicate_count': duplicate_count,
            'pending_count': len(pending_rows),
        }
        await self.stores.mark_idempotency(idempotency_key, response)
        return response

    async def receive_recognition_callback(self, task_id: str, payload: dict, correlation_id: str, user_id: str, role: str) -> dict:
        task = await self.stores.find_task(task_id)
        if task is None:
            raise AppError(ErrorCodes.RES_404, 404, 'task not found')
        if task.status in {RecognitionTaskStatus.CANCELLED, RecognitionTaskStatus.CLOSED}:
            raise AppError(ErrorCodes.STATE_409, 409, 'task does not accept callback')

        normalized_items = await self.recognition_adapter.normalize(task, payload)
        deduped_items, duplicate_count = self._dedup_continuous_frames(normalized_items)
        result_hash = self._build_result_hash(task.id, deduped_items)
        if not await self.stores.try_mark_result_hash(result_hash):
            return {'accepted_count': 0, 'duplicate_count': len(deduped_items), 'pending_count': 0}

        active_products = await self.stores.list_active_product_ids()
        mapped_items, unmapped_items = self.mapping_service.map_candidates(deduped_items, active_products)
        pending_rows = self._build_pending_items(task, mapped_items, unmapped_items, correlation_id, user_id)
        task.items = deduped_items
        task.status = RecognitionTaskStatus.COMPLETED
        await self.stores.save_pending_confirmation_items(pending_rows)
        await self.stores.save_audit_log(
            AuditLog(
                id=str(uuid4()),
                action='recognition.callback.handled',
                actor_id=user_id,
                role=role,
                correlation_id=correlation_id,
                detail={'task_id': task.id, 'accepted_count': len(deduped_items), 'duplicate_count': duplicate_count},
                created_at=datetime.now(timezone.utc).isoformat(),
            )
        )
        return {'accepted_count': len(deduped_items), 'duplicate_count': duplicate_count, 'pending_count': len(pending_rows)}

    async def cancel_recognition_task(self, task_id: str, correlation_id: str, user_id: str, role: str) -> dict:
        task = await self.stores.find_task(task_id)
        if task is None:
            raise AppError(ErrorCodes.RES_404, 404, 'task not found')
        if not task.provider_task_id:
            raise AppError(ErrorCodes.STATE_409, 409, 'provider task id missing')
        cancelled = await self.recognition_adapter.cancel(task.provider_task_id)
        if cancelled:
            task.status = RecognitionTaskStatus.CANCELLED
        await self.stores.save_audit_log(
            AuditLog(
                id=str(uuid4()),
                action='recognition.task.cancelled',
                actor_id=user_id,
                role=role,
                correlation_id=correlation_id,
                detail={'task_id': task.id, 'cancelled': cancelled},
                created_at=datetime.now(timezone.utc).isoformat(),
            )
        )
        return {'task_id': task.id, 'cancelled': cancelled, 'task_status': task.status.value}

    async def query_provider_result(self, task_id: str) -> dict:
        task = await self.stores.find_task(task_id)
        if task is None:
            raise AppError(ErrorCodes.RES_404, 404, 'task not found')
        if not task.provider_task_id:
            raise AppError(ErrorCodes.STATE_409, 409, 'provider task id missing')
        return await self.recognition_adapter.query(task.provider_task_id)

    async def list_pending_confirmation_items(self, task_id: str | None = None) -> list[dict]:
        rows = await self.stores.list_pending_confirmation_items(task_id)
        return [asdict(x) for x in rows]

    async def confirm_recognition(
        self,
        task_id: str,
        decision: ConfirmationDecision,
        operation: StockOperationType,
        notes: str | None,
        idempotency_key: str,
        user_id: str,
        role: str,
        correlation_id: str,
    ) -> dict:
        existing = await self.stores.get_idempotent_result(idempotency_key)
        if existing is not None:
            return existing
        if await self.stores.exists_idempotency(idempotency_key):
            raise AppError('IDEMPOTENCY_CONFLICT', 409, 'idempotency key already used with another command')

        task = await self.stores.find_task(task_id)
        if not task:
            raise AppError('TASK_NOT_FOUND', 404, 'recognition task not found')
        if task.status not in {RecognitionTaskStatus.RECOGNIZED, RecognitionTaskStatus.COMPLETED}:
            raise AppError('TASK_STATE_INVALID', 409, 'task is not ready for confirmation')

        active_products = await self.stores.list_active_product_ids()
        mapped_items, unmapped_items = self.mapping_service.map_candidates(task.items, active_products)
        if unmapped_items:
            raise AppError('PRODUCT_NOT_REGISTERED', 409, f'unmapped recognition items exist: {len(unmapped_items)} item(s)')

        try:
            self.confirmation_policy.validate_decision(mapped_items, decision)
        except ValueError as exc:
            raise AppError('MANUAL_REVIEW_REQUIRED', 409, str(exc))

        status = self.confirmation_policy.decide_status(decision)
        commands = [] if status == ConfirmationStatus.REJECTED else self.stock_execution.build_stock_commands(mapped_items, operation)
        now = datetime.now(timezone.utc).isoformat()

        confirmation = RecognitionConfirmation(
            id=str(uuid4()),
            task_id=task.id,
            status=status,
            confirmed_by=user_id,
            confirmed_at=now,
            notes=notes,
            commands=commands,
            original_items_snapshot=list(task.items),
            corrected_items=[],
        )

        stock_operation = self.trace_link.create_stock_operation(
            operation_type=operation,
            status=StockOperationStatus.PENDING if commands else StockOperationStatus.REJECTED,
            source_type='recognition_confirmation',
            source_id=confirmation.id,
            idempotency_key=idempotency_key,
            requested_by=user_id,
            requested_at=now,
        )

        async def _work():
            await self.stores.save_confirmation(confirmation)
            await self.stores.save_stock_operation(stock_operation)

            if status != ConfirmationStatus.REJECTED:
                rows = []
                for command in commands:
                    current = await self.stores.find_inventory(command.product_id)
                    if current is None:
                        current = Inventory(product_id=command.product_id, on_hand=0, version=0)

                    updated, transaction = self.stock_execution.execute_one(current, command)
                    await self.stores.save_inventory(updated)

                    rows.append(
                        self.trace_link.bind_transaction_meta(
                            transaction,
                            correlation_id=correlation_id,
                            occurred_by=user_id,
                            occurred_at=now,
                            reason=f'recognition-confirmation:{confirmation.id}',
                        )
                    )

                    active_alert = await self.stores.find_active_alert(command.product_id)
                    emitted_alert = self.alert_evaluation.evaluate_transition(
                        inventory=updated,
                        low_threshold=settings.default_low_stock_threshold,
                        recover_threshold=settings.recover_stock_threshold,
                        active_alert=active_alert,
                    )
                    if emitted_alert is not None:
                        await self.stores.save_alert(emitted_alert)

                await self.stores.save_transactions(rows)
                stock_operation.status = StockOperationStatus.COMMITTED

            await self.stores.save_audit_log(
                AuditLog(
                    id=str(uuid4()),
                    action='recognition.confirmation.committed',
                    actor_id=user_id,
                    role=role,
                    correlation_id=correlation_id,
                    detail={
                        'task_id': task_id,
                        'confirmation_id': confirmation.id,
                        'confirmation_status': status.value,
                        'command_count': len(commands),
                        'stock_operation_id': stock_operation.id,
                    },
                    created_at=now,
                )
            )

        await self.stores.run_in_transaction(_work)
        result = asdict(confirmation)
        await self.stores.mark_idempotency(idempotency_key, result)
        return result

    async def correct_recognition_items(
        self,
        task_id: str,
        corrected_items: list[dict],
        user_id: str,
        role: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> dict:
        existing = await self.stores.get_idempotent_result(idempotency_key)
        if existing is not None:
            return existing
        if await self.stores.exists_idempotency(idempotency_key):
            raise AppError('IDEMPOTENCY_CONFLICT', 409, 'idempotency key already used with another command')

        task = await self.stores.find_task(task_id)
        if not task:
            raise AppError('TASK_NOT_FOUND', 404, 'recognition task not found')
        if task.status not in {RecognitionTaskStatus.RECOGNIZED, RecognitionTaskStatus.COMPLETED, RecognitionTaskStatus.FAILED}:
            raise AppError('TASK_STATE_INVALID', 409, 'task does not allow correction')

        previous_items = list(task.items)
        new_items: list[RecognitionResultItem] = []
        now = datetime.now(timezone.utc).isoformat()

        for row in corrected_items:
            media_ref = previous_items[0].media_ref if previous_items else MediaRef(uri='manual://correction', media_type='manual')
            operator_ref = previous_items[0].operator_ref if previous_items else OperatorRef(user_id=user_id, role=role)
            new_items.append(
                RecognitionResultItem(
                    id=str(uuid4()),
                    product_id=row['product_id'],
                    label=row['label'],
                    quantity=Quantity(amount=row['quantity']),
                    confidence=ConfidenceScore(value=row.get('confidence', settings.manual_review_threshold)),
                    bbox=None,
                    media_ref=media_ref,
                    model_version='manual-correction',
                    captured_at=now,
                    operator_ref=operator_ref,
                    raw_class=row['label'],
                    mapped_product_id=row['product_id'],
                    candidate_products=[row['product_id']],
                    input_source_type=task.input_source_type,
                    raw_snapshot_ref='manual://correction',
                    normalization_version='v1',
                )
            )

        task.items = new_items
        task.status = RecognitionTaskStatus.COMPLETED

        result = {
            'task_id': task_id,
            'corrected_count': len(new_items),
            'status': 'CORRECTED',
        }

        await self.stores.save_audit_log(
            AuditLog(
                id=str(uuid4()),
                action='recognition.item.corrected',
                actor_id=user_id,
                role=role,
                correlation_id=correlation_id,
                detail={
                    'task_id': task_id,
                    'before_count': len(previous_items),
                    'after_count': len(new_items),
                },
                created_at=now,
            )
        )
        await self.stores.mark_idempotency(idempotency_key, result)
        return result

    async def query_trace(self, task_id: str | None = None, transaction_id: str | None = None) -> dict:
        transaction = None
        confirmation = None
        task = None

        if transaction_id:
            transaction = await self.stores.find_transaction(transaction_id)
            if transaction is None:
                raise AppError('TRACE_NOT_FOUND', 404, 'transaction trace not found')

        if task_id:
            task = await self.stores.find_task(task_id)
            if task is None:
                raise AppError('TRACE_NOT_FOUND', 404, 'task trace not found')

        if task is None and transaction is not None:
            marker = 'recognition-confirmation:'
            if marker in transaction.reason:
                confirmation_id = transaction.reason.split(marker)[1]
                for row in self.stores.confirmations.values():
                    if row.id == confirmation_id:
                        confirmation = row
                        task = await self.stores.find_task(row.task_id)
                        break

        if confirmation is None and task is not None:
            confirmation = await self.stores.find_confirmation_by_task_id(task.id)

        operation = None
        if confirmation is not None:
            operation = await self.stores.find_stock_operation_by_source(confirmation.id)

        audit_logs = []
        if transaction is not None:
            audit_logs = await self.stores.query_audit_logs(correlation_id=transaction.correlation_id)
        elif task is not None:
            audit_logs = [x for x in self.stores.audit_logs if x.detail.get('task_id') == task.id]

        return {
            'task': asdict(task) if task is not None else None,
            'confirmation': asdict(confirmation) if confirmation is not None else None,
            'stock_operation': asdict(operation) if operation is not None else None,
            'transaction': asdict(transaction) if transaction is not None else None,
            'audit_logs': [asdict(x) for x in audit_logs],
        }

    async def get_inventory(self, product_id: str) -> dict:
        row = await self.stores.find_inventory(product_id)
        if row is None:
            row = Inventory(product_id=product_id, on_hand=0, version=0)
        return asdict(row)

    async def create_or_update_product(
        self,
        product_id: str,
        name: str,
        category_id: str,
        aliases: list[str] | None = None,
    ) -> dict:
        product = Product(
            id=product_id,
            name=name,
            category_id=category_id,
            aliases=aliases or [],
            model_labels=aliases or [],
            active=True,
        )
        await self.stores.save_product(product)
        return asdict(product)

    async def get_task(self, task_id: str) -> dict:
        task = await self.stores.find_task(task_id)
        if task is None:
            raise AppError('RES_404', 404, 'task not found')
        return asdict(task)

    async def get_task_results(
        self,
        task_id: str,
        confidence_min: float | None = None,
        confidence_max: float | None = None,
    ) -> list[dict]:
        task = await self.stores.find_task(task_id)
        if task is None:
            raise AppError('RES_404', 404, 'task not found')
        rows = task.items
        if confidence_min is not None:
            rows = [x for x in rows if x.confidence.value >= confidence_min]
        if confidence_max is not None:
            rows = [x for x in rows if x.confidence.value <= confidence_max]
        return [asdict(x) for x in rows]

    async def commit_stock_operation(
        self,
        operation: StockOperationType,
        items: list[dict],
        reason: str | None,
        user_id: str,
        role: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> dict:
        existing = await self.stores.get_idempotent_result(idempotency_key)
        if existing is not None:
            return existing
        if await self.stores.exists_idempotency(idempotency_key):
            raise AppError('IDEMP_409', 409, 'idempotency conflict')

        now = datetime.now(timezone.utc).isoformat()
        commands = []
        for row in items:
            commands.append(
                {
                    'product_id': row['product_id'],
                    'quantity': int(row['quantity']),
                }
            )

        operation_row = self.trace_link.create_stock_operation(
            operation_type=operation,
            status=StockOperationStatus.PENDING,
            source_type='manual_command',
            source_id=str(uuid4()),
            idempotency_key=idempotency_key,
            requested_by=user_id,
            requested_at=now,
        )
        await self.stores.save_stock_operation(operation_row)

        rows = []
        for cmd in commands:
            current = await self.stores.find_inventory(cmd['product_id'])
            if current is None:
                current = Inventory(product_id=cmd['product_id'], on_hand=0, version=0)
            updated, tx = self.stock_execution.execute_one(
                current,
                type('C', (), {'operation': operation, 'product_id': cmd['product_id'], 'quantity': Quantity(amount=cmd['quantity'])})(),
            )
            await self.stores.save_inventory(updated)
            rows.append(
                self.trace_link.bind_transaction_meta(
                    tx,
                    correlation_id=correlation_id,
                    occurred_by=user_id,
                    occurred_at=now,
                    reason=reason or 'manual-stock-operation',
                )
            )
            active_alert = await self.stores.find_active_alert(cmd['product_id'])
            emitted = self.alert_evaluation.evaluate_transition(
                inventory=updated,
                low_threshold=settings.default_low_stock_threshold,
                recover_threshold=settings.recover_stock_threshold,
                active_alert=active_alert,
            )
            if emitted is not None:
                await self.stores.save_alert(emitted)
        await self.stores.save_transactions(rows)
        operation_row.status = StockOperationStatus.COMMITTED

        result = {
            'operation_id': operation_row.id,
            'operation_status': operation_row.status.value,
        }
        await self.stores.mark_idempotency(idempotency_key, result)
        await self.stores.save_audit_log(
            AuditLog(
                id=str(uuid4()),
                action=f'stock.{operation.value.lower()}.commit',
                actor_id=user_id,
                role=role,
                correlation_id=correlation_id,
                detail={'operation_id': operation_row.id, 'items': commands},
                created_at=now,
            )
        )
        return result

    async def handle_alert(self, alert_id: str, action: str, reason: str | None, user_id: str, role: str, correlation_id: str, idempotency_key: str) -> dict:
        existing = await self.stores.get_idempotent_result(idempotency_key)
        if existing is not None:
            return existing
        alert = await self.stores.find_alert(alert_id)
        if alert is None:
            raise AppError('RES_404', 404, 'alert not found')
        if action == 'acknowledge':
            if alert.status == AlertStatus.RESOLVED:
                raise AppError('STATE_409', 409, 'resolved alert cannot be acknowledged')
            alert.status = AlertStatus.ACKNOWLEDGED
        elif action == 'resolve':
            alert.status = AlertStatus.RESOLVED
            alert.resolved_at = datetime.now(timezone.utc).isoformat()
        else:
            raise AppError('REQ_001', 400, 'invalid action')
        result = {'alert_id': alert.id, 'alert_status': alert.status.value}
        await self.stores.mark_idempotency(idempotency_key, result)
        await self.stores.save_audit_log(
            AuditLog(
                id=str(uuid4()),
                action=f'alert.{action}',
                actor_id=user_id,
                role=role,
                correlation_id=correlation_id,
                detail={'alert_id': alert.id, 'reason': reason},
                created_at=datetime.now(timezone.utc).isoformat(),
            )
        )
        return result

    def _build_pending_items(
        self,
        task: RecognitionTask,
        mapped_items: list[RecognitionResultItem],
        unmapped_items: list[RecognitionResultItem],
        trace_id: str,
        operator_id: str,
    ) -> list[PendingConfirmationItem]:
        now = datetime.now(timezone.utc).isoformat()
        rows: list[PendingConfirmationItem] = []

        for item in mapped_items:
            status = 'manual-required'
            reason = 'manual_review_threshold'
            if item.confidence.value >= settings.auto_confirm_threshold and len(item.candidate_products) <= 1:
                status = 'auto-candidate'
                reason = f'confidence>={settings.auto_confirm_threshold}'
            elif item.confidence.value < settings.manual_review_threshold:
                status = 'manual-required'
                reason = f'confidence<{settings.manual_review_threshold}'

            rows.append(
                PendingConfirmationItem(
                    id=str(uuid4()),
                    task_id=task.id,
                    result_item_id=item.id,
                    mapped_product_id=item.mapped_product_id or item.product_id,
                    candidate_products=item.candidate_products,
                    confidence=item.confidence.value,
                    status=status,
                    reason=reason,
                    trace_id=trace_id,
                    operator_id=operator_id,
                    created_at=now,
                )
            )

        for item in unmapped_items:
            rows.append(
                PendingConfirmationItem(
                    id=str(uuid4()),
                    task_id=task.id,
                    result_item_id=item.id,
                    mapped_product_id=None,
                    candidate_products=item.candidate_products,
                    confidence=item.confidence.value,
                    status='manual-required',
                    reason='unknown_product',
                    trace_id=trace_id,
                    operator_id=operator_id,
                    created_at=now,
                )
            )
        return rows

    def _dedup_continuous_frames(self, items: list[RecognitionResultItem]) -> tuple[list[RecognitionResultItem], int]:
        deduped: dict[str, RecognitionResultItem] = {}
        duplicates = 0
        for item in items:
            key = item.track_id or f"{item.raw_class}:{item.bbox}:{item.frame_index}"
            if key in deduped:
                duplicates += 1
                if item.confidence.value > deduped[key].confidence.value:
                    deduped[key] = item
                continue
            item.dedup_window_ms = settings.recognition_dedup_window_ms
            deduped[key] = item
        return list(deduped.values()), duplicates

    @staticmethod
    def _checksum(raw: str) -> str:
        return hashlib.sha256(raw.encode('utf-8')).hexdigest()

    @staticmethod
    def _build_result_hash(task_id: str, items: list[RecognitionResultItem]) -> str:
        payload = '|'.join(f'{x.product_id}:{x.quantity.amount}:{x.confidence.value}:{x.track_id}' for x in items)
        return hashlib.sha256(f'{task_id}|{payload}'.encode('utf-8')).hexdigest()