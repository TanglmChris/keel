## Context

- F1 — The Keel 5.234.0 probe started both managed hosts for one role in the same worktree. A single `tick` started one Codex turn and one AGY prompt for the same todo. `chat show` hid the AGY result behind the Codex acknowledgement.
- F2 — Each adapter owns its existing registry and local delivery receipt format. The Codex onboarding route also writes a Codex role registration. `chat show` and `--collect` choose their adapter independently.

## Decisions

- D1 — Use the Git common chat store and canonical role as the scope of the shared registration lock. Codex start, Codex register and AGY start hold the same exclusive per-role lock while checking for other-host registration and creating their own. Existing per-host role locks still serialize work for a legal owner. Basis: the approved single-owner delivery scope and F1–F2.
- D2 — The existence of a competing registration blocks host operations for that role, including pending or unreadable registrations. Keep existing registration bytes intact and report both hosts. Apply the check in direct host commands so drains and tick receive the same verdict. A role with a legal registration remains independent of a conflicting role. Basis: the approved conflict and concurrency behavior.
- D3 — Portable read and collection select evidence by the original todo ID. A single matching receipt is used even if another adapter has a registration without this receipt. Competing evidence is reported with the existing `unknown` delivery state and an additive reason. Collection refuses the ambiguity before talking to either host. Basis: the approved single resolution rule, the portable task contract, and F1–F2.
- D4 — Reuse the existing native result policies, registry data, and chat closure semantics. Automatic ownership transfer, recovery after old-host failure, and changes to progress and presence remain outside this slice. Basis: the approved first increment and #544.
- D5 — A saved registration or in-progress registration lock under a former name still participates in the current role's cross-host ownership check. The existing chat rename map supplies associated identities. Basis: `keel chat role --rename` updates chat bindings while retaining native host registries, and the approved single-owner behavior applies to the role's identity.
- D6 — A null AGY registration file carries no readable receipt. Status and collection can still read the exact Codex receipt. The registration file remains a dispatch conflict. Basis: the existing AGY receipt reader treats malformed JSON as no readable receipt, while shared ownership uses existence.

The shared reservation fails closed if a process dies while registering. Inspect the native host and recorded roles before removing a stranded reservation. Existing registration files need no format conversion.
