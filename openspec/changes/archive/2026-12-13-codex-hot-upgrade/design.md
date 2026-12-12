## Context

The current updater tells users to start fresh. Codex loads instructions into history, while npm already ships the same portable skills as the marketplace.

## Goals / Non-Goals

Keep the thread and worktree. Do not edit previous prompts, replay turns, automate trust, or rely on host reload behavior.

## Decisions

D1 — Resolve the portable skills from the executing CLI package on every call, include adjacent guidance when requested, and reject unknown names. Use a real two-turn isolated Codex server and a controlled model to check continuity. Preserve manual migration. Split ambiguous validation failure messages from the hook change.
D2 — Release 6.0.0 on main and the standard npm channel. Keep independent hooks at 1.0.0 and leave the retirement alias intact.

## Coupled Iteration Contract

- Coupled artifacts: npm manifests and shrinkwrap, plugin descriptors, marketplaces, bootstrap, protocol markers, overlays, validation constant and changelog.
- Invalidation triggers: Any mismatched stamp, changed dependency graph, wrong alias or drift of reviewed source.
- Required regeneration: Run scripts/bump_version.js for 6.0.0 and update release notes.
- Final assertions: All candidate versions agree, release graph matches rc.6 and default alias is latest, packed CLI passes isolated checks and exact remote source passes full-gate before tag.
- Conflict authority: Owner request and standard publish workflow and approved feature behavior.
- Baseline policy: rc.6 plus this change only. Stamp skew allowed only within the candidate.

## Risks / Rollback

An older CLI may shadow the installed one. Check the version and path before relying on results. Reinstall the previous CLI explicitly if necessary. Leave any hook migration for manual review.

## Open Questions

None.
