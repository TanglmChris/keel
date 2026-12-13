## 1. Review repository branches (#623)

- [x] 1.1 Handle missing role inventory
  - Covers:
    - D1
    - F1
    - keel-merged-branches / Discover branches without a role registry
  - Touch:
    - src/core/branches.js
    - scripts/validation/shift.py
  - Verify:
    - Strategy: regression-first
    - M1: Query branches --role in a repository without bindings. Require empty JSON and no registry creation. Malformed data must fail.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:9299144d5de72dafc9a12b543ecfe4aed8a28a33ac3e5c328cea545197777825 (keel 6.1.0)
    - M1: branches-lists-merged passed with absent and malformed registries.
    - M1.red: ENOENT in owned reading roles.json on fresh repo.
    - M1.green: Named role returned empty branches without creating roles.json. Broken JSON produced an explicit error.
    - Review:
      - Status: pass
      - Acceptance check: Empty registry and malformed input tested separately with the public CLI.
      - Scope check: Only branches.js and shift.py relative to cf7b2425.
      - Findings: none
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Report branch and worktree disposition
  - Covers:
    - D2
    - keel-merged-branches / Review repository branches independently of pruning
  - Touch:
    - src/core/branches.js
    - bin/keel.js
    - scripts/validation/shift.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: behavior
    - M1: On an isolated Git remote check equal heads, a dirty checkout, squash, missing ownership, trunk, keep and unchanged refs. Verify text and JSON plus a successful close reminder.
    - M2: Run branches-lists-merged, branches-prune-under-authorization and branches-pointed-out with restoration.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:1e1c5d22691b709023e5f6a7c4591f97db7bd2c36c3feb254b139f1d79be8e2d (keel 6.1.0)
    - M1: branches-lists-merged showed twin SHA, merged dirty checkout, multi-commit squash, unknown owner, keep and trunk. Text, JSON, successful close reminder, file and refs verified.
    - M2: branches-lists-merged, branches-prune-under-authorization and branches-pointed-out passed, including exact SHA restore.
    - Review:
      - Status: pass
      - Acceptance check: Role query remains narrow. Inventory distinguishes both tips and marks unverified snapshots without fetching.
      - Scope check: Only CLI, branches, shift validation and bilingual team guide. git diff --check clean.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/623 for open PR evidence and prune guard.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.3 Protect open reviews and compare branch tips
  - Covers:
    - D3
    - keel-merged-branches / Protect open reviews and changed tips
  - Touch:
    - src/core/branches.js
    - scripts/validation/shift.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: Check open head and base protection, refusal when gh fails, tip drift between fetches, restore commands and idempotent repeat on isolated remotes.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:775a4eba32ed3efd0b22e5dff0bc420fe7a9d7301fd5b20300f0ad90dff1b98c (keel 6.1.0)
    - M1: Isolated origin skipped open PR head and base and a moved tip. Repeat deleted nothing, audit restored original SHA.
    - M1.red: branches-prune-under-authorization failed: unverified PRs permitted pruning.
    - M1.green: Failed gh refused all deletes. Both PR sides retained, changed ref preserved, local bare remote restore and repeat passed.
    - Review:
      - Status: pass
      - Acceptance check: Verified public commands and actual local and remote refs under isolated Git.
      - Scope check: Only branches.js, shift.py and the team guides changed since 1.2.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: No missing role crash (D1). Covered by: 1.1
- E2: Read-only review and cleanup reminder (D2). Covered by: 1.2
- E3: PR protection and revalidation before pruning (D3). Covered by: 1.3
