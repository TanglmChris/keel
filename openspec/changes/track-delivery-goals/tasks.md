## 1. Track goals through delivery and acceptance

- [x] 1.1 Record goals and surface actionable alerts
  - Covers:
    - F1
    - F2
    - D1
    - D2
    - D3
    - D4
    - keel-delivery-goals / Stable goals retain budgets across attempts and handoff
    - keel-delivery-goals / Alert checks are durable and actionable
  - Touch:
    - bin/keel.js
    - src/core/workflow.js
    - src/core/delivery-goals.js
    - src/core/context.js
    - scripts/validation/goals.py
    - scripts/validation/registry.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: behavior
    - M1: Via the workflow CLI and controlled time, start and observe a goal across worktrees. Cover two attempts, missing and available receipts, early acceptance, duplicate events, first failure, threshold, deadline, revision and acknowledgement. Check unknown time has no idle attribution and old result behavior survives.
    - M2: Run CI validation scenarios and strict OpenSpec validation. Confirm both guides explain integration without a background host.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:3d43c95ddb23f382733db1de6e475f7f84ebf39412fc6a00e14c53b2df646d9d (keel 6.1.0)
    - M1: delivery-goals scenario passed with a controlled clock, two repositories, linked worktrees and the original AGY receipt reader. Failure, receipt, early sign-off, overdue, duplicate acknowledgement and extension were exercised.
    - M2: Strict change validation passed. Four CLI scenarios covering delivery goals, managed Codex, public help and bilingual docs passed.
    - Review:
      - Status: pass
      - Acceptance check: The public CLI preserved the first start and budget across worktrees and separated receipt from acceptance under controlled time.
      - Scope check: Only the declared workflow, context, docs and scenario paths changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Refresh managed observations in the host polling command
  - Covers:
    - F1
    - D2
    - D3
    - D4
    - keel-delivery-goals / Alert checks are durable and actionable
  - Touch:
    - src/core/delivery-goals.js
    - scripts/validation/goals.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: behavior
    - M1: A polling host refreshes the original managed receipt before calculating due alerts. Failures yield one stable reminder, available receipts clear the missing-receipt warning, and the default alert check remains read-only.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:80da3e92c64b3ecb5ad0800b570a6e8b190e093acd64cd4bba63d45754b6489d (keel 6.1.0)
    - M1: delivery-goals passed. The default check retained its prior snapshot and the explicit host poll refreshed the managed receipt and cleared the missing-receipt alert. The stable failure and acknowledgement tests also passed.
    - Review:
      - Status: pass
      - Acceptance check: CLI proved the difference between a cached alert query and an opted-in poll using the original AGY workflow receipt.
      - Scope check: Only the declared goal module, fixture and bilingual runbooks changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Stable budgets, evidence and inspections across handoffs (D1, D2). Covered by: 1.1
- E2: Stable due alerts and host delegation (D3, D4). Covered by: 1.1, 1.2
