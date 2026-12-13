## 1. Distinguish standalone hooks from unreadable manifests

- [x] 1.1 Diagnose protocol drift accurately in SessionStart
  - Covers:
    - D1
    - D2
    - F1
    - F2
    - F3
    - keel-native-runtime-projection / Independent Codex hooks are excluded from plugin version comparison
  - Touch:
    - plugins/keel/scripts/session-start.js
    - plugins/keel/codex-hooks/scripts/session-start.js
    - plugins/keel/codex-hooks/.codex-plugin/plugin.json
    - scripts/validation/hosts.py
  - Verify:
    - Strategy: regression-first
    - M1: Run runtime-version-drift through the shipping SessionStart script. Independent Codex hooks show CLI/protocol drift and targeted worktree refresh on startup and compact without undiscovered plugin wording. Aligned versions remain silent. A genuinely missing manifest is still identified.
    - M2 (regression): Run npm test to verify both plugin copies match and all host projections and package baselines pass.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:8991d74112ac5d0d82c658173a32c31957da95338b0a615e027eadf617c5322f (keel 6.1.0)
    - M1: runtime-version-drift passed on startup and compact. Both channels name CLI 6.1.0 and protocol 6.0.0 and recommend refreshing the current checkout. Aligned versions stay silent and a missing manifest remains distinguishable.
    - M1.red: Scenario failed with standalone hook misdiagnosed startup. Output included plugin undiscovered, not compared.
    - M1.green: runtime-version-drift scenario passed.
    - M2: npm test -- --jobs 10 passed baseline plus 303 scenarios. Strict change validation passed.
    - Review:
      - Status: pass
      - Acceptance check: Real shipping hook scripts ran against isolated CLI and host event fixtures.
      - Scope check: Only the declared test, two script copies and independent version stamp changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Accurate diagnostics for independent hooks and missing manifests with unchanged alignment silence and targeted repair (D1, D2). Covered by: 1.1
