from __future__ import annotations

from dataclasses import asdict
from threading import RLock

from app.domain.models import (
    Alert,
    AlertStatus,
    AuditLog,
    Inventory,
    InventoryTransaction,
    Product,
    PendingConfirmationItem,
    RecognitionConfirmation,
    RecognitionTask,
    StockOperation,
    SystemSetting,
)
from app.domain.ports import UnitOfWorkPort


class InMemoryStores(UnitOfWorkPort):
    def __init__(self) -> None:
        self._lock = RLock()
        self.tasks: dict[str, RecognitionTask] = {}
        self.confirmations: dict[str, RecognitionConfirmation] = {}
        self.pending_confirmation_items: list[PendingConfirmationItem] = []
        self.products: dict[str, Product] = {}
        self.inventory: dict[str, Inventory] = {}
        self.transactions: list[InventoryTransaction] = []
        self.stock_operations: list[StockOperation] = []
        self.alerts: list[Alert] = []
        self.audit_logs: list[AuditLog] = []
        self.settings: dict[str, SystemSetting] = {}
        self.idempotency_keys: set[str] = set()
        self.idempotent_results: dict[str, dict] = {}
        self.result_hashes: set[str] = set()
        self.async_effects: list[dict] = []

    async def run_in_transaction(self, work):
        with self._lock:
            return await work()

    async def save_task(self, task: RecognitionTask) -> None:
        self.tasks[task.id] = task

    async def find_task(self, task_id: str) -> RecognitionTask | None:
        return self.tasks.get(task_id)

    async def find_task_by_result_id(self, result_id: str) -> RecognitionTask | None:
        for task in self.tasks.values():
            for item in task.items:
                if item.id == result_id:
                    return task
        return None

    async def list_tasks(self) -> list[RecognitionTask]:
        return list(self.tasks.values())

    async def save_confirmation(self, confirmation: RecognitionConfirmation) -> None:
        self.confirmations[confirmation.id] = confirmation

    async def save_pending_confirmation_items(self, rows: list[PendingConfirmationItem]) -> None:
        self.pending_confirmation_items.extend(rows)

    async def list_pending_confirmation_items(self, task_id: str | None = None) -> list[PendingConfirmationItem]:
        if task_id is None:
            return list(self.pending_confirmation_items)
        return [x for x in self.pending_confirmation_items if x.task_id == task_id]

    async def find_confirmation_by_task_id(self, task_id: str) -> RecognitionConfirmation | None:
        for row in self.confirmations.values():
            if row.task_id == task_id:
                return row
        return None

    async def save_product(self, product: Product) -> None:
        self.products[product.id] = product

    async def find_product(self, product_id: str) -> Product | None:
        return self.products.get(product_id)

    async def list_active_product_ids(self) -> set[str]:
        return {pid for pid, row in self.products.items() if row.active}

    async def list_products(self) -> list[Product]:
        return list(self.products.values())

    async def find_inventory(self, product_id: str) -> Inventory | None:
        return self.inventory.get(product_id)

    async def save_inventory(self, inventory: Inventory) -> None:
        self.inventory[inventory.product_id] = inventory

    async def save_transactions(self, rows: list[InventoryTransaction]) -> None:
        self.transactions.extend(rows)

    async def list_transactions(self) -> list[InventoryTransaction]:
        return list(self.transactions)

    async def find_transaction(self, transaction_id: str) -> InventoryTransaction | None:
        for row in self.transactions:
            if row.id == transaction_id:
                return row
        return None

    async def save_stock_operation(self, row: StockOperation) -> None:
        self.stock_operations.append(row)

    async def find_stock_operation_by_source(self, source_id: str) -> StockOperation | None:
        for row in self.stock_operations:
            if row.source_id == source_id:
                return row
        return None

    async def save_alert(self, row: Alert) -> None:
        self.alerts.append(row)

    async def find_active_alert(self, product_id: str) -> Alert | None:
        for row in self.alerts:
            if row.product_id == product_id and row.status in {AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED}:
                return row
        return None

    async def list_alerts(self) -> list[Alert]:
        return list(self.alerts)

    async def find_alert(self, alert_id: str) -> Alert | None:
        for row in self.alerts:
            if row.id == alert_id:
                return row
        return None

    async def save_audit_log(self, audit: AuditLog) -> None:
        self.audit_logs.append(audit)

    async def query_audit_logs(self, correlation_id: str | None = None, actor_id: str | None = None) -> list[AuditLog]:
        rows = self.audit_logs
        if correlation_id:
            rows = [x for x in rows if x.correlation_id == correlation_id]
        if actor_id:
            rows = [x for x in rows if x.actor_id == actor_id]
        return rows

    async def list_audit_logs(self) -> list[AuditLog]:
        return list(self.audit_logs)

    async def list_inventories(self) -> list[Inventory]:
        return list(self.inventory.values())

    async def exists_idempotency(self, key: str) -> bool:
        return key in self.idempotency_keys

    async def mark_idempotency(self, key: str, result: dict | None = None) -> None:
        self.idempotency_keys.add(key)
        if result is not None:
            self.idempotent_results[key] = result

    async def get_idempotent_result(self, key: str) -> dict | None:
        return self.idempotent_results.get(key)

    async def try_mark_result_hash(self, result_hash: str) -> bool:
        if result_hash in self.result_hashes:
            return False
        self.result_hashes.add(result_hash)
        return True

    async def enqueue_async_effect(self, effect_type: str, payload: dict) -> None:
        self.async_effects.append({'effect_type': effect_type, 'payload': payload})

    async def list_async_effects(self) -> list[dict]:
        return list(self.async_effects)

    def dump_state(self) -> dict:
        return {
            'task_count': len(self.tasks),
            'confirmation_count': len(self.confirmations),
            'pending_confirmation_count': len(self.pending_confirmation_items),
            'product_count': len(self.products),
            'transaction_count': len(self.transactions),
            'stock_operation_count': len(self.stock_operations),
            'alert_count': len(self.alerts),
            'async_effect_count': len(self.async_effects),
            'inventory': {k: asdict(v) for k, v in self.inventory.items()},
        }
