## 1. Qualify approval recovery on the original native host

- [x] 1.1 Record native observation and recovery boundaries
  - Covers:
    - D1
    - D2
    - keel-portable-task-execution / Observe native approval waits through the portable result interface
  - Touch:
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: evidence-first
    - Reason: This records native host evidence and the existing public CLI behavior with no runtime modification.
    - M1: On the published artifact and isolated Codex 0.177.1, distinguish late first attachment, replacement with overlap, replacement after a gap, and App Server process restart. Check exact turn and request, original portable acknowledgement and result, and that no test command or second prompt executed.
    - M2: Verify the English and Chinese instructions distinguish query, native attach and process loss. Validate all OpenSpec requirements strictly.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:918085d38336d37eae26ce87639e682789648d262ad1e922a09cf6e4e5c0eeb8 (keel 5.235.0)
    - M1: Official Keel 6.0.0-rc.4 and real Codex 0.177.1 were exercised in four private cases with a loopback provider and read-only home. A late first subscriber, an overlapping replacement and a replacement after a gap each received exactly the native request for the original turn, declined the fixture command and completed that original turn. Killing and restarting the private app-server reported the exact original turn as interrupted, preserving acknowledgement and no result, with no second model request and no tool execution. See evidence/native-codex-0.177.1.jsonl.
    - M2: Both language references distinguish portable read, native attach, server restart and remaining writer proof. The registered bilingual documentation check passed.
    - Review:
      - Status: pass
      - Acceptance check: Four isolated runtime cases validate live pending approval recovery and the original known interrupted execution after process loss.
      - Scope check: Two CLI references, one requirement clarification, and fixed readback evidence. No runtime behavior or permissions changed.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for production approval, ownership and effects validation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Native listener recovery remains distinct from process loss (D1). Covered by: 1.1
- E2: Approval evidence grants no replacement input or writer authority (D2). Covered by: 1.1
- E3: Production approval cutover, external effects and fencing. Durable owner: https://github.com/TanglmChris/keel/issues/544
