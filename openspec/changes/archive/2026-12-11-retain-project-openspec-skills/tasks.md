## 1. Keep default skill generation project-local

- [x] 1.1 Set the documented native project scope at the generation boundary
  - Mode: implementation
  - Covers:
    - D1
    - D2
  - Touch:
    - bin/keel.js
    - scripts/validation/install.py
  - Verify:
    - Strategy: regression-first
    - M1: Run the openspec-skills-only scenario and require init and update subprocesses to receive the project scope even with a competing default, while ordinary config inspection retains the input environment. Fails with: `generation did not use project scope`
    - M2 (regression): Exercise the actual 2.3.0 standalone on a fresh and legacy target inside a temporary repository with read-only home and no network. Assert its local overlay and unchanged pre-existing spec, with existing 1.14.0 behavior covered by the registered scenario.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:1997ae1e30febc59616a8e4fe63a1c618c5f62f33a2bf1322ada85077a3b08ba (keel 5.235.0)
    - M1: The existing openspec-skills-only and update-restores-overlays scenarios passed. Initializers and updates received project scope. Ordinary config inspection kept the fixture's global input.
    - M1.red: Before the change, the existing init entry failed with generation did not use project scope.
    - M1.green: Both named scopes and existing update behavior passed after adding the project-scope environment to the generation wrapper.
    - M2: artifact openspec/changes/retain-project-openspec-skills/evidence/native-scope-results.jsonl sha256:5d20c2dbb2c03df4af60e93d8718eab0178eb8729b95721b27a396cea3745f3e
    - Review:
      - Status: pass
      - Acceptance check: Official 2.3.0 generated four project overlays per target on fresh and old repositories. The Linux sandbox mounted home read-only and networking was disabled. Four legacy specs matched their exact prior bytes and passed strict validation.
      - Scope check: The wrapper only changes the environment of skill generation. Native flags, the user's global settings and the pinned package graph are preserved.
      - Findings: Resolved here: M1 and M2 prove the project-scope default. Durable owner: https://github.com/TanglmChris/keel/issues/589 for the upstream package chain and generated version metadata.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Default generation remains local across both OpenSpec versions (D1, D2). Covered by: 1.1
- E2: Published dependency and newer generator version-stamp behavior. Durable owner: https://github.com/TanglmChris/keel/issues/589
