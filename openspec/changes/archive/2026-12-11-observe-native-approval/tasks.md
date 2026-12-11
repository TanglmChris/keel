## 1. Expose owned native approval waits

- [x] 1.1 Add approval evidence to the opt-in portable result query
  - Covers:
    - D1
    - D2
    - keel-portable-task-execution / Observe native approval waits through the portable result interface
  - Read:
    - src/core/workflow.js
    - src/core/codex-host.js
    - scripts/test_codex_host.js
  - Touch:
    - src/core/workflow.js
    - src/core/codex-host.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Through public workflow result, assert approval waiting for the original active Codex turn, none-observed for other active flags, and unknown for missing flags, unreachable host, unsupported adapter, completed original with a newer waiting turn, or changed ownership. Assert default bytes, native method inventory, and claims stay intact. Fails with: `portable approval observation`
    - M2 (regression): Run Codex host tests and verify the native approval flag against Codex 0.177.1 in an isolated worktree, while an approval is pending and after declining the same request.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:4e8eb34b56a512489344245c1b4f7aaf16a77719456979e7d39d0ac0ed30e42b (keel 5.235.0)
    - M1: Public workflow result tested waiting, an unrelated active flag, missing flags, old result alongside a newer active turn, ownership drift, a closed endpoint and AGY. Default output and receipt bytes stayed intact. The host received only the existing read operations.
    - M1.red: The public test failed with portable approval observation because approval was undefined while the original active turn reported waitingOnApproval.
    - M1.green: The same test passed with approval waiting and unchanged running/pending states; negative cases remained distinct.
    - M2: All 29 Codex host tests passed. On real Codex 0.177.1 with a private profile and loopback provider, the portable query observed waiting from a new connection. Declining the original request on the supervising connection completed that same turn, yielded its saved result, and left receipts byte-identical. The command never executed. See evidence/portable-codex-0.177.1.txt.
    - Review:
      - Status: pass
      - Acceptance check: Public CLI regressions and the native Codex probe verify matching original execution, the read-only approval snapshot, historical isolation, and preserved result and ownership.
      - Scope check: One new opt-in field, five allowed product paths, and only existing native reads.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for production approval routing and restart, writer isolation, and external effects.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Expose the original attempt's approval wait at the portable query boundary (D1). Covered by: 1.1
- E2: Preserve default queries and execution authority (D2). Covered by: 1.1
- E3: Deployment-dependent fencing and effects. Durable owner: https://github.com/TanglmChris/keel/issues/544
