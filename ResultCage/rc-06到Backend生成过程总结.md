# rc-06 到 Backend 生成过程总结

生成日期：2026-04-21

## 1. 执行目标
- 按 `rc-06` 要求，将 `06识别接入定义.md` 中的识别接入能力在 Backend 落地。
- 重点是识别接入边界：接入层输出“待确认事实”，不直接写库存事实。

## 2. 本次实现内容
1) 识别适配器抽象升级
- `app/domain/ports.py` 新增/升级 `RecognitionProviderAdapter`：
  - `submit()`
  - `query()`
  - `cancel()`
  - `normalize()`
- 保留 `RecognitionEnginePort` 作为兼容别名。

2) 模型与状态机扩展
- `RecognitionTaskStatus` 扩展为：`Created/Queued/Running/Completed/Failed/Timeout/Cancelled`。
- 新增识别接入数据模型：
  - `RecognitionTaskInput`（任务输入维度）
  - `PendingConfirmationItem`（待确认事实）
- `RecognitionResultItem` 增强标准化字段：raw_class/mapped_product_id/candidate_products/frame_index/source_timestamp/model_name/model_version/inference_time_ms/input_source_type/raw_snapshot_ref/normalization_version/track_id/dedup_window_ms。

3) Mock YOLO 适配器重构
- `app/infrastructure/recognition/mock_yolo.py` 从单次 `recognize()` 改为 provider 模式：
  - submit -> query(queued/running/completed) -> normalize。
- 输出完整规范化字段并携带模型版本、耗时、快照引用。

4) 接入编排落地（应用层）
- `app/application/workflows.py` 在创建任务主流程中实现：
  - 任务创建审计（事务内）
  - submit/query 轮询 + 重试
  - 结果标准化
  - `task_id + result_hash` 去重
  - 连续帧去重（track_id + dedup window）
  - 商品映射与 unknown 分流
  - `PendingConfirmationItem` 生成与落库
  - pending-ready 异步事件入队
- 增加 callback、cancel、provider query、pending 查询能力：
  - `receive_recognition_callback()`
  - `cancel_recognition_task()`
  - `query_provider_result()`
  - `list_pending_confirmation_items()`

5) 仓储支持扩展
- `app/infrastructure/repositories/in_memory.py` 新增：
  - pending confirmation items 存储/查询
  - async effects 队列（用于事务外副作用）

6) API 契约层新增识别接入接口
- `app/api/routes/v1.py`：
  - 识别任务创建支持 source_type（image_single/image_batch/video_file/camera_stream/external_feed）
  - `POST /api/v1/recognition-tasks/{task_id}/callbacks`
  - `POST /api/v1/recognition-tasks/{task_id}/cancel`
  - `GET /api/v1/recognition-tasks/{task_id}/pending-confirmations`
- `app/application/orchestration.py` 与 `app/api/routes/use_cases.py` 同步支持 source_type、checksum、capture_time 参数。

## 3. 配置与文档更新
- `.env.example` 新增：
  - `RECOGNITION_TIMEOUT_MS`
  - `RECOGNITION_MAX_RETRIES`
  - `RECOGNITION_DEDUP_WINDOW_MS`
- `Backend/README.md` 新增 rc-06 识别接入章节与接口说明。

## 4. 验证结果
- 执行：`python -m compileall app`
- 结果：所有模块编译通过。