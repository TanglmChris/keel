## Context

6.0.0 is the current release. The reviewed feature commit descends directly from main.

## Decisions

D1 — Ship the update and standalone check as 6.0.1. Keep keel-hooks 1.0.0 and dependencies intact.

## Coupled Iteration Contract

- Coupled artifacts: npm manifests and shrinkwrap, plugin descriptors, marketplaces, bootstrap, protocol markers, overlays, validation constant and changelog.
- Invalidation triggers: Any mismatched stamp, changed dependency graph, wrong alias or drift of reviewed source.
- Required regeneration: Run scripts/bump_version.js for 6.0.1 and update release notes.
- Final assertions: All candidate versions agree, release graph matches 6.0.0 and default alias is latest, packed CLI passes isolated checks and exact remote source passes full-gate before tag.
- Conflict authority: Owner request and standard publish workflow and approved feature behavior.
- Baseline policy: 6.0.0 plus 7dbf79cd and this change only. Stamp skew allowed only within the candidate.
