## 1. Compare task and recovery contracts

- [x] 1.1 Deliver the pinned Multica / Symphony / Keel comparison
  - Mode: diagnose-only
  - Covers:
    - D1
    - D2
    - D3
    - D4
    - F1
    - F2
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: This slice reads public sources and existing Keel behavior and produces analysis only; no product behavior changes to drive red-green.
    - M1: Record exact source commits, relevant licenses and immutable source links; trace the fixed-content review's dispatch, execution, report and acceptance through each public contract, distinguishing documentation, source inspection and exercised behavior. Record interruption, duplicate delivery, old ownership and external-effect reconciliation evidence or explicit unknowns.
    - M2: Deliver a concise comparison with no more than three ranked recommendations, each naming scenario, benefit, current Keel mechanism and minimum behavioral validation. Review source anchors against pinned files and run strict OpenSpec validation plus the task completion gate; confirm no product file or dependency changed.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:f984c674c17dcba65627d475445646d346abd2d6db2fb53982c5292a8bbfb2f4 (keel 5.233.0)
    - M1: pass. Inspected 18 files at pinned Multica 30d2aff58d4cbc8c2b89049c153977ef1a6ae57a, Symphony be10a1b79df723d6d7612b5651c8522704dafb2e and Keel 317779b9ef969588ab06bbf66eadc261c0d6551e; verified all 37 source anchors and file hashes in evidence/sources.json. evidence/inspection-notes.zh-CN.md traces the task lifecycle, interruption, duplicate/late results, cleanup capabilities, license constraints and explicit runtime unknowns. evidence/keel-cli-trace.json records an isolated public CLI task/reply/caller-acceptance path, with reply preserving open state and offline reread preserving all chat bytes; no upstream application or native model was run.
    - M2: pass. evidence/comparison.zh-CN.md delivers a concise comparison and exactly three ranked recommendations with scenario, benefit, existing mechanism and minimum validation. evidence/verification.json records checked source hashes, anchors, successful CLI commands and scope. `keel openspec validate research-agent-orchestration --strict` exited 0; `git status --porcelain --untracked-files=all` showed only this change's record/evidence paths. No product tests apply because no product behavior or dependency changed.
    - Review:
      - Status: pass
      - Acceptance check: D1-D4 and F1-F2 are covered by the pinned source index, qualified comparison, common-task walkthrough, local public CLI trace and three bounded recommendations. Static findings, current local execution and prior native evidence are explicitly distinguished. Process cleanup is described only for inspected provider contracts; no source inspection is reported as real cross-harness recovery.
      - Scope check: Only this change's own records/evidence were written; the task has Touch none. Source checkouts and the CLI specimen were isolated under /tmp. Main worktree product files, dependencies, host registrations, task policy and user data were unchanged. No service installation or paid model call occurred.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 — production old-writer release, in-flight effect reconciliation, permission/budget inheritance and execution lineage remain implementation/qualification work. Discard reason: no task-board/database dependency is proposed because this research does not establish that Keel needs to own that product layer.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Pin Multica and one comparator and distinguish evidence classes (D1, F1). Covered by: 1.1
- E2: Compare a small task's full lifecycle and interruption with explicit unknowns (D2, F2). Covered by: 1.1
- E3: Deliver at most three bounded recommendations and leave implementation owned by #544 (D3). Covered by: 1.1
- E4: Record licenses without copying or running upstream product code (D4). Covered by: 1.1
