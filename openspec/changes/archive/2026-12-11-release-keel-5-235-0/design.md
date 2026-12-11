## Context

- F1 — npm latest and the last GitHub release are 5.234.2. The candidate 5.235.0 tag is unused. Basis: registry and Git probes on 2026-12-11.
- F2 — #601 and its prerequisite portable workflow and Node runtime changes have landed. #600 has passing local Git, hook and large-worktree evidence. Basis: PR 601 and the archived bound-session-start-context change.

## Decisions

- D1 — Prepare a 5.235.0 candidate including the validated #600 patch and the latest mainline. Keep the advertised supported Node floor and preserve every resolved dependency. Use the repository's normal automatic publish flow after its full CI gate. Basis: F1, F2 and the owner's release instruction.
- D2 — The owner accepted the host-dependent gate for release scheduling and requested real-host testing after publication. Record the acceptance as approval to proceed and preserve isolated verifications as the observed evidence. Production observation is a post-release task, not a test result at candidate time. Basis: owner instruction on 2026-12-11 and #544 deployment ownership.
- D3 — The release notes state the portable workflow and isolated recovery that were verified, and leave full production automatic continuation and the dependency advisory under #544 and #589. Basis: F2 and both open issues.

## Coupled Iteration Contract

- Coupled artifacts: npm manifest and lock-root identity, plugin versions, marketplace package version, protocol and skill markers, validators and changelog.
- Invalidation triggers: a new release version must be reflected everywhere the archive or plugin points.
- Required regeneration: run the repository version bump and replace the generated changelog stub with the release record.
- Final assertions: manifest, archive and native surfaces agree on the new version and the runtime floor. Resolved dependencies agree with the 5.234.2 baseline. No unpublished candidate is announced as released.
- Conflict authority: D1 determines the candidate and D2 determines when to perform real-host verification. Repository CI determines when it can land and publish.
- Baseline policy: snapshot the locked graph before the bump. Treat intermediate version mismatches as candidate-local and compare final files with that baseline before completion.

## Open Questions

None for candidate preparation. Release readback and production-host verification follow the repository run.
