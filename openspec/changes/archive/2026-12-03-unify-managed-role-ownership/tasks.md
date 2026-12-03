# Tasks

## 1. Shared managed ownership

- [x] 1.1 Prevent competing registrations and block dual-host execution
  - Covers:
    - keel-portable-task-execution / Managed Codex and AGY share exclusive role ownership / Registration establishes one managed host
    - keel-portable-task-execution / Managed Codex and AGY share exclusive role ownership / Dual registration blocks delivery without blocking an independent role
    - keel-portable-task-execution / Managed Codex and AGY share exclusive role ownership / One legal host receives a todo once under concurrent ticks
    - D1, D2, F1
  - Touch:
    - src/core/managed-role-owner.js
    - src/core/agy-host.js
    - src/core/codex-host.js
    - src/core/codex-onboarding.js
    - scripts/validation/agy.py
    - docs/host-contract.md
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-managed-host` exercises conflicting and concurrent registration, direct delivery, drains, concurrent ticks and an independent role against a stand-in host. Fails with: `agy-managed-host: Codex start must report competing AGY registration`
    - M2 (regression): `python3 -B scripts/validate_plugin.py --scenario codex-managed-host` preserves Codex native registration, delivery and onboarding behavior.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:45c791a1d74d63f5014defecd9765e3fa1436c063ffb51cc973c7329b1948228 (keel 5.234.0)
    - M1: Pass. Public CLI tests exercised both host start refusals, Codex onboarding inspection, a socket-held registration versus a competing start, direct delivery, drain, and two concurrent ticks. The conflicted records kept their bytes while the independent role started one prompt and reported its original receipt.
    - M1.red: Exit 1 on 5.234.0. `agy-managed-host: Codex start must report competing AGY registration` showed a connection attempt to the intentionally unavailable Codex socket.
    - M1.green: Exit 0, `agy-managed-host scenario passed.` Both adapters reported the conflict without running that role.
    - M2: Exit 0, `codex-managed-host scenario passed (stand-in WebSocket; native hook payload policy).`
    - Review:
      - Status: pass
      - Acceptance check: M1 exercises registration in both orders and under overlap, verifies blocked conflict paths before host work, and proves independent delivery through the public tick entry point.
      - Scope check: Compared with `4724ec12`. Changes use the six declared Touch files plus this change's records.
      - Findings: Resolved here: M1 proves an existing cross-host collision cannot cause another delivery and the other role remains dispatchable.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Select the same original receipt for query and collection
  - Covers:
    - keel-portable-task-execution / Portable managed receipt selection is consistent / A single original receipt is selected for status and collection
    - keel-portable-task-execution / Portable managed receipt selection is consistent / Conflicting durable receipts are visible and cannot be collected
    - D3, D4, F2
  - Touch:
    - src/core/chat/cli.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-managed-host` checks single and conflicting historic receipts through portable show and collection with unavailable native endpoints. Fails with: `agy-managed-host: portable status must report receipt conflict`
    - M2 (regression): `python3 -B scripts/validate_plugin.py --scenario codex-managed-host --scenario assertion-shape-count` preserves Codex result ownership and specific diagnostics.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:0479c3ba4a2c71528719f7a78dbf89d3c54a0bd278f8b85c583a343d81e5711c (keel 5.234.0)
    - M1: Pass. With two receipts for one todo, show reports `unknown` with `ownership-conflict`, collection refuses, and both registries remain byte-for-byte intact. With only one matching receipt, both commands return its recorded result with the host offline and task open.
    - M1.red: Exit 1. `agy-managed-host: portable status must report receipt conflict` found `{"state":"acknowledged"}` for two receipts, which selected Codex without exposing the ambiguity.
    - M1.green: Exit 0, `agy-managed-host scenario passed.` Both original receipt owners and the conflict case passed.
    - M2: Both passed. `codex-managed-host` retained native result checks and `assertion-shape-count` reported 74 sites.
    - Review:
      - Status: pass
      - Acceptance check: M1 covers the public read and collect surfaces with Codex-only, AGY-only, and competing historical receipts. M2 checks existing Codex collection behavior.
      - Scope check: This task changed portable chat and its AGY scenario. The remaining diff from `4724ec12` is attributable to task 1.1 and the change's records.
      - Findings: Resolved here: M1 proves a single receipt is selected consistently and two receipts can no longer hide an ownership conflict.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.3 Recognize former role names in shared ownership checks
  - Covers:
    - keel-portable-task-execution / Managed Codex and AGY share exclusive role ownership / A former role name still participates in managed ownership
    - D5
  - Touch:
    - src/core/managed-role-owner.js
    - scripts/validation/agy.py
    - docs/host-contract.md
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-managed-host` renames a role through the public CLI and proves its opposite-host registration and registration lock under the former name still block a start. Fails with: `agy-managed-host: renamed role must retain the competing registration`
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:41df95a875df334caf3ac45b05be473462fd533ce8713548820efc277822b3fa (keel 5.234.0)
    - M1: Pass. The public rename command created the new name and both the former AGY registration and a former-name in-progress lock stopped a competing start.
    - M1.red: Exit 1. `agy-managed-host: renamed role must retain the competing registration` showed Codex trying to connect to the unavailable socket after the chat rename.
    - M1.green: Exit 0, `agy-managed-host scenario passed.`; Codex managed-host and assertion-shape regressions also passed.
    - Review:
      - Status: pass
      - Acceptance check: M1 proves the role's recorded former name still blocks both attempted start paths.
      - Scope check: This slice updated the shared ownership resolver, its validation and the host contract. Earlier changes belong to tasks 1.1 and 1.2.
      - Findings: Resolved here: M1 reproduces and prevents a cross-host bypass through a renamed role.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.4 Preserve readable receipts when an AGY registration contains null
  - Covers:
    - keel-portable-task-execution / Portable managed receipt selection is consistent / A null AGY registration contributes no readable task receipt
    - D6
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-managed-host` confirms public show and collection retain the readable Codex receipt when the competing AGY registry has no readable object. Fails with: `agy-managed-host: Codex receipt must survive null AGY registration`
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:a574f17a75bb14558401d32c034adecd54ad62c901bac00ea572c62beaa7afc1 (keel 5.234.0)
    - M1: Pass. Both show and collection return the readable Codex result despite a null AGY registry, and preserve that file.
    - M1.red: Exit 1. `agy-managed-host: Codex receipt must survive null AGY registration` reported a TypeError reading `deliveries` on JSON null.
    - M1.green: Exit 0, `agy-managed-host scenario passed.` Codex managed-host, assertion diagnostics and CLI/documentation agreement also passed.
    - Review:
      - Status: pass
      - Acceptance check: M1 checks the two public commands against the damaged opposing registry and compares its bytes.
      - Scope check: This slice changed only AGY receipt reading and its regression fixture. Earlier product changes belong to 1.1 through 1.3.
      - Findings: Resolved here: M1 proves that the unified reader retains the existing usable receipt when the other registry is null.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: D1 prevents a second host from acquiring the same role. Covered by: 1.1.
- E2: D2 preserves conflicting records and independent execution. Covered by: 1.1.
- E3: D3 selects one receipt consistently and reports ambiguity. Covered by: 1.2.
- E4: D4 retains the native result and chat closure contracts. Covered by: 1.2.
- E5: D5 preserves ownership across chat renames. Covered by: 1.3.
- E6: D6 preserves access to an exact Codex receipt with null AGY registration data. Covered by: 1.4.
