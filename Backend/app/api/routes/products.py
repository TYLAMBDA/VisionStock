from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.api.deps import get_user_context, require_role
from app.application.workflows import RecognitionWorkflowService
from app.container import get_service

router = APIRouter(prefix='/api/products', tags=['products'])


class UpsertProductRequest(BaseModel):
    product_id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    category_id: str = Field(min_length=1)
    aliases: list[str] = Field(default_factory=list)


@router.post('')
async def upsert_product(
    payload: UpsertProductRequest,
    user: dict = Depends(get_user_context),
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator'})
    row = await service.create_or_update_product(
        product_id=payload.product_id,
        name=payload.name,
        category_id=payload.category_id,
        aliases=payload.aliases,
    )
    return {'success': True, 'data': row}