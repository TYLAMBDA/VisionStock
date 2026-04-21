from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from fastapi import Header, HTTPException, Request

from app.domain.models import AuditLog
from app.security.permissions import has_permission, normalize_role, sensitive_tag
from app.shared.contract import ErrorCodes


def get_correlation_id(request: Request) -> str:
    cid = getattr(request.state, 'correlation_id', None)
    if not cid:
        cid = str(uuid4())
        request.state.correlation_id = cid
    return cid


def get_request_id(
    request: Request,
    x_request_id: Annotated[str | None, Header()] = None,
) -> str:
    rid = x_request_id or getattr(request.state, 'request_id', None) or str(uuid4())
    request.state.request_id = rid
    return rid


def get_user_context(
    x_user_id: Annotated[str | None, Header()] = None,
    x_user_role: Annotated[str | None, Header()] = None,
) -> dict:
    role = normalize_role(x_user_role or 'viewer')
    return {'user_id': x_user_id or 'anonymous', 'role': role}


async def _write_security_audit(
    request: Request,
    *,
    user_id: str,
    role: str,
    action: str,
    result: str,
    error_code: str,
    permission_code: str | None = None,
    reason: str | None = None,
    sensitive: str | None = None,
) -> None:
    stores = getattr(request.app.state, 'stores', None)
    if stores is None:
        return
    now = datetime.now(timezone.utc).isoformat()
    await stores.save_audit_log(
        AuditLog(
            id=str(uuid4()),
            action=action,
            actor_id=user_id,
            role=role,
            correlation_id=getattr(request.state, 'correlation_id', ''),
            created_at=now,
            request_id=getattr(request.state, 'request_id', None),
            permission_code=permission_code,
            result=result,
            error_code=error_code,
            reason=reason,
            source_ip=request.client.host if request.client else None,
            user_agent=request.headers.get('user-agent'),
            client_id=request.headers.get('x-client-id'),
            sensitive_tag=sensitive,
            detail={'path': str(request.url.path), 'method': request.method},
        )
    )


def require_role(user: dict, allowed_roles: set[str]) -> None:
    if user['user_id'] == 'anonymous':
        raise HTTPException(
            status_code=401,
            detail={'code': ErrorCodes.AUTH_001, 'message': 'authentication required', 'error_type': 'business_error'},
        )
    normalized = normalize_role(user['role'])
    normalized_allowed = {normalize_role(x) for x in allowed_roles}
    if normalized not in normalized_allowed:
        raise HTTPException(
            status_code=403,
            detail={'code': ErrorCodes.AUTH_002, 'message': 'insufficient permissions', 'error_type': 'business_error'},
        )


async def enforce_permission(
    request: Request,
    user: dict,
    permission_code: str,
    *,
    idempotency_key: str | None = None,
    reason: str | None = None,
    require_second_confirmation: bool = False,
    source_ip: str | None = None,
    user_agent: str | None = None,
    client_id: str | None = None,
) -> None:
    user_id = user['user_id']
    role = normalize_role(user['role'])
    if user_id == 'anonymous':
        await _write_security_audit(
            request,
            user_id=user_id,
            role=role,
            action='security_unauthenticated_access',
            result='fail',
            error_code=ErrorCodes.AUTH_001,
            permission_code=permission_code,
        )
        raise HTTPException(
            status_code=401,
            detail={'code': ErrorCodes.AUTH_001, 'message': 'authentication required', 'error_type': 'business_error'},
        )

    if not has_permission(role, permission_code):
        await _write_security_audit(
            request,
            user_id=user_id,
            role=role,
            action='security_forbidden_access',
            result='fail',
            error_code=ErrorCodes.AUTH_002,
            permission_code=permission_code,
        )
        raise HTTPException(
            status_code=403,
            detail={'code': ErrorCodes.AUTH_002, 'message': 'insufficient permissions', 'error_type': 'business_error'},
        )

    tag = sensitive_tag(permission_code)
    if tag and (not reason or not reason.strip()):
        await _write_security_audit(
            request,
            user_id=user_id,
            role=role,
            action='security_invalid_payload',
            result='fail',
            error_code=ErrorCodes.REQ_001,
            permission_code=permission_code,
            sensitive=tag,
            reason='missing sensitive action reason',
        )
        raise HTTPException(
            status_code=400,
            detail={'code': ErrorCodes.REQ_001, 'message': 'sensitive action requires reason', 'error_type': 'validation_error'},
        )

    if require_second_confirmation and request.headers.get('x-sensitive-confirmation') != 'CONFIRM':
        await _write_security_audit(
            request,
            user_id=user_id,
            role=role,
            action='security_invalid_payload',
            result='fail',
            error_code=ErrorCodes.REQ_001,
            permission_code=permission_code,
            sensitive=tag,
            reason='missing second confirmation header',
        )
        raise HTTPException(
            status_code=400,
            detail={'code': ErrorCodes.REQ_001, 'message': 'sensitive action requires second confirmation', 'error_type': 'validation_error'},
        )

    await _write_security_audit(
        request,
        user_id=user_id,
        role=role,
        action='security_permission_granted',
        result='success',
        error_code='',
        permission_code=permission_code,
        sensitive=tag,
        reason=reason,
    )
