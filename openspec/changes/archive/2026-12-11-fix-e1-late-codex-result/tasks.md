# Tasks

## 1. Repair the E1 result read

- [x] 1.1 Preserve the unique original E1 final answer
  - Covers:
    - keel-portable-task-execution / Observe the unique final answer of a qualified Codex workflow turn / A late tool item follows the original final answer
    - keel-portable-task-execution / Observe the unique final answer of a qualified Codex workflow turn / Native evidence cannot prove a unique matching answer
    - D1, D2, D3
  - Touch:
    - src/core/managed-task-result.js
    - src/core/codex-host.js
    - scripts/test_codex_host.js
    - scripts/test_codex_workflow_e1_native.py
  - Verify:
    - Strategy: regression-first
    - M1: `node --test --test-name-pattern='workflow E1' scripts/test_codex_host.js` proves that late items, multiple pages and identity checks preserve exactly the original answer. Negative arms include wrong turn, wrong attempt, missing and ambiguous answer, incomplete pagination and the unaffected newest-item legacy read.
    - M2: `python3 -B scripts/test_codex_workflow_e1_native.py` uses pinned Codex 0.173.0. Capture original turn result before and after known native writers exit and a real tool item becomes newest. Prove real wrong-attempt, no-answer and ambiguous answers remain unavailable. Preserve E1 frozen input, offline and mixed-version observations.
    - M3 (regression): `node --test scripts/test_codex_host.js scripts/test_codex_onboarding.js` preserves existing Codex including Chat and ordinary workflow results.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d9eb63ade881825e4bcac20df2289bd4934014182f3c270cdd372af916e0cf18 (keel 5.234.1)
    - M1: The public CLI exercises the newest-item failure, late items across pages, foreign turn and attempt, missing and ambiguous answers, stalled pagination, and the unchanged ordinary workflow reader.
    - M1.red: artifact openspec/changes/fix-e1-late-codex-result/evidence/unit-red.log sha256:943cbe4a3b6d57c556ee50d78d53e943fa625d7b228be01b736f201b46d08e29
    - M1.green: artifact openspec/changes/fix-e1-late-codex-result/evidence/unit-green.log sha256:37aceb9372ac2fe2efa54787200b0c9e6ece0c63a5d8d4677678ebc52af64e87
    - M2: On exact native Codex 0.173.0 the original result remains available after the three supervised fixture processes exit and commandExecution becomes newest. The wrong attempt, missing final answer, and two final answers remain unavailable. Frozen input, mixed-version refusal and offline behavior still pass.
    - M2.red: artifact openspec/changes/fix-e1-late-codex-result/evidence/native-red.log sha256:5eb820e0123d0d21168b04b34932237aade892a43146bd5f5a6fb57151052d22
    - M2.green: artifact openspec/changes/fix-e1-late-codex-result/evidence/native-green.log sha256:cd92e9fff2b251b2f3a1a31dfb1719bde343454586137d5906aad6a2df71a7ea
    - M3: artifact openspec/changes/fix-e1-late-codex-result/evidence/codex-regression.log sha256:6e62c6fef81ebf358cab9570eba93a0b46a6303e207fad713269aa27073af4fd
    - Review:
      - Status: pass
      - Acceptance check: The real red and green observe the same item ordering and exact original attempt/result before and after all three original fixture processes exit. Three real negative arms and bounded cross-page identity checks withhold invalid or unverified results. The stop observation is still independent.
      - Scope check: Only the result reader, its E1 call site and the declared CLI/native tests were edited. Chat and ordinary result selection, protocol, receipt format, version restrictions, production and cross-host behavior are preserved.
      - Findings: Resolved here: M1 and M2 prove the late-tool result regression is fixed. Durable owner: https://github.com/TanglmChris/kaiwu-ip/issues/601 owns candidate integration and product signoff. Durable owner: https://github.com/TanglmChris/keel/issues/544 owns broader host support.

## Invalidates

- None.

## Expectation Coverage

- E1: Exact E1 result and bounded fail-closed native inspection (D1, D2). Covered by: 1.1.
- E2: Fixed native evidence and previous interfaces (D3). Covered by: 1.1.
