## Context

- F1 — In the isolated Codex 0.177.1 loopback probe, a missing fixture model returned HTTP 404 with the standard model-not-found response. The original failed turn contained `codexErrorInfo: modelNotFound`. Published Keel 6.0.0-rc.4 reduced it to a generic failure.
- F2 — The comparative 429 fixture produced a structured response-failure object, distinct from `modelNotFound`. Both preserved the original acknowledged attempt on repeat. See evidence/published-before.jsonl.

## Decisions

- D1 — Project the typed `modelNotFound` value on the verified failed original turn as `execution.state: failed` and `execution.reason: model-unavailable`. Reuse existing result-unavailable and acknowledgement logic. Keep Codex-specific values internal to the adapter.
- D2 — Preserve generic failures, textual messages, rate and quota observations, and unknown evidence as they were. Choosing a replacement and proving writers and effects stay with the caller or deployment.

## Expectation alignment

The change supplies a missing candidate failure fact in #544. It remains a read-only observation, independent of credential, model, and budget configuration.
