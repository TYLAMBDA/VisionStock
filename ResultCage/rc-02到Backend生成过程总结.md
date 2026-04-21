# rc-02 到 Backend 生成过程总结

生成日期：2026-04-21

## 1. 执行目标
- 按 `rc-02` 方向，基于 `ResultCage/02领域模型定义.md` 在 `Backend` 落地领域模型代码。
- 保持核心架构：React + FastAPI + YOLO。
- 输出生成过程总结到 `ResultCage`。

## 2. 领域模型落地范围
本次在 Backend 实现并对齐了 `02领域模型定义.md` 的核心要求：
- 扩展聚合与实体：Product、RecognitionTask、RecognitionConfirmation、StockOperation、Inventory、InventoryTransaction、Alert、SystemSetting、User/Role/Permission、StocktakeTask/StocktakeDifference。
- 补充值对象：Quantity、ConfidenceScore、MediaRef、OperatorRef、TimeRange、IdempotencyKey、ThresholdRule。
- 完整状态枚举：RecognitionTaskStatus、ConfirmationStatus、StockOperationStatus、AlertStatus、StocktakeStatus。
- 新增领域服务：RecognitionMappingService、ConfirmationPolicyService、StockExecutionService、AlertEvaluationService、TraceLinkService。

## 3. 关键不变量的代码化
- 识别不等于库存：确认前不写库存。
- 商品未建档不允许写库存：确认阶段执行映射校验，不通过返回 `PRODUCT_NOT_REGISTERED`。
- 库存变更必留流水：每条库存变更都会产出 InventoryTransaction。
- 幂等执行：确认命令依赖 `x-idempotency-key`。
- 低库存预警：库存更新后触发阈值评估并产生 Alert。

## 4. 应用编排与接口调整
- 应用服务从“直接流程”升级为“领域服务编排”。
- 新增商品主数据接口 `POST /api/products`，用于建档后再进入识别确认链路。
- 预置了与 mock YOLO 对应的商品（Apple/Milk），保证默认链路可运行。

## 5. 主要改动文件
- `Backend/app/domain/models.py`
- `Backend/app/domain/services.py`
- `Backend/app/domain/ports.py`
- `Backend/app/application/workflows.py`
- `Backend/app/infrastructure/repositories/in_memory.py`
- `Backend/app/infrastructure/recognition/mock_yolo.py`
- `Backend/app/api/routes/products.py`
- `Backend/app/api/routes/recognition.py`
- `Backend/app/main.py`
- `Backend/app/container.py`

## 6. 验证结果
- 执行：`python -m compileall app`
- 结果：全部通过，无语法错误。