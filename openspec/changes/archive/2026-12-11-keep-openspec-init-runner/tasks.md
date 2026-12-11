## 1. Scope the OpenSpec upgrade check to explicit commands

- [x] 1.1 Use the selected runner for the entirety of initialization
  - Covers:
    - D1
    - D2
    - keel-openspec-surface-overlay / Keep project initialization on the selected OpenSpec runner
  - Touch:
    - bin/keel.js
    - scripts/validation/install.py
  - Verify:
    - Strategy: regression-first
    - M1: Extend the registered real OpenSpec skill-generation fixture to observe the native update opt-out in internal initialization and preserve the explicit OpenSpec command's environment. Assert project skills and unchanged global config. Fails with: `embedded init registry check`
    - M2 (regression): With actual OpenSpec 1.14.0 and an isolated HTTPS loopback registry, observe no version request from public Keel initialization and one native request from explicit OpenSpec update. Verify both complete project generation without external access.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:5988af5239cfbd20013355f329d7a0e7a788789a68993f6b0fb18a6198f8a1e6 (keel 5.235.0)
    - M1: The registered openspec-skills-only and update-restores-overlays scenarios passed. The actual child used the update-check opt-out only during internal init, while explicit update, project output, and the saved user configuration retained their behavior.
    - M1.red: The registered scenario exited 1 at the ordinary init entry with embedded init registry check used the wrong scope.
    - M1.green: Both registered scenarios passed with the private opt-out confined to the internal generation calls.
    - M2: Real 1.14.0 against an isolated private HTTPS registry made one version request on implicit init before the change and zero after it. Explicit update made one request both times and printed 2.3.0. Both runs produced the project skill and protocol. Evidence: evidence/registry-before.json and evidence/registry-after.json.
    - Review:
      - Status: pass
      - Acceptance check: Public commands exercised the real selected runner and actual version I/O in a private network. Existing project output and explicit update retain their behavior.
      - Scope check: Two declared product paths and the OpenSpec delta. The setting is confined to the child environment; no dependency graph or machine configuration changed.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/589 for remaining Windows reachability and the released dependency replacement.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Keep Keel project generation on the selected dependency without changing the explicit native operation (D1, D2). Covered by: 1.1
- E2: Consumer dependency replacements and Windows advisories. Durable owner: https://github.com/TanglmChris/keel/issues/589
