from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from app.application.workflows import RecognitionWorkflowService
from app.domain.models import AlertStatus, ConfirmationDecision, StockOperationType, StocktakeStatus
from app.infrastructure.config import settings
from app.shared.contract import ErrorCodes
from app.shared.errors import AppError


@dataclass
class UseCaseContext:
    trace_id: str
    request_id: str
    idempotency_key: str | None
    operator_id: str
    role_snapshot: str


@dataclass
class CreateRecognitionTaskCommand:
    source_uri: str
    scenario: str
    source_type: str = 'image_single'
    input_checksum: str | None = None
    capture_time: str | None = None


@dataclass
class AutoConfirmRecognitionCommand:
    task_id: str
    operation: StockOperationType


@dataclass
class CorrectAndConfirmRecognitionCommand:
    task_id: str
    corrected_items: list[dict]
    operation: StockOperationType
    reason: str | None


@dataclass
class CommitStockCommand:
    operation: StockOperationType
    items: list[dict]
    reason: str | None


@dataclass
class CreateStocktakeCommand:
    scope: str
    mode: str


@dataclass
class ConfirmStocktakeDiffCommand:
    stocktake_id: str
    differences: list[dict]
    reason: str | None


@dataclass
class EvaluateAlertOnStockChangedCommand:
    product_id: str


class AuthSessionAppService:
    async def login(self, username: str, password: str) -> dict:
        if not username or not password:
            raise AppError(ErrorCodes.AUTH_001, 401, 'invalid credentials')
        role = 'admin' if username == 'admin' else 'operator'
        return {
            'access_token': f'token-{username}',
            'refresh_token': f'refresh-{username}',
            'expires_at': datetime.now(timezone.utc).isoformat(),
            'role': role,
        }

    async def refresh(self, refresh_token: str) -> dict:
        if not refresh_token.startswith('refresh-'):
            raise AppError(ErrorCodes.AUTH_001, 401, 'invalid refresh token')
        username = refresh_token[8:]
        return {
            'access_token': f'token-{username}',
            'expires_at': datetime.now(timezone.utc).isoformat(),
        }


class ProductAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def upsert_product(self, product_id: str, name: str, category_id: str, aliases: list[str] | None = None) -> dict:
        return await self.workflow.create_or_update_product(product_id, name, category_id, aliases)


class RecognitionTaskAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def create_and_submit(self, cmd: CreateRecognitionTaskCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')
        task = await self.workflow.create_recognition_task(
            source_uri=cmd.source_uri,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
            idempotency_key=ctx.idempotency_key,
            source_type=cmd.source_type,
            scenario=cmd.scenario,
            input_checksum=cmd.input_checksum,
            capture_time=cmd.capture_time,
        )
        await self.workflow.stores.enqueue_async_effect(
            effect_type='recognition.submitted',
            payload={'task_id': task['id'], 'scenario': cmd.scenario, 'trace_id': ctx.trace_id},
        )
        return {'task_id': task['id'], 'trace_id': ctx.trace_id, 'task_status': task['status']}

    async def receive_results(self, task_id: str) -> dict:
        provider = await self.workflow.query_provider_result(task_id)
        return {'provider_status': provider.get('status'), 'provider_payload': provider}

    async def handle_callback(self, task_id: str, payload: dict, ctx: UseCaseContext) -> dict:
        return await self.workflow.receive_recognition_callback(
            task_id=task_id,
            payload=payload,
            correlation_id=ctx.trace_id,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
        )

    async def cancel_task(self, task_id: str, ctx: UseCaseContext) -> dict:
        return await self.workflow.cancel_recognition_task(
            task_id=task_id,
            correlation_id=ctx.trace_id,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
        )

    async def list_pending_items(self, task_id: str | None = None) -> dict:
        items = await self.workflow.list_pending_confirmation_items(task_id)
        return {'total': len(items), 'items': items}


class RecognitionConfirmationAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def auto_confirm(self, cmd: AutoConfirmRecognitionCommand, ctx: UseCaseContext) -> dict:
        task = await self.workflow.stores.find_task(cmd.task_id)
        if task is None:
            raise AppError(ErrorCodes.RES_404, 404, 'task not found')

        auto_candidates = [x for x in task.items if x.confidence.value >= settings.auto_confirm_threshold]
        manual_required = [x for x in task.items if x.confidence.value < settings.auto_confirm_threshold]

        if auto_candidates:
            await self.workflow.confirm_recognition(
                task_id=cmd.task_id,
                decision=ConfirmationDecision.AUTO_APPROVED,
                operation=cmd.operation,
                notes='auto confirmation by policy',
                idempotency_key=ctx.idempotency_key or str(uuid4()),
                user_id=ctx.operator_id,
                role=ctx.role_snapshot,
                correlation_id=ctx.trace_id,
            )

        return {
            'auto_confirmed_items': len(auto_candidates),
            'manual_required_items': len(manual_required),
        }

    async def correct_and_confirm(self, cmd: CorrectAndConfirmRecognitionCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')

        await self.workflow.correct_recognition_items(
            task_id=cmd.task_id,
            corrected_items=cmd.corrected_items,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
            idempotency_key=f'{ctx.idempotency_key}:correct',
        )

        confirmation = await self.workflow.confirm_recognition(
            task_id=cmd.task_id,
            decision=ConfirmationDecision.MANUAL_APPROVED,
            operation=cmd.operation,
            notes=cmd.reason,
            idempotency_key=f'{ctx.idempotency_key}:confirm',
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
        )

        operation = await self.workflow.stores.find_stock_operation_by_source(confirmation['id'])
        return {
            'confirmation_id': confirmation['id'],
            'operation_id': operation.id if operation else None,
        }


class InboundAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def commit(self, cmd: CommitStockCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')
        result = await self.workflow.commit_stock_operation(
            operation=StockOperationType.INBOUND,
            items=cmd.items,
            reason=cmd.reason,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
            idempotency_key=ctx.idempotency_key,
        )
        await self.workflow.stores.enqueue_async_effect(
            effect_type='stock.inbound.committed',
            payload={'operation_id': result['operation_id'], 'trace_id': ctx.trace_id},
        )
        return result


class OutboundAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def commit(self, cmd: CommitStockCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')
        result = await self.workflow.commit_stock_operation(
            operation=StockOperationType.OUTBOUND,
            items=cmd.items,
            reason=cmd.reason,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
            idempotency_key=ctx.idempotency_key,
        )
        await self.workflow.stores.enqueue_async_effect(
            effect_type='stock.outbound.committed',
            payload={'operation_id': result['operation_id'], 'trace_id': ctx.trace_id},
        )
        return result


class StocktakeAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def create(self, cmd: CreateStocktakeCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')
        stocktake_id = str(uuid4())
        await self.workflow.stores.mark_idempotency(
            ctx.idempotency_key,
            {'stocktake_id': stocktake_id, 'status': StocktakeStatus.CREATED.value, 'scope': cmd.scope},
        )
        await self.workflow.stores.enqueue_async_effect(
            effect_type='stocktake.created',
            payload={'stocktake_id': stocktake_id, 'mode': cmd.mode, 'trace_id': ctx.trace_id},
        )
        return {'stocktake_id': stocktake_id, 'status': StocktakeStatus.CREATED.value}

    async def confirm_differences(self, cmd: ConfirmStocktakeDiffCommand, ctx: UseCaseContext) -> dict:
        if not ctx.idempotency_key:
            raise AppError(ErrorCodes.IDEMP_409, 409, 'idempotency key required')
        result = await self.workflow.commit_stock_operation(
            operation=StockOperationType.STOCKTAKE_ADJUST,
            items=cmd.differences,
            reason=cmd.reason,
            user_id=ctx.operator_id,
            role=ctx.role_snapshot,
            correlation_id=ctx.trace_id,
            idempotency_key=ctx.idempotency_key,
        )
        return {
            'stocktake_id': cmd.stocktake_id,
            'confirmed_count': len(cmd.differences),
            'adjusted_count': len(cmd.differences),
            **result,
        }


class AlertHandlingAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def evaluate_on_stock_changed(self, cmd: EvaluateAlertOnStockChangedCommand, ctx: UseCaseContext) -> dict:
        inventory = await self.workflow.stores.find_inventory(cmd.product_id)
        if inventory is None:
            raise AppError(ErrorCodes.RES_404, 404, 'inventory not found')

        active_alert = await self.workflow.stores.find_active_alert(cmd.product_id)
        emitted = self.workflow.alert_evaluation.evaluate_transition(
            inventory=inventory,
            low_threshold=settings.default_low_stock_threshold,
            recover_threshold=settings.recover_stock_threshold,
            active_alert=active_alert,
        )
        if emitted is not None:
            await self.workflow.stores.save_alert(emitted)
            await self.workflow.stores.enqueue_async_effect(
                effect_type='alert.activated',
                payload={'alert_id': emitted.id, 'trace_id': ctx.trace_id},
            )
            return {'alert_status_changed': True, 'alert_status': emitted.status.value}

        if active_alert is not None and active_alert.status == AlertStatus.RESOLVED:
            await self.workflow.stores.enqueue_async_effect(
                effect_type='alert.resolved',
                payload={'alert_id': active_alert.id, 'trace_id': ctx.trace_id},
            )
            return {'alert_status_changed': True, 'alert_status': active_alert.status.value}

        return {'alert_status_changed': False}


class TraceLogQueryAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def query_chain(self, trace_id: str | None = None, business_ref: str | None = None) -> dict:
        if trace_id:
            logs = await self.workflow.stores.query_audit_logs(correlation_id=trace_id)
            txs = [x for x in await self.workflow.stores.list_transactions() if x.correlation_id == trace_id]
            return {
                'trace_id': trace_id,
                'audit_log_count': len(logs),
                'transaction_count': len(txs),
            }
        if business_ref:
            task = await self.workflow.stores.find_task(business_ref)
            if task is None:
                raise AppError(ErrorCodes.RES_404, 404, 'business reference not found')
            return {'task_id': task.id, 'status': task.status.value, 'result_count': len(task.items)}
        raise AppError(ErrorCodes.REQ_001, 400, 'trace_id or business_ref required')


class AnalyticsQueryAppService:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.workflow = workflow

    async def dashboard(self) -> dict:
        inventories = await self.workflow.stores.list_inventories()
        alerts = await self.workflow.stores.list_alerts()
        tasks = await self.workflow.stores.list_tasks()
        transactions = await self.workflow.stores.list_transactions()
        low_threshold = settings.default_low_stock_threshold
        state = self.workflow.stores.dump_state()
        low_stock_count = len([x for x in inventories if x.on_hand <= low_threshold])
        active_alert_count = len([x for x in alerts if x.status in {AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED}])
        return {
            'inventory_count': len(state['inventory']),
            'task_count': state['task_count'],
            'alert_count': state['alert_count'],
            'active_alert_count': active_alert_count,
            'low_stock_count': low_stock_count,
            'transaction_count': len(transactions),
            'data_updated_at': datetime.now(timezone.utc).isoformat(),
        }

    async def inventory_overview(
        self,
        *,
        product_id: str | None = None,
        category_id: str | None = None,
        stock_lt: int | None = None,
        stock_gt: int | None = None,
    ) -> list[dict]:
        products = {x.id: x for x in await self.workflow.stores.list_products()}
        alerts = await self.workflow.stores.list_alerts()
        active_alerts = {x.product_id: x for x in alerts if x.status in {AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED}}
        low_threshold = settings.default_low_stock_threshold
        rows: list[dict] = []
        for inv in await self.workflow.stores.list_inventories():
            product = products.get(inv.product_id)
            row = {
                'product_id': inv.product_id,
                'product_name': product.name if product else '',
                'category_id': product.category_id if product else '',
                'on_hand': inv.on_hand,
                'available': inv.on_hand,
                'version': inv.version,
                'low_stock': inv.on_hand <= low_threshold,
                'low_stock_threshold': low_threshold,
                'alert_status': active_alerts.get(inv.product_id).status.value if inv.product_id in active_alerts else None,
            }
            if product_id and row['product_id'] != product_id:
                continue
            if category_id and row['category_id'] != category_id:
                continue
            if stock_lt is not None and row['on_hand'] >= stock_lt:
                continue
            if stock_gt is not None and row['on_hand'] <= stock_gt:
                continue
            rows.append(row)
        rows.sort(key=lambda x: x['on_hand'])
        return rows

    async def inventory_distribution(self) -> dict:
        products = {x.id: x for x in await self.workflow.stores.list_products()}
        category_counter: dict[str, int] = defaultdict(int)
        range_counter: dict[str, int] = {'0': 0, '1-9': 0, '10-49': 0, '50+': 0}
        total = 0
        for inv in await self.workflow.stores.list_inventories():
            total += inv.on_hand
            category = products.get(inv.product_id).category_id if products.get(inv.product_id) else 'UNKNOWN'
            category_counter[category] += inv.on_hand
            if inv.on_hand <= 0:
                range_counter['0'] += 1
            elif inv.on_hand <= 9:
                range_counter['1-9'] += 1
            elif inv.on_hand <= 49:
                range_counter['10-49'] += 1
            else:
                range_counter['50+'] += 1
        by_category = []
        for category, amount in sorted(category_counter.items(), key=lambda kv: kv[1], reverse=True):
            by_category.append(
                {
                    'category_id': category,
                    'stock': amount,
                    'ratio': 0 if total == 0 else round(amount / total, 4),
                }
            )
        return {'total_stock': total, 'by_category': by_category, 'stock_ranges': range_counter}

    async def inventory_trend(self, *, granularity: str = 'day', period: int = 7) -> list[dict]:
        now = datetime.now(timezone.utc)
        cutoff = now - timedelta(days=max(period, 1) * (30 if granularity == 'month' else 7 if granularity == 'week' else 1))
        buckets: dict[str, dict] = defaultdict(lambda: {'inbound': 0, 'outbound': 0, 'stocktake_adjust': 0, 'net_change': 0})
        for tx in await self.workflow.stores.list_transactions():
            ts = self._parse_ts(tx.occurred_at)
            if ts is None or ts < cutoff:
                continue
            key = self._bucket_key(ts, granularity)
            if tx.operation == StockOperationType.INBOUND:
                buckets[key]['inbound'] += tx.quantity
                buckets[key]['net_change'] += tx.quantity
            elif tx.operation == StockOperationType.OUTBOUND:
                buckets[key]['outbound'] += tx.quantity
                buckets[key]['net_change'] -= tx.quantity
            else:
                buckets[key]['stocktake_adjust'] += tx.quantity
                buckets[key]['net_change'] += tx.quantity
        return [{'bucket': k, **buckets[k]} for k in sorted(buckets.keys())]

    async def low_stock_items(self) -> list[dict]:
        low_threshold = settings.default_low_stock_threshold
        active_alerts = {
            x.product_id: x for x in await self.workflow.stores.list_alerts() if x.status in {AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED}
        }
        products = {x.id: x for x in await self.workflow.stores.list_products()}
        now = datetime.now(timezone.utc)
        rows = []
        for inv in await self.workflow.stores.list_inventories():
            if inv.on_hand > low_threshold:
                continue
            alert = active_alerts.get(inv.product_id)
            triggered_at = self._parse_ts(alert.triggered_at) if alert else None
            duration_hours = 0.0
            if triggered_at is not None:
                duration_hours = round((now - triggered_at).total_seconds() / 3600, 2)
            product = products.get(inv.product_id)
            rows.append(
                {
                    'product_id': inv.product_id,
                    'product_name': product.name if product else '',
                    'category_id': product.category_id if product else '',
                    'on_hand': inv.on_hand,
                    'threshold': low_threshold,
                    'alert_status': alert.status.value if alert else None,
                    'alert_duration_hours': duration_hours,
                }
            )
        rows.sort(key=lambda x: (x['on_hand'], -x['alert_duration_hours']))
        return rows

    async def alert_ranking(self) -> list[dict]:
        grouped: dict[str, dict] = defaultdict(lambda: {'trigger_count': 0, 'unresolved_count': 0, 'total_handle_minutes': 0.0, 'resolved_count': 0})
        for alert in await self.workflow.stores.list_alerts():
            box = grouped[alert.product_id]
            box['trigger_count'] += 1
            if alert.status in {AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED}:
                box['unresolved_count'] += 1
            if alert.resolved_at:
                start = self._parse_ts(alert.triggered_at)
                end = self._parse_ts(alert.resolved_at)
                if start and end and end >= start:
                    box['total_handle_minutes'] += (end - start).total_seconds() / 60
                    box['resolved_count'] += 1
        rankings = []
        for product_id, row in grouped.items():
            avg_handle = 0.0
            if row['resolved_count'] > 0:
                avg_handle = round(row['total_handle_minutes'] / row['resolved_count'], 2)
            rankings.append(
                {
                    'product_id': product_id,
                    'trigger_count': row['trigger_count'],
                    'unresolved_count': row['unresolved_count'],
                    'avg_handle_minutes': avg_handle,
                }
            )
        rankings.sort(key=lambda x: (-x['trigger_count'], -x['unresolved_count']))
        return rankings

    async def recognition_quality(self, *, low_confidence_threshold: float = 0.8) -> dict:
        tasks = await self.workflow.stores.list_tasks()
        confirmations = list(self.workflow.stores.confirmations.values())
        total_items = 0
        low_confidence_items = 0
        for task in tasks:
            total_items += len(task.items)
            low_confidence_items += len([x for x in task.items if x.confidence.value < low_confidence_threshold])
        auto_confirm = len([x for x in confirmations if x.status.value == 'AUTO_CONFIRMED'])
        manual_confirm = len([x for x in confirmations if x.status.value == 'MANUAL_CONFIRMED'])
        rejected = len([x for x in confirmations if x.status.value == 'REJECTED'])
        confirmed_total = auto_confirm + manual_confirm
        success_rate = 0.0 if total_items == 0 else round((total_items - low_confidence_items) / total_items, 4)
        return {
            'task_count': len(tasks),
            'item_count': total_items,
            'success_rate': success_rate,
            'low_confidence_ratio': 0.0 if total_items == 0 else round(low_confidence_items / total_items, 4),
            'auto_confirm_ratio': 0.0 if confirmed_total == 0 else round(auto_confirm / confirmed_total, 4),
            'manual_confirm_ratio': 0.0 if confirmed_total == 0 else round(manual_confirm / confirmed_total, 4),
            'rejected_count': rejected,
        }

    async def recognition_correction_stats(self) -> dict:
        logs = await self.workflow.stores.list_audit_logs()
        tasks = await self.workflow.stores.list_tasks()
        correction_logs = [x for x in logs if x.action == 'recognition.item.corrected']
        reasons: dict[str, int] = defaultdict(int)
        for row in correction_logs:
            reason = str(row.detail.get('reason') or 'unspecified')
            reasons[reason] += 1
        correction_rate = 0.0 if len(tasks) == 0 else round(len(correction_logs) / len(tasks), 4)
        return {
            'task_count': len(tasks),
            'correction_count': len(correction_logs),
            'correction_rate': correction_rate,
            'reason_distribution': dict(reasons),
        }

    async def stocktake_diff_stats(self) -> dict:
        transactions = [x for x in await self.workflow.stores.list_transactions() if x.operation == StockOperationType.STOCKTAKE_ADJUST]
        profit_qty = sum(x.quantity for x in transactions if x.quantity > 0)
        loss_qty = sum(abs(x.quantity) for x in transactions if x.quantity < 0)
        return {
            'adjust_count': len(transactions),
            'profit_quantity': profit_qty,
            'loss_quantity': loss_qty,
            'net_quantity': profit_qty - loss_qty,
        }

    async def operator_activity(self, *, days: int = 7) -> list[dict]:
        cutoff = datetime.now(timezone.utc) - timedelta(days=max(days, 1))
        grouped: dict[str, dict] = defaultdict(lambda: {'action_count': 0, 'sensitive_count': 0})
        for row in await self.workflow.stores.list_audit_logs():
            ts = self._parse_ts(row.created_at)
            if ts is None or ts < cutoff:
                continue
            grouped[row.actor_id]['action_count'] += 1
            if row.sensitive_tag:
                grouped[row.actor_id]['sensitive_count'] += 1
        items = []
        for operator_id, stats in grouped.items():
            action_count = stats['action_count']
            items.append(
                {
                    'operator_id': operator_id,
                    'action_count': action_count,
                    'sensitive_count': stats['sensitive_count'],
                    'sensitive_ratio': 0.0 if action_count == 0 else round(stats['sensitive_count'] / action_count, 4),
                }
            )
        items.sort(key=lambda x: -x['action_count'])
        return items

    async def trace_completeness(self, *, trace_id: str | None = None) -> list[dict]:
        all_logs = await self.workflow.stores.list_audit_logs()
        all_txs = await self.workflow.stores.list_transactions()
        all_tasks = await self.workflow.stores.list_tasks()
        traces: set[str] = set()
        for row in all_logs:
            if row.correlation_id:
                traces.add(row.correlation_id)
        for row in all_txs:
            if row.correlation_id:
                traces.add(row.correlation_id)
        if trace_id:
            traces = {trace_id}
        items = []
        for cid in sorted(traces):
            if not cid:
                continue
            audit_logs = [x for x in all_logs if x.correlation_id == cid]
            txs = [x for x in all_txs if x.correlation_id == cid]
            tasks = [x for x in all_tasks if x.trace_id == cid]
            stock_operation_ids = {x.detail.get('operation_id') for x in audit_logs if x.detail.get('operation_id')}
            stock_ops = [x for x in self.workflow.stores.stock_operations if x.id in stock_operation_ids]
            alerts = [
                x
                for x in await self.workflow.stores.list_alerts()
                if any(y.product_id == x.product_id for y in txs)
            ]
            nodes = {
                'recognition': len(tasks) > 0,
                'transaction': len(txs) > 0,
                'audit': len(audit_logs) > 0,
                'stock_operation': len(stock_ops) > 0,
                'alert': len(alerts) > 0,
            }
            completeness = round(sum(1 for v in nodes.values() if v) / len(nodes), 4)
            items.append({'trace_id': cid, 'nodes': nodes, 'completeness': completeness})
        return items

    async def replenishment_suggestions(
        self,
        *,
        demand_window_days: int = 7,
        lead_time_days: int = 3,
        safety_stock: int | None = None,
    ) -> list[dict]:
        safety = settings.default_low_stock_threshold if safety_stock is None else safety_stock
        now = datetime.now(timezone.utc)
        cutoff = now - timedelta(days=max(demand_window_days, 1))
        outbound: dict[str, int] = defaultdict(int)
        for tx in await self.workflow.stores.list_transactions():
            ts = self._parse_ts(tx.occurred_at)
            if ts is None or ts < cutoff:
                continue
            if tx.operation == StockOperationType.OUTBOUND:
                outbound[tx.product_id] += tx.quantity
        rows = []
        for inv in await self.workflow.stores.list_inventories():
            avg_daily = outbound[inv.product_id] / max(demand_window_days, 1)
            expected = int(round(avg_daily * lead_time_days + safety))
            if inv.on_hand >= expected:
                continue
            gap = expected - inv.on_hand
            severity = 'high' if inv.on_hand <= safety else 'medium'
            rows.append(
                {
                    'product_id': inv.product_id,
                    'current_stock': inv.on_hand,
                    'suggested_replenish_qty': gap,
                    'expected_min_stock': expected,
                    'avg_daily_outbound': round(avg_daily, 2),
                    'priority': severity,
                }
            )
        rows.sort(key=lambda x: (-x['suggested_replenish_qty'], x['priority']))
        return rows

    async def anomaly_analysis(self, *, z_threshold: float = 2.0) -> list[dict]:
        by_product: dict[str, list[int]] = defaultdict(list)
        for tx in await self.workflow.stores.list_transactions():
            if tx.operation == StockOperationType.OUTBOUND:
                by_product[tx.product_id].append(tx.quantity)
        anomalies = []
        for product_id, values in by_product.items():
            if len(values) < 3:
                continue
            mean = sum(values) / len(values)
            variance = sum((x - mean) ** 2 for x in values) / len(values)
            std = variance ** 0.5
            if std == 0:
                continue
            latest = values[-1]
            z = (latest - mean) / std
            if abs(z) >= z_threshold:
                anomalies.append(
                    {
                        'product_id': product_id,
                        'latest_outbound': latest,
                        'mean_outbound': round(mean, 2),
                        'std_outbound': round(std, 2),
                        'z_score': round(z, 2),
                    }
                )
        anomalies.sort(key=lambda x: abs(x['z_score']), reverse=True)
        return anomalies

    async def create_export_task(self, *, report_type: str, filters: dict, requested_by: str) -> dict:
        task_id = str(uuid4())
        payload = {
            'export_task_id': task_id,
            'report_type': report_type,
            'filters': filters,
            'status': 'QUEUED',
            'requested_by': requested_by,
            'requested_at': datetime.now(timezone.utc).isoformat(),
        }
        await self.workflow.stores.enqueue_async_effect('report.export.requested', payload)
        return payload

    async def list_export_tasks(self) -> list[dict]:
        rows = await self.workflow.stores.list_async_effects()
        tasks = [x['payload'] for x in rows if x.get('effect_type') == 'report.export.requested']
        tasks.sort(key=lambda x: x.get('requested_at', ''), reverse=True)
        return tasks

    @staticmethod
    def _parse_ts(value: str | None) -> datetime | None:
        if not value:
            return None
        try:
            return datetime.fromisoformat(value.replace('Z', '+00:00'))
        except ValueError:
            return None

    @staticmethod
    def _bucket_key(ts: datetime, granularity: str) -> str:
        if granularity == 'month':
            return ts.strftime('%Y-%m')
        if granularity == 'week':
            year, week, _ = ts.isocalendar()
            return f'{year}-W{week:02d}'
        return ts.strftime('%Y-%m-%d')


class BusinessOrchestrator:
    def __init__(self, workflow: RecognitionWorkflowService):
        self.auth = AuthSessionAppService()
        self.product = ProductAppService(workflow)
        self.recognition_task = RecognitionTaskAppService(workflow)
        self.recognition_confirmation = RecognitionConfirmationAppService(workflow)
        self.inbound = InboundAppService(workflow)
        self.outbound = OutboundAppService(workflow)
        self.stocktake = StocktakeAppService(workflow)
        self.alert = AlertHandlingAppService(workflow)
        self.trace = TraceLogQueryAppService(workflow)
        self.analytics = AnalyticsQueryAppService(workflow)
        self.workflow = workflow
