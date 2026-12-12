## Context

- F1 — The published 6.0.0-rc.1 established the dedicated retirement alias and a trusted tagged publication workflow.
- F2 — #611, #612, #613 and #614 supply bounded OpenSpec and native observation increments. Kaiwu's production dependencies are separately tracked by Flow.

## Decisions

- D1 — Carry the previously released retirement configuration and the approved main changes into the dedicated 6.0.0-rc.2 branch. Apply the same version tool and publish as a GitHub prerelease using retirement.
- D2 — Verify all aligned surfaces, dependency graph, opt-in alias, and the exact commit's full gate before publishing. Verify immutable npm readback before handing it to Flow. The existing owner acceptance waives only the pre-publication checks that depend on the deployed hosts.

## Coupled Iteration Contract

- Coupled artifacts: Package and lock root, CLI and protocol versions, native plugin manifests, marketplace entries, and changelog.
- Invalidation triggers: Version disagreement, changed runtime floor or dependency graph, mismatched tag or artifact, or a default-alias change invalidates the candidate.
- Required regeneration: Run the repository version tool and write the release entry.
- Final assertions: Every shipped version agrees with 6.0.0-rc.2, the alias is retirement, the dependency graph matches the baseline, and the exact candidate passes the full gate before publication.
- Conflict authority: Merged source behavior, the published rc.1 release route, and the owner's host-dependent acceptance define scope.
- Baseline policy: Use the rc.1 retirement release branch and merged main. Preserve npm latest and stable GitHub release, and run no production migration from this branch.

## Open Questions

None for the release. Deployment ownership remains with Flow.
