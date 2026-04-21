---
name: resultcage-06-recognition-integration
description: 仅在 VisionStock/ResultCage 文件夹中使用。以 6识别接入skill.md 作为主提示词，并结合后端工程约束，执行该阶段的后端设计与实现任务。
---

# RC 06 识别接入

## Mandatory Scope
- 只在 `d:\Friend's Data\VisionStock\ResultCage` 目录内工作。
- 禁止读取、修改、建议或操作该目录之外的任何文件。
- 如请求越界，拒绝并要求将目标移动到 `ResultCage` 目录后再执行。

## Execution Rules
- 先读取本 skill 对应的源文档全文，再执行任务。
- 严格遵守 `d:\Friend's Data\VisionStock\ResultCage\Skill\后端工程约束.md`。
- 输出结构必须遵循源文档中定义的输出格式。
- 默认给出可执行产物（设计文档、契约、清单、实现改动），避免空泛建议。

## Prompt Sources
- 主文档：`d:\Friend's Data\VisionStock\ResultCage\Skill\6识别接入skill.md`
- 工程约束：`d:\Friend's Data\VisionStock\ResultCage\Skill\后端工程约束.md`

## Phase Objective
将 `6识别接入skill.md` 的全部要求作为当前任务的主提示词与验收标准。

## Invocation
- `Use $resultcage-06-recognition-integration at d:\Friend's Data\VisionStock\ResultCage\Agent\skills\rc-06-recognition-integration to [你的任务]`


## MANDATORY CORE ARCHITECTURE
- The project core architecture is fixed: React + FastAPI + YOLO.
- Any design, implementation, refactor, or recommendation in this skill MUST align with React (frontend), FastAPI (backend API), and YOLO (recognition engine integration).
- Do NOT replace FastAPI with Express/Node backend stack.
- If a request conflicts with this architecture, explicitly warn and require confirmation before proceeding.
