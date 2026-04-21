from datetime import datetime, timezone
from uuid import uuid4

from app.domain.models import (
    Alert,
    AlertStatus,
    ConfirmationDecision,
    ConfirmationStatus,
    Inventory,
    InventoryTransaction,
    Quantity,
    RecognitionResultItem,
    StockCommand,
    StockOperation,
    StockOperationStatus,
    StockOperationType,
    ThresholdRule,
)
from app.domain.policies import apply_inventory_operation


class RecognitionMappingService:
    def map_candidates(
        self,
        items: list[RecognitionResultItem],
        valid_product_ids: set[str],
    ) -> tuple[list[RecognitionResultItem], list[RecognitionResultItem]]:
        mapped: list[RecognitionResultItem] = []
        unmapped: list[RecognitionResultItem] = []
        for item in items:
            candidate = item.mapped_product_id or item.product_id
            if candidate in valid_product_ids:
                item.product_id = candidate
                mapped.append(item)
            else:
                unmapped.append(item)
        return mapped, unmapped


class ConfirmationPolicyService:
    def __init__(self, auto_confirm_threshold: float = 0.9, manual_review_threshold: float = 0.8) -> None:
        self.auto_confirm_threshold = auto_confirm_threshold
        self.manual_review_threshold = manual_review_threshold

    def decide_status(self, decision: ConfirmationDecision) -> ConfirmationStatus:
        if decision == ConfirmationDecision.REJECTED:
            return ConfirmationStatus.REJECTED
        if decision == ConfirmationDecision.AUTO_APPROVED:
            return ConfirmationStatus.AUTO_CONFIRMED
        return ConfirmationStatus.MANUAL_CONFIRMED

    def validate_decision(self, items: list[RecognitionResultItem], decision: ConfirmationDecision) -> None:
        if decision == ConfirmationDecision.REJECTED:
            return

        low_confidence_exists = any(x.confidence.value < self.manual_review_threshold for x in items)
        if decision == ConfirmationDecision.AUTO_APPROVED and low_confidence_exists:
            raise ValueError('low confidence items require manual review')

    def should_auto_confirm(self, items: list[RecognitionResultItem]) -> bool:
        return len(items) > 0 and all(item.confidence.value >= self.auto_confirm_threshold for item in items)


class StockExecutionService:
    def build_stock_commands(self, items: list[RecognitionResultItem], operation: StockOperationType) -> list[StockCommand]:
        grouped: dict[str, int] = {}
        for item in items:
            grouped[item.product_id] = grouped.get(item.product_id, 0) + item.quantity.amount

        return [
            StockCommand(operation=operation, product_id=product_id, quantity=Quantity(amount=qty))
            for product_id, qty in grouped.items()
        ]

    def execute_one(self, current: Inventory, command: StockCommand) -> tuple[Inventory, InventoryTransaction]:
        next_on_hand = apply_inventory_operation(current.on_hand, command.operation, command.quantity.amount)
        updated = Inventory(product_id=current.product_id, on_hand=next_on_hand, version=current.version + 1)
        transaction = InventoryTransaction(
            id=str(uuid4()),
            product_id=command.product_id,
            operation=command.operation,
            quantity=command.quantity.amount,
            before_on_hand=current.on_hand,
            after_on_hand=next_on_hand,
            reason='stock-operation-committed',
            correlation_id='',
            occurred_by='',
            occurred_at='',
        )
        return updated, transaction


class AlertEvaluationService:
    def evaluate_transition(
        self,
        inventory: Inventory,
        low_threshold: int,
        recover_threshold: int,
        active_alert: Alert | None,
    ) -> Alert | None:
        now = datetime.now(timezone.utc).isoformat()

        if inventory.on_hand < low_threshold:
            if active_alert is not None:
                return None
            return Alert(
                id=str(uuid4()),
                product_id=inventory.product_id,
                status=AlertStatus.ACTIVE,
                level='LOW',
                trigger_snapshot=ThresholdRule(min_on_hand=low_threshold),
                triggered_at=now,
            )

        if active_alert is not None and inventory.on_hand >= recover_threshold:
            active_alert.status = AlertStatus.RESOLVED
            active_alert.resolved_at = now

        return None


class TraceLinkService:
    def build_trace_link(self, correlation_id: str, source_type: str, source_id: str) -> dict:
        return {
            'trace_id': correlation_id,
            'source_type': source_type,
            'source_id': source_id,
            'linked_at': datetime.now(timezone.utc).isoformat(),
        }

    def bind_transaction_meta(
        self,
        row: InventoryTransaction,
        correlation_id: str,
        occurred_by: str,
        occurred_at: str,
        reason: str,
    ) -> InventoryTransaction:
        row.correlation_id = correlation_id
        row.occurred_by = occurred_by
        row.occurred_at = occurred_at
        row.reason = reason
        return row

    def create_stock_operation(
        self,
        operation_type: StockOperationType,
        status: StockOperationStatus,
        source_type: str,
        source_id: str,
        idempotency_key: str,
        requested_by: str,
        requested_at: str,
    ) -> StockOperation:
        return StockOperation(
            id=str(uuid4()),
            operation_type=operation_type,
            status=status,
            source_type=source_type,
            source_id=source_id,
            idempotency_key=idempotency_key,
            requested_by=requested_by,
            requested_at=requested_at,
        )
