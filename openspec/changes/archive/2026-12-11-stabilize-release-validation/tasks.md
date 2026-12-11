## 1. Repair the two release validation scenarios

- [x] 1.1 Read the OpenSpec version fields from the doctor diagnostic
  - Covers:
    - D1
    - F1
  - Touch:
    - scripts/validation/hosts.py
  - Verify:
    - Strategy: regression-first
    - M1: Run `python3 -B scripts/validate_plugin.py --scenario runtime-versions-are-checked` from a checkout whose path contains the Keel version and whose OpenSpec pin matches its actual CLI. Fails with: `M3 the resolved OpenSpec is 5.234.1`
    - M2 (regression): Verify that the actual answering OpenSpec version is compared to the pin and the existing real-version mismatch checks pass.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:2265536169152900ba7c18c1cf70a3e107c93d19672fa75b23cabd3eedc186d2 (keel 5.234.1)
    - M1: Matched the OpenSpec version pair from the actual doctor diagnostic in the 5.234.1 checkout.
    - M1.red: runtime-versions-are-checked exited 1: M3 the resolved OpenSpec is 5.234.1; doctor reported 1.14.0 and a matching 1.14.0 pin.
    - M1.green: The same scenario passed from /tmp/keel-validation-5.234.1 with OpenSpec 1.14.0.
    - M2: The existing M4 real CLI versus pin check passed. An isolated repository pinning 1.13.0 produced a real openspec warning with 1.14.0 answering and 1.13.0 pinned.
    - Review:
      - Status: pass
      - Acceptance check: The reproduced path contains the unrelated Keel version. The same public probe passes after the parser fix and actual version disagreement remains visible.
      - Scope check: Only scripts/validation/hosts.py changed.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Wait for the host-run fixture's detached writer
  - Covers:
    - D2
    - F2
  - Touch:
    - scripts/validation/shift.py
  - Verify:
    - Strategy: regression-first
    - M1: Run the public host-run-session scenario with a filesystem barrier after the wake record is visible; prove its detached writer can still be live then and the fixed scenario lets it finish before repository teardown.
    - M2 (regression): Run the existing shift await-clear and one-shot wake regressions to preserve the public lifetime semantics.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:22492067097c2082afc722e0ef24f3980d8369cc407aaceabd2ecfd255da3d6b (keel 5.234.1)
    - M1: The same host-run-session probe uses evidence/slow-shift-writer.cjs to hold the actual wake writer for 4.5 seconds after publishing the clear-triggered wake record.
    - M1.red: The old scenario exited zero before the probe finished, but the probe recorded FINISH false because the fixture was already removed.
    - M1.green: The fixed scenario passed. The same probe recorded FINISH true and the fixture removed its temporary repository only after its exact waiter finished.
    - M2: shift-await-clear and shift-self-wake passed with their existing process and wake assertions.
    - Review:
      - Status: pass
      - Acceptance check: The scheduled start still never wakes the role and clear wakes it once. The actual slow final write reaches an existing fixture before teardown.
      - Scope check: Only scripts/validation/shift.py and this task's evidence changed. Public shift behavior stays unchanged.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Version-bearing directories and genuine version disagreement are reported correctly (D1, F1). Covered by: 1.1
- E2: Scheduled runs never wake the role, clear wakes just once, and teardown waits for the fixture process (D2, F2). Covered by: 1.2
