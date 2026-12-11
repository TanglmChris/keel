## 1. Keep explicit AGY turn-limit outcomes

- [x] 1.1 Preserve typed resource blockage on the original attempt
  - Covers:
    - D1
    - D2
    - keel-portable-task-execution / Observe a typed AGY turn limit for an explicit attempt
  - Read:
    - src/core/agy-host.js
    - src/core/workflow.js
    - scripts/validation/agy.py
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Run agy-workflow-result through the public CLI with both ACP limit replies, including apparently valid partial text. Verify original session identity, acknowledged delivery, offline resource blockage, no result text, and unchanged native prompt count and claim bytes after repeat. Fails with: `portable turn limit did not acknowledge`
    - M2 (regression): Run agy-workflow-result and agy-managed-host. A native refusal, unknown outcome, or RPC loss retains uncertainty and refuses replay. An ordinary AGY delivery with a limit retains its prior behavior; successful results and permission denial still work.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:946f1e2d089564822e84ae76011385cc20eb9e14fc030fc8af99c058d0d28e18 (keel 5.235.0)
    - M1: Exercised the public workflow deliver and result commands with the documented ACP max_tokens and max_turn_requests replies. Both confirmed the original session, retained one prompt each, remained readable offline, and offered no partial output. Repeated delivery did not change the claim or reach ACP.
    - M1.red: agy-workflow-result failed with portable turn limit did not acknowledge. max_tokens left the portable submission unknown with reason submission-unverified before the product change.
    - M1.green: agy-workflow-result passed for both stop reasons and verified byte-stable original claims, incomplete text rejection, and online and offline deduplication.
    - M2: agy-workflow-result and agy-managed-host passed. Refusal, unrecognized outcome, RPC failure, conflicting limit and result fields, and plain delivery kept their previous conservative outcomes. Normal result and permission handling still passed. assertion-shape-count still recorded 74.
    - Review:
      - Status: pass
      - Acceptance check: The CLI regression covers exact native outcome, original session and record, offline observation, no repeat, and refusal to expose partial output. The test replaces only the ACP boundary.
      - Scope check: Only the AGY adapter, its public CLI regression, and the two CLI references changed under the task guard.
      - Findings: Resolved here: M1 preserves exact typed resource evidence. Durable owner: https://github.com/TanglmChris/keel/issues/544 for actual provider-specific usage exhaustion and downstream fencing, budget, and effects evidence.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "A typed Codex quota failure or AGY permission block includes a reason." — docs/cli-team.md. Updated by: 1.1
- I2: "对明确的 Codex 额度耗尽或 AGY 权限阻塞，同时返回原因。" — docs/cli-team.zh-CN.md. Updated by: 1.1

## Expectation Coverage

- E1: Preserve native resource blockage through the portable result boundary (D1). Covered by: 1.1
- E2: Preserve original attempt identity, deny replay and retain prior unknown and plain-delivery behavior (D2). Covered by: 1.1
- E3: Production writer exit, external effects and successor authority. Durable owner: https://github.com/TanglmChris/keel/issues/544
