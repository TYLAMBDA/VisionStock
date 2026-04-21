from dataclasses import dataclass, field
from enum import Enum


class RecognitionTaskStatus(str, Enum):
    CREATED = 'CREATED'
    QUEUED = 'QUEUED'
    RUNNING = 'RUNNING'
    RECOGNIZED = 'RECOGNIZED'
    COMPLETED = 'COMPLETED'
    FAILED = 'FAILED'
    TIMEOUT = 'TIMEOUT'
    CANCELLED = 'CANCELLED'
    CLOSED = 'CLOSED'


class ConfirmationStatus(str, Enum):
    PENDING = 'PENDING'
    AUTO_CONFIRMED = 'AUTO_CONFIRMED'
    MANUAL_CONFIRMED = 'MANUAL_CONFIRMED'
    REJECTED = 'REJECTED'
    CORRECTED = 'CORRECTED'


class ConfirmationDecision(str, Enum):
    AUTO_APPROVED = 'AUTO_APPROVED'
    MANUAL_APPROVED = 'MANUAL_APPROVED'
    REJECTED = 'REJECTED'


class StockOperationType(str, Enum):
    INBOUND = 'INBOUND'
    OUTBOUND = 'OUTBOUND'
    STOCKTAKE_ADJUST = 'STOCKTAKE_ADJUST'
    STOCKTAKE = 'STOCKTAKE'


class StockOperationStatus(str, Enum):
    PENDING = 'PENDING'
    COMMITTED = 'COMMITTED'
    REJECTED = 'REJECTED'
    CANCELLED = 'CANCELLED'


class AlertStatus(str, Enum):
    ACTIVE = 'ACTIVE'
    ACKNOWLEDGED = 'ACKNOWLEDGED'
    RESOLVED = 'RESOLVED'


class StocktakeStatus(str, Enum):
    CREATED = 'CREATED'
    IN_PROGRESS = 'IN_PROGRESS'
    DIFF_GENERATED = 'DIFF_GENERATED'
    CONFIRMED = 'CONFIRMED'
    CLOSED = 'CLOSED'


@dataclass(frozen=True)
class Quantity:
    amount: int
    unit: str = 'pcs'

    def __post_init__(self):
        if self.amount < 0:
            raise ValueError('quantity amount cannot be negative')


@dataclass(frozen=True)
class ConfidenceScore:
    value: float

    def __post_init__(self):
        if self.value < 0 or self.value > 1:
            raise ValueError('confidence must be within [0, 1]')


@dataclass(frozen=True)
class MediaRef:
    uri: str
    media_type: str


@dataclass(frozen=True)
class OperatorRef:
    user_id: str
    role: str


@dataclass(frozen=True)
class TimeRange:
    start_at: str
    end_at: str


@dataclass(frozen=True)
class IdempotencyKey:
    value: str

    def __post_init__(self):
        if not self.value.strip():
            raise ValueError('idempotency key cannot be empty')


@dataclass(frozen=True)
class ThresholdRule:
    min_on_hand: int
    level: str = 'LOW_STOCK'


@dataclass
class Permission:
    code: str
    description: str


@dataclass
class Role:
    name: str
    permissions: list[Permission] = field(default_factory=list)


@dataclass
class User:
    id: str
    username: str
    role: str
    active: bool = True


@dataclass
class Category:
    id: str
    name: str


@dataclass
class Product:
    id: str
    name: str
    category_id: str
    aliases: list[str] = field(default_factory=list)
    barcode: str | None = None
    model_labels: list[str] = field(default_factory=list)
    active: bool = True


@dataclass
class RecognitionTaskInput:
    input_source_type: str
    input_ref: str
    input_checksum: str
    capture_time: str | None


@dataclass
class RecognitionResultItem:
    id: str
    product_id: str
    label: str
    quantity: Quantity
    confidence: ConfidenceScore
    bbox: tuple[float, float, float, float] | None
    media_ref: MediaRef
    model_version: str
    captured_at: str
    operator_ref: OperatorRef
    raw_class: str | None = None
    mapped_product_id: str | None = None
    candidate_products: list[str] = field(default_factory=list)
    frame_index: int | None = None
    source_timestamp: str | None = None
    model_name: str = 'yolo'
    inference_time_ms: int = 0
    input_source_type: str = 'image_single'
    raw_snapshot_ref: str | None = None
    normalization_version: str = 'v1'
    track_id: str | None = None
    dedup_window_ms: int | None = None


@dataclass
class PendingConfirmationItem:
    id: str
    task_id: str
    result_item_id: str
    mapped_product_id: str | None
    candidate_products: list[str]
    confidence: float
    status: str
    reason: str
    trace_id: str
    operator_id: str
    created_at: str


@dataclass
class RecognitionTask:
    id: str
    source_uri: str
    created_by: str
    created_at: str
    status: RecognitionTaskStatus
    items: list[RecognitionResultItem]
    business_mode: str = 'inbound'
    trace_id: str | None = None
    idempotency_key: str | None = None
    input_source_type: str = 'image_single'
    input_ref: str | None = None
    input_checksum: str | None = None
    capture_time: str | None = None
    provider_task_id: str | None = None
    retry_count: int = 0
    error_code: str | None = None
    error_message: str | None = None


@dataclass
class StockCommand:
    operation: StockOperationType
    product_id: str
    quantity: Quantity


@dataclass
class RecognitionConfirmation:
    id: str
    task_id: str
    status: ConfirmationStatus
    confirmed_by: str
    confirmed_at: str
    notes: str | None
    commands: list[StockCommand]
    original_items_snapshot: list[RecognitionResultItem]
    corrected_items: list[RecognitionResultItem] = field(default_factory=list)


@dataclass
class StockOperation:
    id: str
    operation_type: StockOperationType
    status: StockOperationStatus
    source_type: str
    source_id: str
    idempotency_key: str
    requested_by: str
    requested_at: str


@dataclass
class Inventory:
    product_id: str
    on_hand: int
    version: int


@dataclass
class InventoryTransaction:
    id: str
    product_id: str
    operation: StockOperationType
    quantity: int
    before_on_hand: int
    after_on_hand: int
    reason: str
    correlation_id: str
    occurred_by: str
    occurred_at: str


@dataclass
class StocktakeDifference:
    product_id: str
    system_quantity: int
    counted_quantity: int
    difference_quantity: int
    confirmed_by: str | None
    confirmed_at: str | None


@dataclass
class StocktakeTask:
    id: str
    scope: str
    status: StocktakeStatus
    created_by: str
    created_at: str
    differences: list[StocktakeDifference] = field(default_factory=list)


@dataclass
class Alert:
    id: str
    product_id: str
    status: AlertStatus
    level: str
    trigger_snapshot: ThresholdRule
    triggered_at: str
    resolved_at: str | None = None


@dataclass
class AuditLog:
    id: str
    action: str
    actor_id: str
    role: str
    correlation_id: str
    created_at: str
    detail: dict = field(default_factory=dict)
    request_id: str | None = None
    idempotency_key: str | None = None
    permission_code: str | None = None
    target_type: str | None = None
    target_id: str | None = None
    before_snapshot: dict | None = None
    after_snapshot: dict | None = None
    reason: str | None = None
    result: str = 'success'
    error_code: str | None = None
    source_ip: str | None = None
    user_agent: str | None = None
    client_id: str | None = None
    sensitive_tag: str | None = None
    recognition_task_id: str | None = None
    recognition_result_item_id: str | None = None
    recognition_confirmation_id: str | None = None
    stock_operation_id: str | None = None
    inventory_transaction_id: str | None = None
    stocktake_task_id: str | None = None
    stocktake_diff_id: str | None = None
    alert_id: str | None = None


@dataclass
class SystemSetting:
    key: str
    value: str
    updated_at: str
