## Context

- F1 — In a 136-worktree repository, the full context CLI took 15.335 seconds. An instrumented comparison deferring the repository sync summary took 7.968 seconds, removed 136 Git status calls and retained the same ambiguous task outcome. Basis: #600 diagnostic comment 7617689663.
- F2 — The shared hook uses independent child timeouts for version and context, may also inspect the version on PATH, and combines three context failure causes in one line. The default host SessionStart command timeout is 15 seconds. Basis: packaged manifests and `plugins/keel/scripts/session-start.js`.
- F3 — The full inventory is selection-neutral. Task ownership, branch locks, current worktree warnings and recent issue hints each have dedicated paths. Basis: `src/core/context.js` and the existing stateless continuity spec.

## Goals / Non-Goals

Deliver the authoritative startup context within the available budget where possible. Preserve task ownership and ordinary diagnostics. This change leaves Git ownership inference, the mail hooks and host manifests to their existing contracts.

## Decisions

- D1 — The shared hook marks only its own context subprocess with an internal SessionStart projection environment value. The CLI skips the cross-worktree sync summary for this projection. Keep the current worktree check, ownership, role, lock, and task or fallback authority. The explicit CLI command continues to include the full summary. Basis: F1, F3 and #600.
- D2 — With the 15-second host default and 12-second forwarding default, allow the hook's local CLI children a shared monotonic 11-second default maximum. An existing positive smaller timeout override remains usable. The version probe, context read, and optional PATH CLI check all consume remaining time. If forwarding consumed the local budget, the old hook reports the exhausted budget instead of starting more subprocesses. Basis: F2 and #600. This does not change the forwarding mechanism or host manifest.
- D3 — Report a concise timeout with its startup budget, an operational failure with bounded exit detail, or empty output distinctly. Preserve the malformed output fallback, the existing manual command and both host channels. Do not embed child stdout or stderr in failures. Basis: #600's stated diagnostics and the native runtime projection spec.

## Hidden Knowledge / Assumptions

None. The measured source of delay is off the selection path. Worktree ownership evidence remains authoritative.

## Coupled Iteration Contract

Not applicable. The hook intentionally passes a backward-compatible environment marker to an existing command.

## Risks / Trade-offs

Startup still performs worktree ownership checks. A repository that exceeds the budget on those checks receives a timeout diagnostic and the manual command. The PATH CLI version lookup is best effort within the same budget after a usable context has been read.

## Open Questions

None for this fix.
