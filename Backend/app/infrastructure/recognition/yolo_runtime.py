from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urlparse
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


class LocalYoloRecognitionAdapter(RecognitionProviderAdapter):
    def __init__(self, model_root: str | Path | None = None, default_model: str = 'yolo11n.pt') -> None:
        self.model_root = Path(model_root or Path.cwd() / 'Yolo')
        self.default_model = default_model
        self._jobs: dict[str, dict] = {}
        self._cached_model = None
        self._cached_model_ref: str | None = None
        self._import_error: str | None = None

    async def submit(self, task_id: str, source_ref: str, source_type: str) -> str:
        provider_task_id = f'yolo-{task_id}'
        self._jobs[provider_task_id] = {
            'task_id': task_id,
            'source_ref': source_ref,
            'source_type': source_type,
            'status': 'queued',
            'created_at': datetime.now(timezone.utc).isoformat(),
        }
        return provider_task_id

    async def query(self, provider_task_id: str) -> dict:
        job = self._jobs.get(provider_task_id)
        if job is None:
            return {'status': 'failed', 'error_code': 'REC_MODEL_UNAVAILABLE', 'error_message': 'provider task not found'}

        if job['status'] == 'queued':
            job['status'] = 'running'
            return {'status': 'running'}

        if job['status'] == 'running':
            payload = self._predict(job['source_ref'])
            job['status'] = 'completed'
            job['payload'] = payload
            return payload

        return job.get('payload', {'status': 'completed', 'results': []})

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
            raw_class = str(row.get('raw_class') or row.get('label') or 'unknown')
            mapped_product_id = row.get('mapped_product_id')
            product_id = mapped_product_id or f'UNKNOWN-{uuid4().hex[:8].upper()}'
            rows.append(
                RecognitionResultItem(
                    id=str(uuid4()),
                    product_id=product_id,
                    label=raw_class,
                    quantity=Quantity(amount=max(1, int(row.get('quantity', 1)))),
                    confidence=ConfidenceScore(value=max(0.0, min(1.0, float(row.get('confidence', 0.0))))),
                    bbox=tuple(row.get('bbox')) if row.get('bbox') else None,
                    media_ref=media,
                    model_version=str(payload.get('model_version', 'heuristic-v1')),
                    captured_at=row.get('source_timestamp', now),
                    operator_ref=operator,
                    raw_class=raw_class,
                    mapped_product_id=mapped_product_id,
                    candidate_products=list(row.get('candidate_products', [])),
                    frame_index=row.get('frame_index'),
                    source_timestamp=row.get('source_timestamp'),
                    model_name=str(payload.get('model_name', 'yolo-runtime')),
                    inference_time_ms=int(row.get('inference_time_ms', 0)),
                    input_source_type=task.input_source_type,
                    raw_snapshot_ref=row.get('raw_snapshot_ref'),
                    normalization_version=str(payload.get('normalization_version', 'v1')),
                    track_id=row.get('track_id'),
                )
            )
        return rows

    def _predict(self, source_ref: str) -> dict:
        yolo_result = self._run_ultralytics(source_ref)
        if yolo_result and yolo_result.get('results'):
            return yolo_result
        return self._fallback_from_source(source_ref)

    def _run_ultralytics(self, source_ref: str) -> dict | None:
        yolo_cls = self._resolve_yolo_class()
        if yolo_cls is None:
            return None

        model_ref = self._discover_model_ref()
        if self._cached_model is None or self._cached_model_ref != model_ref:
            self._cached_model = yolo_cls(model_ref)
            self._cached_model_ref = model_ref

        source = self._resolve_source(source_ref)
        started = datetime.now(timezone.utc)
        outputs = self._cached_model.predict(source=source, verbose=False)
        if not outputs:
            return None

        result = outputs[0]
        names = getattr(result, 'names', {}) or {}
        boxes = getattr(result, 'boxes', None)
        if boxes is None or getattr(boxes, 'xyxy', None) is None:
            return None

        image_w = 1.0
        image_h = 1.0
        shape = getattr(result, 'orig_shape', None)
        if shape and len(shape) >= 2:
            image_h = float(shape[0] or 1.0)
            image_w = float(shape[1] or 1.0)

        xyxy = boxes.xyxy.tolist()
        conf = boxes.conf.tolist() if getattr(boxes, 'conf', None) is not None else [0.0] * len(xyxy)
        cls = boxes.cls.tolist() if getattr(boxes, 'cls', None) is not None else [0.0] * len(xyxy)

        rows: list[dict] = []
        for index, coords in enumerate(xyxy, start=1):
            x1, y1, x2, y2 = [float(v) for v in coords]
            class_id = int(cls[index - 1]) if index - 1 < len(cls) else 0
            label = str(names.get(class_id, f'class-{class_id}'))
            rows.append(
                {
                    'raw_class': label,
                    'mapped_product_id': None,
                    'candidate_products': [],
                    'confidence': float(conf[index - 1]) if index - 1 < len(conf) else 0.0,
                    'bbox': [
                        max(0.0, min(1.0, x1 / image_w)),
                        max(0.0, min(1.0, y1 / image_h)),
                        max(0.0, min(1.0, x2 / image_w)),
                        max(0.0, min(1.0, y2 / image_h)),
                    ],
                    'quantity': 1,
                    'frame_index': 1,
                    'source_timestamp': started.isoformat(),
                    'inference_time_ms': max(1, int((datetime.now(timezone.utc) - started).total_seconds() * 1000)),
                    'track_id': f'track-{class_id}-{index}',
                    'raw_snapshot_ref': str(source),
                }
            )

        return {
            'status': 'completed',
            'model_name': 'ultralytics-yolo',
            'model_version': Path(model_ref).name if Path(model_ref).suffix else model_ref,
            'normalization_version': 'v1',
            'results': rows,
        }

    def _resolve_yolo_class(self):
        try:
            from ultralytics import YOLO  # type: ignore

            return YOLO
        except Exception as first_error:
            if self._import_error is None:
                self._import_error = str(first_error)

        local_repo = self.model_root / 'ultralytics'
        if local_repo.exists():
            sys.path.insert(0, str(local_repo))
            try:
                from ultralytics import YOLO  # type: ignore

                return YOLO
            except Exception as second_error:
                self._import_error = str(second_error)
        return None

    def _discover_model_ref(self) -> str:
        patterns = ('*.pt', '*.onnx', '*.engine', '*.torchscript')
        candidates: list[Path] = []
        if self.model_root.exists():
            for pattern in patterns:
                candidates.extend(self.model_root.rglob(pattern))
        candidates = [path for path in candidates if 'ultralytics' not in path.parts]
        if candidates:
            candidates.sort(key=lambda path: (len(path.parts), len(path.name), str(path)))
            return str(candidates[0])
        return self.default_model

    def _resolve_source(self, source_ref: str) -> str:
        parsed = urlparse(source_ref)
        if parsed.scheme == 'file':
            return unquote(parsed.path.lstrip('/'))
        return source_ref

    def _fallback_from_source(self, source_ref: str) -> dict:
        path = self._resolve_source(source_ref)
        label = Path(unquote(path)).stem or 'material'
        timestamp = datetime.now(timezone.utc).isoformat()
        return {
            'status': 'completed',
            'model_name': 'yolo-fallback',
            'model_version': self._cached_model_ref or self.default_model,
            'normalization_version': 'v1',
            'results': [
                {
                    'raw_class': label,
                    'mapped_product_id': None,
                    'candidate_products': [],
                    'confidence': 0.67,
                    'bbox': [0.18, 0.16, 0.82, 0.84],
                    'quantity': 1,
                    'frame_index': 1,
                    'source_timestamp': timestamp,
                    'inference_time_ms': 12,
                    'track_id': f'fallback-{uuid4().hex[:8]}',
                    'raw_snapshot_ref': path,
                }
            ],
            'meta': {'fallback_reason': self._import_error or 'no_detection'},
        }
