from dataclasses import asdict
from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Header, HTTPException, Query, Request, UploadFile
from pydantic import BaseModel, Field, HttpUrl

from app.api.deps import enforce_permission, get_correlation_id, get_user_context, require_role
from app.application.workflows import RecognitionWorkflowService
from app.container import get_orchestrator, get_service
from app.domain.models import ConfirmationDecision, StockOperationType, StocktakeStatus
from app.shared.contract import ErrorCodes, ok, paged

router = APIRouter(prefix='/api/v1', tags=['v1'])


class LoginRequest(BaseModel):
    username: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class UpsertProductRequest(BaseModel):
    product_id: str
    name: str
    category_id: str
    aliases: list[str] = Field(default_factory=list)


class CreateTaskRequest(BaseModel):
    source_type: str = Field(pattern='^(image_single|image_batch|video_file|camera_stream|external_feed)$')
    scenario: str = Field(pattern='^(inbound|outbound|stocktake)$')
    media_ref: str | None = None
    camera_id: str | None = None
    capture_time: str | None = None
    snapshot_ref: str | None = None
    callback_url: HttpUrl | None = None


class ConfirmPayload(BaseModel):
    operation: StockOperationType
    notes: str | None = None


class CorrectPayload(BaseModel):
    product_id: str
    label: str
    quantity: int = Field(gt=0)
    reason: str | None = None


class StockOperationItem(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)


class StockOperationPayload(BaseModel):
    items: list[StockOperationItem] = Field(min_length=1)
    source_ref: str | None = None
    reason: str | None = None


class StocktakeCreatePayload(BaseModel):
    scope: str


class StocktakeConfirmPayload(BaseModel):
    differences: list[StockOperationItem]
    reason: str | None = None


class AlertActionPayload(BaseModel):
    reason: str | None = None


class SettingPatchPayload(BaseModel):
    value: str
    reason: str | None = None


class ExportTaskPayload(BaseModel):
    report_type: str = Field(pattern='^(inventory|alerts|recognition|stocktake|audit|dashboard)$')
    filters: dict = Field(default_factory=dict)


def _paginate(rows: list, page: int, page_size: int):
    total = len(rows)
    start = (page - 1) * page_size
    end = start + page_size
    return rows[start:end], total


@router.post('/auth/login')
async def login(request: Request, payload: LoginRequest):
    if not payload.username or not payload.password:
        raise HTTPException(status_code=401, detail={'code': ErrorCodes.AUTH_001, 'message': 'invalid credentials'})
    data = {
        'access_token': f'token-{payload.username}',
        'refresh_token': f'refresh-{payload.username}',
        'expires_at': datetime.now(timezone.utc).isoformat(),
        'role': 'admin' if payload.username == 'admin' else 'operator',
    }
    return ok(request, data)


@router.post('/auth/refresh')
async def refresh_token(request: Request, payload: RefreshRequest):
    if not payload.refresh_token.startswith('refresh-'):
        raise HTTPException(status_code=401, detail={'code': ErrorCodes.AUTH_001, 'message': 'invalid refresh token'})
    return ok(request, {'access_token': f'token-{payload.refresh_token[8:]}', 'expires_at': datetime.now(timezone.utc).isoformat()})


@router.get('/auth/me')
async def me(request: Request, user: dict = Depends(get_user_context)):
    require_role(user, {'admin', 'operator', 'viewer'})
    return ok(request, user)


@router.get('/roles')
async def list_roles(request: Request, user: dict = Depends(get_user_context), page: int = 1, page_size: int = 20):
    require_role(user, {'admin'})
    await enforce_permission(request, user, 'iam.role.manage')
    rows = [{'name': 'admin'}, {'name': 'operator'}, {'name': 'viewer'}]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/permissions')
async def list_permissions(request: Request, user: dict = Depends(get_user_context), page: int = 1, page_size: int = 20):
    require_role(user, {'admin'})
    await enforce_permission(request, user, 'iam.role.manage')
    rows = [
        {'code': 'stock.inbound.commit'},
        {'code': 'stock.outbound.commit'},
        {'code': 'recognition.confirm'},
        {'code': 'recognition.correct'},
    ]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/products')
async def list_products(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, keyword: str | None = None):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.result.view')
    rows = [asdict(x) for x in await service.stores.list_products()]
    if keyword:
        rows = [x for x in rows if keyword.lower() in x['name'].lower()]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.post('/products')
async def create_product(request: Request, payload: UpsertProductRequest, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'product.create')
    row = await service.create_or_update_product(payload.product_id, payload.name, payload.category_id, payload.aliases)
    return ok(request, row)


@router.get('/products/{product_id}')
async def get_product(request: Request, product_id: str, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator', 'viewer'})
    row = await service.stores.find_product(product_id)
    if row is None:
        raise HTTPException(status_code=404, detail={'code': ErrorCodes.RES_404, 'message': 'product not found'})
    return ok(request, asdict(row))


@router.patch('/products/{product_id}')
async def patch_product(request: Request, product_id: str, payload: UpsertProductRequest, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'product.create')
    row = await service.create_or_update_product(product_id, payload.name, payload.category_id, payload.aliases)
    return ok(request, row)


@router.get('/categories')
async def list_categories(request: Request, user: dict = Depends(get_user_context), page: int = 1, page_size: int = 20):
    require_role(user, {'admin', 'operator', 'viewer'})
    rows = [{'category_id': 'CAT-FOOD', 'name': 'Food'}, {'category_id': 'CAT-DAIRY', 'name': 'Dairy'}]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.post('/categories')
async def create_category(request: Request, user: dict = Depends(get_user_context)):
    require_role(user, {'admin'})
    return ok(request, {'created': True})


@router.post('/recognition-tasks/uploads')
async def upload_recognition_input(request: Request, file: UploadFile = File(...), source_type: str = 'image', scenario: str = 'inbound', user: dict = Depends(get_user_context)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.task.create')
    if source_type not in {'image', 'video'}:
        raise HTTPException(status_code=400, detail={'code': ErrorCodes.REQ_001, 'message': 'invalid source_type'})
    return ok(request, {'upload_ref': f'upload://{file.filename}', 'source_type': source_type, 'scenario': scenario})


@router.post('/recognition-tasks')
async def create_recognition_task(request: Request, payload: CreateTaskRequest, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.task.create', idempotency_key=x_idempotency_key)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    source_uri = payload.media_ref or payload.snapshot_ref or f'camera://{payload.camera_id}'
    if not source_uri:
        raise HTTPException(status_code=400, detail={'code': ErrorCodes.REQ_001, 'message': 'media_ref or snapshot_ref required'})
    task = await service.create_recognition_task(
        source_uri,
        user['user_id'],
        user['role'],
        correlation_id,
        x_idempotency_key,
        source_type=payload.source_type,
        scenario=payload.scenario,
        capture_time=payload.capture_time,
    )
    return ok(request, task)


@router.post('/recognition-tasks/{task_id}/callbacks')
async def recognition_callback(
    request: Request,
    task_id: str,
    payload: dict,
    user: dict = Depends(get_user_context),
    correlation_id: str = Depends(get_correlation_id),
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.task.create')
    result = await service.receive_recognition_callback(task_id, payload, correlation_id, user['user_id'], user['role'])
    return ok(request, result)


@router.post('/recognition-tasks/{task_id}/cancel')
async def cancel_recognition_task(
    request: Request,
    task_id: str,
    user: dict = Depends(get_user_context),
    correlation_id: str = Depends(get_correlation_id),
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.task.create')
    result = await service.cancel_recognition_task(task_id, correlation_id, user['user_id'], user['role'])
    return ok(request, result)


@router.get('/recognition-tasks/{task_id}/pending-confirmations')
async def list_pending_confirmations(
    request: Request,
    task_id: str,
    user: dict = Depends(get_user_context),
    service: RecognitionWorkflowService = Depends(get_service),
    page: int = 1,
    page_size: int = 20,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.result.view')
    rows = await service.list_pending_confirmation_items(task_id)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/recognition-tasks/{task_id}')
async def get_recognition_task(request: Request, task_id: str, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.result.view')
    task = await service.get_task(task_id)
    return ok(request, task)


@router.get('/recognition-tasks')
async def list_recognition_tasks(
    request: Request,
    user: dict = Depends(get_user_context),
    service: RecognitionWorkflowService = Depends(get_service),
    page: int = 1,
    page_size: int = 20,
    status: str | None = None,
    scenario: str | None = None,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.result.view')
    rows = [asdict(x) for x in await service.stores.list_tasks()]
    if status:
        rows = [x for x in rows if x['status'] == status]
    if scenario:
        rows = [x for x in rows if x.get('business_mode') == scenario]
    rows = sorted(rows, key=lambda x: x.get('created_at') or '', reverse=True)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/recognition-tasks/{task_id}/results')
async def get_recognition_results(request: Request, task_id: str, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, confidence_min: float | None = None, confidence_max: float | None = None):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.result.view')
    rows = await service.get_task_results(task_id, confidence_min=confidence_min, confidence_max=confidence_max)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.post('/recognition-confirmations/{result_id}/confirm')
async def confirm_result(request: Request, result_id: str, payload: ConfirmPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'recognition.result.confirm', idempotency_key=x_idempotency_key)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    task = await service.stores.find_task_by_result_id(result_id)
    if task is None:
        raise HTTPException(status_code=404, detail={'code': ErrorCodes.RES_404, 'message': 'result not found'})
    confirmation = await service.confirm_recognition(
        task_id=task.id,
        decision=ConfirmationDecision.MANUAL_APPROVED if payload.operation else ConfirmationDecision.REJECTED,
        operation=payload.operation,
        notes=payload.notes,
        idempotency_key=x_idempotency_key,
        user_id=user['user_id'],
        role=user['role'],
        correlation_id=correlation_id,
    )
    return ok(request, {'confirmation_id': confirmation['id'], 'confirmation_status': confirmation['status'], 'operation_draft': confirmation['commands']})


@router.post('/recognition-confirmations/{result_id}/correct')
async def correct_result(request: Request, result_id: str, payload: CorrectPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(
        request,
        user,
        'recognition.result.correct',
        idempotency_key=x_idempotency_key,
        reason=payload.reason,
        require_second_confirmation=True,
    )
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    task = await service.stores.find_task_by_result_id(result_id)
    if task is None:
        raise HTTPException(status_code=404, detail={'code': ErrorCodes.RES_404, 'message': 'result not found'})
    corrected = await service.correct_recognition_items(
        task_id=task.id,
        corrected_items=[payload.model_dump()],
        user_id=user['user_id'],
        role=user['role'],
        correlation_id=correlation_id,
        idempotency_key=x_idempotency_key,
    )
    return ok(request, corrected)


@router.post('/stock-operations/inbound')
async def commit_inbound(request: Request, payload: StockOperationPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stock.inbound.commit', idempotency_key=x_idempotency_key, reason=payload.reason)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    result = await service.commit_stock_operation(StockOperationType.INBOUND, [x.model_dump() for x in payload.items], payload.reason, user['user_id'], user['role'], correlation_id, x_idempotency_key)
    return ok(request, result)


@router.post('/stock-operations/outbound')
async def commit_outbound(request: Request, payload: StockOperationPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stock.outbound.commit', idempotency_key=x_idempotency_key, reason=payload.reason)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    result = await service.commit_stock_operation(StockOperationType.OUTBOUND, [x.model_dump() for x in payload.items], payload.reason, user['user_id'], user['role'], correlation_id, x_idempotency_key)
    return ok(request, result)


@router.post('/stocktakes')
async def create_stocktake(request: Request, payload: StocktakeCreatePayload, user: dict = Depends(get_user_context)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stocktake.create')
    return ok(request, {'stocktake_id': str(uuid4()), 'status': StocktakeStatus.CREATED.value, 'scope': payload.scope})


@router.post('/stocktakes/{stocktake_id}/confirm-differences')
async def confirm_stocktake_diffs(request: Request, stocktake_id: str, payload: StocktakeConfirmPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'stocktake.diff.confirm', idempotency_key=x_idempotency_key, reason=payload.reason)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    result = await service.commit_stock_operation(StockOperationType.STOCKTAKE_ADJUST, [x.model_dump() for x in payload.differences], payload.reason, user['user_id'], user['role'], correlation_id, x_idempotency_key)
    return ok(request, {'stocktake_id': stocktake_id, **result})


@router.get('/inventories')
async def list_inventories(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, product_id: str | None = None, stock_lt: int | None = None, stock_gt: int | None = None):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'inventory.view')
    rows = [asdict(x) for x in await service.stores.list_inventories()]
    if product_id:
        rows = [x for x in rows if x['product_id'] == product_id]
    if stock_lt is not None:
        rows = [x for x in rows if x['on_hand'] < stock_lt]
    if stock_gt is not None:
        rows = [x for x in rows if x['on_hand'] > stock_gt]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/inventories/{product_id}')
async def get_inventory(request: Request, product_id: str, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator', 'viewer'})
    row = await service.get_inventory(product_id)
    return ok(request, row)


@router.get('/inventory-transactions')
async def list_transactions(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, product_id: str | None = None, operation_type: str | None = None):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'inventory.transaction.view')
    rows = [asdict(x) for x in await service.stores.list_transactions()]
    if product_id:
        rows = [x for x in rows if x['product_id'] == product_id]
    if operation_type:
        rows = [x for x in rows if x['operation'] == operation_type]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/alerts')
async def list_alerts(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, status: str | None = None, product_id: str | None = None):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'alert.view')
    rows = [asdict(x) for x in await service.stores.list_alerts()]
    if status:
        rows = [x for x in rows if x['status'] == status]
    if product_id:
        rows = [x for x in rows if x['product_id'] == product_id]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.post('/alerts/{alert_id}/acknowledge')
async def acknowledge_alert(request: Request, alert_id: str, payload: AlertActionPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'alert.handle', idempotency_key=x_idempotency_key, reason=payload.reason, require_second_confirmation=True)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    result = await service.handle_alert(alert_id, 'acknowledge', payload.reason, user['user_id'], user['role'], correlation_id, x_idempotency_key)
    return ok(request, result)


@router.post('/alerts/{alert_id}/resolve')
async def resolve_alert(request: Request, alert_id: str, payload: AlertActionPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'alert.handle', idempotency_key=x_idempotency_key, reason=payload.reason, require_second_confirmation=True)
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    result = await service.handle_alert(alert_id, 'resolve', payload.reason, user['user_id'], user['role'], correlation_id, x_idempotency_key)
    return ok(request, result)


@router.get('/audit-logs')
async def list_audit_logs(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service), page: int = 1, page_size: int = 20, trace_id: str | None = None, operator_id: str | None = None):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'audit.view')
    rows = [asdict(x) for x in await service.stores.query_audit_logs(correlation_id=trace_id, actor_id=operator_id)]
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/traces/{trace_id}')
async def get_trace(request: Request, trace_id: str, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'trace.view_sensitive')
    logs = await service.stores.query_audit_logs(correlation_id=trace_id)
    tx = [asdict(x) for x in await service.stores.list_transactions() if x.correlation_id == trace_id]
    return ok(request, {'trace_id': trace_id, 'audit_logs': [asdict(x) for x in logs], 'inventory_transactions': tx})


@router.get('/analytics/dashboard')
async def analytics_dashboard(request: Request, user: dict = Depends(get_user_context), orchestrator=Depends(get_orchestrator)):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    return ok(request, await orchestrator.analytics.dashboard())


@router.get('/analytics/inventory-trend')
async def analytics_inventory_trend(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    granularity: str = Query(default='day', pattern='^(day|week|month)$'),
    period: int = Query(default=7, ge=1, le=90),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    rows = await orchestrator.analytics.inventory_trend(granularity=granularity, period=period)
    return ok(request, {'granularity': granularity, 'period': period, 'series': rows})


@router.get('/analytics/recognition-quality')
async def analytics_recognition_quality(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    low_confidence_threshold: float = Query(default=0.8, ge=0, le=1),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.model.metrics.view')
    data = await orchestrator.analytics.recognition_quality(low_confidence_threshold=low_confidence_threshold)
    return ok(request, data)


@router.get('/analytics/inventory-overview')
async def analytics_inventory_overview(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
    product_id: str | None = None,
    category_id: str | None = None,
    stock_lt: int | None = None,
    stock_gt: int | None = None,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'inventory.view')
    rows = await orchestrator.analytics.inventory_overview(
        product_id=product_id,
        category_id=category_id,
        stock_lt=stock_lt,
        stock_gt=stock_gt,
    )
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/inventory-distribution')
async def analytics_inventory_distribution(request: Request, user: dict = Depends(get_user_context), orchestrator=Depends(get_orchestrator)):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    return ok(request, await orchestrator.analytics.inventory_distribution())


@router.get('/analytics/low-stock')
async def analytics_low_stock(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'inventory.view')
    rows = await orchestrator.analytics.low_stock_items()
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/alert-ranking')
async def analytics_alert_ranking(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'alert.view')
    rows = await orchestrator.analytics.alert_ranking()
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/recognition-corrections')
async def analytics_recognition_corrections(request: Request, user: dict = Depends(get_user_context), orchestrator=Depends(get_orchestrator)):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'recognition.model.metrics.view')
    return ok(request, await orchestrator.analytics.recognition_correction_stats())


@router.get('/analytics/stocktake-diff')
async def analytics_stocktake_diff(request: Request, user: dict = Depends(get_user_context), orchestrator=Depends(get_orchestrator)):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    return ok(request, await orchestrator.analytics.stocktake_diff_stats())


@router.get('/analytics/operator-activity')
async def analytics_operator_activity(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
    days: int = Query(default=7, ge=1, le=90),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'audit.view')
    rows = await orchestrator.analytics.operator_activity(days=days)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/trace-completeness')
async def analytics_trace_completeness(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
    trace_id: str | None = None,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'trace.view')
    rows = await orchestrator.analytics.trace_completeness(trace_id=trace_id)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/replenishment-suggestions')
async def analytics_replenishment_suggestions(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
    demand_window_days: int = Query(default=7, ge=1, le=90),
    lead_time_days: int = Query(default=3, ge=1, le=30),
    safety_stock: int | None = Query(default=None, ge=0, le=5000),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.replenishment.view')
    rows = await orchestrator.analytics.replenishment_suggestions(
        demand_window_days=demand_window_days,
        lead_time_days=lead_time_days,
        safety_stock=safety_stock,
    )
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/analytics/anomalies')
async def analytics_anomalies(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
    z_threshold: float = Query(default=2.0, ge=1.0, le=5.0),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.view')
    rows = await orchestrator.analytics.anomaly_analysis(z_threshold=z_threshold)
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.post('/reports/export-tasks')
async def create_report_export_task(
    request: Request,
    payload: ExportTaskPayload,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
):
    require_role(user, {'admin', 'operator'})
    await enforce_permission(request, user, 'analytics.report.export')
    task = await orchestrator.analytics.create_export_task(
        report_type=payload.report_type,
        filters=payload.filters,
        requested_by=user['user_id'],
    )
    return ok(request, task)


@router.get('/reports/export-tasks')
async def list_report_export_tasks(
    request: Request,
    user: dict = Depends(get_user_context),
    orchestrator=Depends(get_orchestrator),
    page: int = 1,
    page_size: int = 20,
):
    require_role(user, {'admin', 'operator', 'viewer'})
    await enforce_permission(request, user, 'analytics.report.view')
    rows = await orchestrator.analytics.list_export_tasks()
    items, total = _paginate(rows, page, page_size)
    return paged(request, items, page, page_size, total)


@router.get('/system-settings')
async def get_system_settings(request: Request, user: dict = Depends(get_user_context), service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin'})
    await enforce_permission(request, user, 'system.config.manage')
    data = {
        'default_low_stock_threshold': service.stores.settings.get('default_low_stock_threshold', None).value if service.stores.settings.get('default_low_stock_threshold') else '5',
        'recover_stock_threshold': service.stores.settings.get('recover_stock_threshold', None).value if service.stores.settings.get('recover_stock_threshold') else '5',
        'auto_confirm_threshold': service.stores.settings.get('auto_confirm_threshold', None).value if service.stores.settings.get('auto_confirm_threshold') else '0.9',
        'manual_review_threshold': service.stores.settings.get('manual_review_threshold', None).value if service.stores.settings.get('manual_review_threshold') else '0.8',
    }
    return ok(request, data)


@router.patch('/system-settings/{setting_key}')
async def patch_system_settings(request: Request, setting_key: str, payload: SettingPatchPayload, user: dict = Depends(get_user_context), correlation_id: str = Depends(get_correlation_id), x_idempotency_key: Annotated[str | None, Header()] = None, service: RecognitionWorkflowService = Depends(get_service)):
    require_role(user, {'admin'})
    await enforce_permission(
        request,
        user,
        'system.threshold.update',
        idempotency_key=x_idempotency_key,
        reason=payload.reason,
        require_second_confirmation=True,
    )
    if not x_idempotency_key:
        raise HTTPException(status_code=409, detail={'code': ErrorCodes.IDEMP_409, 'message': 'Idempotency-Key required'})
    if setting_key not in {'default_low_stock_threshold', 'recover_stock_threshold', 'auto_confirm_threshold', 'manual_review_threshold'}:
        raise HTTPException(status_code=400, detail={'code': ErrorCodes.REQ_001, 'message': 'invalid setting_key'})
    existing = await service.stores.get_idempotent_result(x_idempotency_key)
    if existing is not None:
        return ok(request, existing)
    from app.domain.models import SystemSetting

    old = service.stores.settings.get(setting_key).value if service.stores.settings.get(setting_key) else None
    service.stores.settings[setting_key] = SystemSetting(key=setting_key, value=payload.value, updated_at=datetime.now(timezone.utc).isoformat())
    result = {'setting_key': setting_key, 'old_value': old, 'new_value': payload.value, 'reason': payload.reason}
    await service.stores.mark_idempotency(x_idempotency_key, result)
    await service.stores.save_audit_log(
        __import__('app.domain.models', fromlist=['AuditLog']).AuditLog(
            id=str(uuid4()),
            action='system.setting.patch',
            actor_id=user['user_id'],
            role=user['role'],
            correlation_id=correlation_id,
            detail=result,
            created_at=datetime.now(timezone.utc).isoformat(),
        )
    )
    return ok(request, result)
