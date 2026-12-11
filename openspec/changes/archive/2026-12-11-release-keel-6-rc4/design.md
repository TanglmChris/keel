## Context

- F1 — The 6.0.0-rc.3 tag, npm policy and actual artifact established the existing retirement release route.
- F2 — #617 persists a confirmed original AGY outcome before cleanup. #618 observes known AGY refusal and cancellation outcomes. Each increment carries scope-specific proof on main.

## Decisions

- D1 — Use the established tagged release mechanism with the same retirement alias, source of dependency truth and floor. Collect both merged source revisions.
- D2 — Verify the exact package, CLI and manifest versions; preserve every dependency entry except root version. Run the exact source gate, verify the npm archive, then run the changed boundaries and notify Flow with the artifact identity.

## Coupled Iteration Contract

- Coupled artifacts: npm root and shrinkwrap versions, CLI, protocol and overlays, native plugin and marketplace manifests, and the changelog.
- Invalidation triggers: Source, lock graph, tag, manifest, package or alias disagrees with the prepared candidate.
- Required regeneration: Run the version tool and write the versioned release entry.
- Final assertions: Synchronized 6.0.0-rc.4 with Node>=22.20.0, intact graph, opt-in retirement alias, both merged fixes and an exact green source gate.
- Conflict authority: The previous release controls the channel and distribution. Merged main supplies approved behavior.
- Baseline policy: Keep stable availability, reuse the existing release route, and hand off production control to Flow.

## Open Questions

None for the release process. Production behavior remains tracked in #544.
