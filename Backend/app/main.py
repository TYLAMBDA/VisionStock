from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.health import router as health_router
from app.api.routes.frontend_compat import router as frontend_compat_router
from app.api.routes.inventory import router as inventory_router
from app.api.routes.products import router as products_router
from app.api.routes.recognition import router as recognition_router
from app.api.routes.use_cases import router as use_case_router
from app.api.routes.v1 import router as v1_router
from app.container import stores
from app.shared.contract import ErrorCodes, err
from app.shared.errors import AppError


app = FastAPI(title='VisionStock Backend', version='0.1.0')
app.state.stores = stores
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.middleware('http')
async def correlation_id_middleware(request: Request, call_next):
    correlation_id = request.headers.get('x-correlation-id') or str(uuid4())
    request.state.correlation_id = correlation_id
    response = await call_next(request)
    response.headers['x-correlation-id'] = correlation_id
    return response


@app.exception_handler(AppError)
async def app_error_handler(_: Request, exc: AppError):
    return JSONResponse(
        status_code=exc.status_code,
        content=err(
            _,
            exc.code,
            exc.message,
            exc.error_type,
            details=exc.details,
            field_errors=exc.field_errors,
        ),
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError):
    field_errors = [
        {'field': '.'.join(str(x) for x in item['loc']), 'message': item['msg']}
        for item in exc.errors()
    ]
    return JSONResponse(
        status_code=400,
        content=err(_, ErrorCodes.REQ_001, 'request validation failed', 'validation_error', field_errors=field_errors),
    )


@app.exception_handler(HTTPException)
async def http_error_handler(_: Request, exc: HTTPException):
    if isinstance(exc.detail, dict):
        code = exc.detail.get('code', ErrorCodes.SYS_500)
        message = exc.detail.get('message', 'http error')
        error_type = exc.detail.get('error_type', 'business_error')
        details = exc.detail.get('details')
    else:
        code = ErrorCodes.SYS_500
        message = str(exc.detail)
        error_type = 'business_error'
        details = None
    return JSONResponse(
        status_code=exc.status_code,
        content=err(_, code, message, error_type, details=details),
    )


app.include_router(health_router)
app.include_router(frontend_compat_router)
app.include_router(recognition_router)
app.include_router(inventory_router)
app.include_router(products_router)
app.include_router(v1_router)
app.include_router(use_case_router)
