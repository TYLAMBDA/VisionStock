from datetime import datetime, timezone
from typing import Any

from fastapi import Request


class ErrorCodes:
    AUTH_001 = 'AUTH_001'
    AUTH_002 = 'AUTH_002'
    REQ_001 = 'REQ_001'
    RES_404 = 'RES_404'
    PROD_404 = 'PROD_404'
    REC_500 = 'REC_500'
    STOCK_409 = 'STOCK_409'
    STATE_409 = 'STATE_409'
    REQ_409 = 'REQ_409'
    IDEMP_409 = 'IDEMP_409'
    SYS_500 = 'SYS_500'


def now_ts() -> str:
    return datetime.now(timezone.utc).isoformat()


def ok(request: Request, data: Any, message: str = 'success') -> dict:
    return {
        'code': 0,
        'message': message,
        'data': data,
        'trace_id': getattr(request.state, 'correlation_id', ''),
        'timestamp': now_ts(),
    }


def paged(request: Request, items: list[Any], page: int, page_size: int, total: int, message: str = 'success') -> dict:
    return ok(
        request,
        {
            'items': items,
            'page': page,
            'page_size': page_size,
            'total': total,
            'has_next': page * page_size < total,
        },
        message,
    )


def batch(request: Request, total: int, succeeded: int, failed: int, results: list[Any], message: str = 'success') -> dict:
    return ok(
        request,
        {
            'total': total,
            'succeeded': succeeded,
            'failed': failed,
            'results': results,
        },
        message,
    )


def err(
    request: Request,
    code: str,
    message: str,
    error_type: str,
    *,
    details: Any | None = None,
    field_errors: list[dict[str, Any]] | None = None,
) -> dict:
    body: dict[str, Any] = {
        'code': code,
        'message': message,
        'error_type': error_type,
        'trace_id': getattr(request.state, 'correlation_id', ''),
        'timestamp': now_ts(),
    }
    if details is not None:
        body['details'] = details
    if field_errors is not None:
        body['field_errors'] = field_errors
    return body