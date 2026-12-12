## 1. Exercise the installed RC under an older protocol

- [x] 1.1 Repair the existing protocol refresh fixtures
  - Mode: implementation
  - Covers:
    - D1
  - Touch:
    - scripts/validation/hosts.py
  - Verify:
    - Strategy: regression-first
    - M1: Run context-names-the-protocol-refresh and context-archived-guard-does-not-defer-refresh under 6.0.0-rc.1.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:bb8e599bd1fac4612c24b95ea1711f992cea58ee18a5f4633059f6b4201df929 (keel 6.0.0-rc.1)
    - M1: Both existing public CLI protocol refresh scenarios passed with the RC candidate after replacing the actual installed stamp.
    - M1.red: GitHub full gate 48788099737 failed both scenarios with no Protocol line from the unchanged preview stamp.
    - M1.green: Both scenarios returned pass using the repository's existing validation runner with 6.0.0-rc.1.
    - Review:
      - Status: pass
      - Acceptance check: A real old stamp now exercises refresh and archived guard behavior.
      - Scope check: One validation helper and its constant import changed.
      - Findings: Resolved here: M1 removes both full-gate fixture failures.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Continue to prove the public protocol refresh and archived guard behavior with an actual old stamp (D1). Covered by: 1.1
