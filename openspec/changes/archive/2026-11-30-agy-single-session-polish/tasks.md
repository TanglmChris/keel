# Tasks: AGY Single-Session Polish

## 1. Implementation

- [x] 1.1 Enforce AGY `.agents/skills` diagnostics and remove Codex path/wording leakage in `bin/keel.js`
  - Covers:
    - keel-target-surface-diagnostics / AGY is a first-class CLI target sharing Codex's repository surface / Init, install, check, doctor, and uninstall support AGY without mutating global config
    - keel-target-surface-diagnostics / AGY is a first-class CLI target sharing Codex's repository surface / Legacy OpenSpec 1.6 repository reports missing AGY skills honestly without Codex prompt leakage
    - D1, D3
  - Touch:
    - bin/keel.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node scripts/run_python.js scripts/validate_plugin.py --scenario agy-init-doctor-update`: proves a legacy OpenSpec 1.6 repo (`.codex/skills` only, no `.agents/skills`) under `keel --doctor --target agy` reports `OpenSpec action skills: missing` under `.agents/skills`, notes `.codex/skills` is not read by AGY, never checks `$CODEX_HOME/prompts`, and never emits `--target codex` or `Codex's workflows` in AGY remediation/command lines (both on legacy and fresh AGY repos). Fails with: `agy-init-doctor-update:`
    - M2 (regression): run one at a time, each passes: `node scripts/run_python.js scripts/validate_plugin.py --scenario dsh-init-doctor`, `node scripts/run_python.js scripts/validate_plugin.py --scenario target-surface`, `node scripts/run_python.js scripts/validate_plugin.py --scenario assertion-shape-count`.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:d14fae2c18d776ce3aace828a23d4d27ecd282f2236e770d72668ee705aa431e (keel 5.232.0)
    - M1: pass. `agy-init-doctor-update scenario passed.` (exit 0). Verified both fresh AGY repos and legacy OpenSpec 1.6 repos (`.codex/skills` only) under `keel --doctor --target agy` check `.agents/skills`, report missing skills honestly with legacy `.codex/skills` notice, omit `$CODEX_HOME/prompts`, and never emit `--target codex` or `Codex's workflows`.
    - M1.red: fail. Before editing `bin/keel.js`, `agy-init-doctor-update` exited 1 with `agy-init-doctor-update: fresh AGY doctor leaked Codex's workflows wording`.
    - M1.green: pass. Updated `openspecSkillRootForTarget`, `commandSurfaceForTarget`, `commandPathForAction`, `openspecOverlaySurfacesForTarget`, `printTargetSurface`, and `runDoctor` in `bin/keel.js` to honor `host === "agy"`; `agy-init-doctor-update` exited 0.
    - M2: pass. `dsh-init-doctor scenario passed.`, `target-surface scenario passed.`, and `assertion-shape-count scenario passed: 74 sites, a bound on a shape and not a count of defects.` (all exit 0).
    - Review:
      - Status: pass
      - Acceptance check: Fresh and legacy OpenSpec 1.6 repos under `keel --doctor --target agy` inspect `.agents/skills`, explain legacy `.codex/skills` is unread by AGY, omit `$CODEX_HOME/prompts`, and use `--target agy` / `AGY's workflows` while preserving DSH and Codex diagnostics (M1, M2).
      - Scope check: Only `bin/keel.js` and `scripts/validation/agy.py` were modified (plus `tasks.md` evidence), all inside Task 1.1 Touch.
      - Findings: none.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Fix AGY `SessionStart` version-drift wording and `workspacePaths` fallback in `session-start.js`
  - Covers:
    - keel-native-plugin-package / Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex / AGY SessionStart hook projects context in AGY envelope format
    - D1
  - Touch:
    - plugins/keel/scripts/session-start.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node scripts/run_python.js scripts/validate_plugin.py --scenario agy-session-start`: proves AGY drift output omits `/reload-plugins` and names `next session start`, proves AGY `SessionStart` without `event.cwd` resolves `event.workspacePaths[0]`, and proves Claude regression output still includes `/reload-plugins` and `hookSpecificOutput`. Fails with: `agy-session-start:`
    - M2 (regression): run one at a time, each passes: `node scripts/run_python.js scripts/validate_plugin.py --scenario native-runtime-projection`, `node scripts/run_python.js scripts/validate_plugin.py --scenario assertion-shape-count`.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:241368cef0800ba0240af486e138aa70651b7dec09131070209f6a5db7a5729f (keel 5.232.0)
    - M1: pass. `agy-session-start scenario passed.` (exit 0). Verified AGY drift output omits `/reload-plugins` and names `at the next session start`, AGY `SessionStart` without `event.cwd` resolves `event.workspacePaths[0]` from the plugin directory, and Claude regression retains `/reload-plugins` and `hookSpecificOutput`.
    - M1.red: fail. Before editing `plugins/keel/scripts/session-start.js`, `agy-session-start` exited 1 with `agy-session-start: AGY drift message must not mention Claude /reload-plugins`.
    - M1.green: pass. Updated `versionReport` and `cwd` fallback in `plugins/keel/scripts/session-start.js`; `agy-session-start` exited 0.
    - M2: pass. `native-runtime-projection scenario passed.` and `assertion-shape-count scenario passed: 74 sites, a bound on a shape and not a count of defects.` (both exit 0).
    - Review:
      - Status: pass
      - Acceptance check: AGY `SessionStart` omits Claude-only `/reload-plugins`, resolves `event.workspacePaths[0]` when `event.cwd` is absent, and leaves Claude/Codex behavior intact (M1, M2).
      - Scope check: Only `plugins/keel/scripts/session-start.js` and `scripts/validation/agy.py` were modified (plus `tasks.md` evidence), all inside Task 1.2 Touch.
      - Findings: none.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.3 Add `.agents/skills/openspec-*` to Keel repo and update AGY secondary documentation
  - Covers:
    - keel-target-surface-diagnostics / AGY is a first-class CLI target sharing Codex's repository surface / Init, install, check, doctor, and uninstall support AGY without mutating global config
    - keel-native-plugin-package / Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex / Global update gives a read-only notice for AGY without accepting --target
    - D1, D2
  - Touch:
    - .agents/skills/openspec-apply-change/SKILL.md
    - .agents/skills/openspec-archive-change/SKILL.md
    - .agents/skills/openspec-explore/SKILL.md
    - .agents/skills/openspec-propose/SKILL.md
    - .agents/skills/openspec-sync-specs/SKILL.md
    - docs/updating.md
    - docs/commands.md
    - docs/commands.zh-CN.md
    - keel/CHANGELOG.md
    - scripts/validation/agy.py
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node scripts/run_python.js scripts/validate_plugin.py --scenario agy-docs`: proves `docs/updating.md`, `docs/commands.md`, and `docs/commands.zh-CN.md` document AGY, proves all 5 `.agents/skills/openspec-*/SKILL.md` exist with current `5.232.0` overlays on managed actions, and proves `node bin/keel.js --doctor . --target agy` reports `OpenSpec action skills: ok - 5/5 under .agents/skills` and `Keel apply/archive/sync overlay: ok` while keeping `.codex/skills` intact. Fails with: `agy-docs:`
    - M2 (regression): run one at a time, each passes: `node scripts/run_python.js scripts/validate_plugin.py --scenario docs-zh-match-english`, `node scripts/run_python.js scripts/validate_plugin.py --scenario config-documents-in-declaration-order`, `node scripts/run_python.js scripts/validate_plugin.py --scenario surfaces-agree-with-code`, `node scripts/run_python.js scripts/validate_plugin.py --scenario native-capabilities-unrestricted`, `node scripts/run_python.js scripts/validate_plugin.py --scenario delegation-overlay`, `node scripts/run_python.js scripts/validate_plugin.py --scenario assertion-shape-count`.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:2a7ce640f9f1cb5500b505381f79f9365bfd04c2362298592a5deab167f79198 (keel 5.232.0)
    - M1: pass. `agy-docs scenario passed.` (exit 0). Verified `docs/updating.md`, `docs/commands.md`, and `docs/commands.zh-CN.md` document AGY, all 5 `.agents/skills/openspec-*/SKILL.md` exist with `5.232.0` overlays while `.codex/skills` remains intact, and `keel --doctor . --target agy` reports `OpenSpec action skills: ok - 5/5 under .agents/skills` and `Keel apply/archive/sync overlay: ok`.
    - M1.red: fail. Before editing docs and generating `.agents/skills/openspec-*`, `agy-docs` exited 1 with `agy-docs: docs/updating.md does not document AGY`.
    - M1.green: pass. Generated `.agents/skills/openspec-*/SKILL.md` via OpenSpec 1.14 (`keel --init --target agy` in scratch repo) and updated `docs/updating.md`, `docs/commands.md`, `docs/commands.zh-CN.md`, and `keel/CHANGELOG.md`; `agy-docs` exited 0.
    - M2: pass. `docs-zh-match-english`, `config-documents-in-declaration-order`, `surfaces-agree-with-code`, `native-capabilities-unrestricted`, `delegation-overlay`, and `assertion-shape-count` (74 sites) all passed with exit 0.
    - Review:
      - Status: pass
      - Acceptance check: Keel's repository now ships `.agents/skills/openspec-*` (preserving `.codex/skills`), `keel --doctor . --target agy` reports green on `.agents/skills` and overlays, and all secondary docs reflect AGY with EN/ZH parity preserved (M1, M2).
      - Scope check: Modified only the 5 `.agents/skills/openspec-*/SKILL.md` files, `docs/updating.md`, `docs/commands.md`, `docs/commands.zh-CN.md`, `keel/CHANGELOG.md`, and `scripts/validation/agy.py` (plus `tasks.md` evidence), all within Task 1.3 Touch.
      - Findings: none.
    - Blocker: none
    - Reauthorizations: none

## 2. Full Verification

- [x] 2.1 Run full validation suite and verify AGY doctor and plugin checks
  - Mode: diagnose-only
  - Covers:
    - keel-target-surface-diagnostics / AGY is a first-class CLI target sharing Codex's repository surface / Legacy OpenSpec 1.6 repository reports missing AGY skills honestly without Codex prompt leakage
    - keel-native-plugin-package / Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex / AGY SessionStart hook projects context in AGY envelope format
  - Touch: none
  - Verify:
    - Strategy: evidence-first
    - Reason: Read-only full-suite verification after implementation tasks 1.1–1.3 are complete; no product file edits occur here.
    - M1: `agy plugin validate --json plugins/keel` exits 0 with 0 errors and `node bin/keel.js --doctor . --target agy` exits 0 reporting `OpenSpec action skills: ok - 5/5 under .agents/skills`, `OpenSpec commands: ok`, and `Keel apply/archive/sync overlay: ok`.
    - M2: `node scripts/run_python.js scripts/validate_plugin.py --all` exits 0 with baseline and all scenarios green.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:60022e07a4fbf7910187919f23812640b1cdc93c4b86976529ed3aed29f33a00 (keel 5.232.0)
    - M1: pass. `agy plugin validate --json plugins/keel` (agy 1.5.20) exited 0 with `manifest: "plugin.json"`, `hooks: 1`, `skills: 4`, 0 errors; `node bin/keel.js --doctor . --target agy` exited 0 reporting `OpenSpec surfaces: ok - written by OpenSpec 1.14.0; Keel runs 1.14.0`, `OpenSpec action skills: ok - 5/5 under .agents/skills`, `OpenSpec commands: ok - none; OpenSpec 1.13 and later surface AGY's workflows as the skills under .agents/skills`, and `Keel apply/archive/sync overlay: ok - 4/4 under apply/archive/sync skills and commands`.
    - M2: pass. `node scripts/run_python.js scripts/validate_plugin.py --all` exited 0: `validation --all passed: baseline plus 434 scenarios.` (`the-tarball-is-the-repository scenario passed: 112 packed files, all tracked.`; `evidence: 283 deterministic, 151 against a stand-in host, none on a real host`).
    - Review:
      - Status: pass
      - Acceptance check: Live `agy plugin validate`, `keel --doctor . --target agy`, and the entire 434-scenario validation suite pass with exit 0 (M1, M2).
      - Scope check: `Mode: diagnose-only`, `Touch: none`; no product files were modified during Task 2.1.
      - Findings: none.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Codex plugins carry skills and no commands, so on Codex run the `keel` CLI flow directly" — `docs/commands.md` and `docs/commands.zh-CN.md` (omits AGY, whose plugins also load skills and not `commands/`). Updated by: 1.3.
- I2: "A Keel release reaches a machine in four places: the global `keel` CLI, the Claude Code plugin, the Codex plugin, and each project's protocol block and overlays." — `docs/updating.md` (omits AGY read-only notice behavior in `keel --update`). Updated by: 1.3.

## Expectation Coverage

- E1: `keel --doctor --target agy` inspects `.agents/skills` honestly even in legacy OpenSpec 1.6 repos, never checks `$CODEX_HOME/prompts`, and never leaks `--target codex` / `Codex's workflows`. Covered by: 1.1, 2.1.
- E2: AGY `SessionStart` omits Claude-only `/reload-plugins` in version-drift output and falls back to `event.workspacePaths[0]` when `event.cwd` is absent. Covered by: 1.2, 2.1.
- E3: Keel's own repository ships `.agents/skills/openspec-*` (keeping `.codex/skills` intact) and documents AGY in `docs/updating.md`, `docs/commands.md`, `docs/commands.zh-CN.md`, and `keel/CHANGELOG.md`. Covered by: 1.3, 2.1.
- E4: Keel's own root `AGENTS.md` (29.9 KB > AGY's 24 KB per-file rule cap). Discard reason: explicitly deferred by owner decision D2 to a separate follow-up because consumer repos use 1.7 KB `assets/bootstrap/AGENTS.md` (unaffected) while root `AGENTS.md` carries dozens of verbatim assertions in `scripts/validation/`.
- E5: Phase 2 AGY multi-role orchestration, mailbox hooks, shift/wake, and `keel agents` catalog entry. Discard reason: explicitly deferred by owner decision D1 to a future change after single-session `5.232.0` lands.
