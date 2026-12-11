## 1. Preserve Codex's typed model-unavailable outcome

- [x] 1.1 Project the typed reason on the verified original attempt
  - Covers:
    - D1
    - D2
    - keel-portable-task-execution / Report typed native model unavailability on the original attempt
  - Touch:
    - src/core/codex-host.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Query the same original record with the typed native failure, a message-only lookalike, and a generic response error. Check exact delivery evidence, absent result, read-only RPCs and unchanged source. Fails with: `native model unavailability`
    - M2 (regression): Run the real isolated Codex 0.177.1 HTTP-404 and HTTP-429 comparison and the existing managed-host and bilingual documentation scenarios. Verify one prompt on original identity with no automatic replacement.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d4f789357a32b16ff43c803765f3d5749af34323d074a7e7519384675280de1f (keel 5.235.0)
    - M1: The same original CLI record reports acknowledged delivery, failed/model-unavailable for the exact native type, and an unavailable result. Message-only and structured response failures remain generic. Repeated reads preserve the exact receipt and the allowlisted native read-only requests.
    - M1.red: The existing public portable test failed with native model unavailability because the typed model error was reported as generic failed.
    - M1.green: The same fixture distinguished the typed case from both comparison cases and verified existing read-only and original-receipt invariants.
    - M2: All 29 managed Codex host tests and the bilingual documentation check passed. Real Codex 0.177.1 using a private loopback provider reported modelNotFound on one request to the unavailable fixture model and a generic structured native error for HTTP 429. The candidate separated these outcomes, preserved the acknowledgement and started no second prompt. See evidence/candidate-after.jsonl.
    - Review:
      - Status: pass
      - Acceptance check: The original host and attempt are verified; known candidate failure is distinguishable, partial text is unavailable, and repeated delivery keeps one provider request.
      - Scope check: Four allowed paths plus portable spec and archive. No native model routing, receipt persistence or permission changes.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for deployed candidate selection, ownership and effect proof.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Explicit native model failure is distinguishable through the portable interface (D1). Covered by: 1.1
- E2: A public read leaves other errors, authority and deduplication intact (D2). Covered by: 1.1
- E3: Choosing a configured replacement with effect and writer proof. Durable owner: https://github.com/TanglmChris/keel/issues/544
