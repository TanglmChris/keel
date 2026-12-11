## 1. Submit a workflow attempt using its configured adapter

- [x] 1.1 Introduce portable dispatch over the existing managed claims
  - Covers:
    - D1
    - D2
    - D3
    - D4
    - F1
    - F2
    - F3
    - keel-portable-task-execution / Submit one explicit workflow attempt through its registered adapter
  - Touch:
    - bin/keel.js
    - src/core/workflow-result.js
    - src/core/workflow.js
    - src/core/codex-host.js
    - src/core/agy-host.js
    - scripts/test_codex_host.js
    - scripts/validation/agy.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
    - README.md
    - README.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Drive portable workflow dispatch through the public CLI against Codex WebSocket and AGY ACP. Verify acknowledgement and result lookup, busy or blocked state, immutable unknown and plain receipts, and lack of dispatch on conflict. Fails with: `portable workflow delivery`
    - M2 (regression): Run codex-managed-host, agy-workflow-result and CLI documentation scenarios. Preserve native request counts and policy.
    - M3 (regression): Use the existing isolated Codex and AGY native harness fixtures to submit equivalent prompts through the common entry and read their original result. Use a dry isolated proof if provider resources are unavailable, and record that limitation.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:f0e37e6ba9de2e8c6d3de7674fba46d5780ef07afd875d7ae7de160941c4855e (keel 5.234.2)
    - M1: The common submission CLI and result CLI exercised the existing Codex WebSocket and AGY ACP boundaries. One original attempt was acknowledged per adapter. Waiting, permission denial, conflicting role registration, and unknown and old plain claims were checked.
    - M1.red: portable workflow delivery failed: the previous CLI reported usage for its result-only command and exited 1.
    - M1.green: the portable workflow Codex tests passed with the required native reviewer. AGY's ACP scenario passed with offline duplicate acknowledgement, permission denial, and original plain and malformed claim preservation.
    - M2: codex-managed-host, agy-workflow-result and docs-zh-match-english passed. The README CLI checks initially caught the undisclosed --text flag. Both passed after adding the full invocation.
    - M3: Real Codex CLI 0.175.0 with the existing isolated loopback provider returned NATIVE_PORTABLE_CODEX_OK after one provider request and an identical duplicate acknowledgement. The existing isolated real AGY ACP 1.5.28 role returned AGY_PORTABLE_DISPATCH_OK. The original result and duplicate acknowledgement remained available with an invalid host executable.
    - Review:
      - Status: pass
      - Acceptance check: The public CLI used one dispatch and read shape for both native adapters. The standalone fixtures checked the result envelope, retained request identity, approval policy and no additional effects from repeated or refused requests.
      - Scope check: The common command, two adapter wrappers and explicit AGY replay guard, public tests and bilingual documentation match Touch. No production role or provider configuration was touched.
      - Findings: Resolved here: M1 covers capability-gated enrollment and preserves unknown claims. Durable owner: https://github.com/TanglmChris/keel/issues/544 tracks actual approval waiting, tick-boundary recovery and proof of stopped writers.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: One explicit input command for both registered adapters (D1). Covered by: 1.1
- E2: The caller can distinguish native submission states and still uses the original query (D2). Covered by: 1.1
- E3: The adapter retains route, policy, contract and claim boundaries (D3, D4). Covered by: 1.1
