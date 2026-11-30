# Design: AGY Single-Session Polish

## Verified Facts

- **F1** — AGY skill discovery (`agy-customizations/SKILL.md` and live `agy 1.5.20` session): AGY discovers workspace skills under `.agents/skills/*/SKILL.md` (plus `.agent/`, `_agents/`, `_agent/`) and never discovers `.codex/skills` or `$CODEX_HOME/prompts`. In Keel's current checkout (which has `.codex/skills/openspec-*` and no `.agents/skills/openspec-*`), an active AGY session loads 0 `openspec-*` skills while `node bin/keel.js --doctor --target agy` erroneously reports `OpenSpec action skills: ok - 5/5 under .codex/skills`, `OpenSpec commands: missing - 0/5 under ~/.codex/prompts; run keel --init --target codex`, and `Keel apply/archive/sync overlay: missing - 4/8 ... --target codex`.
- **F2** — `bin/keel.js` target rewrite: `parseArgs` sets `parsed.host = "agy"` and rewrites `parsed.target = "codex"` (`bin/keel.js:477-480`). Downstream helpers (`openspecSkillRootForTarget`, `commandSurfaceForTarget`, `commandPathForAction`, `openspecOverlaySurfacesForTarget`, `printTargetSurface`, `printProtocolVersionDrift`) only receive `target` (`"codex"`), causing AGY to inherit Codex 1.6 legacy `.codex/skills` + `$CODEX_HOME/prompts` fallback and `--target codex` remediation messages.
- **F3** — `session-start.js` drift wording & `cwd` resolution: `plugins/keel/scripts/session-start.js:353-355` unconditionally outputs ``applies after `/reload-plugins` or at the next session start.``, which is Claude-specific (`scripts/validation/hosts.py:1681` asserts `/reload-plugins` for Claude). Line 593 falls back directly from `event.cwd` to `process.cwd()` (which on AGY is the plugin root directory containing `hooks.json`, per AGY `docs/hooks.md`), skipping `event.workspacePaths[0]`.
- **F4** — Keel repo `.codex/skills` test dependency & `bump_version.js` sweep: `scripts/validation/guard.py:2239-2240` and `scripts/validation/docs.py:1342,1358,1423` assert `ROOT/.codex/skills/openspec-*` exist; `scripts/bump_version.js` (`sweepVersionMarkers`) automatically sweeps all `.md`/`.json` version markers under `ROOT`, so adding `ROOT/.agents/skills/openspec-*` alongside `.codex/skills/openspec-*` keeps legacy tests green and stays version-aligned on future releases.
- **F5** — Root `AGENTS.md` size vs consumer bootstrap: `assets/bootstrap/AGENTS.md` is `1,697` bytes (well under AGY's `24,000`-byte per-file rule cap), whereas `ROOT/AGENTS.md` is `29,891` bytes and has dozens of verbatim assertions across `scripts/validation/{contract,chat,shift,guard,agy}.py`.
- **F6** — Secondary docs parity rules: `scripts/validation/docs.py` (`docs-zh-match-english`) requires `docs/commands.zh-CN.md` to have the exact same heading count, code-fence count, and `keel` commands as `docs/commands.md`; `config-documents-in-declaration-order` checks `docs/updating.md` does not say `"skills and agents"` and preserves `"config.toml"` and `"E404"`.

## Decisions

- **D1** — Scope: Close all single-session AGY polish items on branch `agy/native-adapter` before merging `5.232.0` into `main` (doctor legacy/remediation fix, `SessionStart` AGY drift wording + `workspacePaths` fallback, `ROOT/.agents/skills/openspec-*`, secondary docs `docs/updating.md` + `docs/commands*.md` + `keel/CHANGELOG.md`, and local PATH `keel` alignment outside repo commits).
- **D2** — Keep `ROOT/.codex/skills` intact and add `ROOT/.agents/skills/openspec-*`: Populate the 5 OpenSpec 1.14 skills with `5.232.0` Keel overlays under `.agents/skills/openspec-*` without removing `.codex/skills/openspec-*`, so AGY sessions inside Keel discover all OpenSpec action skills while legacy tests remain green. Defer `ROOT/AGENTS.md` 24 KB truncation to a separate follow-up.
- **D3** — Preserve `codex` and `dsh` behavior while separating `host === "agy"` surface resolution: Pass optional `host = target` into `openspecSkillRootForTarget`, `commandSurfaceForTarget`, `commandPathForAction`, `openspecOverlaySurfacesForTarget`, and `printProtocolVersionDrift`. Only when `host === "agy"` force `.agents/skills` + skills-only commands + `--target agy` remediation (and add an explicit legacy-`.codex/skills` diagnostic note when `.agents/skills/openspec-*` is absent). Leave `codex` and `dsh` branches untouched to prevent regressions.

## Architecture & Component Changes

1. **`bin/keel.js`**:
   - Update `openspecSkillRootForTarget(target, repo, host = target)`: when `host === "agy"`, return `.agents/skills` directly without checking `codexOpenSpecLayout`.
   - Update `commandSurfaceForTarget(target, repo, host = target)`: when `host === "agy"`, return `{ location: ".agents/skills", paths: [], remediation: "run keel --init --target agy or openspec update --force", skillsOnly: true }`.
   - Update `commandPathForAction(target, repo, action, host = target)`: when `host === "agy"`, return `null`.
   - Update `openspecOverlaySurfacesForTarget(target, repo, host = target)`: pass `host` to `openspecSkillRootForTarget` and `commandPathForAction`.
   - Update `printTargetSurface(repo, target, host = target)` and `printProtocolVersionDrift(repo, target)`:
     - Use `remedyTarget = host === "agy" ? "agy" : target` for `bootstrap`, `protocol`, and `overlayRemediation`.
     - For `OpenSpec action skills`, when `host === "agy"` and `openspecSkillCounts.existing < openspecSkillCounts.total` while `.codex/skills/openspec-*` exists, append a clear note stating legacy `.codex/skills` is not read by AGY and suggesting `keel --init --target agy`.
     - For `OpenSpec commands` with `commands.skillsOnly`, say `AGY's workflows` when `host === "agy"` and `Codex's workflows` otherwise.
   - Pass `options.host || options.target` into `printProtocolVersionDrift` in `runDoctor`.
2. **`plugins/keel/scripts/session-start.js`**:
   - In `versionReport`, replace the hardcoded ``after `/reload-plugins` or at the next session start`` clause with an AGY-aware phrase: on `agyMode`, emit `at the next session start.`; on non-AGY hosts, keep ``after `/reload-plugins` or at the next session start.`` verbatim.
   - In `main`, resolve `cwd` as `event.cwd` -> `event.workspacePaths[0]` -> `process.cwd()`.
3. **Repository `.agents/skills/openspec-*` and docs**:
   - Generate the 5 OpenSpec 1.14 action skills with `5.232.0` Keel overlays into `.agents/skills/openspec-{apply-change,archive-change,explore,propose,sync-specs}/SKILL.md`.
   - Update `docs/updating.md` (add AGY read-only notice row/explanation without introducing `"skills and agents"`), `docs/commands.md`, `docs/commands.zh-CN.md` (note that AGY plugins, like Codex, load skills and not `commands/`, so run the `keel` CLI directly; keep identical headings/fences/commands between EN and ZH), and `keel/CHANGELOG.md` (`5.232.0` entry).

## Risks & Mitigations

- **Risk 1: Breaking `dsh` or legacy `codex` doctor tests**.
  - Mitigation: Gate the `.agents/skills`-only override strictly on `host === "agy"`; run `dsh-init-doctor`, `dsh-binary`, `target-surface`, and full `--all` validation.
- **Risk 2: Breaking `docs-zh-match-english` or `config-documents-in-declaration-order`**.
  - Mitigation: Keep identical heading/code-fence/command structure in `docs/commands.md` and `docs/commands.zh-CN.md`, avoid `"skills and agents"` in `docs/updating.md`, and run both validation scenarios explicitly.
- **Risk 3: Breaking `assertion-shape-count` in `scripts/validation/agy.py`**.
  - Mitigation: Use distinct `if` checks with unique messages and verify `--scenario assertion-shape-count`.
