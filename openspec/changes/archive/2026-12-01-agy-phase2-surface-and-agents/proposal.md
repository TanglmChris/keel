# Proposal: AGY Phase 2 Surface, Mailbox Notices, External Agent Catalog, and 24 KB Rule Fit

## Why

Keel `5.232.0` / `5.232.1` completed the single-session Google Antigravity (AGY) native adapter (`plugin.json`, `hooks.json` `SessionStart` + `PreToolUse` guard, `--target agy`, doctor diagnostics, and repo `.agents/skills/openspec-*`). Four concrete gaps still limit daily AGY ergonomics and remain open under issue #576:

1. **No AGY mailbox / chat notices (A)**: `plugins/keel/hooks.json` does not yet wire non-consuming unread mail/chat notices on `SessionStart` or `PreInvocation` (AGY's pre-model hook), leaving bound AGY roles without automatic unread reminders.
2. **No bundled `agy` entry in `keel agents` (B)**: `src/core/agents.js` bundles `codex` and `dsh`, but not `agy`, so sessions delegating to `agy -p` lack a fact-only catalog entry, headless command template, stderr capture, and dated pitfalls from real `agy 1.5.20` probes.
3. **Plugin workflow commands are invisible on AGY (C)**: `plugins/keel/commands/{context,start,done,chat,shift,feedback}.md` are Claude Code slash commands that AGY plugins never load (`agy plugin validate` warns `commands` is never loaded). Exposing these six flows as canonical portable skills with explicit-invocation metadata (`user-invocable: false` + `disable-model-invocation: true` in the plugin projection) lets AGY users invoke `/context`, `/start`, `/done`, `/chat`, `/shift`, and `/feedback` explicitly without duplicating Claude's `/` menu or letting any host's model auto-trigger stateful gates.
4. **Keel's own `AGENTS.md` exceeds AGY's 24,000-byte per-file rule cap (D)**: `ROOT/AGENTS.md` is currently `29,891` bytes, so AGY truncates the trailing `5,891` bytes (`## memory`, `## token discipline`, `## preflight`, and `## Project Conventions`) in every AGY session inside Keel's repository.

## What Changes

- **A — AGY non-consuming mailbox notices**: Add `plugins/keel/scripts/agy-mail-hook.js` invoking `keel mail hook user-prompt-submit` and emitting AGY's `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}` envelope (empty stdout when quiet, non-blocking warning on failure, `cwd` -> `workspacePaths[0]` fallback, `invocationNum === 0` gating on `PreInvocation`, and per-conversation `/tmp` dedup so tool loops and adjacent `SessionStart`/`PreInvocation` do not spam). Register it in `plugins/keel/hooks.json` under `SessionStart` and `PreInvocation`. Update `docs/host-contract.md` (and update `AGENTS.md` mailbox wording in Task 1.4).
- **B — Bundled `agy` external agent catalog**: Add `agy` to `BUNDLED` in `src/core/agents.js` with fact-only fields (`executable`, `command` using `-p="$(cat {prompt})"` with stderr capture `2> {out}.stderr`, `sandbox: { helper: null, implementation: null }`, honest `ownSandbox`, `sendsTo`, and dated `pitfalls` backed by `agy 1.5.20` measurements and official headless docs). Update `README.md` and `README.zh-CN.md` external-agents mentions.
- **C — Portable workflow skills for the six commands**: Add canonical portable skills `src/skills/{context,start,done,chat,shift,feedback}/SKILL.md` and their plugin projections under `plugins/keel/skills/{context,start,done,chat,shift,feedback}/SKILL.md` carrying host-additive `user-invocable: false` and `disable-model-invocation: true`. Allow `disable-model-invocation` in `CLAUDE_ADDITIVE_SKILL_FIELDS` (`scripts/validation/common.py`). Add command-vs-skill CLI parity checks, update `docs/commands.md` and `docs/commands.zh-CN.md`, and update validation inventories.
- **D — Keep `ROOT/AGENTS.md` under AGY's 24,000-byte per-file rule cap**: Tighten verbose historical narrative in `ROOT/AGENTS.md` (moving repository-local background anecdotes to `docs/project-conventions.md` while keeping every normative rule in `AGENTS.md`) so `ROOT/AGENTS.md` stays `<= 23,500` bytes (strictly under `24,000`), update its mailbox/external-agent wording, and add a byte-cap regression check.

## Non-Goals

- Managed multi-role AGY background sessions (`keel shift` / `keel tick` / ACP host orchestration).
- Removing `plugins/keel/commands/*.md` (required by Claude Code and existing shift/feedback tests).
- Changing `assets/bootstrap/AGENTS.md` (already 1,697 bytes, unaffected by the 24 KB limit).
- Modifying unprobed Antigravity IDE or Antigravity 2.0 write tool names.
- Proving live Codex skill discovery (Codex host discovery stays covered by existing manifest parity checks, without claiming unprobed Codex runtime behavior).

## Impact

- Affected specs: `keel-native-plugin-package`, `keel-external-agents`
- Affected code & plugin surfaces: `plugins/keel/hooks.json`, `plugins/keel/scripts/agy-mail-hook.js`, `src/core/agents.js`, `src/skills/{context,start,done,chat,shift,feedback}/SKILL.md`, `plugins/keel/skills/{context,start,done,chat,shift,feedback}/SKILL.md`, `AGENTS.md`, `docs/project-conventions.md`, `docs/host-contract.md`, `docs/commands.md`, `docs/commands.zh-CN.md`, `README.md`, `README.zh-CN.md`, `scripts/validation/{common,agy,hosts,guard,registry}.py`
