## Accepted decisions
- D1 — The owner directed immediate retirement of chat and system resource management. New binaries refuse retired operations and preserve existing data without migration or deletion.
- D2 — System resource management includes local named leases plus disk use and weekly quota patrol. The remote Git branch lock is a source-control synchronization guard, as are native writer checks and locks that serialize durable attempt writes. Preserve these guards. Native per-attempt resource exhaustion remains observable for recovery.
- D3 — Retire chat commands including the mail alias, the transport, and automatic execution from chat records. Separate role identity and stable native attempt results from chat before removing shared internals. Continuing to acknowledge, run or consume old messages would defeat retirement.
- D4 — Ship retirement separately from the pending 5.234.2 qualification release. Kaiwu #601 uses its pinned candidate before any consumer migration to a release that retires chat.
- D5 — Preserve risk-appropriate workflow verification and compact default instructions in the later policy slice tracked at Keel #544.

- D6 — The owner also directed shift retirement. The command, queue runner, context continuation and session projections retire. Stored shift history remains intact. Native host execution receipts and authorized identity-preserving recovery remain part of the kernel.

## Verified facts
- F1 — `lock.js` contains both local advisory leases and remote Git ref commands. Gate checks, context, doctor and sync directly depend on its remote ref portion. The shift check separately reads local leases.
- F2 — `tick.js` measures disk and reads a configured quota file. `patrol.js` also takes host-provided disk and quota, records alerts, suppresses nudges and changes cadence.
- F3 — The `keel mail` interface shares chat's direct group records. Codex and AGY store their managed registrations under the Git common chat directory. Explicit Codex workflow delivery/result can already run independently of a chat todo.
- F4 — Kaiwu #601 and Keel #544 own the workflow consumer and qualified runtime facts respectively. The qualified 5.234.2 release has its own isolated candidate.

## Coupled Iteration Contract
The releasable candidate consists of source behavior, CLI/help, runtime hooks, protocols and published specs, validation and bilingual operator guidance. A selected slice may have red tests internally. The candidate requires clean local and remote full gates, retained branch control and attempt identity, old data preserved, and release migration guidance for old processes. A provisional slice cannot publish. Stop the slice immediately if it would need to remove a durable registration, relax authorization or submit a real message. Stop release when a still-active consumer lacks a migration decision.
