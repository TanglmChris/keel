## 1. Keep Codex generations recognizable

- [x] 1.1 Name newly created threads with stable creation details
  - Covers:
    - F1
    - F2
    - F3
    - D1
    - D2
    - D3
    - keel-codex-host-team / Managed Codex creation labels distinguish native generations
  - Touch:
    - src/core/codex-thread-title.js
    - src/core/codex-host.js
    - src/core/codex-generation.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Isolated start, consecutive clean resets within a fixed native minute and legacy handover produce distinguishable names. Restore retains user-edited names. Generation-fenced adoption cannot be replaced with legacy handover.
    - M2 (regression): All Codex host lifecycle and workflow tests pass. Role IDs, dispatch and historical results still use registry data.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:92ec3ac12797aebc07d940dc009dcf1fe7de4186401270f678ed1f198809f731 (keel 6.1.0)
    - M1: The isolated Codex host received G0, G1 and G2 for the same native minute. Legacy handover used a short thread hash. Recovery preserved the user title. Legacy handover refused a front-end adoption.
    - M1.red: The initial name was reviewer-worker where the test required reviewer-worker · G0 · 20261213-0824 UTC.
    - M1.green: Managed lifecycle, adoption, stable UTC titles and journaled recovery tests all passed.
    - M2: All 35 Codex host tests passed. Strict OpenSpec validation passed.
    - Review:
      - Status: pass
      - Acceptance check: Public start, reset, recovery, adoption and legacy handover exercised exact native identifiers and titles.
      - Scope check: Only the declared Codex paths, tests and bilingual guides changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Distinct stable labels with protocol identity unchanged (D1, D2, D3). Covered by: 1.1
