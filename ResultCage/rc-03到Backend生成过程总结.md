# rc-03 到 Backend 生成过程总结

生成日期：2026-04-21

## 1. 执行目标
- 按 `rc-03` 要求，基于 `ResultCage/03业务规则定义.md` 在 `Backend` 落地可执行业务规则。
- 规则主线：识别输入 -> 确认决策 -> 库存事实 -> 预警与追溯。

## 2. 规则落地重点
本次重点把文档中的规则直接编码进服务层与接口层：
- 创建识别任务要求幂等键，支持“重复提交返回已处理结果”。
- 识别任务状态机落实为 `Created -> Recognizing -> Recognized/Failed`。
- 识别结果保存增加重复结果哈希阻断（同 task 结果重复回写拦截）。
- 确认规则增加阈值约束：低置信度禁止自动确认，必须人工复核。
- 人工修正能力新增独立接口，保留修正行为审计。
- 库存提交继续保证“库存 + 流水 + 操作单状态”同事务边界。
- 预警规则改为触发/解除双阈值评估，并做同商品活动预警去重。
- 追溯查询接口新增，返回 task/confirmation/operation/transaction/audit 闭环链路。

## 3. 新增与修改接口
- `POST /api/recognition/tasks`
  - 新增要求 `x-idempotency-key`。
- `POST /api/recognition/tasks/{task_id}/confirm`
  - 保留幂等键并接入低置信人工复核规则。
- `POST /api/recognition/tasks/{task_id}/correct`
  - 新增人工修正识别项接口。
- `GET /api/recognition/trace?task_id=...|transaction_id=...`
  - 新增追溯链路查询接口。

## 4. 主要代码改动
- `Backend/app/application/workflows.py`
  - 核心规则编排与状态流转。
- `Backend/app/domain/services.py`
  - 确认策略、预警触发/解除策略、库存执行策略。
- `Backend/app/infrastructure/repositories/in_memory.py`
  - 幂等结果缓存、重复结果哈希、追溯查询辅助能力。
- `Backend/app/api/routes/recognition.py`
  - 新增修正与追溯接口，创建任务幂等键强制化。
- `Backend/app/infrastructure/config.py`
  - 新增规则参数：自动确认阈值、人工复核阈值、预警恢复阈值。
- `Backend/app/main.py`
  - 新增 HTTPException 统一错误包装。
- `Backend/.env.example`
  - 新增规则相关环境变量。

## 5. 验证结果
- 执行：`python -m compileall app`
- 结果：全部通过，无语法错误。