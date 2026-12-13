## 1. CLI

- [ ] 1.1 Show the version
  - Covers:
    - E1: The CLI prints its package version on request.
  - Touch:
    - src/cli.js
    - test/cli.js
  - Verify:
    - Strategy: behavior
    - M1: Run node test/cli.js. Check that --version prints the package version and --help still lists options.

## Invalidates

- None.

## Expectation Coverage

- E1: Version output and existing help. Covered by: 1.1

<!-- Replace the example with your task. Omit the entire Evidence block until
keel gate task-start --record generates it. Never drop an existing record.
Use keel-task-capsule/v1 defaults unless the task differs. A subagent is the model's choice, treated as the main agent is.
For diagnosis use - Mode: diagnose-only with Touch: none.
Stop if: Requires modifying files outside Touch.

Covers names a source expectation (capability / requirement / scenario,
D<n>/F<n>/A<n>/Q<n>, accepted hidden-knowledge assumption or domain lens).
Only a Q<n> that OPENS an entry requires an authorized fallback.
Replace None above for each stale statement, e.g.
- I1: "exact stale wording" — README.md. Updated by: 1.1
Use "Durable owner:" with an https URL or any repo-relative path that exists
outside this change (never HANDOFF), or "Discard reason:" with rationale.
Findings may also use "Resolved here:" with M1 or an existing repo path.
"Discard rationale:" is accepted. Status: one of pass, passed, complete, completed, ok, done.

Choose the strategy explicitly. Keep specialist requirements including equivalence.
For red-green use .red/.green in addition to the bare result and keep at least one check untagged.
The following illustrates a recorded alternative, not a second task.
-->

<!-- Red-green example
  - Verify:
    - Strategy: vertical-tdd
    - M1: Check --version against the package version.
    - M2 (regression): Check --help still lists options.
  - Evidence:
    - Contract: pending
    - M1: pending
    - M1.red: pending
    - M1.green: pending
    - M2: pending
    - Review:
      - Status: pending
      - Acceptance check: pending
      - Scope check: pending
      - Findings: pending
    - Blocker: none
    - Reauthorizations: none
-->
