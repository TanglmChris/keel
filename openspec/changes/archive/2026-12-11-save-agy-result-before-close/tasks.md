## 1. Persist AGY's confirmed result before cleanup

- [x] 1.1 Place result persistence before native close
  - Covers:
    - D1
    - D2
    - keel-agy-managed-roles / Delivery claims prevent duplicate turns
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: Delay the native session close after a confirmed original prompt result. The public portable query must return the durable, matching result before cleanup completes. Check the role lock and no extra prompt. Fails with: `confirmed result unavailable during cleanup`
    - M2 (regression): Cover existing managed host and workflow cases, and rerun the private controller-exit fixture. Verify its exact result remains available after controlled exit with one native prompt and no retry.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:e99efa7cbeb3c549fa16f8d62ad1907a3c8bd983b24176062c2891c8c1c8e769 (keel 5.235.0)
    - M1: The public result returned the exact original output and execution completed while the native close remained held in the ACP fixture. The role lock remained in place until released cleanup completed. The trace counted one original prompt.
    - M1.red: agy-workflow-result failed with confirmed result unavailable during cleanup, returning submission-unknown after the original native reply.
    - M1.green: The delayed-close fixture saw the intended original final result, and the existing submission and lock cleanup assertions passed.
    - M2: agy-workflow-result and agy-managed-host passed. The independent private exit fixture read the same available result both before and after stopping the controller during cleanup, with one prompt. Evidence: evidence/before.json and evidence/after.json.
    - Review:
      - Status: pass
      - Acceptance check: A durable result is observed even with blocked native cleanup, and survives the private controller exit without another prompt.
      - Scope check: Only the ACP adapter and its existing test scenario changed. Keep existing timeout, lock lifetime, close and pending behavior.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for deployment acceptance and broader continuation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: A confirmed original result survives controller interruption during cleanup (D1). Covered by: 1.1
- E2: The same role lock, session close and uncertain-dispatch behavior remain in effect (D2). Covered by: 1.1
- E3: Stateful production continuation and write fencing. Durable owner: https://github.com/TanglmChris/keel/issues/544
