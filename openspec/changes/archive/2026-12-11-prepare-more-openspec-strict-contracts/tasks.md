## 1. Revise the eight existing capability contracts

- [x] 1.1 Verify the shortened requirements against both strict validators
  - Mode: diagnose-only
  - Covers:
    - D1
    - D2
  - Read:
    - openspec/specs/keel-merged-branches/spec.md
    - openspec/specs/keel-unattended-triage/spec.md
    - openspec/specs/keel-verification-layering/spec.md
    - openspec/specs/keel-agy-managed-roles/spec.md
    - openspec/specs/keel-codex-host-team/spec.md
    - openspec/specs/keel-external-agents/spec.md
    - openspec/specs/keel-full-lite-routing/spec.md
    - openspec/specs/keel-portable-task-execution/spec.md
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: This is a specification wording migration. Strict validator acceptance and preservation of obligations are the observed outputs.
    - M1: Compare the untouched and candidate 42-spec inventories with strict OpenSpec 1.14.0 and 2.3.0. All eight target specs must pass on each, and all original titles and scenario bodies must match byte for byte.
    - M2: Review the scope of each existing authorization, native recovery refusal, and evidence contract in the paired prose. Verify both additional external-brief scenarios contain requirements already present in its original description.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:bfc2d256b7d7a873aa5b32b85885329dce39922cff7233118abad314174af545 (keel 5.235.0)
    - M1: Matched every approved delta to the previously checked candidate bytes on the exact #606 merge tree. Pinned 1.14.0 passed 42/42 and official 2.3.0 passed 31/42, up from 23/42. All eight selected capabilities pass in both candidates. All requirement titles and original scenario bodies compare exactly.
    - M2: Reviewed path and ownership checks, named denials, non-replay, endpoint migration order, worktree boundaries, original attempt receipts, and every listed verification clause. The two added brief scenarios keep output and prohibitions already in the original requirement, with the Keel process continuing to print rather than launch the command.
    - Review:
      - Status: pass
      - Acceptance check: Both validator invocations use --specs --strict and cover the full 42-spec set. The target only removes long descriptions.
      - Scope check: The task compared temporary copies and records. The authorized sync promotes only eight specified capability files and does not modify source, build, or dependency configuration.
      - Findings: Resolved here: M1 removes 21 strict length findings. Durable owner: https://github.com/TanglmChris/keel/issues/589 for the pinned npm dependency and remaining eleven specifications.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Preserve existing obligations, requirement identities, and the original scenarios. Covered by: 1.1
- E2: Remove twenty-one strict length findings without lowering the validation standard. Covered by: 1.1
- E3: Select an upstream fixed dependency graph and finish the remaining spec migrations. Durable owner: https://github.com/TanglmChris/keel/issues/589
