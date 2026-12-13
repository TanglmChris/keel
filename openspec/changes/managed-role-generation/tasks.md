## 1. Self-owned Codex registrations (#628)

- [x] 1.1 Inspect registration health without activation
  - Covers:
    - D1
    - F1
    - keel-codex-host-team / Inspect a role without activating its thread
  - Touch:
    - bin/keel.js
    - src/core/codex-host.js
    - src/core/codex-generation.js
    - scripts/test_codex_host.js
  - Verify:
    - Strategy: vertical-tdd
    - M1: Public doctor on an isolated host distinguishes idle, busy, cold, archived, unreachable, conflicting binding, drift, pending and queued work with unchanged registry and no resume.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:97b04ee4cef065540ce21862b57218373d8150bd9b89deaadae78c0ddd3004ec (keel 6.1.0)
    - M1: Isolated Codex doctor returned idle, active, notLoaded, archived, queued, goal, background, pending, conflict, retired, unreachable, identity and policy drift.
    - M1.red: CLI rejected doctor with Usage: keel codex list|status.
    - M1.green: role doctor inspects health without activation passed. Only read RPCs and handshake. Registry bytes unchanged.
    - Review:
      - Status: pass
      - Acceptance check: Public CLI with stand-in host reports blockers without resume or a registry write.
      - Scope check: bin, Codex host and generation module plus host test only.
      - Findings: none
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Confirm generation changes and protect original results
  - Covers:
    - D2
    - D3
    - keel-codex-host-team / Confirm a clean generation or retire a verified role
  - Touch:
    - bin/keel.js
    - src/core/codex-host.js
    - src/core/codex-generation.js
    - src/core/codex-onboarding.js
    - src/core/workflow.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Exercise preview, stale confirmation, concurrent reset, frontend rejection, policy and endpoint preservation, interrupted apply, delivery fencing, original result, replay and retirement across CLI restarts.
    - M2 (regression): Run codex-managed-host and portable workflow scenarios. Check npm pack on the candidate and CLI help. Distinguish stand-in host from production support.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d4a68bf27d95e40a0fd84fa163e1ca1e24db463756b122ec27f9b020d63b1774 (keel 6.1.0)
    - M1: Isolated CLI scenarios covered confirmation, stale token, active queue, concurrent reset, foreground refusal, policy drift, recorded successor recovery, unknown successor hold, original records and retirement. Real isolated Codex 0.177.4 blank generation advanced 0 to 1 and retired at 2.
    - M1.red: CLI rejected reset with Usage: keel codex. Portable replay initially returned unknown instead of refused.
    - M1.green: Four doctor and generation tests passed. The real offline blank thread was absent from list, then verified via the original profile, thread ID, checkout and empty history. Policy omission in thread/read is explicit and checked on confirmation.
    - M2: codex-managed-host, agy-workflow-result and docs-zh-match-english passed. npm pack included codex-generation.js. Help lists doctor, reset and retire. No production roles or accounts used.
    - Review:
      - Status: pass
      - Acceptance check: Only verified self-owned Codex threads enabled. Unknown successor cannot spawn again. Original result still readable after retirement. Concurrent confirmation produced exactly one new thread.
      - Scope check: CLI, Codex registration, generation module, onboarding fence, workflow refusal, host tests and team guides. No automatic upgrade.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/628 for separately authorized frontend and deployment acceptance.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Nonactivating health (D1). Covered by: 1.1
- E2: Exclusive change with preserved results (D2, D3). Covered by: 1.2
- E3: Separately approved foreground migration and actual deployment. Durable owner: https://github.com/TanglmChris/keel/issues/628
