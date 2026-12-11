## Context

- F1 — The accepted retirement decisions and targeted evidence are preserved in the existing archival candidate on 39907c9598c8d275ea325b15b8df28c0b12c7bed. Its 131-path patch has SHA-256 1e2b74d25ecc2858e5cd253f9b3ab2e79aa24ea8a11392b53b6114d0dd30e381.
- F2 — A three-way preview on the #605 candidate found 14 conflicting paths and two newer files outside the original patch with direct dependencies on the retired chat store or role command. The orthogonal changes include the Node floor, package checks, native startup, workflow result and background observation.
- F3 — Kaiwu main still uses chat in its dispatcher and the named cpu-heavy lease. Flow owns its consumer cutover in [Kaiwu #601](https://github.com/TanglmChris/kaiwu-ip/issues/601#issuecomment-7619764796).

## Goals / Non-Goals

Integrate the approved retirement in a single verified package candidate. The existing consumer version pin, deployed hosts, legacy state, package baseline and external messages remain outside candidate writes.

## Decisions

- D1 — Apply the verified retirement patch to current main and resolve conflicts in favor of both explicit retirement and retained behavior. Read the original archive when a legacy path appears ambiguous. Basis: the accepted D1-D6 retirement decisions and F1.
- D2 — Keep all newer portable execution and scoped verification. Switch remaining consumers of the internal chat store to the retained role state, preserve read-only historical-ID protection, and leave earlier recorded state untouched. Basis: F2 and [Keel #544](https://github.com/TanglmChris/keel/issues/544).
- D3 — Separate candidate integration from a breaking package release and consumer deployment. Basis: F3 and the existing retirement release stop rule.

## Hidden Knowledge / Assumptions

Original worktree is team-owned. Its checked candidate is read-only for this integration. The temporary clone is the execution worktree.

## Coupled Iteration Contract

- Coupled artifacts: CLI and adapters, role state, discovery and hooks, installed protocols, active specs, pack inventory, operator docs, and the validation registry.
- Invalidation triggers: An overlapping upstream change can invalidate any test or generated surface that still refers to a retired operation.
- Required regeneration: Align source and installed protocol copies, native target inventories, retired CLI references and full validation registrations together.
- Final assertions: Retired CLI and hooks cannot consume old records, operate on named leases or schedule shifts. Historical state remains readable for identity. Git branch locks, original native receipts, typed resource blocks and read-only background observations work. Full local and remote gates are required for a release candidate.
- Conflict authority: Approved retirement controls removed entry points. Current main controls retained behavior. Conflicts that need new product authority stop.
- Baseline policy: Keep the exact source patch and old worktree intact. Integrate on current main after #605; no rebinding of consumer state or changes to its version pin.

## Risks / Trade-offs

An apparently clean three-way application can still leave a stale import, fixture, menu entry, or spec. The tests must drive the package's public commands and require a consistent inventory. The integration may run provisional reds inside the candidate boundary.

## Open Questions

None for product integration. Flow's cutover and package release remain separate gates.
