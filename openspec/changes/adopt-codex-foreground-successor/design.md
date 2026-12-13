## Context

- F1 — The candidate clean reset intentionally creates a blank thread and protects registrations that were explicitly onboarded.
- F2 — Native current-account thread inventory and the exact endpoint, worktree, status and effective policy can verify a named candidate. A clear event by itself cannot establish this relationship.
- F3 — The workflow registration proof is bound to its thread. Delivery and historical result already use per-attempt registry evidence.

## Decisions

- D1 — The owner-approved adopt path previews an explicit source generation and target thread. It rechecks both under the registry locks and requires a confirmation tied to the current native evidence, endpoint identity and registry. The caller separately authorizes each front-end takeover.
- D2 — Require source and target to be idle with terminal turns, no background work, and verified equal native policy. Confirm must preserve settings, history, endpoint and account. Restrict automatic adoption to a target present in the current-account inventory. Do not infer identity from clear, titles or working directory alone.
- D3 — Doctor can compare expected thread and generation using read-only calls. On activation disallow unqualified or stale-generation dispatch under the delivery lock. Keep the old registration token only for its original receipts. Require independent qualification before making new E1 deployment claims.
- D4 — Registry replacement is atomic. Interruption leaves either the source or the confirmed target as the effective registration. No native thread is created, renamed, stopped or transferred across endpoints.
