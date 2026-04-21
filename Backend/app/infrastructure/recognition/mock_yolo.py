from datetime import datetime, timezone
from uuid import uuid4

from app.domain.models import (
    ConfidenceScore,
    MediaRef,
    OperatorRef,
    Quantity,
    RecognitionResultItem,
    RecognitionTask,
)
from app.domain.ports import RecognitionProviderAdapter


class MockYoloRecognitionAdapter(RecognitionProviderAdapter):
    def __init__(self) -> None:
        self._jobs: dict[str, dict] = {}

    async def submit(self, task_id: str, source_ref: str, source_type: str) -> str:
        provider_task_id = f'mock-{task_id}'
        self._jobs[provider_task_id] = {
            'task_id': task_id,
            'source_ref': source_ref,
            'source_type': source_type,
            'created_at': datetime.now(timezone.utc).isoformat(),
            'status': 'queued',
        }
        return provider_task_id

    async def query(self, provider_task_id: str) -> dict:
        job = self._jobs.get(provider_task_id)
        if job is None:
            return {'status': 'failed', 'error_code': 'REC_MODEL_UNAVAILABLE'}

        # simulate queued -> running -> completed
        if job['status'] == 'queued':
            job['status'] = 'running'
            return {'status': 'running'}

        if job['status'] == 'running':
            seed = len(job['source_ref'])
            now = datetime.now(timezone.utc).isoformat()
            job['status'] = 'completed'
            return {
                'status': 'completed',
                'model_name': 'yolo-mock',
                'model_version': 'yolo-mock-v2',
                'normalization_version': 'v1',
                'results': [
                    {
                        'raw_class': 'apple',
                        'mapped_product_id': 'SKU-APPLE-001',
                        'candidate_products': ['SKU-APPLE-001'],
                        'confidence': 0.93,
                        'bbox': [0.1, 0.1, 0.4, 0.4],
                        'quantity': (seed % 3) + 1,
                        'frame_index': 1,
                        'source_timestamp': now,
                        'inference_time_ms': 22,
                        'track_id': 'track-apple-1',
                        'raw_snapshot_ref': f'{job["source_ref"]}#raw1',
                    },
                    {
                        'raw_class': 'milk',
                        'mapped_product_id': 'SKU-MILK-002',
                        'candidate_products': ['SKU-MILK-002'],
                        'confidence': 0.88,
                        'bbox': [0.5, 0.2, 0.9, 0.8],
                        'quantity': (seed % 2) + 1,
                        'frame_index': 1,
                        'source_timestamp': now,
                        'inference_time_ms': 19,
                        'track_id': 'track-milk-1',
                        'raw_snapshot_ref': f'{job["source_ref"]}#raw2',
                    },
                ],
            }

        return {'status': 'completed', 'results': []}

    async def cancel(self, provider_task_id: str) -> bool:
        job = self._jobs.get(provider_task_id)
        if job is None:
            return False
        job['status'] = 'cancelled'
        return True

    async def normalize(self, task: RecognitionTask, payload: dict) -> list[RecognitionResultItem]:
        now = datetime.now(timezone.utc).isoformat()
        media = MediaRef(uri=task.input_ref or task.source_uri, media_type=task.input_source_type)
        operator = OperatorRef(user_id=task.created_by, role='operator')

        rows: list[RecognitionResultItem] = []
        for row in payload.get('results', []):
            raw_class = row['raw_class']
            mapped_product_id = row.get('mapped_product_id')
            product_id = mapped_product_id or f'UNKNOWN-{raw_class.upper()}'
            rows.append(
                RecognitionResultItem(
                    id=str(uuid4()),
                    product_id=product_id,
                    label=raw_class,
                    quantity=Quantity(amount=int(row.get('quantity', 1))),
                    confidence=ConfidenceScore(value=float(row.get('confidence', 0))),
                    bbox=tuple(row.get('bbox')) if row.get('bbox') else None,
                    media_ref=media,
                    model_version=payload.get('model_version', 'yolo-mock-v2'),
                    captured_at=row.get('source_timestamp', now),
                    operator_ref=operator,
                    raw_class=raw_class,
                    mapped_product_id=mapped_product_id,
                    candidate_products=row.get('candidate_products', []),
                    frame_index=row.get('frame_index'),
                    source_timestamp=row.get('source_timestamp'),
                    model_name=payload.get('model_name', 'yolo-mock'),
                    inference_time_ms=int(row.get('inference_time_ms', 0)),
                    input_source_type=task.input_source_type,
                    raw_snapshot_ref=row.get('raw_snapshot_ref'),
                    normalization_version=payload.get('normalization_version', 'v1'),
                    track_id=row.get('track_id'),
                )
            )
        return rows