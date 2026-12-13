## 1. Coordinate reviewed protocol upgrades across worktrees

- [x] 1.1 Apply one reviewed patch through the eligible lifecycle and CLI paths
  - Covers:
    - F1
    - F2
    - D1
    - D2
    - D3
    - D4
    - D5
    - keel-repository-protocol-upgrades / A repository applies a reviewed protocol patch once per eligible checkout
    - keel-repository-protocol-upgrades / Protocol status distinguishes disk and effective session state
  - Touch:
    - bin/keel.js
    - README.md
    - README.zh-CN.md
    - scripts/validation/goals.py
    - src/core/protocol-upgrade.js
    - src/core/context.js
    - plugins/keel/scripts/session-start.js
    - plugins/keel/codex-hooks/scripts/session-start.js
    - plugins/keel/codex-hooks/.codex-plugin/plugin.json
    - scripts/validation/protocol_upgrade.py
    - scripts/validation/registry.py
    - docs/updating.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Isolated linked worktrees exercise CLI status, shared reviewed patch, simultaneous compact and resume, protected and detached deferral, idempotent apply, interruption reconciliation and explicit rollback. Unrelated paths and custom protocol prose stay untouched.
    - M2 (regression): Existing native lifecycle, protocol refresh and strict OpenSpec scenarios pass. Exercise supported startup on an isolated real Codex installation or record the exact native blocker.
    - M3 (regression): npm test verifies integrated candidate, host adapters and packaging, including the independent hook manifest.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:e33b421d317b44f3bd4ba741c4f406c46ac8c44cc26cdeecaa8cd7464669645a (keel 6.1.0)
    - M1: reviewed-protocol-upgrade passed. Two linked checkouts used one reviewed patch. Pinned, detached, dirty, guarded and conflicting worktrees deferred. A retry recovered the applied receipt and rollback preserved later edits.
    - M1.red: Public protocol status failed with repo path was provided more than once before the protocol command existed.
    - M1.green: reviewed-protocol-upgrade passed through concurrent compact and resume, repeated startup, custom branch guidance, multi-file patching and rollback.
    - M2: Legacy protocol and runtime drift scenarios and strict change validation passed. Isolated real Codex 0.177.4 applied the reviewed patch at trusted SessionStart. Its next new session read the revised AGENTS.md in the actual native request.
    - M3: npm test -- --jobs 10 passed baseline plus 305 scenarios in an independent local checkout with the exact staged 0f346141 candidate diff.
    - Review:
      - Status: pass
      - Acceptance check: Public CLI and real Codex verified automatic application and effective disk versus session evidence. Linked Git checkout fixtures exercised refusal and recovery.
      - Scope check: Independently reviewed the 0f346141 Git diff against declared paths. Baseline packaging required tracked test files, absolute validation imports and both README entries.
      - Findings: Resolved here: M1. Resolved here: M3.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "this script never writes state" — shared SessionStart script. Updated by: 1.1

## Expectation Coverage

- E1: Shared reviewed patches and safe repository coordination (D1, D2, D3). Covered by: 1.1
- E2: Durable receipts, recovery and truthful lifecycle status (D4, D5). Covered by: 1.1
