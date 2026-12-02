# Tasks

## 1. Managed role lock

- [x] 1.1 Serialize AGY delivery and handover while recovering dead owners
  - Covers:
    - keel-agy-managed-roles / Managed AGY delivery enforces client-side worktree ownership and serializes via per-role locks / Active per-role lock causes caller to wait without starting parallel ACP work
    - keel-agy-managed-roles / Managed AGY delivery enforces client-side worktree ownership and serializes via per-role locks / Concurrent recovery preserves a replacement role lock
    - D1, D2, D3
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
    - docs/host-contract.md
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-managed-host` proves that the AGY CLI waits on an incomplete legacy lock and on a new live owner, recovers confirmed-dead owners, preserves a replacement lock during stale cleanup, and continues to deliver and hand over through the substitute ACP host. Fails with: `agy-managed-host: incomplete lock must wait`
    - M2 (regression): `python3 -B scripts/validate_plugin.py --scenario assertion-shape-count` and `python3 -B scripts/validate_plugin.py --scenario codex-managed-host` preserve precise failure diagnostics and existing Codex role behavior.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:e416a97f83602d5c003baed37c87ced794751d084ce4a9f3d26c68e15cc554c1 (keel 5.234.0)
    - M1: Pass. The public CLI waited without ACP under an incomplete or live lock, preserved the live replacement during dead-owner recovery, and delivered through the substitute ACP host after the replacement owner exited.
    - M1.red: Exit 1 on the original lock code. `agy-managed-host: incomplete lock must wait` reported that the CLI attempted to launch the intentionally unavailable ACP host.
    - M1.green: Exit 0, `agy-managed-host scenario passed.` with the same incomplete-lock check, deterministic replacement during cleanup, and subsequent dead-owner recovery.
    - M2: Both exited 0. `assertion-shape-count` reported 74 sites and `codex-managed-host` passed against the stand-in WebSocket.
    - Review:
      - Status: pass
      - Acceptance check: M1 verifies waiting and filesystem preservation through the AGY CLI with ACP unavailable during contention, and proves a later delivery completes with ACP available.
      - Scope check: Compared against `dcdbd33c`. The only product changes are the three declared Touch files.
      - Findings: Resolved here: M1 proves both incomplete legacy lock preservation and that stale cleanup cannot remove a replacement owner.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "with a per-role `<role>.lock` file" — `docs/host-contract.md`. Updated by: 1.1.

## Expectation Coverage

- E1: D1 preserves exclusive role ownership during creation, stale cleanup and release. Covered by: 1.1.
- E2: D2 preserves readable legacy locks and waits when ownership is uncertain. Covered by: 1.1.
- E3: D3 exercises the CLI with an isolated host and retains existing managed host behavior. Covered by: 1.1.
