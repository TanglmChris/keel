# Design: AGY Native Single-Session Adapter

## Verified Facts

- **F1** — `keel --update` contract: `bin/keel.js` explicitly rejects `--target` on `keel --update` (`--update refreshes the global keel CLI and does not accept --target`) and runs per-host update steps sequentially without taking a repo path.
- **F2** — `task-start` guard creation: `src/core/gates.js` currently creates `keel/guard.json` on passing `task-start` only when `(options.target || "claude") === "claude" && !options.noGuard`.
- **F3** — `agy plugin validate` empirical probe (`agy 1.5.20`): `plugins/keel/plugin.json` containing `"version": "<semver>"` alongside `name`, `description`, `author`, `repository` passes `agy plugin validate --strict` with zero errors and zero warnings on `plugin.json`; using `$PLUGIN_ROOT` inside `hooks.json` triggers a warning, whereas relative paths (`node ./scripts/session-start.js --host agy` and `node ./scripts/pretooluse-guard.js --host agy`) avoid the warning and work across AGY versions; co-located `.claude-plugin/` and `.codex-plugin/` cause zero warnings.
- **F4** — AGY live hook protocol probe (`agy 1.5.20`): `SessionStart` stdin carries camelCase fields (`conversationId`, `workspacePaths`, `transcriptPath`, `artifactDirectoryPath`, `modelName`, `lastUserInput`, `hookEventName`, `cwd`), and stdout `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}` reliably injects into model context whereas including `metadata.user_markdown` silently drops the step; `PreToolUse` stdin carries `toolCall: { id, name, args }` (`args.Path` for `edit_file`/`write_file`, `args.CommandLine` for `run_command`), empty stdout (exit 0) cleanly defers to AGY's default permission handling, and `{"decision": "deny", "reason": "..."}` deterministically blocks execution.
- **F5** — Version and packaging surface: `package.json` already ships `"plugins/"`, so `plugins/keel/plugin.json` and `plugins/keel/hooks.json` are included in the npm tarball automatically; `scripts/validation/baseline.py`, `scripts/validation/hosts.py`, and `scripts/bump_version.js` enumerate shipped plugin manifests and must include `plugins/keel/plugin.json`; `ROOT/plugin.json` remains retired and forbidden.
- **F6** — AGY plugin discovery paths: per AGY `docs/plugins.md` and `docs/json_configs.md`, AGY discovers plugins in workspace `.agents/plugins/` and `.agents/plugins.json`, and globally in `~/.gemini/config/plugins/` and `~/.gemini/config/plugins.json`, with enable/disable overrides in `~/.gemini/config/config.json` under `plugins.<dir>.enabled`.

## Decisions

- **D1** — Branch baseline: work branches from current `origin/main` (`adb47668`, `5.231.13`) on `agy/native-adapter`, incorporating prior hook flush fix `441e9eff` (`process.exitCode = main()`).
- **D2** — `keel --update` boundary: keep `keel --update` rejecting `--target`, and add a read-only `noticeAgyPlugin(options)` step in `runGlobalUpdate` that checks local AGY plugin config (`~/.gemini/config/plugins.json` and `~/.gemini/config/plugins/`) for a Keel plugin entry and prints a concise read-only notice without mutating `~/.gemini/config/` or invoking `agy plugin`.
- **D3** — Default write-guard activation for `agy`: extend `src/core/gates.js` so `["claude", "agy"].includes(options.target || "claude") && !options.noGuard` writes `keel/guard.json` on passing `keel gate task-start`, and update `assets/bootstrap/AGENTS.md` and `AGENTS.md` to state Claude and AGY.
- **D4** — AGY `PreToolUse` pass-through safety: backed by F4, AGY `PreToolUse` emits empty stdout (exit 0) whenever a tool call is allowed or unmatched, never emitting `{"decision": "allow"}` that could override AGY's own permission prompts; denials emit `{"decision": "deny", "reason": "..."}`, and `push-protected` emits `{"decision": "force_ask", "reason": "..."}`.

## Architecture & Component Changes

1. **Plugin Root Manifest & Hooks (`plugins/keel/`)**:
   - `plugins/keel/plugin.json`: `name: "keel"`, `version: "5.231.13"` (aligned with `package.json`), `description`, `author`, `repository`.
   - `plugins/keel/hooks.json`: top-level named hook `"keel"` with flat `SessionStart` (`node ./scripts/session-start.js --host agy`, timeout 15) and grouped `PreToolUse` (`matcher: "edit_file|write_file|run_command"`, `node ./scripts/pretooluse-guard.js --host agy`, timeout 10).
2. **Hook Script Protocol Dispatch**:
   - `plugins/keel/scripts/session-start.js`:
     - Detect AGY host via explicit `--host agy` CLI flag OR camelCase stdin payload (`hookEventName === "SessionStart"` / `typeof event.conversationId === "string"` / `Array.isArray(event.workspacePaths)`).
     - `pluginManifest(isAgy)`: when `isAgy`, check `path.join(__dirname, "..", "plugin.json")` first with AGY update remedy (`update your AGY Keel plugin checkout or reinstall via agy plugin`); on non-AGY hosts keep existing `.claude-plugin` then `.codex-plugin` order unchanged so Claude/Codex behavior cannot regress.
     - `emit(context, humanMessage, isAgy)`: on AGY, write `{"injectSteps": [{"systemMessage": {"systemMessage": context}}]}\n` (plain, no `metadata` per F4); on Claude/Codex keep existing `{ systemMessage, hookSpecificOutput }` unchanged.
   - `plugins/keel/scripts/pretooluse-guard.js`:
     - Detect AGY host via `--host agy` OR presence of `event.toolCall` object.
     - Normalize AGY `event.toolCall`:
       - `edit_file` / `write_file` -> map `toolCall.args.Path` into the existing repository-relative Touch evaluator.
       - `run_command` -> map `toolCall.args.CommandLine` into the existing `checkPushes` evaluator.
     - Emit AGY responses:
       - `deny(reason)` -> `{"decision": "deny", "reason": reason}\n`
       - `ask(reason)` (for `push-protected`) -> `{"decision": "force_ask", "reason": reason}\n`
       - pass-through -> empty stdout, exit code 0 (D4).
     - On Claude/Codex keep existing `hookSpecificOutput` format unchanged.
3. **CLI Target Surface (`agy`)**:
   - `scripts/install_to_repo.py`: add `"agy"` to `SUPPORTED_TARGETS`, `AGENT_PROTOCOL_TARGETS`, `TARGET_ADAPTER_PATHS` (`.agents/keel/keel-adapter.js`), and CLI `choices`.
   - `bin/keel.js`:
     - Add `"agy"` to `VALID_TARGETS`, help lines, and missing-target error text.
     - Keep `parsed.host = "agy"` while reusing the `.agents/skills` OpenSpec delivery surface (`openspecSkillRootForTarget`, `commandSurfaceForTarget`, `installedOpenSpecTargets`, `--init`/`--install`/`--check`/`--clear`/`--uninstall`/`--doctor`).
     - On `--uninstall`/`--clear` with `--target agy`, print a shared-surface note (shared with Codex/DSH under `AGENTS.md` and `.agents/skills`) before removing overlays, matching DSH's transparency.
     - In `printTargetSurface` / `printAgySurface`: inspect `plugins/keel/plugin.json` in Keel's source repo, inspect AGY CLI (`agy --version`, non-fatal if absent), and inspect `~/.gemini/config/plugins.json`, `~/.gemini/config/plugins/`, `~/.gemini/config/config.json` (disabled check), `.agents/plugins/`, and `.agents/plugins.json` (honoring `KEEL_AGY_CONFIG_DIR` override for isolated tests).
     - In `runGlobalUpdate`: add read-only `noticeAgyPlugin(options)` honoring `KEEL_AGY_CONFIG_DIR` (D2).
   - `src/core/capabilities.js`: add `"agy"` to `SUPPORTED_TARGETS`. Keep all 6 core capabilities `manual` (no runtime verification from Keel Core). Report `guard` at `advisory` (mirroring Claude's honesty model: shipped PreToolUse hook for `edit_file`, `write_file`, and `run_command` `git push`, `keel/guard.json` observed state, promotion above `advisory` requires runtime probe evidence). Keep `compaction` `manual` (no compaction-source SessionStart hook proven on AGY).
   - `src/core/projection.js`: accept `"agy"` in `projectRuntime`.

## Risks & Mitigations

- **Risk 1: Claude/Codex regression from co-located root `plugin.json` / `hooks.json`**.
  - Mitigation: Keep `.claude-plugin/`, `.codex-plugin/`, and `hooks/hooks.json` untouched; ensure `session-start.js` only prefers root `plugin.json` when AGY host is detected; run existing Claude/Codex host, guard, and tarball scenarios.
- **Risk 2: Host home mutation during tests**.
  - Mitigation: Support `KEEL_AGY_CONFIG_DIR` (default `~/.gemini/config`) in doctor and `--update` AGY inspection so all automated tests run in isolated temp directories and never touch `~/.gemini/config/`.
- **Risk 3: `assertion-shape-count` in validation scripts**.
  - Mitigation: Write separate `if` checks with distinct failure messages in `scripts/validation/agy.py` and run `--scenario assertion-shape-count` in every task regression check.
