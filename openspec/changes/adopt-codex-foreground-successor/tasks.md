## 1. Verify and adopt a named successor

- [x] 1.1 Fence a confirmed front-end takeover by generation
  - Covers:
    - F1
    - F2
    - F3
    - D1
    - D2
    - D3
    - D4
    - keel-codex-host-team / A verified explicit Codex foreground successor may adopt an idle role
  - Touch:
    - bin/keel.js
    - src/core/codex-generation.js
    - src/core/codex-host.js
    - src/core/workflow.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
    - README.md
    - README.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: CLI on an isolated Codex host. Verify doctor only compares, explicit adoption preserves history and settings, wrong account and stale policy fail, and old or omitted generation cannot dispatch.
    - M2 (regression): Existing Codex role generation and original workflow receipt suite passes. Verify operator guides and CLI usage agree.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:b7f154b3c005407e4236c7bfec2685b5d6af943d328606d2614e2e1a05c2774e (keel 6.1.0)
    - M1: CLI verified thread and generation without resume. The adoption check rejected active, foreign, wrong worktree and changed policy. Confirmation retained the original receipt and rejected omitted and old generations before a native turn.
    - M1.red: The public doctor failed with Unknown option --thread.
    - M1.green: Role adoption test passed with the exact confirmed successor and current generation delivery.
    - M2: All 34 tests in scripts/test_codex_host.js passed. Three bilingual CLI and guide checks and strict change validation passed. Isolated real Codex 0.177.4 with a loopback model adopted the current-account thread at generation 1 and refused generation 0 before model execution.
    - Review:
      - Status: pass
      - Acceptance check: Same-host takeovers retained native settings and original result IDs in the public CLI fixture.
      - Scope check: Only declared CLI, documentation, test and managed role paths changed since task start.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Explicit, fenced and policy-preserving front-end successor adoption and audit (D1, D2, D3, D4). Covered by: 1.1
