## 1. Preserve the newer project skill format

- [x] 1.1 Preserve official unversioned shared skills on older CLI initialization
  - Mode: implementation
  - Covers:
    - D1
    - D2
    - D3
  - Touch:
    - bin/keel.js
    - scripts/validation/install.py
  - Verify:
    - Strategy: regression-first
    - M1: Extend and run the existing init-never-downgrades-openspec scenario. Assert that init and doctor preserve a configured unversioned OpenSpec surface, without blocking a custom unmarked skill. Fails with: `rewrote the unversioned OpenSpec skill`
    - M2 (regression): Use the verified official 2.3.0 skill corpus in a disposable repository with home read-only. Compare the upstream skill bytes before and after legacy Keel init, and confirm Keel overlay refresh and doctor output.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:19e8b964dce2da8dbb571023b6ee3ac52fbebc633c138393e33a91eb2cc544ac (keel 5.235.0)
    - M1: init-never-downgrades-openspec passed for the official unstamped layout, a custom unmarked skill, newer and older stamped skills, and doctor reporting.
    - M1.red: Before the change the pinned CLI ran forced generation and rewrote the unversioned OpenSpec skill.
    - M1.green: After the change init retained the official skill, refreshed protocol and overlay, and doctor reported the format with the actual CLI version. The custom fixture still generated normally.
    - M2: Real OpenSpec 2.3.0 output, fixed Keel with OpenSpec 1.14.0. All seven original skill files matched SHA-256 after init in a network-disabled shell with home read-only. Four overlays stayed present and doctor reported the shared unstamped format without an exact generator version.
    - Review:
      - Status: pass
      - Acceptance check: Public init and doctor recognize the observed OpenSpec format and preserve its skill contents. Explicit native commands retain their existing routing.
      - Scope check: Only the version inspection, init/doctor diagnostic, and existing regression scenario changed. The scoped verification touched disposable fixtures only.
      - Findings: Resolved here: M1 and M2 prevent the observed 2.3 to 1.14 rewrite. Durable owner: https://github.com/TanglmChris/keel/issues/589 for published dependency remediation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Preserve normal behavior for equal, older or absent generatedBy stamps." — keel-openspec-surface-overlay requirement Project init never downgrades OpenSpec surfaces. Updated by: 1.1

## Expectation Coverage

- E1: Preserve OpenSpec content using the verified later format and keep existing stamped behavior (D1, D2, D3). Covered by: 1.1
- E2: Move the Keel npm default onto a corrected OpenSpec dependency chain. Durable owner: https://github.com/TanglmChris/keel/issues/589
