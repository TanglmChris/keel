## Context

- F1 — 2026-12-13 核对 src/core/task-contract.js 和 src/core/gates.js。支持列表与红绿策略集合独立，等价性新增场景另查红绿兄弟任务。scripts/validation/docs.py 根据支持列表检查技能选择表。
- F2 — 同日用隔离仓删去普通 v4 任务的整个 Evidence 块。context 报 blocked，普通 task-start 拒绝，task-start --record 可以补齐，随后 context 报 ready。依据为 CLI 复现和 gates.js 的记录逻辑。
- F3 — OpenSpec 1.14 在 apply 时列出所有已生成材料，官方技能要求首次读全、勾选后刷新。实测 portable-engineering-practices 八项任务的空记录占 2,596 字节。依据为本地 instructions.js、apply 技能和 tasks.md，2026-12-13。

## Goals / Non-Goals

减少普通任务的强制步骤和重复录入。保留官方流程、专项验证、权限和独立评审。不改宿主、已生成技能、旧任务、模型选择或调用频次。

## Decisions

**D1** — 按负责人明确选择，普通新功能可显式写 `Strategy: behavior`，测试顺序自定。每个 M 检查写公开输入、可观察结果和必要的边界反例，完成时记录一次结果。依据 F1，仅扩展支持集合，缺策略仍失败。保留 Detects、Measured、指纹及 Review，禁止借此满足红绿专属要求。

**D2** — 依据 F2，复用记录逻辑，将生成候选文本与落盘分开。context 只对尚未启动、未勾选且整块记录缺失的 v4 任务在内存试编译。仅在可补齐且原有选取、授权与阻塞检查均通过时，显示带 --record 的明确启动命令。部分记录不自动修补。显式启动重新读取验证，沿用原有守卫与回滚语义。

**D3** — 按负责人保留专项要求。编写与评审时依据任务、用户和领域规则判断适用性。缺陷用 regression-first，硬件按领域约束，等价性、快照、交互和显式测试先行各守原规则。普通行为无需先读 TDD 技能，预期的失败不自动触发通用诊断。语义评审仍必做，拒绝只编译或无关断言。禁止按模型、层级或标题关键词推定豁免。

**D4** — 依据 F3，Keel 模板先给能执行的最小例子，例外按触发条件展开。保留提案、规格、设计和任务，低风险设计可简写。只删 Keel 追加的重复说明和空记录。首次读取、进度刷新、上下文恢复和变更复核遵循上游。用同一案例测量编写量、记录生成量和各阶段必读字节，分列上游固定成本，不据此推断模型能力。

## Hidden Knowledge / Assumptions

None.

## Coupled Iteration Contract

- Coupled artifacts: 策略集合与技能选择表，技能源与插件副本，自用与分发 schema 和模板。
- Invalidation triggers: 任一权威内容变化即使对应副本和旧验证失效。
- Required regeneration: 同一候选内同步对应副本，保留宿主元数据，并重跑相关消费路径。
- Final assertions: 策略覆盖完整，副本一致，例子可执行，旧合同和负例结果稳定。
- Conflict authority: 负责人决定及本次规格约束语义，规范源约束副本，冲突即停。
- Baseline policy: 改动前固定当前工作树输入摘要和样例，沿用已有历史基线，不用候选覆盖基线。

## Risks / Trade-offs

普通策略可能被错选。由编写与评审拒绝专项降级，门禁只验证可确定的结构。投影不得掩盖其他错误或改写文件。记录生成后仍占上下文，分别报告生成前后大小。

## Migration / Rollback

旧合同不迁移。混用旧客户端期间继续用原策略。回退前先处理已采用新策略的在途任务，变动已锚定合同须重新授权，禁止静默替换。

## Open Questions

None.
