## 1. Freeze the synchronized prerelease candidate

- [x] 1.1 Prepare 6.0.0-rc.4 using the established retirement release route
  - Covers:
    - D1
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
    - Reason: The synchronized package groups two already reviewed product increments.
    - M1: Verify actual CLI, protocol, native and marketplace versions, Node minimum and every locked dependency record against the existing retirement baseline.
    - M2: Inspect the actual packed code and alias. Its exact source includes the two approved AGY fixes and the previous tagged publish workflow.
  - Coupling: required
  - Candidate Boundary:
    - One aligned candidate with the two merged fixes and the existing opt-in release workflow.
  - Stop Rules:
    - Stop before publishing if the version, dependencies, tag, alias, packaged content or exact source gate cannot be verified.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:0ec09ae42553a3dd7489e354166af490b027995bf97e4ab97510e20311d2a1e0 (keel 6.0.0-rc.3)
    - M1: The actual CLI reports 6.0.0-rc.4, all native and market versions and the protocol agree, and Node remains at >=22.20.0. All 70 non-root lock records match the previous retirement release.
    - M2: The actual packed archive lists 96 paths, sets retirement and carries both AGY fixes from merged main e3d558b6e01287405dffd251f2e71198f7901329. The prerelease publish workflow is byte-equivalent to the successful rc.3 route.
    - Review:
      - Status: pass
      - Acceptance check: Direct CLI, manifest, lock and archive inspection prove exact package alignment.
      - Scope check: The release worktree changes only synchronized stamps, changelog and archive records beyond merged main.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for publication and post-publication artifact evidence.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.0-rc.3 Agent Protocol" on the candidate release surfaces. Updated by: 1.1

## Expectation Coverage

- E1: A synchronized, opt-in candidate with approved AGY improvements (D1, D2). Covered by: 1.1
- E2: Registry integrity and shipped behavior. Durable owner: https://github.com/TanglmChris/keel/issues/544
