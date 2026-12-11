## Context

- F1 — The npm package, lock, CI and READMEs currently declare or exercise Node 20. Basis: package.json, npm-shrinkwrap.json, both workflows and both READMEs at the current main baseline.
- F2 — The 2026-12-11 isolated #589 candidate proved the Node 22.20 preflight separately from the OpenSpec pin and found a new npm tar advisory in the candidate dependency graph. Basis: [#589](https://github.com/TanglmChris/keel/issues/589#issuecomment-7615865346).

## Decisions

- D1 — Require Node 22.20.0 or newer before command dispatch, deriving the diagnostic from the manifest and rejecting an older actual runtime. Basis: the owner's explicit 2026-12-11 decision.
- D2 — Keep the manifest and shrinkwrap root floor aligned. Use the exact supported floor for full CI and publishing. The chat bridge runs in that full CI, so the second Node setup is redundant. Basis: F1 and D1.
- D3 — Ship the runtime-floor change separately from the OpenSpec package choice. Preserve all resolved dependency entries and leave #589 open for verified dependency repair and release. Basis: F2 and the owner's requested incremental work.

## Hidden Knowledge / Assumptions

None.

## Coupled Iteration Contract

- Coupled artifacts: Node floor in package.json, shrinkwrap, both workflow runtimes, CLI preflight and bilingual documentation.
- Invalidation triggers: support floor changes.
- Required regeneration: synchronize the advertised and tested runtime. The shrinkwrap root metadata follows the manifest, with resolved entries compared against the immutable baseline.
- Final assertions: actual Node 20 exits before command dispatch and reports the floor; actual supported Node dispatches normally; manifest, lock, workflows and docs agree; dependency entries remain identical.
- Conflict authority: D1. A required dependency resolution change returns to #589.
- Baseline policy: preserve the prior pinned graph and verify against the task's original HEAD. Provisional metadata mismatches are allowed inside the candidate.

## Open Questions

None.
