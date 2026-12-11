## 1. Make five existing capabilities pass strict validation in both versions

- [x] 1.1 Compare and validate the shortened requirement bodies
  - Mode: diagnose-only
  - Covers:
    - D1
    - D2
    - keel-cli-output-contract / Output written for a program arrives complete
    - keel-decision-precedent / A precedent answers a recurrence and never reclassifies a decision
    - keel-owner-language / A declared owner language is restated where replies are written
    - keel-release-artifact / The published package is determined by the repository, not by the machine
    - keel-worktree-overview / One read-only command lists every worktree's state
  - Read:
    - openspec/specs/keel-cli-output-contract/spec.md
    - openspec/specs/keel-decision-precedent/spec.md
    - openspec/specs/keel-owner-language/spec.md
    - openspec/specs/keel-release-artifact/spec.md
    - openspec/specs/keel-worktree-overview/spec.md
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: The authored delta changes normative wording without changing behavior. Compare authoritative clauses and scenario bytes, then run the official validators on original and synced candidate specs.
    - M1: Compare the five original and candidate specs in isolated roots with OpenSpec 1.14.0 and official 2.3.0, each with validate --specs --strict. Confirm each of the five length failures disappears in 2.3.0 and 1.14.0 still accepts every capability. Compare all titles and scenario text byte for byte.
    - M2: Review each shortened body against the existing obligations, including exit codes, unattended admission, structured owner replies, tracked-only package paths, and non-mutating worktree inventory.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:71f2b31c031a76672d0c751f7761a1627bd8e1a22bdeec1827d3d021f02471c1 (keel 5.235.0)
    - M1: Ran validate --specs --strict on the same five original and candidate specs in isolated roots. OpenSpec 1.14.0 accepted all five both before and after. The SHA-256 verified official 2.3.0 validator rejected all five originals, one length finding each, and accepted all five candidates. Requirement headings, scenario headings and the complete scenario blocks matched byte for byte. The synchronized 40-spec set passed 40/40 on 1.14.0 and 16/40 on 2.3.0, up from 11/40.
    - M2: Compared the exact old and new prose. Preserved complete stdout and exit codes, owner authorization for unattended admission and precedent limits, owner language in both hook contexts and structured replies, tracked-only deterministic package membership with effective residue exclusions, and every worktree field with missing-directory, as-of-fetch and read-only semantics.
    - Review:
      - Status: pass
      - Acceptance check: The original-versus-candidate comparison covers every selected capability, with strict validation preserved and no change to any scenario.
      - Scope check: Diagnosis wrote only temporary copies and task evidence; sync will promote only the five reviewed requirement bodies.
      - Findings: Resolved here: M1 removes five strict length failures. Durable owner: https://github.com/TanglmChris/keel/issues/589 owns the fixed npm graph and remaining spec migration.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Preserve existing observable requirements and all scenarios. Covered by: 1.1
- E2: Keep the fixed strict gate and make its next version usable without weakening acceptance. Covered by: 1.1
- E3: Select a compatible fixed npm dependency graph and address the remaining specifications. Durable owner: https://github.com/TanglmChris/keel/issues/589
