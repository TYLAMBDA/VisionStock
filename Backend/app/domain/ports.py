from abc import ABC, abstractmethod

from app.domain.models import RecognitionResultItem, RecognitionTask


class RecognitionProviderAdapter(ABC):
    @abstractmethod
    async def submit(self, task_id: str, source_ref: str, source_type: str) -> str:
        raise NotImplementedError

    @abstractmethod
    async def query(self, provider_task_id: str) -> dict:
        raise NotImplementedError

    @abstractmethod
    async def cancel(self, provider_task_id: str) -> bool:
        raise NotImplementedError

    @abstractmethod
    async def normalize(self, task: RecognitionTask, payload: dict) -> list[RecognitionResultItem]:
        raise NotImplementedError


class RecognitionEnginePort(RecognitionProviderAdapter):
    # compatibility alias
    pass


class UnitOfWorkPort(ABC):
    @abstractmethod
    async def run_in_transaction(self, work):
        raise NotImplementedError