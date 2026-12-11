## Context

- F1 — The Codex adapter saves a pending claim before `turn/start` and currently requires the response to store the original turn ID. Basis: `src/core/codex-host.js` at `450934e2`.
- F2 — Real Codex 0.175.0 records `turn/start.clientUserMessageId` as `userMessage.clientId`. Two identical texts with different client IDs were distinguishable from public history on a fresh reader before and after a native process restart. The reader did not issue `thread/resume`. Basis: isolated loopback probe on 2026-12-11.
- F3 — Native client IDs identify messages but do not authorize retry. Basis: [Codex #32254](https://github.com/openai/codex/issues/32254) and [Codex #59727](https://github.com/openai/codex/issues/59727).

## Goals / Non-Goals

Recover the exact accepted native attempt while retaining the existing read-only result interface and at-most-once input boundary. This slice leaves the scheduling, budget, effect and old-writer proofs to the wider #544 implementation and its deployment.

## Decisions

- D1 — Store a fresh random client ID and exact native input digest in each new unqualified result-enabled claim dispatched to verified Codex 0.175.0. Record them before native submission. Basis: F1, F2 and #544's stable attempt identity and recovery requirements.
- D2 — Read recent native turn metadata and only the first item of each candidate, within a bounded time and item budget. Verify the exact thread, worktree, current local claim, a unique matching client ID and input digest, and the user's starting message for that turn. A foreign turn, a steer, a partial or conflicting observation, disappearance of the owner, and unavailable history all preserve uncertainty. Basis: F2, F3 and #544's unknown-outcome boundary.
- D3 — A result query may report the recovered original acknowledgement and execution outcome without writing. An identical explicit repeat records the recovered original turn using the existing role lock, with no new native input. Once persisted it can be confirmed from local evidence when offline. Basis: #544's independent query and dispatch contract and the existing offline receipt path.
- D4 — Preserve ordinary, AGY, qualified E1 and older uncorrelated claims. Since a positive native proof is required only in the new path, default to the existing unknown outcome when the native version or evidence is unavailable. Basis: the published E1 contract, F2 and #544's existing-task compatibility requirement.

## Hidden Knowledge / Assumptions

None. The recovery is attached to existing explicit attempt contracts and requires positive original evidence. Existing native-write permissions and the production activation boundary are unchanged by this slice.

## Coupled Iteration Contract

Not applicable. No generated product assets.

## Risks / Trade-offs

Recent history lookup is bounded. An attempt outside that window may remain pending, and absence from the inspected rows never authorizes a new turn. The acknowledgement confirms accepted input and does not establish business completion or writer release.

## Open Questions

None for this slice. Later writer release, budget policy and production automatic continuation remain open in https://github.com/TanglmChris/keel/issues/544.
