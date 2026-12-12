## 1. Restore discovery

- [x] 1.1 Reconcile live Codex hook visibility at update time
  - Covers:
    - D1
    - D2
    - keel-native-plugin-package / Refresh stale loaded hook inventory / Existing thread lacks installed hooks
  - Touch:
    - bin/keel.js
    - src/core/codex-host.js
    - scripts/test_codex_hook_lifecycle.py
    - scripts/test_codex_hook_refresh.js
    - docs/updating.md
  - Verify:
    - Strategy: regression-first
    - M1: Run the CLI against an isolated live Codex thread before and after adding independent hooks. Check dry-run, automatic refresh, unchanged config, manual approval, repeated check and unavailable host.
    - M2 (regression): Validate update-covers-installed-hosts, baseline and native lifecycle with the existing updater tests.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d7e1d0445d8385e87d3bb40161360ac76a5f1272a8a126f0fe0a91f578a2eff3 (keel 6.0.0)
    - M1: Isolated Codex 0.177.3 on a private Unix socket with CLI update network boundaries replaced by local fixtures. Repeated with npm pack extraction.
    - M1.red: The update reported the current plugin and no reload while the thread still listed zero hooks.
    - M1.green: Two hooks became visible on the original thread and stayed untrusted. A repeat reported already current. Config bytes unchanged, dry-run left inventory empty, absent daemon returned manual and nonzero.
    - M2: Baseline, update-covers-installed-hosts, update-codex-from-disk, native-plugin-marketplaces and assertion-shape-count passed. Two native turns retained history, role and approval with the packed CLI.
    - Review:
      - Status: pass
      - Acceptance check: The thread reports a definition hash only. Compare that component and check trust separately on both views. No implicit approval or replay. One shared reload only for stale discovery.
      - Scope check: Only the declared updater, Codex transport, isolated tests and updating guide changed. No changes to the portable practices proposal.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Open a fresh session" — docs/updating.md. Updated by: 1.1

## Expectation Coverage

- E1: Live hook discovery without granting trust (D1, D2). Covered by: 1.1
