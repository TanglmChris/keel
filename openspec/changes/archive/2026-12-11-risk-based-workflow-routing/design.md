## Context

- F1 — The source protocol and installed bootstrap currently route by size and module count. Basis: `AGENTS.md`, `assets/bootstrap/AGENTS.md`, and both READMEs on main at `0152fd88`.
- F2 — `full_mode_paths:` is an existing declaration reported by context and doctor. An unreadable declaration reports Full for every change. No Core gate performs routing. Basis: the active routing spec and the public routing validation scenario.
- F3 — A selected OpenSpec task has its own persisted contract fingerprint and scope gates. Basis: `AGENTS.md` and the active Core gates spec.

## Goals / Non-Goals

- Give a fresh agent ordinary-work guidance that permits Lite without OpenSpec artifacts and identifies the cases that require Full.
- Keep the existing decision mechanisms for selected tasks and configured path rules. Runtime recovery and common harness validation remain owned by [#544](https://github.com/TanglmChris/keel/issues/544).

## Decisions

- D1 — Choose Lite by default when an ordinary change is reversible and its impact can be proved with local checks. Check the effect of large or cross-module edits using the same rule. Basis: the approved [#535](https://github.com/TanglmChris/keel/issues/535) decision and the risk classification acceptance in #544.
- D2 — Full covers material permission, data, public contract, architecture, protocol, state machine, migration and irreversible external effects. It also applies on explicit request, for declared Full paths and when the declaration cannot be read. Keep the source repository's hardware escalation. Basis: #544's high-risk examples and the existing protocol and declaration behavior in F1 and F2.
- D3 — Keep selected-task contracts and behavior verification authoritative. Publish one concise routing rule through the existing bootstrap and give practical examples in both READMEs. Basis: #544 requires current tasks to retain their contract, and F3 provides that mechanism. Existing installations receive the wording on their regular versioned protocol refresh.

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

Diff size can point to broader impact. The rule prompts a review and gives agents concrete Full triggers and cases on either side. Existing path overrides remain one-way. The author can roll back this wording by reverting the source change and refreshing the installed protocol.

## Open Questions

None.
