## Context

- F1 — The Keel retirement candidate has 42 active specs. Official OpenSpec 2.3.0 initially accepts 23 of them under strict validation and emits 116 length findings. Pinned 1.14.0 accepts all 42.
- F2 — Eight affected capabilities account for 21 of these findings. The prepared candidate has 31 passing in 2.3.0, 42 in 1.14.0, and preserves every prior requirement name and scenario body. Basis: comparison of isolated copies of the retirement candidate.
- F3 — The upstream npm release chain remains blocked on a patched transitive graph. Basis: fresh registry metadata and [#589](https://github.com/TanglmChris/keel/issues/589).

## Goals / Non-Goals

Keep the existing semantics and strict validation while reducing the known migration backlog. The pinned package stays 1.14.0.

## Decisions

- D1 — Retain titles and original scenarios, shorten descriptive wording, and move the already-required continuation details of the external brief into explicit scenarios. Basis: F1, F2 and the incremental compatibility work requested in #589.
- D2 — Validate the full spec set with both strict validators and verify the exact prior scenario bytes. Basis: current strict validation and F1, F2.

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

Shortening a detailed requirement may lose a guard, failure outcome, command, or ownership rule. Compare each body with its current counterpart and preserve those obligations.

## Open Questions

None for this wording migration. Dependency release timing and remaining specs stay in [#589](https://github.com/TanglmChris/keel/issues/589).
