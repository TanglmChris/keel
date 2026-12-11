## 1. Recover an accepted native attempt

- [x] 1.1 Confirm the original correlated Codex turn after response loss
  - Covers:
    - D1
    - D2
    - D3
    - D4
    - F2
    - keel-portable-task-execution / Recover the original correlated Codex submission from read-only history
  - Touch:
    - src/core/codex-host.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Public workflow commands recover from an accepted submission with a missing native reply. Check a matching result and offline acknowledgement, unchanged read-only and unresolved claims, different input and an ambiguous native client ID. Prove that there is only one native input for the attempt. Fails with: `native acknowledgement could not be recovered`
    - M2: Run a real isolated Codex 0.175.0 submission through a local fault-injection relay which removes only the turn acknowledgement. Start a fresh native reader and CLI, verify the original result and persist the same turn after restart. Count exactly one native execution for the attempt, exercise offline acknowledgement, and show no input replay. Fails with: `native acknowledgement could not be recovered`
    - M3 (regression): Run codex-managed-host, agy-workflow-result and docs-zh-match-english.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:25f863ebe5c01323815a09be66f63f9c42921eee73d2ab5d8acdd98c2a03b254 (keel 5.234.2)
    - M1: The public CLI observed the original pending turn without writing. An identical repeat persisted its acknowledgement, and an offline repeat confirmed it. Ambiguous IDs, a steered message, changed input and missing evidence left the attempt unknown.
    - M1.red: native acknowledgement could not be recovered. The public result returned unknown/submission-unknown for the original result.
    - M1.green: codex-managed-host passed the new test, including the one native input assertion and unchanged snapshots for invalid evidence.
    - M2: From the checkout run `node openspec/changes/archive/2026-12-11-reconcile-native-workflow-submission/evidence/native-reconciliation.js .` with Codex 0.175.0 on PATH. The relay drops the native turn response and the isolated backend restarts before the result read. Fixture SHA-256 3edc19a4ae3d2dee31bfe1c1a8056e5b71dcf576ca6eb9d1051fe0c0a5d43a9a.
    - M2.red: native acknowledgement could not be recovered. The real native turn completed, but a fresh CLI after the native restart returned unknown/submission-unknown.
    - M2.green: After restart the fresh CLI read the original result without changing claim bytes, persisted the original turn on an identical repeat, and then confirmed offline. The relay saw one native input and the loopback provider saw one request.
    - M3: codex-managed-host, agy-workflow-result and docs-zh-match-english passed. The existing qualified E1 and unqualified replay controls passed in the Codex suite.
    - Review:
      - Status: pass
      - Acceptance check: The CLI red and green cases independently verify positive identity, no mutation from a read and no replay. The Unix relay and real Codex restart verify that the persisted original turn is the one accepted before the response was lost.
      - Scope check: The implementation diff changes exactly the four Touch files. The new probe lives in the change evidence and uses only temporary directories, a dedicated app-server and loopback transport.
      - Findings: Resolved here: M1 and M2 prove original acknowledgement, exact recovery and no replay. Durable owner: https://github.com/TanglmChris/keel/issues/544 owns automatic continuation, deployment fencing and effect reconciliation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Recover the original native acknowledgement using the recorded client message identity and exact input (D1, D2). Covered by: 1.1
- E2: Keep the query read-only and make an identical repeat recover the same receipt without re-execution (D3). Covered by: 1.1
- E3: Preserve older, qualified and AGY contracts (D4). Covered by: 1.1
- E4: Deployment writer proof, policy and budgeting. Durable owner: https://github.com/TanglmChris/keel/issues/544
