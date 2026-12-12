## 1. Independent hook delivery

- [x] 1.1 Separate trusted execution assets from product releases
  - Covers:
    - D1
    - D2
    - keel-native-plugin-package / Codex declares executable host-compatible hook commands / Product update preserves hook trust
  - Touch:
    - .agents/plugins/marketplace.json
    - plugins/keel/.codex-plugin/plugin.json
    - plugins/keel/codex-hooks/.codex-plugin/plugin.json
    - plugins/keel/codex-hooks/hooks/codex.json
    - plugins/keel/codex-hooks/scripts/session-start.js
    - plugins/keel/codex-hooks/scripts/pretooluse-guard.js
    - plugins/keel/codex-hooks/scripts/release-version.js
    - plugins/keel/scripts/session-start.js
    - scripts/validation/hosts.py
    - scripts/test_codex_hook_lifecycle.py
  - Verify:
    - Strategy: regression-first
    - M1: Run python3 -B scripts/test_codex_hook_lifecycle.py in private native Codex homes. Compare effective inventory and hashes before and after a product-only refresh. Confirm that changing guard code requires review.
    - M2 (regression): Verify native plugin manifests, marketplace installation, session context and guard parity using the public validation runner.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:c75e1a0363ad0ec1529419ba68862e9afe14e05ff94cf277db8f60dbb690bfa3 (keel 6.0.0-rc.6)
    - M1: Isolated codex-cli 0.177.3 marketplace, private HOME and CODEX_HOME, clean server per inventory.
    - M1.red: Installed skills exposed bundled hooks and failed the zero-hook assertion. Empty array also discovered Claude hooks.
    - M1.green: Explicit empty inline hooks passed. Native upgrade to fixture 99.0.0 with edited skill retained both trusted IDs and hashes. Edited guard made both modified.
    - M2: Five validation scenarios passed including native plugin manifests, marketplaces, install matrix, session start and guard-keeps-loaded-logic-under-manifest. Integrated marketplace rerun passed.
    - Review:
      - Status: pass
      - Acceptance check: Native review remains necessary on changed executable bytes. Neither release manifest nor skills enter the installed hook tree.
      - Scope check: Only approved bundle, shared projection, catalog, manifest and tests changed.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## 2. Migration and owner guidance

- [x] 2.1 Guard the transition from a bundled installation
  - Covers:
    - D3
    - F2
  - Touch:
    - bin/keel.js
    - scripts/validation/hosts.py
    - README.md
    - README.zh-CN.md
    - docs/updating.md
    - keel/CHANGELOG.md
  - Verify:
    - Strategy: regression-first
    - M1: Exercise the approved transition and subsequent routine update through keel --update with isolated host commands. Verify owner instructions and remaining trust step, including detection when the listing times out.
    - M2 (regression): Exercise existing updater and bilingual documentation checks.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:9ffed6e9184f1adb9a8613a79d7ff768933c8eb63aeb17dcbd9793457a0f8a30 (keel 6.0.0-rc.6)
    - M1: Public updater exercised with isolated package managers and native cache layout. Manual migration preserves existing bundle in normal and dry runs, including listing failures.
    - M1.red: The original updater replaced bundled 5.0.0 with 5.1.0 for both normal and timeout cases. The initial dry run on failed listing still proposed replacement.
    - M1.green: Both updater scenarios passed. Forced failed listing using the local rc.6 cache with dry-run returned manual, named keel-hooks and /hooks and planned no replacement.
    - M2: Seven update scenarios, docs group and version-alignment passed. Ran the skipped pinned OpenSpec 1.14.0 validation directly from the existing installation, all 42 specs passed. Three checks rerun after fixing the dry run passed.
    - Review:
      - Status: pass
      - Acceptance check: Normal split updates preserve the independent hook copy. Bundled installs receive instructions and no plugin modification.
      - Scope check: Updater, host tests, bilingual guidance and changelog only. No personal installations, trust edits or runtime restarts.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "it explicitly selects `hooks/codex.json`" — native package spec. Updated by: 1.1
- I2: "Codex trusts each hook by the hash of its definition" — docs/updating.md and corresponding README guidance. Updated by: 2.1

## Expectation Coverage

- E1: Stable hook identity across product versions and skill updates, native reapproval for actual changes (D1, D2). Covered by: 1.1
- E2: Visible migration without trust edits (D3, F2). Covered by: 2.1
