## 1. Confirm the original receipt through restart

- [x] 1.1 Use local explicit receipt evidence for an offline portable duplicate
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - keel-portable-task-execution / A portable repeat can confirm a retained original acknowledgement offline
  - Touch:
    - src/core/codex-host.js
    - src/core/workflow.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Run the portable workflow delivery public CLI scenario with the socket unavailable after a known submission. It verifies the original claim bytes and rejection of stale, pending, plain and qualified fixture claims. Fails with: `offline workflow acknowledgement`
    - M2: Run the real isolated Codex controller restart probe. Terminate the caller after acknowledgement and before it records a response. Fresh result lookup reads the original evidence, then the offline identical submission confirms receipt with one provider request total. Fails with: `durable acknowledgement lost`
    - M3 (regression): Run codex-managed-host, agy-workflow-result and bilingual documentation checks.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:fc81440a2d278bb1391d099a0b4088c0aadf25f080a3f7e45ac14880a2ee2192 (keel 5.234.2)
    - M1: Public portable CLI uses the known original acknowledgement with a removed socket. Matched claim bytes remain identical. Uncertain, stale endpoint, malformed, qualified and ordinary claims yield no local acknowledgement.
    - M1.red: offline workflow acknowledgement failed, with submission unknown/submission-unverified where acknowledgement was expected.
    - M1.green: portable workflow delivery passed in codex-managed-host, including the repeated offline confirmation and preserved original snapshot.
    - M2: Native Codex 0.175.0 and the loopback provider executed the crash-window probe. The controller wrote its intent and exited after acknowledgement before updating it. A separate CLI process retrieved the original result and then confirmed the receipt offline.
    - M2.red: durable acknowledgement lost. Original result was visible before disconnection, but repeating the same attempt with the endpoint closed returned unknown.
    - M2.green: Native repeat after endpoint stop returned acknowledged from the unchanged receipt, with one total provider request. Result observation after loss of the host stayed unknown.
    - M3: codex-managed-host, agy-workflow-result and docs-zh-match-english all passed.
    - Review:
      - Status: pass
      - Acceptance check: Both fixture and native cases verify submission facts independently of live execution. No extra work starts on duplicate or invalid evidence.
      - Scope check: The five expected source, test and documentation paths match Touch. The native case used a temporary repository, Codex profile and loopback-only provider.
      - Findings: Resolved here: M1 and M2 cover the offline acknowledgement defect. Durable owner: https://github.com/TanglmChris/keel/issues/544 owns later restart-safe supervisory continuation and production write fencing.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: The caller can confirm the original owned submission after response loss and endpoint outage (D1). Covered by: 1.1
- E2: No new input or weakening of the qualified, plain and unknown claim boundary (D2). Covered by: 1.1
- E3: Actual native restart evidence alongside the catalogue of deterministic cases (D3). Covered by: 1.1
