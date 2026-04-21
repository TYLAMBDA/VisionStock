from dataclasses import asdict
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, Header, Request
from pydantic import BaseModel, Field

from app.api.deps import enforce_permission, get_correlation_id, get_user_context, require_role
from app.application.orchestration import (
    AutoConfirmRecognitionCommand,
    CommitStockCommand,
    ConfirmStocktakeDiffCommand,
    CorrectAndConfirmRecognitionCommand,
    CreateRecognitionTaskCommand,
    CreateStocktakeCommand,
    EvaluateAlertOnStockChangedCommand,
    UseCaseContext,
)
from app.container import get_orchestrator
from app.domain.models import StockOperationType
from app.shared.contract import ok

router = APIRouter(prefix='/api/v1/use-cases', tags=['use-cases'])


class CreateRecognitionTaskPayload(BaseModel):
    source_uri: str
    scenario: str = Field(pattern='^(inbound|outbound|stocktake)$')
    source_type: str = Field(default='image_single', pattern='^(image_single|image_batch|video_file|camera_stream|external_feed)$')
    input_checksum: str | None = None
    capture_time: str | None = None


class AutoConfirmPayload(BaseModel):
    task_id: str
    operation: StockOperationType


class CorrectAndConfirmPayload(BaseModel):
    task_id: str
    operation: StockOperationType
    reason: str | None = None
    corrected_items: list[dict] = Field(min_length=1)


class CommitStockPayload(BaseModel):
    items: list[dict] = Field(min_length=1)
    reason: str | None = None


class CreateStocktakePayload(BaseModel):
    scope: str
    mode: str = 'manual'


class ConfirmStocktakeDiffPayload(BaseModel):
    stocktake_id: str
    differences: list[dict] = Field(min_length=1)
    reason: str | None = None


class EvaluateAlertPayload(BaseModel):
    product_id: str


def _ctx(user: dict, trace_id: str, idempotency_key: str | None) -> UseCaseContext:
    return UseCaseContext(
        trace_id=trace_id,
        request_id=str(uuid4()),
        idempotency_key=idempotency_key,
        operator_id=user['user_id'],
        role_snapshot=user['role'],
    )


@router.post('/recognition/create-and-submit')
async def create_and_submit_recognition(
    request: Request,
    payload: CreateRecognitionTaskPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.task.create', idempotency_key=x_idempotency_key)
    result = await orchestrator.recognition_task.create_and_submit(
        CreateRecognitionTaskCommand(
            source_uri=payload.source_uri,
            scenario=payload.scenario,
            source_type=payload.source_type,
            input_checksum=payload.input_checksum,
            capture_time=payload.capture_time,
        ),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/recognition/auto-confirm')
async def auto_confirm_recognition(
    request: Request,
    payload: AutoConfirmPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.result.confirm', idempotency_key=x_idempotency_key)
    result = await orchestrator.recognition_confirmation.auto_confirm(
        AutoConfirmRecognitionCommand(task_id=payload.task_id, operation=payload.operation),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/recognition/correct-and-confirm')
async def correct_and_confirm_recognition(
    request: Request,
    payload: CorrectAndConfirmPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.result.correct', idempotency_key=x_idempotency_key, reason=payload.reason, require_second_confirmation=True)
    result = await orchestrator.recognition_confirmation.correct_and_confirm(
        CorrectAndConfirmRecognitionCommand(
            task_id=payload.task_id,
            corrected_items=payload.corrected_items,
            operation=payload.operation,
            reason=payload.reason,
        ),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/inbound/commit')
async def commit_inbound(
    request: Request,
    payload: CommitStockPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stock.inbound.commit', idempotency_key=x_idempotency_key, reason=payload.reason)
    result = await orchestrator.inbound.commit(
        CommitStockCommand(operation=StockOperationType.INBOUND, items=payload.items, reason=payload.reason),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/outbound/commit')
async def commit_outbound(
    request: Request,
    payload: CommitStockPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stock.outbound.commit', idempotency_key=x_idempotency_key, reason=payload.reason)
    result = await orchestrator.outbound.commit(
        CommitStockCommand(operation=StockOperationType.OUTBOUND, items=payload.items, reason=payload.reason),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/stocktake/create')
async def create_stocktake(
    request: Request,
    payload: CreateStocktakePayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stocktake.create', idempotency_key=x_idempotency_key)
    result = await orchestrator.stocktake.create(
        CreateStocktakeCommand(scope=payload.scope, mode=payload.mode),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/stocktake/confirm-differences')
async def confirm_stocktake_differences(
    request: Request,
    payload: ConfirmStocktakeDiffPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    x_idempotency_key: Annotated[str | None, Header()] = None,
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stocktake.diff.confirm', idempotency_key=x_idempotency_key, reason=payload.reason)
    result = await orchestrator.stocktake.confirm_differences(
        ConfirmStocktakeDiffCommand(
            stocktake_id=payload.stocktake_id,
            differences=payload.differences,
            reason=payload.reason,
        ),
        _ctx(user, trace_id, x_idempotency_key),
    )
    return ok(request, result)


@router.post('/alerts/evaluate-on-stock-changed')
async def evaluate_alert_on_stock_changed(
    request: Request,
    payload: EvaluateAlertPayload,
    user: dict = Depends(get_user_context),
    trace_id: str = Depends(get_correlation_id),
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'alert.handle')
    result = await orchestrator.alert.evaluate_on_stock_changed(
        EvaluateAlertOnStockChangedCommand(product_id=payload.product_id),
        _ctx(user, trace_id, None),
    )
    return ok(request, result)


@router.get('/trace-chain')
async def query_trace_chain(
    request: Request,
    trace_id: str | None = None,
    business_ref: str | None = None,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'trace.view')
    result = await orchestrator.trace.query_chain(trace_id=trace_id, business_ref=business_ref)
    return ok(request, result)


@router.get('/analytics/dashboard')
async def dashboard(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    result = await orchestrator.analytics.dashboard()
    return ok(request, result)


@router.get('/async-effects')
async def list_async_effects(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'audit.view')
    rows = await orchestrator.workflow.stores.list_async_effects()
    return ok(request, {'total': len(rows), 'items': rows})
