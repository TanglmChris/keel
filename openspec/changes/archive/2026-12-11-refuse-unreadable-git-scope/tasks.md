## 1. Report unavailable worktree scope

- [x] 1.1 Block guarded starts and comparisons when Git status fails
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - F3
    - keel-core-gates / Dirty-worktree attribution is conservative
  - Touch:
    - src/core/guard.js
    - src/core/gates.js
    - scripts/validation/guard.py
    - scripts/validation/registry.py
  - Verify:
    - Strategy: regression-first
    - M1: Run the public git-status-unavailable scenario. It forces Git startup failure and exit 128 and verifies guard and anchor preservation, scope failure, the non-Git path, and an unchanged explicit no-guard opt-out. Fails with: `git-status-unavailable:`
    - M2 (regression): Run the existing guard/attribution regressions for actual dirty paths, rename endpoints, and clean baseline recording.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:a83adeaa4df46974288376acbd4425c612625b0c6d28d3c81dcd2e0e9056dcfa (keel 5.234.1)
    - M1: The public git-status-unavailable scenario exercises the Git process, task-start, guard start, scope completion and explicit opt-out.
    - M1.red: git-status-unavailable: spawn failure must fail task-start; the old gate returned zero and reported pass.
    - M1.green: git-status-unavailable passed. Missing Git and Git exit 128 show the actionable code and preserve the exact old manifest and task bytes. Clean Git, real outside-Touch evidence, a non-Git project and no-guard also passed.
    - M2: touch-write-guard and scope-rename-attribution passed, preserving real dirty path attribution and existing plain-directory guard enforcement.
    - Review:
      - Status: pass
      - Acceptance check: Public failure probes reject false clean baselines, name failed reads, preserve the previous record, and still enforce real dirty and rename comparisons. Legitimate non-Git enforcement has no recorded Git baseline.
      - Scope check: Only both scope readers, their validation scenario and registration changed before spec sync. After fast-forward to b8c48ef5, all four product/test paths and the scope spec remain unchanged from the verified base.
      - Findings: Resolved here: M1 and M2. The full run passed all other scenarios, with codex-managed-host timing out and chat-role-direct missing a signal in the parallel run. Both passed as the only separate retakes. Repository CI verifies the updated head.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "the guard's dirty set is a list of hashed dirty paths" — gitPaths and its guard starter code. A missing Git comparison is not an empty successful one. Updated by: 1.1

## Expectation Coverage

- E1: Guard recording requires successful Git status in worktrees (D1, F1). Covered by: 1.1
- E2: Completion exposes unavailable required scope without bypassing Review (D2, F2). Covered by: 1.1
- E3: Existing non-Git enforcement remains usable without a false clean baseline (D3, F3). Covered by: 1.1
