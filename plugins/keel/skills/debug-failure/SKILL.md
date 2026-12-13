---
name: debug-failure
description: Use when a Keel task fails unexpectedly, repeats without progress or needs a stop decision. Skip expected reds and permitted provisional failures.
user-invocable: false
---

# debug-failure

## Context to read

Inspect the failure and selected OpenSpec task's check, Acceptance, Mode, Read, Touch, Evidence, Autonomy boundary and stops. Read related files as needed. Before settling on a cause, consult Execution and review checks in keel/lenses/ for the lens whose `Applies when:` header matches the change or failing surface. If no lens matches, skip this step.

## Recovery and stopping

Within the contract and host limits, investigate, inspect help, refine the implementation and rerun the agreed check. There is no fixed attempt count. Continue while each attempt adds evidence and no stop applies. Stop on no progress. Preserve the checkout and evidence on failure or context pressure. Roll back to last-green only with explicit task or user authority.

For Coupling: required, consult the design contract, Candidate Boundary and Stop Rules. A permitted provisional failure is expected rather than a stop. Verify final assertions at the candidate completion gate. Immediately honor task stops for scope, missing authority, irreproducible evidence, or baseline or acceptance changes.

## Report boundary

Report the original key error and what each attempt changed. For work outside Touch, leave files alone. Report an Out-of-scope Need naming the area, reason, consequence, minimal change and evidence.

Follow-ups are limited to directly observed blockers, risks, missing scope, or escalation needs. Do not include roadmap suggestions, new feature suggestions, unrelated architecture critique, or opportunistic refactor suggestions.

## Standalone use

Report Summary, Failed command, Failure evidence, Attempts, Current hypothesis and Required decision.
