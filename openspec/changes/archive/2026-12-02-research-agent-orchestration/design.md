## Context

- F1 — #581 explicitly requests Multica plus one or two comparable tools, pinned versions, a small-task lifecycle comparison, interruption evidence or explicit unknowns, and at most three ranked recommendations. Basis: issue body read 2026-12-02.
- F2 — Keel exposes stable todo identity, delivery observations and restricted result collection; its portable execution spec explicitly says observation does not establish old-writer release. Basis: `openspec/specs/keel-portable-task-execution/spec.md` and #544 comments through 2026-11-26, read 2026-12-02.

## Goals / Non-Goals

Compare task identity versus execution identity, caller-visible progress, artifacts, acceptance, retry and ownership. Keep deployment burden and product boundaries visible.

Do not implement automatic failover, alter policy, install services or dependencies, invoke paid models, or claim runtime behavior from static inspection.

## Decisions

- D1 — Use Multica as the principal sample and official OpenAI Symphony as the one comparator. Pin each source checkout by commit and record evidence class per finding: documentation, source-confirmed, locally exercised, or unknown. Basis: F1 and the user's instruction to continue the predecessor's work.
- D2 — Use a fixed-commit, read-only content review (read `input.txt`, return its SHA-256, caller checks it) as the common task. Trace dispatch → execution → report → human acceptance in the actual public surfaces and source; inspect failure after the read/result separately. Explicitly mark live upstream execution, tool cancellation, policy inheritance and external-effect reconciliation unverified when not exercised. Basis: #581 permits unknowns on interruption; #544 already uses this small-task pattern.
- D3 — Write the comparison, source index and bounded recommendations only in this change's evidence. Each recommendation states scenario, benefit, existing Keel mechanism and minimum validation; implementation remains owned by #544. Basis: F1, F2 and repository follow-up ownership conventions.
- D4 — Do not copy upstream implementation. Read licenses and identify reuse constraints; source links and original analysis suffice. Basis: no dependency or product change is authorized by this evidence slice.

## Hidden Knowledge / Assumptions

None. Quick-path alignment: the research scope and acceptance are explicit in #581; unverified runtime claims will be labeled rather than converted into authority.

## Coupled Iteration Contract

Not applicable: no generated product artifacts.

## Risks / Trade-offs

Source can drift; immutable commit links and hashes make findings reproducible. A control-plane ownership check is weaker than stopping tools or reconciling remote effects; evaluate them separately. No real service deployment is needed for this source-grounded slice, and its absence must appear in the report.

## Open Questions

None for this investigation. Production cross-harness recovery, policy/budget enforcement and live upstream runtime qualification have Durable owner: https://github.com/TanglmChris/keel/issues/544.
