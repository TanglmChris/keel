## 1. Retire a superseded OpenSpec change

- [x] 1.1 Confirm an audited terminal disposition without closing tasks
  - Covers:
    - D1
    - D2
    - D3
    - D4
    - F1
    - F2
    - F3
    - keel-stateless-continuity / An owner may explicitly supersede a repo-local OpenSpec change
  - Touch:
    - bin/keel.js
    - README.md
    - README.zh-CN.md
    - src/core/change-retirement.js
    - src/core/context.js
    - src/core/gates.js
    - src/core/guard.js
    - scripts/validation/retirement.py
    - scripts/validation/registry.py
    - docs/keel-full-execution.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: CLI and real Git worktrees verify unchanged original tasks, specs and ignored evidence, authority preview, stale confirmation, active guard, live dependency, divergent copy, confirmed supersession, recovery and selection without task acceptance.
    - M2 (regression): Verify ordinary change-close still rejects unaccepted work and strict OpenSpec and full baseline pass.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:7c4ddec0767d490764d3350e1a39cca0cb25b67badcbb99d277095161918fd07 (keel 6.1.0)
    - M1: Public CLI fixture passed. It preserved original task markers, formal specs and ignored tracked evidence. It refused stale approval, a live guard, a dependent task and a divergent linked copy. It fenced the older copy and reconciled the interrupted audit write.
    - M1.red: The ordinary close correctly refused the incomplete task. The retirement invocation then failed with repo path was provided more than once because there was no command.
    - M1.green: superseded-change scenario passed through the kept records, gates, sibling status, recovery and fresh clone.
    - M2: Baseline and strict change validation passed. core-gates, archive-keeps-tracked-evidence, both README checks and the-tarball-is-the-repository passed.
    - Review:
      - Status: pass
      - Acceptance check: Real Git worktrees verified preservation, exact confirmation and negative case fences through public commands.
      - Scope check: Only the declared CLI, gate, context, guard, documentation and validation changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Approved scope, decision and preserved evidence (D1, D2). Covered by: 1.1
- E2: Cross-worktree and interruption safety (D3, D4). Covered by: 1.1
