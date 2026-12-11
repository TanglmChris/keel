## Context

- F1 — PR #585 and tag v5.234.1 provide durable external attempt receipts, native observation, and exact original result reads.
- F2 — E1-4892114c is the approved single-host slice in #544 and Kaiwu #601. No second harness or production deployment enters the candidate.
- F3 — Codex 0.173.0 can run a tool after a terminal turn. The native read comes from the registered Unix endpoint. Thread registration by itself cannot freeze direct native input.

## Goals / Non-Goals

- D1 — Bind qualified writes to the `keel-codex-workflow/v1` selector, Codex CLI 0.173.0, an approved existing-thread registration, and the caller's request digest. Also hash the exact text at Keel. Use the same Git common store, role registration and retained claim for duplicate handling. Check host version again on first submission. Older clients use the existing read paths, and deployment controls their access to write-capable paths.
- D2 — Keep receipt, exact-turn result, and stop-write observation independent. Read the exact native turn through thread/read and paginated thread/turns/list. Opening is JSON through the read-only CLI and needs no resume or interactive input. Live results and opening on an unverified host are unknown or explicitly unsupported.
- D3 — Validate a real child continuing after its parent and native turn exit. Obtain positive stop evidence only from the fixture's separately supervised and enumerated writers, with the effect audited independently. A frozen deployment path rejects new input. The Keel observation stays unknown for process stop because it has no deployment authority. The deployment owns process containment, endpoint process identity, direct front-door access and any external effects. Kaiwu owns graph and product signoff.
- D4 — Publish the fixed interface and isolated evidence. Candidate identity uses the source base and wire contract; a production package, joint versions and deployment activation have separate release gates.

## Decisions

- A new opt-in flag never changes behavior of legacy #585 callers. A matching qualified duplicate returns a local receipt and causes no native request. A pending claim stays unknown. Conflict and incompatible old claims refuse. Read-only truth keeps the receipt readable across host failure and package upgrade.
- The registration plan already captures the known native policy. Require its ID at delivery, check the exact canonical role/worktree on the original endpoint, and reuse the registered-policy check before a turn. A deployment must separately pin the effective profile and process when those details cannot be verified by native metadata.
- Capability output identifies the registered tuple and configured write support. It advertises no automatic stop-write claim, front-door enforcement, or transfer. A read-only launcher should expose only the view command and withhold the write-capable socket from input clients.
- Verification uses disposable Git stores, a loopback fixture provider, a short child process with exactly known writes, and a frozen front-door fixture. The controlled child proof covers the process domain enumerated by the fixture. Broader deployment and mixed joint package combinations belong to A1 and #544.
