## Context

- F1 — Codex reads the exact turn from a saved explicit receipt and rechecks ownership after native reads. The same turn already exposes typed usage exhaustion to the adapter. Basis: `src/core/codex-host.js` and the native evidence in `2026-11-24-observe-managed-codex-delivery`.
- F2 — AGY returns a saved result or permission block from an explicit receipt without starting a host. Only a native end_turn marks delivery complete, and a retained pending claim is uncertain. Basis: `src/core/agy-host.js` and [#593](https://github.com/TanglmChris/keel/pull/593).
- F3 — The managed-role ownership guard already enumerates both adapters' registrations and checks former names. Basis: `src/core/managed-role-owner.js`. Existing chat clients and E1-qualified clients rely on their original output.

## Goals / Non-Goals

Use one query for either adapter. Scope ownership, dispatch, protected writer revocation, and business closure remain with their current authorities and #544.

## Decisions

- D1 — Add `keel workflow result --role <role> --record <attempt-id> --json`, with the existing repository selection convention. Expose the same response with role, record and independent `delivery`, `execution` and `result` observations, each with a state. Result bytes appear only in an available result. Basis: the common consumer acceptance in [#544](https://github.com/TanglmChris/keel/issues/544).
- D2 — Select from existing registrations, report unknown on ambiguous ownership, and reuse each adapter's explicit-result checks. A known absent receipt is unobserved. Codex execution can be running, completed, failed or blocked with typed resource exhaustion. AGY permission-blocked evidence is acknowledged and blocked. AGY completion requires its original explicit receipt with recorded native completion. An unavailable host or unresolved execution remains unknown. Basis: F1, F2 and F3.
- D3 — Send only native reads through the verified original Codex adapter. AGY remains offline, and conflicts stop before either adapter is opened. Preserve existing receipt bytes and legacy command output. Basis: #544's no-replay requirement and F3.

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

An execution can be known complete while its result is unreadable. Retain that distinction. The response carries observation only and does not establish writing has stopped. CLI compatibility is isolated behind a new command.

## Open Questions

None.
