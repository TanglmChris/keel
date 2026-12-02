## MODIFIED Requirements

### Requirement: AGY receives non-consuming mailbox notices at session start and before invocation
Keel MUST package an AGY mailbox notice hook (`plugins/keel/scripts/agy-mail-hook.js`) registered under both `SessionStart` and `PreInvocation` in `plugins/keel/hooks.json`. The hook MUST invoke the shared non-consuming mail notice provider (`keel mail hook user-prompt-submit`), resolve the working directory from `event.cwd` with fallback to `event.workspacePaths[0]`, gate `PreInvocation` to `invocationNum === 0` (or absent `invocationNum`) so mid-turn tool loops do not re-run the provider, deduplicate identical notices per conversation in temporary storage without writing repository or mailbox state (no watcher creation, no cursor advancement, no presence update), and deliver unread notices in AGY's `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}` envelope without emitting Claude-only fields or `terminationBehavior: "terminate"`.

#### Scenario: AGY announces unread mail on SessionStart and PreInvocation without consuming it
- **WHEN** `plugins/keel/scripts/agy-mail-hook.js` runs for `session-start` or `pre-invocation` (`invocationNum: 0`) in a worktree bound to a role with unread mail
- **THEN** stdout contains a JSON `injectSteps` envelope whose `systemMessage.systemMessage` carries the unread notice and data-only statement
- **AND THEN** the unread message count and mailbox cursor/store files, including any existing presence record, are byte-for-byte unchanged, no watcher file is created, and `terminationBehavior` is not set to `"terminate"`

#### Scenario: Mid-turn PreInvocation and duplicate notices stay quiet
- **WHEN** `agy-mail-hook.js` runs for `pre-invocation` with `invocationNum > 0`, or runs again for the same `conversationId` with unchanged unread mail
- **THEN** it exits 0 with empty stdout
- **AND WHEN** a new unread message arrives for the same `conversationId` on a subsequent turn (`invocationNum: 0`)
- **THEN** it emits the updated `injectSteps` unread notice

#### Scenario: AGY stays quiet when unbound or empty
- **WHEN** the worktree has no bound role or no unread mail
- **THEN** `agy-mail-hook.js` exits 0 with empty stdout

#### Scenario: Provider failure or timeout does not block AGY execution
- **WHEN** the notice provider fails, is missing (`ENOENT`), times out, or emits invalid JSON
- **THEN** `agy-mail-hook.js` exits 0 and emits a non-blocking `injectSteps` `systemMessage` telling the session to run `keel mail list` manually without granting authority (at most once per `conversationId` while unchanged)

#### Scenario: AGY hook falls back to workspacePaths when cwd is absent
- **WHEN** AGY hook stdin omits `cwd` (or passes an empty string) and supplies `workspacePaths: ["<worktree>"]`
- **THEN** `agy-mail-hook.js` runs the notice provider in `<worktree>`
