# Tasks

## 1. Prepare the pinned release

- [x] 1.1 Align the release artifact and replay the documented acceptance examples
  - Covers:
    - keel-release-artifact / Installed validation dependency is reproducible / Clean and upgraded installations validate the same project
    - D1, D2, D3, F1
  - Touch:
    - .agents/skills/openspec-apply-change/SKILL.md
    - .agents/skills/openspec-archive-change/SKILL.md
    - .agents/skills/openspec-propose/SKILL.md
    - .agents/skills/openspec-sync-specs/SKILL.md
    - .claude-plugin/marketplace.json
    - .claude-plugin/plugin.json
    - .claude/skills/openspec-apply-change/SKILL.md
    - .claude/skills/openspec-archive-change/SKILL.md
    - .claude/skills/openspec-propose/SKILL.md
    - .claude/skills/openspec-sync-specs/SKILL.md
    - .codex/skills/openspec-apply-change/SKILL.md
    - .codex/skills/openspec-archive-change/SKILL.md
    - .codex/skills/openspec-propose/SKILL.md
    - .codex/skills/openspec-sync-specs/SKILL.md
    - AGENTS.md
    - CLAUDE.md
    - assets/bootstrap/AGENTS.md
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
    - keel/CHANGELOG.md
    - npm-shrinkwrap.json
    - package.json
    - plugins/keel/.claude-plugin/plugin.json
    - plugins/keel/.codex-plugin/plugin.json
    - plugins/keel/plugin.json
    - scripts/validation/common.py
  - Verify:
    - Strategy: evidence-first
    - Reason: A release bump and runbook publish verified behavior already on main. No new product behavior needs red-green testing.
    - M1: `node bin/keel.js --version` and `python3 -B scripts/validate_plugin.py --scenario version-alignment --scenario docs-zh-match-english` verify version 5.234.1, aligned release surfaces, and bilingual documentation.
    - M2: `node --test --test-name-pattern='workflow result' scripts/test_codex_host.js` and `python3 -u openspec/changes/archive/2026-11-24-observe-managed-codex-delivery/evidence/native_probe.py .` demonstrate the documented CLI and the original-tool write after typed usage failure.
    - M3: `node scripts/verify_installed_openspec.js` exercises clean tarball install and updater behavior with pinned OpenSpec 1.14.0.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:b51fdd72186018ef8beb2212aaf0a21df3a98e4c9e4905ed8722fff297c34bce (keel 5.234.1)
    - M1: Source CLI returned 5.234.1. The version-alignment and bilingual documentation scenarios both passed.
    - M2: The three public workflow result fixtures passed. The real Codex CLI and loopback provider reported resource-exhausted with a background terminal still present, then verified the original terminal's final write and an empty inventory. After endpoint shutdown the original receipt was retained and native observations were unknown.
    - M3: Clean tarball and updater acceptance both passed with OpenSpec 1.14.0 and 40 strict specifications each.
    - Review:
      - Status: pass
      - Acceptance check: M1 verifies release alignment, M2 exercises the documented public CLI and observes the late original write, and M3 verifies the pinned artifact in isolated installs.
      - Scope check: Compared the full diff from 0dcfd2f0 with the corrected Touch list. Changes comprise release pins, the changelog, bilingual runbooks, and this release's records.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 — verify original writer release and cross-adapter recovery separately.
    - Blocker: none
    - Reauthorizations: Removed an accidental leading character from the pre-listed OpenSpec apply overlay path and reran task-start under the authorized mechanical release scope.

## Invalidates

- I1: "Keel v5.234.0 Agent Protocol" — release stamp in AGENTS.md and matching version pins. Updated by: 1.1.

## Expectation Coverage

- E1: A fixed release contains the landed workflow CLI and the reproducible packaged validator (D1). Covered by: 1.1.
- E2: The public samples demonstrate receipt deduplication and result observation with the writer-release boundary (D2). Covered by: 1.1.
- E3: Broader cross-adapter observation and verified writer transfer (D3). Durable owner: https://github.com/TanglmChris/keel/issues/544.
