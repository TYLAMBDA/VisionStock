# rc-05 到 Backend 生成过程总结

生成日期：2026-04-21

## 1. 执行目标
- 按 `rc-05` 要求，基于 `ResultCage/05业务编排定义.md` 在 Backend 落地应用层业务编排骨架。
- 目标是把“采集 -> 识别 -> 确认 -> 库存动作 -> 库存更新 -> 预警 -> 追溯”做成可执行用例链路。

## 2. 核心实现
1) 新增应用层编排服务簇
- 文件：`Backend/app/application/orchestration.py`
- 新增服务：
  - AuthSessionAppService
  - ProductAppService
  - RecognitionTaskAppService
  - RecognitionConfirmationAppService
  - InboundAppService
  - OutboundAppService
  - StocktakeAppService
  - AlertHandlingAppService
  - TraceLogQueryAppService
  - AnalyticsQueryAppService
- 新增 `BusinessOrchestrator` 作为统一装配入口。

2) 新增命令对象与上下文
- 引入 `UseCaseContext`（trace_id/request_id/idempotency_key/operator/role）
- 引入命令对象（CreateRecognitionTaskCommand、AutoConfirmRecognitionCommand、CommitStockCommand 等）
- 实现“输入命令 -> 前置校验 -> 领域行为/工作流调用 -> 事实写入 -> 异步副作用 -> 返回结果”的统一编排模式。

3) 新增 rc-05 用例接口
- 文件：`Backend/app/api/routes/use_cases.py`
- 路由前缀：`/api/v1/use-cases`
- 覆盖关键用例：
  - 创建并提交识别任务
  - 自动确认
  - 人工修正并确认
  - 入库提交
  - 出库提交
  - 盘点创建
  - 盘点差异确认
  - 库存变化触发预警评估
  - 追溯链查询
  - 编排层仪表盘查询

4) 事务内外边界体现
- 同步写事实：仍通过现有工作流保证库存/流水/操作状态一致提交。
- 异步副作用：新增 in-memory async effects 队列，表示通知/投影/统计等事务外处理。

## 3. 配套改动
- `Backend/app/infrastructure/repositories/in_memory.py`
  - 新增 `async_effects` 存储与 `enqueue_async_effect/list_async_effects`。
- `Backend/app/container.py`
  - 装配 `BusinessOrchestrator` 并提供依赖注入。
- `Backend/app/main.py`
  - 挂载 `use_cases` 路由。
- `Backend/README.md`
  - 更新 rc-05 编排说明与新接口入口。

## 4. 编译验证
- 执行：`python -m compileall app`
- 结果：全部通过，无语法错误。