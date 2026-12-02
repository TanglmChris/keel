# Tasks

## 1. AGY mailbox notifications

- [x] 1.1 Render AGY notices without updating repository state
  - Covers:
    - keel-native-plugin-package / AGY receives non-consuming mailbox notices at session start and before invocation / AGY announces unread mail on SessionStart and PreInvocation without consuming it
    - D1, D2
  - Touch:
    - plugins/keel/scripts/agy-mail-hook.js
    - src/core/chat/notice.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: `python3 -B scripts/validate_plugin.py --scenario agy-mail-hook` checks AGY SessionStart and PreInvocation emit unread notices while preserving every mailbox file, including deliberately old role presence. Fails with: `agy-mail-hook: SessionStart changed mailbox files`
    - M2 (regression): `python3 -B scripts/validate_plugin.py --scenario codex-receiving --scenario chat-claude-hooks --scenario assertion-shape-count` verifies existing Codex and Claude hook behavior and scoped diagnostics.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:3bd71424a3dc597817988639b6a1a17ee8ad6df2b83ae5e8b7ec55b130e31534 (keel 5.234.0)
    - M1: Pass. SessionStart and turn-start PreInvocation emit unread notices and leave all mailbox and presence files byte-for-byte unchanged.
    - M1.red: Exit 1. `agy-mail-hook: SessionStart changed mailbox files` identified only `.git/keel-chat/presence/receiver.json`. The original AGY branch and the lock-fix commit have identical production blobs for this hook and its notice provider.
    - M1.green: Exit 0, `agy-mail-hook scenario passed.` The fixed old presence timestamp was preserved across both hook events.
    - M2: `codex-receiving`, `chat-claude-hooks`, and `assertion-shape-count` all passed. The AGY managed-host regression also passed.
    - Review:
      - Status: pass
      - Acceptance check: M1 checks the public plugin output and compares all mailbox bytes around both events. M2 verifies the other two hook adapters still behave as before.
      - Scope check: Compared against `5631b319`. Product changes are limited to the AGY adapter, shared notice hook and AGY validation.
      - Findings: Resolved here: M1 proves the mailbox hint no longer refreshes AGY presence.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: D1 keeps both AGY notification events read-only and preserves their output. Covered by: 1.1.
- E2: D2 proves presence and mailbox stability deterministically and preserves other host hooks. Covered by: 1.1.
