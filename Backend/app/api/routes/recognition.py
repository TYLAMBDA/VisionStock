from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, HttpUrl, Field

from app.api.deps import get_correlation_id, get_user_context, require_role
from app.application.workflows import RecognitionWorkflowService
from app.container import get_service
from app.domain.models import ConfirmationDecision, StockOperationType

router = APIRouter(prefix='/api/recognition', tags=['recognition'])


class CreateTaskRequest(BaseModel):
    source_uri: HttpUrl


class ConfirmRequest(BaseModel):
    decision: ConfirmationDecision
    operation: StockOperationType
    notes: str | None = Field(default=None, max_length=500)


class CorrectionItem(BaseModel):
    product_id: str
    label: str
    quantity: int = Field(gt=0)
    confidence: float = Field(default=0.8, ge=0, le=1)


class CorrectRequest(BaseModel):
    items: list[CorrectionItem] = Field(min_length=1)


@router.post('/tasks')
async def create_task(
    payload: CreateTaskRequest,
    user: dict = Depends(get_user_context),
    correlation_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    if not x_idempotency_key:
        raise HTTPException(
            status_code=400,
            detail={'code': 'MISSING_IDEMPOTENCY_KEY', 'message': 'x-idempotency-key header is required'},
        )

    task = await service.create_recognition_task(
        source_uri=str(payload.source_uri),
        user_id=user['user_id'],
        role=user['role'],
        correlation_id=correlation_id,
        idempotency_key=x_idempotency_key,
    )
    return {'success': True, 'data': task}


@router.post('/tasks/{task_id}/confirm')
async def confirm_task(
    task_id: str,
    payload: ConfirmRequest,
    user: dict = Depends(get_user_context),
    correlation_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    if not x_idempotency_key:
        raise HTTPException(
            status_code=400,
            detail={'code': 'MISSING_IDEMPOTENCY_KEY', 'message': 'x-idempotency-key header is required'},
        )

    confirmation = await service.confirm_recognition(
        task_id=task_id,
        decision=payload.decision,
        operation=payload.operation,
        notes=payload.notes,
        idempotency_key=x_idempotency_key,
        user_id=user['user_id'],
        role=user['role'],
        correlation_id=correlation_id,
    )
    return {'success': True, 'data': confirmation}


@router.post('/tasks/{task_id}/correct')
async def correct_task(
    task_id: str,
    payload: CorrectRequest,
    user: dict = Depends(get_user_context),
    correlation_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    if not x_idempotency_key:
        raise HTTPException(
            status_code=400,
            detail={'code': 'MISSING_IDEMPOTENCY_KEY', 'message': 'x-idempotency-key header is required'},
        )

    corrected = await service.correct_recognition_items(
        task_id=task_id,
        corrected_items=[x.model_dump() for x in payload.items],
        user_id=user['user_id'],
        role=user['role'],
        correlation_id=correlation_id,
        idempotency_key=x_idempotency_key,
    )
    return {'success': True, 'data': corrected}


@router.get('/trace')
async def query_trace(
    task_id: str | None = Query(default=None),
    transaction_id: str | None = Query(default=None),
    user: dict = Depends(get_user_context),
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    if not task_id and not transaction_id:
        raise HTTPException(status_code=400, detail={'code': 'INVALID_PARAM', 'message': 'task_id or transaction_id required'})

    data = await service.query_trace(task_id=task_id, transaction_id=transaction_id)
    return {'success': True, 'data': data}