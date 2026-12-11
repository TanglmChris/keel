## 1. Portable explicit attempt query

- [x] 1.1 Project the original attempt evidence through one read-only command
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - F3
    - keel-portable-task-execution / Query the result of an explicit attempt through a portable interface
  - Touch:
    - bin/keel.js
    - src/core/workflow-result.js
    - src/core/codex-host.js
    - src/core/agy-host.js
    - src/core/managed-role-owner.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Run `node --test --test-name-pattern='portable workflow result' scripts/test_codex_host.js`. Drive the same public command through completed and missing results, async work, typed resource failure, permission blockage, unreachability, absent and conflicting records. Verify no launch, replay or receipt change. Fails with: `portable workflow result command`
    - M2 (regression): Run the codex-managed-host, agy-workflow-result and docs-zh-match-english validation scenarios for existing behavior.
    - M3 (regression): Reuse a saved real AGY ACP receipt and the existing isolated real Codex loopback quota probe with the portable query. Compare original identities and preserve delivery evidence after disconnect.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:bfa047599b6e0a003757c3a0cf548315363316f94660b7164c68cc74b4100479 (keel 5.234.2)
    - M1: The same public command was exercised with matched Codex turn items, stored AGY outcomes, pending work, permission and quota blockage, no result, absent and ambiguous ownership, and an unavailable host.
    - M1.red: portable workflow result command failed with the former CLI reporting repo path was provided more than once.
    - M1.green: portable workflow result presents the same evidence on either adapter passed. Repeated reads preserved exact receipt bytes and issued only allowlisted native read requests.
    - M2: codex-managed-host, agy-workflow-result, docs-zh-match-english and surfaces-agree-with-code passed.
    - M3: The original committed AGY ACP 1.5.28 fixture receipt yielded AGY_NATIVE_RESULT_OK offline. Real Codex CLI 0.175.0 with the isolated loopback provider yielded NATIVE_PORTABLE_CODEX_OK on one submitted model request. The quota fixture reused the original turn, observed blocked/resource-exhausted during the old tool, and unknown after endpoint stop while delivery remained acknowledged. Exactly two provider requests ran in the quota fixture.
    - Review:
      - Status: pass
      - Acceptance check: The public query independently reported acknowledged delivery, known completion or typed blockage, and available, unavailable or unknown results. The same client parsed both adapters and the live read tests used an original saved attempt for each.
      - Scope check: The CLI, existing selection and adapter helpers, documentation and one public boundary test fit Touch. The underlying operations only read original evidence for the selected owner.
      - Findings: Resolved here: M1 distinguishes absent and conflicting ownership and checks that both cases issue no native input. Durable owner: https://github.com/TanglmChris/keel/issues/544 carries portable dispatch, tick and abnormal recovery acceptance.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: One read-only command for explicit attempts on either adapter (D1). Covered by: 1.1
- E2: Known results, terminal behavior, blockage and unknown observations remain distinct (D2). Covered by: 1.1
- E3: No query can reissue the original operation or loosen existing ownership verification (D3). Covered by: 1.1
