## ADDED Requirements

### Requirement: AGY PreToolUse hook enforces Touch write boundaries and push-branch rules safely
`plugins/keel/scripts/pretooluse-guard.js` MUST evaluate AGY `PreToolUse` payloads (`toolCall: {id, name, args}`) for `edit_file`, `write_file`, and `run_command` using the shared Touch and push-branch rules, emit empty stdout on pass-through so AGY's own permission policy is never bypassed, emit `{"decision": "deny", "reason": "..."}` on violations, and emit `{"decision": "force_ask", "reason": "..."}` on `push-protected` branches.

#### Scenario: AGY file writes outside Touch are denied and inside Touch pass through silently
- **WHEN** `keel/guard.json` is active and AGY sends a `PreToolUse` payload for `edit_file` or `write_file` with `toolCall.args.Path`
- **THEN** a path outside Touch (or an invalid/drifted/stale manifest) returns `{"decision": "deny", "reason": "..."}` with exit code 0
- **AND THEN** a path inside Touch, inside the guarded change's record layer, or outside the repository exits 0 with empty stdout

#### Scenario: AGY run_command enforces push-branch denials and protected-branch force_ask
- **WHEN** AGY sends a `PreToolUse` payload for `run_command` with `toolCall.args.CommandLine`
- **THEN** a `git push` targeting an unauthorized branch under `keel/config.yaml` returns `{"decision": "deny", "reason": "..."}` with exit code 0
- **AND THEN** a `git push` targeting a `push-protected` branch returns `{"decision": "force_ask", "reason": "..."}` with exit code 0
- **AND THEN** a `git push` to an authorized branch or any non-push command exits 0 with empty stdout

#### Scenario: Passing task-start writes guard.json by default for AGY
- **WHEN** `keel gate task-start --target agy` passes without `--no-guard`
- **THEN** Keel writes `keel/guard.json` for the selected task exactly as it does for `--target claude`
- **AND THEN** passing `--no-guard` skips writing `keel/guard.json`
