## 1. Align Node support for Keel

- [x] 1.1 Enforce the approved runtime floor
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - keel-release-artifact / The CLI enforces the published Node support floor
  - Touch:
    - package.json
    - npm-shrinkwrap.json
    - bin/keel.js
    - .github/workflows/test.yml
    - .github/workflows/publish.yml
    - README.md
    - README.zh-CN.md
    - scripts/validation/chat.py
  - Verify:
    - Strategy: regression-first
    - M1: Run the public CLI with actual Node 20.20.0 and 22.22.0. Confirm rejection names the floor and running version, and the supported CLI exits zero. Fails with: `old Node accepted`
    - M2 (regression): Check manifest and shrinkwrap root engines agree, every resolved entry matches the baseline, and both workflow runtimes match the floor. Run README command and bilingual checks and the three bridge scenarios against real Node 22.
  - Coupling: required
  - Candidate Boundary:
    - Develop one consistent manifest, lock root, CLI and CI candidate. Complete after the minimum-runtime tests and unchanged dependency graph pass.
  - Stop Rules:
    - Stop if the candidate changes a resolved dependency entry, needs installation approval, or requires touching a file outside the capsule. Preserve the candidate and its evidence on failure.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:83a127d10077479473679b661bca6f94c452f07f549ff35166c629078a68fb5a (keel 5.234.2)
    - M1: Actual Node 20.20.0 and Node 22.22.0 invoked the source CLI through the version command.
    - M1.red: old Node accepted. The original Node 20.20.0 command printed keel 5.234.2 and exited zero.
    - M1.green: Node 20.20.0 now exits nonzero and prints requires Node.js 22.20.0 or newer (running 20.20.0). Node 22.22.0 printed the regular CLI version.
    - M2: All 70 resolved entries and direct dependency fields match the baseline. Both workflow runtimes, the manifest and lock agree with 22.20.0. The two README CLI checks, bilingual docs and three chat bridge scenarios passed on Node 22.22.0.
    - Review:
      - Status: pass
      - Acceptance check: Public CLI behavior verifies the cutoff on real runtimes. Configuration and docs agree, and all three real WebSocket client fixture pathways pass on supported Node.
      - Scope check: The eight scoped files align runtime metadata, rules and instructions. No resolved dependency or installed runtime was changed.
      - Findings: Resolved here: M1 verifies early refusal and M2 confirms the lock entries. Durable owner: https://github.com/TanglmChris/keel/issues/589 tracks the upstream dependency repair and packaged release verification.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Node.js `>=20.19.0`" — READMEs, manifest, shrinkwrap and CI defaults. Updated by: 1.1
- I2: "On the Node 20 floor the bridge scenarios report themselves skipped" — bridge validation guidance and the duplicate CI setup. Updated by: 1.1

## Expectation Coverage

- E1: An older Node is rejected before dispatch and a supported Node works (D1). Covered by: 1.1
- E2: Publish metadata, guidance and both CI runtimes agree (D2). Covered by: 1.1
- E3: The dependency graph is preserved and OpenSpec repair retains its owner (D3). Covered by: 1.1
