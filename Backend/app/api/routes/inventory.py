from fastapi import APIRouter, Depends

from app.api.deps import get_user_context, require_role
from app.application.workflows import RecognitionWorkflowService
from app.container import get_service

router = APIRouter(prefix='/api/inventory', tags=['inventory'])


@router.get('/{product_id}')
async def get_inventory(
    product_id: str,
    user: dict = Depends(get_user_context),
    service: RecognitionWorkflowService = Depends(get_service),
):
    require_role(user, {'admin', 'operator', 'viewer'})
    data = await service.get_inventory(product_id)
    return {'success': True, 'data': data}
