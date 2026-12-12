## Context

- F1 — The published 6.0.0-rc.4 established a working retirement package and unchanged default 5.235.0.
- F2 — #619 documents real native approval reconnection and process loss. The model-unavailable increment supplies separately verified exact original-turn evidence.

## Decisions

- D1 — Carry the merged changes to the 6.0.0-rc.5 candidate via the existing tagged prerelease route. Preserve the opt-in alias, runtime floor and dependency graph.
- D2 — Validate the packed code, any package metadata present, and the exact source gate. Verify the official registry archive and the original model failure contract after publication. Send the fixed version to Flow.

## Coupled Iteration Contract

- Coupled artifacts: npm package and lock, CLI, protocol and overlays, native plugin and marketplace manifests, and changelog.
- Invalidation triggers: A source, version, dependency, registry or distribution alias disagreement invalidates the candidate.
- Required regeneration: Use the repository version tool and record both increments in the changelog.
- Final assertions: Synchronized 6.0.0-rc.5; identical runtime floor, graph and alias; exact candidate contains both upstream source changes and passes full-gate.
- Conflict authority: Merged main supplies supported behavior. The published retirement route controls registry distribution.
- Baseline policy: Use fixed rc.4 plus the two merged changes. Keep the stable alias and leave consumer deployment with Flow.

## Open Questions

None for release. Production continuation is tracked in #544.
