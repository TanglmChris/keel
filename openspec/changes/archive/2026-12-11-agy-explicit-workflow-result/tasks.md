## 1. Capture and read an explicit AGY attempt result

- [x] 1.1 Expose result-enabled delivery using the existing AGY claim
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - F3
    - keel-portable-task-execution / Explicit managed AGY workflow attempts can report their original result
  - Touch:
    - src/core/agy-host.js
    - bin/keel.js
    - scripts/validation/agy.py
    - scripts/validation/registry.py
  - Verify:
    - Strategy: vertical-tdd
    - M1: Run the public agy-workflow-result scenario through the existing ACP stand-in. Verify first delivery, exact attempt envelope, duplicate suppression, offline original result, mismatch refusal and corrupt claim preservation. Fails with: `Unknown argument --expect-result`
    - M2 (regression): Run the existing agy-managed-host scenario to preserve legacy receipts, role ownership and permission handling.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:4483221a0940113aa2365756a40e2b5b31ef7bd827318656a3cb9de1f896f925 (keel 5.234.2)
    - M1: Verified the public agy-workflow-result scenario and a live AGY ACP result readback using the same explicit CLI contract.
    - M1.red: agy-workflow-result failed on the first explicit delivery: keel agy: Unknown argument --expect-result.
    - M1.green: AGY stand-in scenario passed with one original prompt, offline result and deduplication, mismatched envelope refusal and unchanged damaged state. Real AGY 1.5.28 returned AGY_NATIVE_RESULT_OK for agy-native-readback. The offline result used an invalid ACP binary and retained the exact session created by start.
    - M2: The unchanged agy-managed-host scenario passed, including legacy behavior, ownership and non-interactive permission denials.
    - Review:
      - Status: pass
      - Acceptance check: Native capture and original-session readback are observed. Attempt mismatch and an uncertain claim produce no result or replacement turn.
      - Scope check: Only the AGY adapter, CLI help and the two declared validation paths changed.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for normal harness switching, automatic recovery and final mixed-harness qualification.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Document the explicit AGY result boundary
  - Covers:
    - D1
    - D2
    - D3
  - Touch:
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: evidence-first
    - Reason: the product behavior is verified in 1.1; this task verifies the operator instructions and portability limits.
    - M1: Both operator guides describe the public explicit AGY delivery and offline result calls, the original ID, and what outcome remains unknown.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:4781507b2f93b0e89c1f8c9c4c0f869f0756619a4483727291ba1e157c44f9ec (keel 5.234.2)
    - M1: Both guides show the two public commands with the same build-42 attempt ID and explain available, unavailable and unknown results. agy-docs, docs-zh-match-english and surfaces-agree-with-code passed.
    - Review:
      - Status: pass
      - Acceptance check: Both languages show the exact previously verified public flow and distinguish results, uncertain submissions and recovery.
      - Scope check: Only the English and Chinese team guides were edited.
      - Findings: Resolved here: M1.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.3 Preserve unknown results for damaged attempt storage
  - Covers:
    - D2
    - D3
    - keel-portable-task-execution / Explicit managed AGY workflow attempts can report their original result / A duplicate or ambiguous claim starts no replacement attempt
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: Extend the same public AGY result scenario with a missing original native session and a null delivery map. A damaged attempt must be unknown and must not accept another submission. Fails with: `damaged result source`
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:c6cda38f4b2180c6a2d31212fa7e10fb5cd6d663de374a2d663b7457ac05290e (keel 5.234.2)
    - M1: The public AGY result scenario varies only the stored native session or delivery map and examines offline observation, retry refusal and byte preservation.
    - M1.red: agy-workflow-result: damaged result source was accepted: missing original session.
    - M1.green: The same scenario passed. Missing native session identity and a null delivery map each return unknown, refuse another submission and preserve the existing bytes.
    - Review:
      - Status: pass
      - Acceptance check: A newly result-enabled claim needs its recorded original session. Removing that identity or corrupting the map cannot substitute the current session or a fresh attempt.
      - Scope check: Only the declared AGY adapter and the existing ACP validation scenario changed.
      - Findings: Resolved here: M1.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "results are returned through the chat-backed receipt" — managed AGY guide historically scopes results to a todo. Updated by: 1.2

## Expectation Coverage

- E1: The same explicit attempt can be submitted and read on AGY with original identity and zero automatic replay (D1, D2, D3, F1, F2, F3). Covered by: 1.1, 1.3
- E2: The guide specifies the native result contract and distinguishes existing E1 qualification (D1, D2, D3). Covered by: 1.2
- E3: Cross-harness recovery, deployment-owned admission, and real mixed-harness workflow qualification. Durable owner: https://github.com/TanglmChris/keel/issues/544
