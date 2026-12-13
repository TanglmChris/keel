## Why

普通新功能已有明确验收时，强制指定测试先后、重复填写空证据和加载全部验证指导会增加执行成本。希望模型自主组织实现和测试，同时让交付结果仍能独立复核。

## What Changes

- 为普通新功能增加显式 `Strategy: behavior`。每项公开行为检查记录一次结果，允许自选测试顺序。保留用户指定的测试纪律与现有专项验证。
- 普通任务只写 Covers、Touch、Verify，必要时写 Acceptance 和额外边界。让 context 在可安全生成记录时指向既有 `task-start --record`，让门禁补占位。
- 收窄 TDD、诊断和评审技能的必读范围。压缩 Keel 提供的 OpenSpec 编写及实施说明。首次按上游要求读全上下文，此后只在变化和决策需要时复查。
- 在真实隔离仓比较简写前后录入量、必读量、门禁和交付证据。保留原生工具自由。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `keel-expectation-slice-evidence-gates` — 普通行为任务与专项验证的选择规则。
- `keel-task-capsule` — 新策略、结果证据及兼容性。
- `keel-stateless-continuity` — 识别仅缺可生成记录的未启动任务。
- `keel-verification-layering` — 按需使用技能及精简官方 OpenSpec 工作流中的 Keel 说明。

## Impact

影响合同解析、只读投影、现有门禁、仓库自用协议、技能及插件副本、Keel schema、双语文档和验证。沿用官方 OpenSpec 1.14。旧版 Keel 无法执行显式新策略，混用版本的团队继续使用原策略直至升级。保留既有指纹、权限、写入守卫、Review 和同步归档条件。无自动迁移、产品发布或模型实测。
