from app.application.orchestration import BusinessOrchestrator
from app.application.workflows import RecognitionWorkflowService
from app.domain.models import Product
from pathlib import Path

from app.infrastructure.config import settings
from app.infrastructure.recognition.mock_yolo import MockYoloRecognitionAdapter
from app.infrastructure.recognition.yolo_runtime import LocalYoloRecognitionAdapter
from app.infrastructure.repositories.in_memory import InMemoryStores

PROJECT_ROOT = Path(__file__).resolve().parents[2]

stores = InMemoryStores()
stores.products['SKU-APPLE-001'] = Product(
    id='SKU-APPLE-001',
    name='Apple',
    category_id='CAT-FOOD',
    aliases=['apple'],
    model_labels=['apple'],
)
stores.products['SKU-MILK-002'] = Product(
    id='SKU-MILK-002',
    name='Milk',
    category_id='CAT-DAIRY',
    aliases=['milk'],
    model_labels=['milk'],
)


def _build_recognition_adapter():
    if settings.yolo_provider == 'mock':
        return MockYoloRecognitionAdapter()
    return LocalYoloRecognitionAdapter(model_root=PROJECT_ROOT / 'Yolo')


service = RecognitionWorkflowService(stores=stores, recognition_adapter=_build_recognition_adapter())
orchestrator = BusinessOrchestrator(workflow=service)


def get_service() -> RecognitionWorkflowService:
    return service


def get_orchestrator() -> BusinessOrchestrator:
    return orchestrator
