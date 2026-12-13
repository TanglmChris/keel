## Context

- F1 — Native creation calls name the thread from its role. Runtime lookup uses its registered ID, never the title.
- F2 — Creation and ordered reset know a generation. Legacy handover has no new generation value. Recovery may visit an already named thread.
- F3 — Explicit front-end adoption creates a generation fence and must not be bypassed by legacy handover.

## Decisions

- D1 — Format initial creation with generation zero, reset with the next generation, and legacy handover with a short thread hash and UTC creation time. Native creation timestamp is preferred. Fall back to the observed creation time on legacy hosts.
- D2 — Name only on the creation path. Preserve titles on open, recovery, compaction and reusing a verified pending successor. Keep existing native identity and registry fields.
- D3 — Protect an adopted front-end registration from legacy handover so its generation fence stays valid.
