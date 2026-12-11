## 1. Expose the original owner's background observation

- [x] 1.1 Add the optional portable read without changing default traffic
  - Covers:
    - D1
    - D2
    - D3
    - keel-portable-task-execution / Query background terminal evidence through the portable result interface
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
    - M1: Use public workflow result --observe with a completed native result and a background terminal. Verify one bounded native list call, present alongside a result, none-observed for an empty final page, and unknown for a partial page, failed read, unreachable endpoint, changed ownership, or AGY. Compare default queries for no added calls or field and preserve registry bytes. Fails with: `portable background observation`
    - M2 (regression): Re-run existing portable and native observations and the private Codex normal tick fixture. A real completed turn with a live old writer still yields its available result and positive background observation. The query must not start work, stop tools, or change claims.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:ff855fa4a7480890265e5c6fbfb1061c213e0153341ec1165f0a8958d0012117 (keel 5.235.0)
    - M1: Public result fixture checked one native read with limit 1 on the verified original thread. Verified present with an available result, an empty final page, a partial page, read failure, ownership drift, unreachable socket, and AGY. Default reads omitted the observation and the extra RPC. Read operations preserved the claims.
    - M1.red: The public portable background observation fixture exited 1 with Unknown option '--observe'; the same normal result was already available.
    - M1.green: The portable background observation, existing portable-result and existing native-result tests passed. The optional read reported all three states and retained the original result and ownership checks.
    - M2: All 32 Codex host tests passed. On a private Codex 0.177.1 host with a loopback provider, both the unified and native commands observed present alongside a completed turn and available result. The old tool was still live and subsequently performed one local write after a private trigger. Two provider requests, no external action and no new turn or claim changes from observation.
    - Review:
      - Status: pass
      - Acceptance check: Native protocol and private host observations prove the availability of background work without using final-result state as writer authority. Offline and ownership tests prove unknown and default behavior.
      - Scope check: The adapter query, its public flags and fixture, and both CLI references are the five touched paths. The real host ran in a private temporary profile and worktree.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for deployment fencing and in-flight external effects.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Provide a portable positive signal for a completed turn with remaining work (D1). Covered by: 1.1
- E2: Query only original owned evidence, preserve unknown and default reads, and never affect execution authority (D2, D3). Covered by: 1.1
- E3: Trusted deployment proof of writer stop, external effects and successor admission. Durable owner: https://github.com/TanglmChris/keel/issues/544
