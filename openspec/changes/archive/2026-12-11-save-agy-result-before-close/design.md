## Context

- F1 — The existing ACP delivery awaits `session/prompt` and captures its text, then awaits `session/close` and transport exit before writing its known outcome.
- F2 — In evidence/before.json, a private native-protocol fixture returned `end_turn`, then delayed `session/close`. Both the query during cleanup and the query after the fixture controller exited reported only submission unknown.

## Decisions

- D1 — Classify and persist the known native outcome immediately after prompt reply and before cleanup. Keep the role lock until existing cleanup settles. Receipt availability grants no writer authority.
- D2 — Continue the same best-effort native close after a prompt reply and close the transport through the existing finally path. A prompt failure without a response continues to preserve the pending record.

## Expectation alignment

This applies the existing original-result and retry requirements in #544. It does not introduce an approval rule, a new timeout, a supervisor, or a new dispatch behavior.
