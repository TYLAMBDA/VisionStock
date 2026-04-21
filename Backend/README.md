# VisionStock Backend (FastAPI)

Single-process modular backend aligned with the architecture boundary:
- Frontend: React
- Backend API: FastAPI
- Recognition integration: YOLO adapter pattern

## Security & Audit (rc-07)
- Role model: `SystemAdmin`, `WarehouseManager`, `OutboundOperator`, `StocktakeOperator`, `ReadOnlyAnalyst`.
- Permission model: RBAC with action-level permission codes (e.g. `recognition.result.confirm`, `stock.outbound.commit`, `system.threshold.update`).
- Permission enforcement: server-side `enforce_permission()` in `app/api/deps.py`.
- Sensitive actions require:
  - reason (payload reason)
  - second confirmation header: `x-sensitive-confirmation: CONFIRM`
- Security audit events recorded for:
  - unauthenticated access
  - forbidden access
  - invalid sensitive payload / missing second confirmation
  - granted permission checks

## Query & Analytics (rc-08)
- Read-side query model added under FastAPI routes (`/api/v1/analytics/*`, `/api/v1/reports/*`), aligned with read/write separation.
- Core query domains implemented:
  - inventory overview/distribution/trend/low-stock
  - alert ranking
  - recognition quality + correction stats
  - stocktake diff stats
  - operator activity
  - trace completeness view
  - replenishment suggestions + anomaly analysis
- Report export strategy:
  - async export task contract endpoints:
    - `POST /api/v1/reports/export-tasks`
    - `GET /api/v1/reports/export-tasks`
  - export requests are queued as async effects (no synchronous heavy export on request path).
- Permission boundaries extended for read-side:
  - `inventory.view`, `inventory.transaction.view`, `alert.view`
  - `recognition.model.metrics.view`
  - `analytics.report.view`, `analytics.report.export`
  - `analytics.replenishment.view`

## Audit Log Model
- `AuditLog` includes trace/request/idempotency/operator/permission/target/before-after/reason/result/error/client metadata/sensitive tags.
- Critical audit storage uses same backend persistence path; no hardcoded DB config.

## Contract Baseline (rc-04)
- API prefix: `/api/v1`
- Success envelope: `{ code, message, data, trace_id, timestamp }` where `code=0`
- Error envelope: `{ code, message, error_type, details|field_errors, trace_id, timestamp }`

## Run
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
