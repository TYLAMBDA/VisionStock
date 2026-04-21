from app.application.orchestration import BusinessOrchestrator
from app.application.workflows import RecognitionWorkflowService
from app.domain.models import Product
from app.infrastructure.recognition.mock_yolo import MockYoloRecognitionAdapter
from app.infrastructure.repositories.in_memory import InMemoryStores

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
service = RecognitionWorkflowService(stores=stores, recognition_adapter=MockYoloRecognitionAdapter())
orchestrator = BusinessOrchestrator(workflow=service)


def get_service() -> RecognitionWorkflowService:
    return service


def get_orchestrator() -> BusinessOrchestrator:
    return orchestrator
