## Context

- F1 — The full regression on the lock-fix branch observed a change only to `presence/receiver.json` during AGY `SessionStart`. The shared hook calls `touchPresence` after rendering setup and writes a timestamp with second precision. Both AGY hook events call the same prompt provider.

## Decisions

- D1 — AGY sends an explicit read-only selector in the delegated JSON payload. The shared prompt renderer uses the existing unread notice and language logic, and skips presence, session, watcher and other state writes when that selector is set on the mail prompt route. Basis: the existing AGY non-consuming mailbox contract and F1.
- D2 — Seed a presence timestamp from a fixed earlier date and compare all mailbox files around both AGY lifecycle events. Keep Claude and Codex provider behavior as-is and run their existing hook regressions. Basis: F1 and the host-specific hook contracts.
