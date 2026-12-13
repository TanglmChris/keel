## Context

The registry and main agree on 6.0.1. Commit c972882b adds an opt-in verification strategy.

## Decisions

D1 — Use minor version 6.1.0 for the additive contract. Retain the stable channel, hook bundle and lock graph. Require the packed CLI to handle an unstarted behavior task and reject missing strategy. The repository owns merge and publication after full-gate.

## Coupled Iteration Contract

- Coupled artifacts: npm manifests and shrinkwrap, plugin descriptors, marketplaces, bootstrap, protocol markers, overlays, validation constant and changelog.
- Invalidation triggers: Any mismatched stamp, changed dependency graph, wrong alias or drift of reviewed source.
- Required regeneration: Run scripts/bump_version.js for 6.1.0 and update release notes.
- Final assertions: All candidate versions agree, release graph matches 6.0.1 and default alias is latest, packed CLI passes isolated checks and exact remote source passes full-gate before tag.
- Conflict authority: Owner request and standard publish workflow and approved feature behavior.
- Baseline policy: 6.0.1 plus c972882b and this change only. Stamp skew allowed only within the candidate.
