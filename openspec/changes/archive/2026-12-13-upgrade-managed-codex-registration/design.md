## Context

- F1 — rc.5 unique registration refuses occupied roles. workflowRegistration rejects every nonempty endpointMigrations. The private registry has a single writer lock per role and independent cross-host and onboarding locks. Verified in codex-host.js, codex-onboarding.js and managed-role-owner.js.
- F2 — E1 pins Codex 0.173.0, exact attempt digests and endpoint generation. The existing cli-team guides assign exclusive input and whole-writer proof to deployment. The last published prerelease is aee52a06 on retirement.

## Goals / Non-Goals

Enable explicit qualification on the original endpoint after any required separate migration. No host substitution, migration replay, production state edits or automatic promotion.

## Decisions

- D1 — For #624 use inspect-upgrade with the exact approved tuple and authority, upgrade and rollback-upgrade with only the approved plan. Verify canonical binding, exclusive owner, no transition or handover, pinned host, original cold or idle thread, policy and full paginated history. Recheck quiescence and registry under locks. Store only an additive workflow upgrade plan pinned to the endpoint generation. Keep old registration, claims, history and migration audit. A new migration invalidates qualification until a new plan. Reapplying the same committed plan is idempotent.
- D2 — Withdraw only the exact unused upgrade after the same checks. Compare canonical pre-upgrade state and exact native evidence. A changed registry or new history requires retaining all facts and suspending workflow writes. Endpoint reversal is a separately approved migration. Based on the owner's preservation and rollback requirements.
- D3 — Verify isolated legacy and migrated paths, refusal cases, first/repeated delivery, restart and receipt preservation through public commands. Document persistent original rollout, isolated endpoint, full policy and deployment writer checks. Keep E1 version pinned per F2.
- D4 — Publish 6.0.0-rc.6 through the existing retirement route from rc.5 after exact-head verification and return immutable evidence to the requester. Retain stable default, dependencies and Node floor. Based on explicit publication request and rc.5 precedent.

## Coupled Iteration Contract

- Coupled artifacts: npm manifests and shrinkwrap, plugin descriptors, marketplaces, bootstrap, protocol markers, overlays, validation constant and changelog.
- Invalidation triggers: Any mismatched stamp, changed dependency graph, wrong alias or drift of reviewed source.
- Required regeneration: Run scripts/bump_version.js for rc.6 and update release notes.
- Final assertions: All candidate versions agree, release graph and alias match rc.5, packed CLI passes isolated checks and exact remote source passes full-gate before tag.
- Conflict authority: Existing prerelease workflow and approved feature behavior.
- Baseline policy: rc.5 plus this change only. Stamp skew allowed only within the candidate.

## Risks / Rollback

Plan approval is a deployment action. Freeze external input for inspection, apply and rollback. Native rejoin can load the thread. Never cancel work, reset settings or recreate missing history. Unknown outcomes require a read of capabilities and receipts.

## Open Questions

None. Deployment authorization stays with the consumer.
