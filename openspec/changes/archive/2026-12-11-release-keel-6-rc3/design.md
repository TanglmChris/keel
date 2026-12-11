## Context

- F1 — The previous 6.0.0-rc.2 route published through the retirement alias, with stable 5.235.0 still in service.
- F2 — #615 keeps automatic project initialization on its selected OpenSpec version. #616 fixes a known AGY pre-prompt failure boundary. Both carry local behavior evidence.

## Decisions

- D1 — Carry the merged fixes into a dedicated 6.0.0-rc.3 candidate from the published rc.2 configuration. Reuse the standard version tool, release route and retirement alias.
- D2 — Verify the actual packed files, unchanged runtime floor and dependency graph, consistent CLI and manifests, and the candidate's exact source gate. Verify the registry archive and the two changed host boundaries after publication, then notify Flow.

## Coupled Iteration Contract

- Coupled artifacts: Package and lock root, plugin and marketplace manifests, CLI and installed protocol versions, and changelog.
- Invalidation triggers: Disagreeing versions, a different dependency graph or Node floor, changed alias, or mismatched source and registry artifact invalidate the candidate.
- Required regeneration: Run the repository version tool and write the release entry.
- Final assertions: Every surface reports 6.0.0-rc.3; retirement remains the explicit distribution alias; the exact candidate passes full-gate; its pack includes both fixes.
- Conflict authority: Use merged main for product fixes and the published rc.2 release route for packaging. Stable consumers and production deployment remain on their own release and consumption paths.
- Baseline policy: Use the published rc.2 plus merged main. Keep the release workflow and dependency graph byte-equivalent outside the synchronized version records.

## Open Questions

None for this approved prerelease route. Flow owns deployment.
