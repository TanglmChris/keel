## Context

- F1 — AGY's ACP adapter retains a pending claim after any non-`end_turn` reply that does not carry a recorded permission request. `workflow result` then reports uncertainty. Basis: `src/core/agy-host.js` and `src/core/workflow.js` in v5.235.0.
- F2 — ACP v1 defines `max_tokens` and `max_turn_requests` as distinct native turn stop reasons. Basis: [ACP Prompt Turn](https://agentclientprotocol.com/protocol/v1/prompt-turn#stop-reasons), verified 2026-12-11.
- F3 — The portable workflow already separates delivered input, known resource blockage, and an unavailable result. Basis: portable task execution spec and Codex result projection in v5.235.0.

## Goals / Non-Goals

Let the same caller see a known resource block and retry only to confirm the original acknowledgement. Production writer fencing, provider errors without a typed outcome, budget policy, and successor admission remain in [#544](https://github.com/TanglmChris/keel/issues/544).

## Decisions

- D1 — Apply the existing portable execution contract to the two exact ACP outcomes, with an acknowledged delivery, blocked execution and no result. Persist the observed stop reason on that attempt, separately from result text. Basis: F1-F3 and the accepted cross-adapter workflow behavior in #544.
- D2 — Preserve prior permission-block, plain delivery and uncertain-response semantics. A native limit observation alone conveys no further authority. Basis: existing ownership, original attempt, and no-replay contracts in #544.

## Hidden Knowledge / Assumptions

The protocol fixture verifies handling when the host emits these responses. The real AGY version has no public CLI switch for forcing the limit. This change makes no claim about a provider-specific billing response.

## Risks / Trade-offs

A stopped turn may have emitted partial text or performed effects. Never store that text as a result after a native limit. The same worktree and ownership checks guard both online delivery and offline observation.

## Open Questions

None for preserving the already defined native outcomes.
