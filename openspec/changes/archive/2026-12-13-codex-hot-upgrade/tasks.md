## 1. Live skill access

- [x] 1.1 Use current skill content inside an open Codex thread
  - Covers:
    - D1
    - keel-native-plugin-package / Live Codex skill access / Use updated instructions on the same thread
  - Touch:
    - bin/keel.js
    - scripts/test_codex_hook_lifecycle.py
    - scripts/validation/hosts.py
    - docs/updating.md
  - Verify:
    - Strategy: regression-first
    - M1: Exercise skill listing, changed instructions and invalid names through the CLI and two turns on one native server in scripts/test_codex_hook_lifecycle.py.
    - M2 (regression): Check updater messages, separate hook trust, legacy migration and assertion-shape-count.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:6bab1efe135c3fd13a2c383899e0f16a2b4e1568a4ba7cc4ef479d4018f425bd (keel 6.0.0-rc.6)
    - M1: Codex 0.177.3 private server, git worktree role fixture, two real exec_command calls with loopback model.
    - M1.red: CLI rejected codex skill with the previous managed host usage message.
    - M1.green: Original reply received-2, cwd and role survived. CLI switched to fixture 99.0.0 and read changed context instructions in the second turn. Missing and traversal names returned errors with empty stdout.
    - M2: Two trusted hooks retained their hashes and changed guard bytes required approval. update-covers-installed-hosts, update-codex-from-disk, assertion-shape-count (74) and native-plugin-manifests passed.
    - Review:
      - Status: pass
      - Acceptance check: The active CLI reads its portable skill and guidance independently of cached prompt paths. Only test code issues turn requests.
      - Scope check: Only declared files changed. Production not accessed.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## 2. Release

- [x] 2.1 Synchronize 6.0.0 stamps and verify the packed commands
  - Covers:
    - D2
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
    - keel/CHANGELOG.md
    - npm-shrinkwrap.json
    - package.json
    - plugins/keel/.claude-plugin/plugin.json
    - plugins/keel/.codex-plugin/plugin.json
    - plugins/keel/plugin.json
    - scripts/validation/common.py
  - Verify:
    - Strategy: evidence-first
    - Reason: Packaging already verified behavior uses the established release graph.
    - M1: Compare all stamp locations, Node floor, unchanged dependencies and default channel against rc.6.
    - M2: Run isolated live skill proof using the unpacked npm archive and check its exact version.
  - Coupling: required
  - Candidate Boundary:
    - One complete 6.0.0 package and native plugin set including the reviewed reader and split hooks.
  - Stop Rules:
    - Stop immediately for changed dependencies or distribution, stale code, conflicting tags or partial registry state. Only temporary stamp skew during regeneration is permitted. Require a matching packed CLI before completion and exact green CI before publishing.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:42bddc4d4eee1cc81f26fc45d4d784d894bdb7a8efe74706f19cd677d4523f88 (keel 6.0.0-rc.6)
    - M1: version-alignment, native-plugin-marketplaces and native-plugin-manifests passed. RC history retained as subsections under 6.0.0. Only root versions changed in shrinkwrap. CLI requires Node >=22.20.0, OpenSpec 1.14.0. Removed prerelease publishConfig.
    - M2: npm pack and extraction produced CLI 6.0.0, eight skills, live two-turn read and independent hook approval tests passed on Codex 0.177.3.
    - Review:
      - Status: pass
      - Acceptance check: All product stamps match 6.0.0, independent hooks still 1.0.0. Registry and git tag absent before release.
      - Scope check: Release regeneration, changelog and package channel only.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "skills refresh in a fresh session" — bin/keel.js and docs/updating.md. Updated by: 1.1
- I2: "Keel v6.0.0-rc.6 Agent Protocol" — release stamps. Updated by: 2.1

## Expectation Coverage

- E1: Read new skills on the same thread without changing hook trust (D1). Covered by: 1.1
- E2: Ship a consistent standard package (D2). Covered by: 2.1
- E3: Follow remaining product redesign. Durable owner: https://github.com/TanglmChris/keel/issues/625
