## 1. Reconcile original delivery evidence

- [x] 1.1 Track, check and recover a delivery package
  - Covers:
    - F1
    - F2
    - F3
    - D1
    - D2
    - D3
    - keel-delivery-closeout / Recover a delivery package from live evidence
  - Touch:
    - src/core/workflow.js
    - src/core/delivery-goals.js
    - src/core/delivery-closeout.js
    - src/core/delivery-closeout-github.js
    - src/core/context.js
    - scripts/validation/closeout.py
    - scripts/validation/registry.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: behavior
    - M1: Run the delivery-closeout scenario through the public CLI. Check partial merge, stale candidate, independent receipt and exact acceptance, checked and changed OpenSpec evidence, cross-repository dependencies, tracker outages, three repeated recoveries, reopenings, explicit dispositions, preserved resources, and a local-only context/status read.
    - M2: Validate the change strictly and run existing workflow, context, and docs scenarios.
  - Stop if: This task would mutate GitHub, dispatch work, or remove Git resources.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:61dc6bbf71453650d7bf9ee4088ba65878d7dda9a68a3a818e12b9dee427289c (keel 6.2.0)
    - M1: The delivery-closeout CLI scenario passed with two tracker repositories and two linked worktrees on Git 2.34.1. It observed partial and displaced merges, a stale head or acceptance reference, an unverified dependency, OpenSpec gate failure and changed evidence, an outage and reopen, three deduplicated recoveries, and a retained dirty checkout.
    - M2: The change passed strict OpenSpec validation. Existing delivery goal, context per worktree, portable project guides, and CLI scenarios passed.
    - Review:
      - Status: pass
      - Acceptance check: Public Git and tracker observation distinguishes independent delivery conditions and preserves a worktree with user changes.
      - Scope check: Compared the release candidate checkout against e55c827e. Writes cover the declared workflow, docs and validation paths.
      - Findings: Resolved here: M1. Durable owner: https://github.com/TanglmChris/keel/issues/636 for the separately authorized tracker write slice.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Authorize and recover one explicit issue close
  - Covers:
    - D4
    - D5
    - keel-delivery-closeout / Guard writes with scoped authority and verified evidence
  - Touch:
    - src/core/config.js
    - src/core/delivery-closeout.js
    - src/core/delivery-closeout-github.js
    - scripts/validation/closeout.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
    - keel/CHANGELOG.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Exercise issue close in the CLI fixture against the fake GitHub process. Check scope, read-only preview, package confirmation and changing evidence, including remote policy and current issue state. Concurrent requests and an interrupted request are limited to one PATCH. Confirm readback and reopened behavior.
    - M2 (regression): Existing read-only closeout, authorization and CLI behavior pass, together with strict OpenSpec validation.
  - Stop if: A live tracker write, an issue retry after uncertain state, or a destructive cleanup is needed for validation.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:8dc29a1ef3a4944a7b88116d8937c903bcec51939786e28b67062a51ae5c4d81 (keel 6.2.0)
    - M1: Public CLI blocked the wrong target, unmatched role, incomplete evidence, stale policy and changed issue snapshots. Two concurrent confirmations sent one PATCH. An interruption after the fake tracker applied a second close left a durable pending intent, and three recoveries observed the closure without another PATCH.
    - M1.red: The delivery-closeout fixture reached the first public close preview and failed because workflow closeout recognized no close action.
    - M1.green: The same scenario passed with read-only previews, exact confirmation, scoped policy from the target default branch, readback, and refusal after an interrupted close or later reopen.
    - M2: Existing authorization declarations, scoped tracker authorization and CLI checks passed. Strict OpenSpec validation passed all 54 items. The live read-only check of #628 and draft #637 observed an open issue and an unmerged candidate.
    - Review:
      - Status: pass
      - Acceptance check: Every refusal preceded the tracker write. The success path used a verified readback, and the killed worker left the write intent available for inspection.
      - Scope check: The diff since task start was confined to tracker policy, closeout handling, the validation fixture, docs, and the changelog.
      - Findings: Resolved here: M1. Discard rationale: GitHub has no conditional issue close that coordinates independent writers, so this workflow requires one writer per issue and serializes the linked worktrees of that writer.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: Live cross-repository evidence, distinct states, contextual recovery, non-destructive resource inventory and metrics (D1–D3). Covered by: 1.1
- E2: Scope and confirmation of tracker writes and their readback (D4, D5). Covered by: 1.2
