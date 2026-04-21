from app.domain.models import StockOperationType
from app.shared.contract import ErrorCodes
from app.shared.errors import AppError


def apply_inventory_operation(current_on_hand: int, operation: StockOperationType, quantity: int) -> int:
    if quantity <= 0:
        raise AppError(ErrorCodes.REQ_001, 400, 'quantity must be greater than zero')

    if operation == StockOperationType.INBOUND:
        return current_on_hand + quantity

    if operation == StockOperationType.OUTBOUND:
        next_on_hand = current_on_hand - quantity
        if next_on_hand < 0:
            raise AppError(ErrorCodes.STOCK_409, 409, 'inventory would become negative')
        return next_on_hand

    return quantity
