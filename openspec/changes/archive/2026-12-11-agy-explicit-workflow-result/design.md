## Decisions

- D1 — Retain the managed AGY role and delivery registry. Explicit delivery with `--expect-result` opts in before the first ACP prompt and supplies the same `attemptId` final envelope as Codex. Existing todo result capture and ordinary delivery retain their current behavior. Basis: #544, F1 and F2.
- D2 — Persist a matching non-empty result on the original claim only after the owned ACP prompt ends normally without a denied permission request. Only chunks from the original session can contribute to its envelope. Return unavailable for a completed attempt without a valid envelope, and unknown for pending or corrupt claims. Duplicate delivery must not replay native work or enable result capture on an earlier claim. Basis: #544, F2 and F3.
- D3 — An explicit `agy result` query returns the existing receipt plus `resultObservation` using the original attempt and native session. It may read a previously saved result offline after ACP shutdown or successor creation, if the same bound repository role still owns the registration. An unresolved role conflict is unknown and never creates or resumes a session. Basis: #544, F1 and F3.

## Facts

- F1 — Keel 5.234.2 exposes a Codex `deliver --expect-result` and `result` contract; that release qualifies Codex E1 only.
- F2 — Managed AGY already serializes each role with its lock, reserves a delivery before `session/prompt`, observes ACP session updates and writes the confirmed receipt in the same registry.
- F3 — [ACP Prompt Turn](https://agentclientprotocol.com/protocol/v1/prompt-turn) associates session updates with a session ID and reports the prompt stop reason. This slice consumes a captured result and does not claim an independent post-exit ACP turn-observation API.
