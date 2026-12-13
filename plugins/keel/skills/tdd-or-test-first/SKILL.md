---
name: tdd-or-test-first
description: Use when a selected OpenSpec task needs test-first or specialist proof for defects, hardware, equivalence, mandated sequences or unclear requirements. Skip ordinary behavior tasks.
user-invocable: false
---

# tdd-or-test-first

## Context to read

Use the selected OpenSpec task's compiled capsule from `keel gate task-start`. Record its fingerprint in Evidence `Contract` before implementation. Follow Mode, Read and Touch. Exercise the public interface against the acceptance criteria. Mock only system boundaries. Keep each M<n> check and its subcases in one bullet.

Before finalizing the strategy and first check, consult Execution and review checks in keel/lenses/ for the lens whose `Applies when:` header matches the change or file types. If no lens matches, skip this step.

## Strategy selection

At authoring, choose the least costly proof by asking what would make Acceptance false. Size, risk, model and cost of obtaining a red cannot waive a required proof. Read adjacent `guidance.md` before choosing unless keel/config.yaml declares `executor_tier: high`. All criteria apply at both tiers. Use the selected Verify strategy during execution.

- `behavior` for ordinary features without stricter obligations. Choose test order and record each observed public outcome once.
- `vertical-tdd` when chosen or required. Complete one failing check and its minimal fix before the next.
- `regression-first` for a defect. Reproduce and verify the fix with the same check.
- `characterization` or `snapshot-characterization` to preserve exact outputs or snapshots. Keep byte-level coverage.
- `rendered-behavior` for interactions. Exercise the real UI. Strict red-green is optional by cost.
- `equivalence` for unchanged measurements. Declare resolvable git `Base:` distinct from HEAD and nonempty `Fields:`. Run A/B as M<n>. No red owed. A newly added scenario also needs sibling red-green coverage of that entry.
- `evidence-first` only when no meaningful red exists, e.g. documentation or diagnosis. State observable proof and a `Reason:` beside Strategy in every mode.

## Evidence

Record concrete M<n> results. Both red-green strategies also require .red and .green on each new check. Mark an already passing check (regression) to omit that pair. Keep at least one untagged check for red-green strategies. Only regression results may be `deferred to C<n>` in Change Verify. Supply all declared Change Evidence before close.

- `Fails with:` requires the declared literal in .red. Choose a stable diagnostic fragment every red for that check shares.
- `Detects:` names a mutation and its expected failure. Exercise it, record the failure in .detects and restore the candidate.
- `Measured:` requires the declared literal in the bare result.
- `artifact <path> sha256:<digest>` must resolve inside this change and match its bytes. Review the claim independently.

## Coupled-task preflight

For Coupling: required, reconcile design's Coupled Iteration Contract with Candidate Boundary, Stop Rules and Evidence. Run the named preflight or inspect named evidence before edits. If incomplete or conflicting, stop and report the gap, and do not infer the missing decision.

## Standalone use

Name the public interface, behavior, command and observed result. Include red and green when required.
