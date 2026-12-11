## 1. Preserve native AGY terminal dispositions

- [x] 1.1 Report an owned refused or interrupted attempt without synthesizing a result
  - Covers:
    - D1
    - D2
    - keel-portable-task-execution / Observe a typed AGY turn limit for an explicit attempt
    - keel-portable-task-execution / Observe native AGY refusal or cancellation for the original attempt
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Send typed refusal and cancellation from the ACP boundary fixture through the public portable delivery. Inspect the original offline claim, terminal state, and absent result; repeat with the same record and verify one native prompt and identical receipt bytes. Fails with: `portable terminal disposition did not acknowledge`
    - M2 (regression): Run AGY managed host and workflow scenarios, preserving normal results, quota and permission outcomes, malformed and unknown outcomes, and ordinary AGY dispatch.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:e98434ea1522d0074925b4e842a2bee6c1a571ab264cb6f642d363fc9c1606f5 (keel 5.235.0)
    - M1: The public workflow fixture observed explicit AGY refusal and cancellation as acknowledged, failed with the typed reason, and unavailable without partial result. The original session and record survived offline lookup, and live and offline duplicates kept the exact receipt bytes and a single native prompt.
    - M1.red: The supported native refusal reply returned submission-unknown and failed with portable terminal disposition did not acknowledge.
    - M1.green: The same public fixture verified the two terminal variants and retained both native resource-limit outcomes.
    - M2: agy-workflow-result, agy-managed-host and docs-zh-match-english passed. Existing normal, permission-blocked, limit, unrecognized and empty stop reasons, damaged claim and ordinary dispatch cases passed.
    - Review:
      - Status: pass
      - Acceptance check: Explicit native replies prove known failure on the exact acknowledged attempt. The test excludes result text, new host calls and duplicate prompt launches.
      - Scope check: Only typed normalized outcomes, existing verification and its two language descriptions changed.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for deployed cross-harness continuation, approvals and writer authority.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "or the reply does not prove a supported resource limit" in openspec/specs/keel-portable-task-execution/spec.md. Updated by: 1.1

## Expectation Coverage

- E1: Known native refusal and cancellation are available offline and deduplicated (D1). Covered by: 1.1
- E2: Unknown submission, permission, quota and ordinary delivery retain their semantics (D2). Covered by: 1.1
- E3: Deployment continuation and writer authority. Durable owner: https://github.com/TanglmChris/keel/issues/544
