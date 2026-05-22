from __future__ import annotations

import base64
import binascii
from dataclasses import asdict
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path
import tempfile
from typing import Any, Literal
from uuid import uuid4
from urllib.parse import quote, unquote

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


def _save_snapshot_data_url(data_url: str) -> str | None:
    if not data_url.startswith('data:image/'):
        return None
    try:
        header, encoded = data_url.split(',', 1)
        ext = 'jpg'
        if 'png' in header:
            ext = 'png'
        elif 'webp' in header:
            ext = 'webp'
        snapshot_dir = Path(tempfile.gettempdir()) / 'visionstock-camera'
        snapshot_dir.mkdir(parents=True, exist_ok=True)
        snapshot_path = snapshot_dir / f'camera-{uuid4().hex}.{ext}'
        snapshot_path.write_bytes(base64.b64decode(encoded, validate=True))
        return str(snapshot_path)
    except (ValueError, binascii.Error, OSError):
        return None


def _image(name: str) -> str:
    return f'/materials/{quote(name)}.jpg'


def _status_from_stock(value: int, low: int = 40, critical: int = 20) -> StockStatus:
    if value <= critical:
        return '需补货'
    if value <= low:
        return '低库存'
    return '充足'


MATERIAL_NAMES = [
    '不织布',
    '冰条线',
    '卡头平口袋',
    '带线器',
    '扭扭棒',
    '扭扭棒直板夹',
    '拼豆板',
    '拼豆熨烫布',
    '拼豆熨烫机',
    '拼豆盘',
    '拼豆豆子',
    '拼豆针',
    '棒针',
    '热熔枪',
    '牛奶棉',
    '石膏花芯',
    '立豆盘',
    '翘头剪刀',
    '背胶磁铁',
    '花艺杆',
    '花艺胶带',
    '记号扣',
    '边夹',
    '透色星星挂件',
    '钩针',
]

COLOR_POOL = ['#EF6B44', '#AB2C5D', '#FEB300', '#FFB7C5', '#6FB1FF', '#7BC67B', '#C98EEA', '#7F8C8D']
SUPPLIERS = ['雅织工坊', '苏澜材料中心', '云边手作供应社', '星尘配件实验室']
ORIGINS = ['江苏 苏州', '浙江 杭州', '广东 深圳', '上海 青浦']


def _infer_category(name: str) -> str:
    if '线' in name or '棉' in name:
        return '毛线'
    if '拼豆' in name or '立豆' in name:
        return '拼豆'
    if '花艺' in name or '石膏花芯' in name or '扭扭棒' in name:
        return '花艺'
    if '剪刀' in name or '枪' in name or '针' in name or '带线器' in name:
        return '工具'
    return '配件'


def _build_description(name: str, category: str) -> str:
    if category == '毛线':
        return f'{name} 适合钩织、编织和软装饰品制作，强调触感和色泽稳定性。'
    if category == '拼豆':
        return f'{name} 用于拼豆造型、热熔定型和图案组合，适合高频入库与快速识别。'
    if category == '花艺':
        return f'{name} 主要服务花艺造型、骨架定型和创意装饰，通常与辅材组合使用。'
    if category == '工具':
        return f'{name} 负责切割、固定、压制或辅助定位，影响现场作业效率。'
    return f'{name} 常用于包装、连接、点缀和成品收纳，是工作台高频消耗型辅材。'


UNIT_MAP: dict[str, str] = {
    '不织布': '包',
    '冰条线': '个',
    '卡头平口袋': '套',
    '带线器': '个',
    '扭扭棒': '把',
    '扭扭棒直板夹': '把',
    '拼豆板': '张',
    '拼豆熨烫布': '张',
    '拼豆熨烫机': '台',
    '拼豆盘': '个',
    '拼豆豆子': '颗',
    '拼豆针': '支',
    '棒针': '根',
    '热熔枪': '把',
    '牛奶棉': '坨',
    '石膏花芯': '捆',
    '立豆盘': '个',
    '翘头剪刀': '把',
    '背胶磁铁': '个',
    '花艺杆': '根',
    '花艺胶带': '卷',
    '记号扣': '个',
    '边夹': '个',
    '透色星星挂件': '个',
    '钩针': '支',
}


def _build_stock(index: int, category: str, name: str) -> tuple[int, str]:
    unit = UNIT_MAP.get(name, '个')
    if category == '毛线':
        return 40 + ((index * 11) % 160), unit
    if category == '拼豆':
        return 200 + ((index * 97) % 1500), unit
    if category == '花艺':
        return 12 + ((index * 3) % 80), unit
    if category == '工具':
        return 2 + ((index * 2) % 25), unit
    return 20 + ((index * 5) % 200), unit


def _build_spec(category: str) -> tuple[str, str]:
    if category == '毛线':
        return '100% 棉', '50g/卷'
    if category == '拼豆':
        return '食品级塑料', '2.6mm'
    if category == '花艺':
        return '复合纤维', '标准装'
    if category == '工具':
        return '高碳钢/工程塑料', '单件'
    return '混合辅材', '标准规格'


def _build_location(index: int) -> str:
    return f'{chr(65 + (index % 4))}-{str((index % 12) + 1).zfill(2)}'


def _new_material(index: int, name: str) -> dict[str, Any]:
    category = _infer_category(name)
    stock_value, stock_unit = _build_stock(index, category, name)
    material_spec, weight_spec = _build_spec(category)
    return {
        'id': f'mtr-{str(index + 1).zfill(4)}',
        'name': name,
        'sku': f'SKU-{2024001 + index}',
        'category': category,
        'image': _image(name),
        'colorHex': COLOR_POOL[index % len(COLOR_POOL)],
        'description': _build_description(name, category),
        'supplier': SUPPLIERS[index % len(SUPPLIERS)],
        'stockValue': stock_value,
        'stockUnit': stock_unit,
        'stockStatus': _status_from_stock(stock_value),
        'purchasePrice': round(6 + ((index * 2.17) % 38), 2),
        'retailPrice': round(18 + ((index * 3.61) % 72), 2),
        'materialSpec': material_spec,
        'origin': ORIGINS[index % len(ORIGINS)],
        'weightSpec': weight_spec,
        'note': f'{name} 建议单批次使用，避免不同批次出现轻微色差或规格偏差。',
        'location': _build_location(index),
    }


STATE: dict[str, Any] = {
    'materials': [_new_material(index, name) for index, name in enumerate(MATERIAL_NAMES)],
    'recognition_records': [],
    'inventory_transactions': [],
    'alerts': [],
    'recognition_live': {
        'sourceImage': None,
        'scenario': 'recognition',
        'detectionBoxes': [],
        'recognitionPool': [],
        'timelineItems': [],
        'lastTaskId': None,
        'modelName': None,
        'modelVersion': None,
        'fallback': False,
    },
    'settings': {
        'low_stock_threshold': 40,
        'critical_stock_threshold': 20,
        'email_notice_enabled': True,
        'theme': 'default',
    },
    'operation_logs': [],
}


def _repo_root() -> Path:
    return Path(__file__).resolve().parents[4]


def _materials_root() -> Path:
    return _repo_root() / 'Frontend' / 'public' / 'materials'


def _normalize_text(value: str | None) -> str:
    if not value:
        return ''
    cleaned = unquote(str(value)).replace('\\', '/')
    cleaned = cleaned.split('/')[-1]
    cleaned = cleaned.removesuffix('.jpg').removesuffix('.jpeg').removesuffix('.png')
    return cleaned.strip().lower()


def _find_material(*keys: str | None) -> dict[str, Any] | None:
    normalized_keys = [key for key in (_normalize_text(x) for x in keys) if key]
    if not normalized_keys:
        return None

    for key in normalized_keys:
        for material in STATE['materials']:
            if key == _normalize_text(material['id']) or key == _normalize_text(material['sku']) or key == _normalize_text(material['name']):
                return material

    for key in normalized_keys:
        for material in STATE['materials']:
            material_name = _normalize_text(material['name'])
            if material_name in key or key in material_name:
                return material

    return None


def _resolve_material_source(material: dict[str, Any] | None) -> str:
    if not material:
        return str(_materials_root())
    for suffix in ('.jpg', '.jpeg', '.png'):
        candidate = _materials_root() / f'{material["name"]}{suffix}'
        if candidate.exists():
            return str(candidate)
    return material['image']


def _status_from_confidence(confidence: float) -> RecognitionStatus:
    if confidence >= 90:
        return 'success'
    if confidence >= 72:
        return 'warning'
    return 'error'


def _tone_from_status(status: RecognitionStatus) -> tuple[str, str]:
    if status == 'success':
        return 'bg-tertiary', 'text-tertiary'
    if status == 'warning':
        return 'bg-primary', 'text-primary'
    return 'bg-rose-500', 'text-rose-500'


def _record_from_result(item, scenario: str, source_image: str | None = None) -> dict[str, Any]:
    material = _find_material(item.label, item.raw_class, item.product_id, source_image)
    timestamp = item.source_timestamp or item.captured_at or _utc_now().isoformat()
    ts = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
    confidence = round(item.confidence.value * 100, 1)
    status = _status_from_confidence(confidence)

    image = source_image or (material['image'] if material else _image(item.label))
    name = material['name'] if material else item.label
    sku = material['sku'] if material else item.product_id
    unit = material['stockUnit'] if material else item.quantity.unit
    batch = f'RK-{ts.strftime("%Y%m%d")}-{uuid4().hex[:4].upper()}'

    return {
        'id': f'rec-{uuid4().hex[:10]}',
        'time': _fmt_ts(ts),
        'timestamp': int(ts.timestamp() * 1000),
        'image': image,
        'name': name,
        'sku': sku,
        'confidence': confidence,
        'status': status,
        'operator': 'auto' if status == 'success' else 'manual',
        'quantity': item.quantity.amount,
        'unit': unit,
        'batch': batch,
        'processingSeconds': round(max(0.1, item.inference_time_ms / 1000), 1),
        'scenario': scenario,
        'bbox': list(item.bbox) if item.bbox else None,
    }


def _box_from_record(row: dict[str, Any], index: int) -> dict[str, Any]:
    bbox = row.get('bbox') or [0.16 + index * 0.03, 0.12 + index * 0.04, 0.78, 0.78]
    x1, y1, x2, y2 = bbox
    _, text_color = _tone_from_status(row['status'])
    return {
        'name': row['name'],
        'confidence': f'{row["confidence"]:.1f}%',
        'top': f'{y1 * 100:.1f}%',
        'left': f'{x1 * 100:.1f}%',
        'width': f'{max(8.0, (x2 - x1) * 100):.1f}%',
        'height': f'{max(8.0, (y2 - y1) * 100):.1f}%',
        'color': '#ab2c5d' if row['status'] == 'success' else ('#ef6b44' if row['status'] == 'warning' else '#e11d48'),
        'labelTextClass': 'text-white',
        'align': 'left',
        'textColor': text_color,
    }


def _rebuild_live_state(records: list[dict[str, Any]] | None = None, *, source_image: str | None = None, scenario: str | None = None, task_id: str | None = None, model_name: str | None = None, model_version: str | None = None, fallback: bool | None = None) -> None:
    rows = records if records is not None else [row for row in STATE['recognition_records'] if row.get('pool_status', 'pending') == 'pending'][:6]
    pool: list[dict[str, Any]] = []
    grouped: dict[str, dict[str, Any]] = {}
    for row in rows:
        key = row['sku']
        if key not in grouped:
            _, text_color = _tone_from_status(row['status'])
            grouped[key] = {
                'name': row['name'],
                'sku': row['sku'],
                'quantity': str(row['quantity']),
                'confidence': f'{row["confidence"]:.1f}%',
                'color': text_color,
                'image': row['image'],
                'recordId': row['id'],
            }
        else:
            grouped[key]['quantity'] = str(int(grouped[key]['quantity']) + int(row['quantity']))
            grouped[key]['confidence'] = max(grouped[key]['confidence'], f'{row["confidence"]:.1f}%')
    pool = list(grouped.values())[:6]

    timeline: list[dict[str, Any]] = []
    for row in rows[:6]:
        color, text_color = _tone_from_status(row['status'])
        timeline.append(
            {
                'time': row['time'][-8:],
                'name': row['name'],
                'quantity': str(row['quantity']),
                'color': color,
                'textColor': text_color,
            }
        )

    detection_boxes = [_box_from_record(row, index) for index, row in enumerate(rows[:6])]
    live = STATE['recognition_live']
    live['sourceImage'] = source_image or live.get('sourceImage') or (rows[0]['image'] if rows else None)
    live['scenario'] = scenario or live.get('scenario') or 'recognition'
    live['detectionBoxes'] = detection_boxes
    live['recognitionPool'] = pool
    live['timelineItems'] = timeline
    if task_id is not None:
        live['lastTaskId'] = task_id
    if model_name is not None:
        live['modelName'] = model_name
    if model_version is not None:
        live['modelVersion'] = model_version
    if fallback is not None:
        live['fallback'] = fallback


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


def _outbound_history_rows() -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for txn in STATE['inventory_transactions']:
        if txn.get('operation') != 'outbound':
            continue
        items = deepcopy(txn.get('items', []))
        total_quantity = sum(abs(int(item.get('delta') or item.get('quantity') or 0)) for item in items)
        rows.append(
            {
                **deepcopy(txn),
                'item_count': len(items),
                'total_quantity': total_quantity,
                'summary': '、'.join(str(item.get('name') or item.get('sku') or item.get('material_id')) for item in items[:3]),
            }
        )
    rows.sort(key=lambda row: row.get('time', ''), reverse=True)
    return rows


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
    recognition_record_id: str | None = None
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


class FrontendRecognitionRunRequest(BaseModel):
    scenario: Literal['recognition', 'inbound'] = 'recognition'
    material_id: str | None = None
    source_uri: str | None = None
    source_image_data: str | None = None
    operator: str = 'frontend'


@router.get('/boot')
async def frontend_boot(request: Request):
    _seed_records()
    _rebuild_live_state()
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
            'recognitionLive': deepcopy(STATE['recognition_live']),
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
        if payload.recognition_record_id:
            for row in STATE['recognition_records']:
                if row['id'] == payload.recognition_record_id:
                    row['pool_status'] = 'inbound_done'
                    row['removed_at'] = _fmt_ts(_utc_now())
                    break
            _rebuild_live_state()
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
        if payload.recognition_record_id:
            for row in STATE['recognition_records']:
                if row['id'] == payload.recognition_record_id:
                    row['pool_status'] = 'inbound_done'
                    row['removed_at'] = _fmt_ts(_utc_now())
                    break
            _rebuild_live_state()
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
                changed.append({'material_id': mat['id'], 'name': mat['name'], 'sku': mat['sku'], 'category': mat['category'], 'image': mat['image'], 'unit': mat['stockUnit'], 'quantity': actual, 'delta': -actual, 'new_stock': mat['stockValue']})
        _refresh_alerts()
        txn = _record_txn('outbound', changed, payload.operator)
        return ok(request, {'reason': payload.reason, 'updated': changed, 'transaction': txn, 'backend_operation': res})
    else:
        changed: list[dict[str, Any]] = []
        for item in payload.items:
            mat = next((x for x in STATE['materials'] if x['id'] == item.material_id), None)
            if not mat:
                continue
            actual = min(item.quantity, mat['stockValue'])
            mat['stockValue'] -= actual
            changed.append({'material_id': mat['id'], 'name': mat['name'], 'sku': mat['sku'], 'category': mat['category'], 'image': mat['image'], 'unit': mat['stockUnit'], 'quantity': actual, 'delta': -actual, 'new_stock': mat['stockValue']})
        _refresh_alerts()
        txn = _record_txn('outbound', changed, payload.operator)
        return ok(request, {'reason': payload.reason, 'updated': changed, 'transaction': txn})


@router.get('/outbound/history')
async def frontend_outbound_history(
    request: Request,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    keyword: str | None = None,
):
    rows = _outbound_history_rows()
    if keyword:
        text = keyword.lower()
        rows = [
            row
            for row in rows
            if text in str(row.get('id', '')).lower()
            or text in str(row.get('operator', '')).lower()
            or any(text in str(item.get('name') or item.get('sku') or '').lower() for item in row.get('items', []))
        ]
    total = len(rows)
    start = (page - 1) * page_size
    return ok(
        request,
        {
            'summary': {
                'order_count': total,
                'item_count': sum(row.get('item_count', 0) for row in rows),
                'total_quantity': sum(row.get('total_quantity', 0) for row in rows),
            },
            'page': page,
            'page_size': page_size,
            'total': total,
            'items': rows[start : start + page_size],
            'has_next': page * page_size < total,
        },
    )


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
            'recognitionLive': deepcopy(STATE['recognition_live']),
            'inventoryTransactions': deepcopy(STATE['inventory_transactions']),
            'alerts': deepcopy(STATE['alerts']),
            'operationLogs': deepcopy(STATE['operation_logs']),
        },
    )


@router.get('/recognition/live')
async def frontend_recognition_live(request: Request):
    _seed_records()
    _rebuild_live_state()
    return ok(
        request,
        {
            'records': deepcopy([row for row in STATE['recognition_records'] if row.get('pool_status', 'pending') == 'pending'][:12]),
            **deepcopy(STATE['recognition_live']),
        },
    )


@router.post('/recognition/run')
async def frontend_recognition_run(request: Request, payload: FrontendRecognitionRunRequest):
    from app.container import get_service
    from app.domain.models import RecognitionTask, RecognitionTaskStatus

    _seed_records()
    service = get_service()
    material = _find_material(payload.material_id, payload.source_uri) or STATE['materials'][0]
    snapshot_path = _save_snapshot_data_url(payload.source_image_data) if payload.source_image_data else None
    source_uri = snapshot_path or payload.source_uri or _resolve_material_source(material)
    task = RecognitionTask(
        id=f'live-{uuid4().hex[:8]}',
        source_uri=source_uri,
        created_by=payload.operator,
        created_at=_utc_now().isoformat(),
        status=RecognitionTaskStatus.RUNNING,
        items=[],
        business_mode=payload.scenario,
        trace_id=f'frontend-trace-{uuid4().hex[:8]}',
        input_source_type='image_single',
        input_ref=source_uri,
        input_checksum=uuid4().hex,
    )

    provider_task_id = await service.recognition_adapter.submit(task.id, source_uri, task.input_source_type)
    provider_payload: dict[str, Any] | None = None
    for _ in range(3):
        queried = await service.recognition_adapter.query(provider_task_id)
        if queried.get('status') == 'completed':
            provider_payload = queried
            break
    if provider_payload is None:
        provider_payload = {'status': 'completed', 'results': []}

    normalized_items = await service.recognition_adapter.normalize(task, provider_payload)
    if not normalized_items and material and provider_payload.get('model_name') != 'ultralytics-yolo':
        provider_payload = {
            'status': 'completed',
            'model_name': provider_payload.get('model_name', 'yolo-fallback'),
            'model_version': provider_payload.get('model_version', 'heuristic-v1'),
            'normalization_version': 'v1',
            'results': [
                {
                    'raw_class': material['name'],
                    'confidence': 0.66,
                    'bbox': [0.18, 0.16, 0.82, 0.84],
                    'quantity': 1,
                    'frame_index': 1,
                    'source_timestamp': _utc_now().isoformat(),
                    'inference_time_ms': 12,
                    'track_id': f'frontend-{uuid4().hex[:8]}',
                    'raw_snapshot_ref': source_uri,
                }
            ],
        }
        normalized_items = await service.recognition_adapter.normalize(task, provider_payload)

    source_image = material['image'] if material else None
    new_records = [_record_from_result(item, payload.scenario, source_image) for item in normalized_items]
    for row in new_records:
        row['pool_status'] = 'pending'
        row['removed_at'] = None
    STATE['recognition_records'] = new_records + STATE['recognition_records']
    STATE['recognition_records'] = STATE['recognition_records'][:200]
    _rebuild_live_state(
        new_records,
        source_image=source_image,
        scenario=payload.scenario,
        task_id=task.id,
        model_name=provider_payload.get('model_name'),
        model_version=provider_payload.get('model_version'),
        fallback=provider_payload.get('model_name') == 'yolo-fallback',
    )
    STATE['operation_logs'].append(
        {
            'id': f'log-{uuid4().hex[:10]}',
            'time': _fmt_ts(_utc_now()),
            'type': 'recognition',
            'trace_id': task.trace_id,
            'payload': {
                'task_id': task.id,
                'scenario': payload.scenario,
                'source_uri': source_uri,
                'record_ids': [row['id'] for row in new_records],
            },
        }
    )

    return ok(
        request,
        {
            'taskId': task.id,
            'records': new_records,
            'recognizedMaterial': material,
            **deepcopy(STATE['recognition_live']),
        },
    )
