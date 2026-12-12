## Context

The isolated thread retained zero hooks through plugin reconciliation and skill reload. An empty native config batch with reloadUserConfig restored both hooks across two loaded threads without changing config bytes.

## Decisions

D1 — Use the current CODEX_THREAD_ID and its default local daemon only. Compare enabled independent hook identities, hashes and trust against the cwd in that thread. Require both expected hooks, no duplicate or legacy provider in the target inventory, and a readable live view. Missing context stays manual. A matched view needs no write.
D2 — After successful split-plugin update or explicit refresh-hooks, allow one daemon-wide empty batch when views differ, then verify. No automatic trust, lifecycle command, retry, turn, or unrelated host change. Report an unresolved refresh separately from a successful installation.

## Risks / Rollback

All loaded threads on that daemon can pick up pending settings. Document this impact. Keep manual migration and dry runs free of reloads. Use the native UI for approval. Stop on ambiguous results.
