from __future__ import annotations

from copy import deepcopy
from datetime import datetime, timezone
from typing import Any, Literal
from uuid import uuid4

from fastapi import APIRouter, Query, Request
from pydantic import BaseModel, Field

from app.shared.contract import ok, paged

router = APIRouter(prefix='/api/v1/frontend', tags=['frontend-compat'])

StockStatus = Literal['充足', '低库存', '需补货']
RecognitionStatus = Literal['success', 'warning', 'error']
StocktakeStatus = Literal['normal', 'loss', 'surplus']


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _fmt_ts(ts: datetime) -> str:
    return ts.strftime('%Y-%m-%d %H:%M:%S')


def _image(seed: str) -> str:
    return f'https://picsum.photos/seed/{seed}/320/320'


def _status_from_stock(value: int, low: int = 40, critical: int = 20) -> StockStatus:
    if value <= critical:
        return '需补货'
    if value <= low:
        return '低库存'
    return '充足'


def _new_material(
    mid: str,
    name: str,
    sku: str,
    category: str,
    stock_value: int,
    stock_unit: str,
    purchase: float,
    retail: float,
) -> dict[str, Any]:
    return {
        'id': mid,
        'name': name,
        'sku': sku,
        'category': category,
        'image': _image(mid),
        'colorHex': '#ab2c5d',
        'description': f'{name} material',
        'supplier': 'Default Supplier',
        'stockValue': stock_value,
        'stockUnit': stock_unit,
        'stockStatus': _status_from_stock(stock_value),
        'purchasePrice': purchase,
        'retailPrice': retail,
        'materialSpec': 'standard',
        'origin': 'CN',
        'weightSpec': f'1 {stock_unit}',
        'note': 'frontend-compatible seed data',
    }


STATE: dict[str, Any] = {
    'materials': [
        _new_material('mtr-0001', '牛奶棉', 'SKU-2024001', '毛线', 135, 'g', 8.9, 24.9),
        _new_material('mtr-0002', '拼豆豆子', 'SKU-2024002', '拼豆', 480, '盒', 2.2, 9.9),
        _new_material('mtr-0003', '花艺杆', 'SKU-2024003', '花艺', 34, '根', 3.0, 12.0),
        _new_material('mtr-0004', '花艺胶带', 'SKU-2024004', '工具', 17, '卷', 1.6, 8.0),
        _new_material('mtr-0005', '钩针', 'SKU-2024005', '配件', 22, '件', 3.6, 10.0),
    ],
    'recognition_records': [],
    'inventory_transactions': [],
    'alerts': [],
    'settings': {
        'low_stock_threshold': 40,
        'critical_stock_threshold': 20,
        'email_notice_enabled': True,
        'theme': 'default',
    },
    'operation_logs': [],
}


def _seed_records() -> None:
    if STATE['recognition_records']:
        return
    now = _utc_now()
    for idx, mat in enumerate(STATE['materials'], start=1):
        confidence = max(60.0, 98.5 - idx * 6.2)
        status: RecognitionStatus = 'success' if confidence >= 90 else ('warning' if confidence >= 72 else 'error')
        ts = now.replace(microsecond=0)
        STATE['recognition_records'].append(
            {
                'id': f'rec-{idx:04d}',
                'time': _fmt_ts(ts),
                'timestamp': int(ts.timestamp() * 1000),
                'image': mat['image'],
                'name': mat['name'],
                'sku': mat['sku'],
                'confidence': round(confidence, 1),
                'status': status,
                'operator': 'auto' if status == 'success' else 'manual',
                'quantity': 8 + idx * 3,
                'unit': mat['stockUnit'],
                'batch': f'RK-{ts.strftime("%Y%m%d")}-{idx:03d}',
                'processingSeconds': round(0.5 + idx * 0.12, 1),
            }
        )
    _refresh_alerts()


def _refresh_alerts() -> None:
    low = STATE['settings']['low_stock_threshold']
    critical = STATE['settings']['critical_stock_threshold']
    alerts: list[dict[str, Any]] = []
    for mat in STATE['materials']:
        status = _status_from_stock(mat['stockValue'], low, critical)
        mat['stockStatus'] = status
        if status == '充足':
            continue
        alerts.append(
            {
                'id': f'alert-{mat["id"]}',
                'name': mat['name'],
                'sku': mat['sku'],
                'category': mat['category'],
                'remainValue': mat['stockValue'],
                'remainUnit': mat['stockUnit'],
                'thresholdValue': critical if status == '需补货' else low,
                'thresholdUnit': mat['stockUnit'],
                'location': f'A-{mat["id"][-2:]}',
                'urgent': status == '需补货',
                'image': mat['image'],
                'status': 'open',
            }
        )
    STATE['alerts'] = alerts


def _monitoring_summary() -> dict[str, Any]:
    total_value = sum(x['stockValue'] * x['purchasePrice'] for x in STATE['materials'])
    urgent = len([x for x in STATE['alerts'] if x['urgent']])
    return {
        'materialCount': len(STATE['materials']),
        'totalInventoryValue': round(total_value),
        'turnoverRate': 3.2,
        'lowStockCount': len(STATE['alerts']),
        'urgentLowStockCount': urgent,
    }


def _category_distribution_percent() -> list[dict[str, Any]]:
    counts: dict[str, int] = {}
    for row in STATE['materials']:
        counts[row['category']] = counts.get(row['category'], 0) + 1
    total = len(STATE['materials']) or 1
    colors = ['#ab2c5d', '#feb300', '#ef6b44', '#e2e2e2', '#6f6f6f']
    return [
        {'name': name, 'value': count, 'color': colors[idx % len(colors)], 'percent': round(count * 100 / total, 1)}
        for idx, (name, count) in enumerate(counts.items())
    ]


def _history_summary() -> dict[str, Any]:
    rows = STATE['recognition_records']
    if not rows:
        return {'todayTotal': 0, 'successRate': 0.0, 'manualFixCount': 0, 'avgSeconds': 0.0}
    success = len([x for x in rows if x['status'] == 'success'])
    manual = len([x for x in rows if x['status'] != 'success'])
    avg = sum(x['processingSeconds'] for x in rows) / len(rows)
    return {
        'todayTotal': len(rows),
        'successRate': round(success * 100 / len(rows), 1),
        'manualFixCount': manual,
        'avgSeconds': round(avg, 1),
    }


def _record_txn(operation: Literal['inbound', 'outbound', 'stocktake_adjust'], items: list[dict[str, Any]], operator: str) -> dict[str, Any]:
    now = _utc_now()
    txn = {
        'id': f'txn-{uuid4().hex[:10]}',
        'time': _fmt_ts(now),
        'operation': operation,
        'operator': operator,
        'items': deepcopy(items),
    }
    STATE['inventory_transactions'].append(txn)
    STATE['operation_logs'].append(
        {
            'id': f'log-{uuid4().hex[:10]}',
            'time': _fmt_ts(now),
            'type': operation,
            'trace_id': f'trace-{uuid4().hex[:8]}',
            'payload': deepcopy(txn),
        }
    )
    return txn


class InboundItem(BaseModel):
    material_id: str
    quantity: int = Field(gt=0)


class OutboundItem(BaseModel):
    material_id: str
    quantity: int = Field(gt=0)


class InboundRequest(BaseModel):
    batch_code: str
    supplier: str
    operator: str
    note: str | None = None
    items: list[InboundItem] = Field(min_length=1)


class OutboundRequest(BaseModel):
    reason: str
    operator: str
    note: str | None = None
    items: list[OutboundItem] = Field(min_length=1)


class StocktakeDiff(BaseModel):
    material_id: str
    actual_count: int = Field(ge=0)


class StocktakeConfirmRequest(BaseModel):
    operator: str
    differences: list[StocktakeDiff] = Field(default_factory=list)


class SettingsPatchRequest(BaseModel):
    low_stock_threshold: int | None = Field(default=None, ge=1, le=5000)
    critical_stock_threshold: int | None = Field(default=None, ge=1, le=5000)
    email_notice_enabled: bool | None = None
    theme: str | None = None


@router.get('/boot')
async def frontend_boot(request: Request):
    _seed_records()
    return ok(
        request,
        {
            'monitoringSummary': _monitoring_summary(),
            'categoryDistributionPercent': _category_distribution_percent(),
            'lowStockAlerts': deepcopy(STATE['alerts']),
            'materials': deepcopy(STATE['materials']),
            'historySummary': _history_summary(),
            'recognitionRecords': deepcopy(STATE['recognition_records']),
            'settings': deepcopy(STATE['settings']),
        },
    )


@router.get('/monitoring')
async def frontend_monitoring(request: Request):
    _seed_records()
    trend = [{'label': f'D-{idx+1}', 'inbound': 20 + idx * 3, 'outbound': 14 + idx * 2, 'value': 8 + idx} for idx in range(14)]
    return ok(
        request,
        {
            'monitoringSummary': _monitoring_summary(),
            'categoryDistributionPercent': _category_distribution_percent(),
            'lowStockAlerts': deepcopy(STATE['alerts']),
            'trend14Days': trend,
        },
    )


@router.get('/materials')
async def frontend_materials(
    request: Request,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    keyword: str | None = None,
):
    _seed_records()
    rows = deepcopy(STATE['materials'])
    if keyword:
        text = keyword.lower()
        rows = [x for x in rows if text in x['name'].lower() or text in x['sku'].lower()]
    total = len(rows)
    start = (page - 1) * page_size
    return paged(request, rows[start : start + page_size], page, page_size, total)


@router.get('/history')
async def frontend_history(
    request: Request,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    keyword: str | None = None,
):
    _seed_records()
    rows = deepcopy(STATE['recognition_records'])
    if keyword:
        text = keyword.lower()
        rows = [x for x in rows if any(text in str(x[k]).lower() for k in ('name', 'sku', 'batch', 'time'))]
    total = len(rows)
    start = (page - 1) * page_size
    return ok(
        request,
        {
            'summary': _history_summary(),
            'page': page,
            'page_size': page_size,
            'total': total,
            'items': rows[start : start + page_size],
            'has_next': page * page_size < total,
        },
    )


@router.post('/inbound')
async def frontend_inbound(request: Request, payload: InboundRequest):
    from app.container import get_orchestrator
    from app.application.orchestration import UseCaseContext, CommitStockCommand
    from app.domain.models import StockOperationType
    import uuid

    app_instance = request.app
    container = getattr(app_instance, 'container', None)
    orchestrator = container.get('orchestrator') if container else None
    
    if orchestrator:
        ctx = UseCaseContext(
            trace_id=uuid.uuid4().hex,
            request_id=uuid.uuid4().hex,
            idempotency_key=uuid.uuid4().hex,
            operator_id=payload.operator,
            role_snapshot='admin'
        )
        items = [{'product_id': i.material_id, 'quantity': i.quantity} for i in payload.items]
        res = await orchestrator.inbound.commit(CommitStockCommand(
            operation=StockOperationType.INBOUND,
            items=items,
            reason=payload.note
        ), ctx)
        changed: list[dict[str, Any]] = []
        for i in items:
            mat = next((x for x in STATE['materials'] if x['id'] == i['product_id']), None)
            if mat:
                mat['stockValue'] += i['quantity']
                changed.append({'material_id': mat['id'], 'sku': mat['sku'], 'delta': i['quantity'], 'new_stock': mat['stockValue']})
        _refresh_alerts()
        return ok(request, {'batchCode': payload.batch_code, 'supplier': payload.supplier, 'updated': changed, 'transaction': res})
    else:
        changed: list[dict[str, Any]] = []
        for item in payload.items:
            mat = next((x for x in STATE['materials'] if x['id'] == item.material_id), None)
            if not mat:
                continue
            mat['stockValue'] += item.quantity
            changed.append({'material_id': mat['id'], 'sku': mat['sku'], 'delta': item.quantity, 'new_stock': mat['stockValue']})
        _refresh_alerts()
        txn = _record_txn('inbound', changed, payload.operator)
        return ok(request, {'batchCode': payload.batch_code, 'supplier': payload.supplier, 'updated': changed, 'transaction': txn})


@router.post('/outbound')
async def frontend_outbound(request: Request, payload: OutboundRequest):
    from app.container import get_orchestrator
    from app.application.orchestration import UseCaseContext, CommitStockCommand
    from app.domain.models import StockOperationType
    import uuid

    app_instance = request.app
    container = getattr(app_instance, 'container', None)
    orchestrator = container.get('orchestrator') if container else None
    
    if orchestrator:
        ctx = UseCaseContext(
            trace_id=uuid.uuid4().hex,
            request_id=uuid.uuid4().hex,
            idempotency_key=uuid.uuid4().hex,
            operator_id=payload.operator,
            role_snapshot='admin'
        )
        items = [{'product_id': i.material_id, 'quantity': i.quantity} for i in payload.items]
        res = await orchestrator.outbound.commit(CommitStockCommand(
            operation=StockOperationType.OUTBOUND,
            items=items,
            reason=payload.note
        ), ctx)
        changed: list[dict[str, Any]] = []
        for i in items:
            mat = next((x for x in STATE['materials'] if x['id'] == i['product_id']), None)
            if mat:
                actual = min(i['quantity'], mat['stockValue'])
                mat['stockValue'] -= actual
                changed.append({'material_id': mat['id'], 'sku': mat['sku'], 'delta': -actual, 'new_stock': mat['stockValue']})
        _refresh_alerts()
        return ok(request, {'reason': payload.reason, 'updated': changed, 'transaction': res})
    else:
        changed: list[dict[str, Any]] = []
        for item in payload.items:
            mat = next((x for x in STATE['materials'] if x['id'] == item.material_id), None)
            if not mat:
                continue
            actual = min(item.quantity, mat['stockValue'])
            mat['stockValue'] -= actual
            changed.append({'material_id': mat['id'], 'sku': mat['sku'], 'delta': -actual, 'new_stock': mat['stockValue']})
        _refresh_alerts()
        txn = _record_txn('outbound', changed, payload.operator)
        return ok(request, {'reason': payload.reason, 'updated': changed, 'transaction': txn})


@router.get('/alerts')
async def frontend_alerts(
    request: Request,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    _refresh_alerts()
    rows = deepcopy(STATE['alerts'])
    total = len(rows)
    start = (page - 1) * page_size
    return paged(request, rows[start : start + page_size], page, page_size, total)


@router.get('/stocktake')
async def frontend_stocktake(request: Request):
    _seed_records()
    rows: list[dict[str, Any]] = []
    for idx, mat in enumerate(STATE['materials'], start=1):
        sys_count = mat['stockValue']
        diff = [0, -2, 3, -1, 2][idx % 5]
        actual = max(0, sys_count + diff)
        status: StocktakeStatus = 'normal' if diff == 0 else ('loss' if diff < 0 else 'surplus')
        rows.append(
            {
                'id': mat['id'],
                'material_id': mat['id'],
                'name': mat['name'],
                'batch': f'SK-{idx:03d}',
                'sysCount': f'{sys_count}{mat["stockUnit"]}',
                'actualCount': f'{actual}{mat["stockUnit"]}',
                'actual_count': actual,
                'status': status,
                'statusText': f'{status} {abs(diff)}{mat["stockUnit"]}',
            }
        )
    diff_rows = len([x for x in rows if x['status'] != 'normal'])
    return ok(
        request,
        {
            'summary': {
                'owner': 'operator-1',
                'startTime': _fmt_ts(_utc_now()),
                'progress': 72,
                'diffRows': diff_rows,
            },
            'comparisons': rows,
        },
    )


@router.post('/stocktake/confirm-differences')
async def frontend_stocktake_confirm(request: Request, payload: StocktakeConfirmRequest):
    changed: list[dict[str, Any]] = []
    for diff in payload.differences:
        mat = next((x for x in STATE['materials'] if x['id'] == diff.material_id), None)
        if not mat:
            continue
        delta = diff.actual_count - mat['stockValue']
        mat['stockValue'] = diff.actual_count
        changed.append({'material_id': mat['id'], 'sku': mat['sku'], 'delta': delta, 'new_stock': mat['stockValue']})
    _refresh_alerts()
    txn = _record_txn('stocktake_adjust', changed, payload.operator)
    return ok(request, {'updated': changed, 'transaction': txn})


@router.get('/settings')
async def frontend_settings(request: Request):
    return ok(request, deepcopy(STATE['settings']))


@router.patch('/settings')
async def frontend_patch_settings(request: Request, payload: SettingsPatchRequest):
    before = deepcopy(STATE['settings'])
    update = payload.model_dump(exclude_unset=True)
    if update:
        STATE['settings'].update(update)
    if STATE['settings']['critical_stock_threshold'] > STATE['settings']['low_stock_threshold']:
        STATE['settings']['critical_stock_threshold'] = STATE['settings']['low_stock_threshold']
    _refresh_alerts()
    _record_txn('stocktake_adjust', [], 'settings')
    return ok(request, {'before': before, 'after': deepcopy(STATE['settings'])})


@router.get('/trace')
async def frontend_trace(request: Request):
    return ok(
        request,
        {
            'recognitionRecords': deepcopy(STATE['recognition_records']),
            'inventoryTransactions': deepcopy(STATE['inventory_transactions']),
            'alerts': deepcopy(STATE['alerts']),
            'operationLogs': deepcopy(STATE['operation_logs']),
        },
    )
