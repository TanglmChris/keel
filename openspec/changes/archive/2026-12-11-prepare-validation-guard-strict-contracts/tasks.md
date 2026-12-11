## 1. Prove the strict-compatible contracts

- [x] 1.1 Verify the public contracts on a temporary projection
  - Mode: diagnose-only
  - Covers:
    - D1
    - D2
  - Read:
    - openspec/specs/keel-native-plugin-package/spec.md
    - openspec/specs/keel-target-surface-diagnostics/spec.md
    - openspec/specs/keel-touch-write-guard/spec.md
    - openspec/specs/keel-validation-runner/spec.md
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: This checks specification wording while retaining existing public obligations.
    - M1: Run both strict validators across all 42 specifications. Require 42 of 42 on OpenSpec 1.14.0 and an improvement from 34 to 38 on 2.3.0.
    - M2: Compare the exact baseline titles and original scenario bodies, plus the behavioral obligations in the amended requirements. Verify only the selected capabilities change.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d5df63b4d37f5a01ab5bbe547d9a1128cdc9244c093e3e2c05cf01a9d4542721 (keel 5.235.0)
    - M1: OpenSpec 1.14.0 passed 42 of 42 and verified standalone 2.3.0 passed 38 of 42, up from 34 against the same main commit. The selected specifications pass both.
    - M2: Compared every existing title and scenario exactly against 01d5637b88fdd1da7a6759c4c88bd93a27e766b8. 17 supplemental scenarios carry existing requirements. Retain the exact plugin update outcomes and time limits, target diagnostics, protected push rules, and validation reporting boundaries in the rewritten clauses.
    - Review:
      - Status: pass
      - Acceptance check: Both strict check results required full inventory. Requirement and scenario coverage checked before the sync.
      - Scope check: Only temporary projections and this record were used in the verification task. The gated sync targets the declared capabilities only.
      - Findings: Resolved here: M1 removes 30 strict length warnings. Durable owner: https://github.com/TanglmChris/keel/issues/589 for the dependency remediation and any remaining specifications.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Retain behavior while meeting strict validation for the selected specifications (D1, D2). Covered by: 1.1
