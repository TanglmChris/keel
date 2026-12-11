# Tasks

## 1. Codex single-host workflow candidate

- [x] 1.1 Version, bind, and read a Codex workflow attempt
  - Covers:
    - keel-portable-task-execution / Qualify a Codex workflow attempt for single-host execution / A qualified attempt is accepted once
    - keel-portable-task-execution / Qualify a Codex workflow attempt for single-host execution / A mixed version or request conflict is refused
    - keel-portable-task-execution / Open a qualified Codex turn with read-only native operations / Reading the original turn is not input
    - keel-portable-task-execution / Open a qualified Codex turn with read-only native operations / A finished turn does not release a live child writer
    - D1, D2, D3
  - Touch:
    - bin/keel.js
    - src/core/codex-host.js
    - scripts/test_codex_host.js
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node --test --test-name-pattern='workflow E1' scripts/test_codex_host.js` tests the public version, request identity, replay, unknown, read-only exact turn and stop-write semantics against the host boundary.
    - M2 (regression): `node --test scripts/test_codex_host.js scripts/test_codex_onboarding.js` preserves workflow result, registration and legacy delivery behavior.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:8348707be1433893897a1ed2e89a3c159d3cb15247a4707c42e328e38dffe813 (keel 5.234.1)
    - M1: Exit 0. The public E1 CLI accepted once, replayed without RPC including offline, rejected changed request or text, unqualified legacy receipts, wrong registration and unsupported contract or host, held an uncertain acknowledgement, and exposed only the exact view with no write RPC. Stop remained unknown.
    - M1.red: Exit 1. Native inspect and register succeeded in the boundary fixture; the released CLI rejected capabilities with its managed-Codex usage.
    - M1.green: Exit 0, 1/1 E1 boundary test passed. The later full run passed with the actual initialize user-agent shape observed from Codex 0.173.0. A subsequent focused run also passed explicit thread and socket mismatch refusals.
    - M2: Exit 0, 44/44. Managed lifecycle, #585 result, legacy Chat, policy, recovery, and migration regression coverage passed.
    - Review:
      - Status: pass
      - Acceptance check: M1 drives the public CLI, pins registration and versions, counts native calls, rejects conflict, preserves unknown, and reads only the matched turn.
      - Scope check: Only the host CLI, its global help, and its test changed relative to the 5.234.1 baseline. Existing public behavior is exercised by M2.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 covers multi-host transfer and deployment-level stop capability.

- [x] 1.2 Record the real single-host evidence and interface
  - Covers:
    - D3, D4
  - Touch:
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
    - scripts/test_codex_workflow_e1_native.py
  - Verify:
    - Strategy: evidence-first
    - Reason: The native matrix records isolated evidence for the public behavior covered red-green in 1.1. The fixture exercises the real host and the deployment boundary.
    - M1: `python3 -B scripts/test_codex_workflow_e1_native.py` proves an accepted original, replay, request conflict, host exit/unknown, frozen input denial, read-only exact view, a late child write after parent and turn exit, and independent stop proof.
    - M2: Verify both runbooks document the tested interface, negotiated versions, evidence boundaries and exact rerun command.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:b45cc461b343a94a6cb3d87a817e0094f048c6980aa13cd42c68434e7b840457 (keel 5.234.1)
    - M1: artifact openspec/changes/codex-single-host-workflow-e1/evidence/native-linux.jsonl sha256:199a287d98acb57fce2c312fb944d16a4cf57e89b570543566333cc19ae39150
    - M2: Exit 0. Both runbooks contain the fixed interface, explicit old compatibility boundary, all read and submit commands, stop ownership, deployment freeze, and native rerun command.
    - Review:
      - Status: pass
      - Acceptance check: Real 0.173.0 yielded one acceptance, exact no-input view, late child write after parent and native completion, independently observed exit of all three fixture processes, and receipt with unknown offline. Old Keel and real Codex 0.174.0 were refused before a new claim.
      - Scope check: Only the two CLI runbooks and native fixture changed under 1.2, plus this change records. Both native versions used temporary homes, Unix endpoints and only a loopback model. Existing destinations and resources were outside the fixture.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 owns production writer-domain coverage and cross-host continuation. Durable owner: https://github.com/TanglmChris/kaiwu-ip/issues/601 owns joint version activation, product signoff and deployment acceptance.

## Invalidates

- I1: "keel codex status|start|deliver|handover|drain|recover|result" in `bin/keel.js`. Updated by: 1.1.

## Expectation Coverage

- E1: Fixed native combination and versioned durable request binding, with explicit mixed-version refusal (D1). Covered by: 1.1.
- E2: Original receipt, result, read-only turn and unknown remain independently observable (D2). Covered by: 1.1.
- E3: Real old-child proof, deployment-owned stop and input gates, and documented rerun (D3, D4). Covered by: 1.2.
- E4: Production, broad deployment and cross-host continuation remain independently owned. Durable owner: https://github.com/TanglmChris/keel/issues/544.
