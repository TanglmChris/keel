## 1. Freeze the synchronized prerelease candidate

- [x] 1.1 Prepare 6.0.0-rc.3 using the established retirement release route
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
    - Reason: This task packages already verified behavior with a synchronized release stamp.
    - M1: Verify CLI, protocol and plugin versions, Node 22.20.0 minimum and all locked dependency entries against the published rc.2 baseline.
    - M2: Inspect the actual tarball for both merged changes and the retirement alias. Confirm the exact previously successful release workflow and fixed stable alias.
  - Coupling: required
  - Candidate Boundary:
    - One versioned candidate containing both merged fixes and the unchanged retirement publication route.
  - Stop Rules:
    - Stop before publication for mismatched version, dependency or alias, occupied tag, or missing green full-gate on the exact source.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:f144a56d1a2c6534424c240e9fc30e49d40d63e14cb82cb63173774cdb1ba630 (keel 6.0.0-rc.2)
    - M1: Actual CLI emitted 6.0.0-rc.3; protocol and all native and marketplace manifests matched. Node remains >=22.20.0 and all 70 non-root dependency lock entries are identical. Comparison of complete metadata found only the expected version changes.
    - M2: Actual npm pack listed 96 paths and contained the initialization opt-out and AGY prompt-boundary change from merged e281839c98de1427ba35fb3599acccb3e2cb8189. Its manifest selected retirement. The tagged publication workflow is byte-identical to rc.2 and latest remains 5.235.0.
    - Review:
      - Status: pass
      - Acceptance check: Actual CLI and package contents plus precise lock and manifest comparisons prove the prepared candidate.
      - Scope check: Source fixes arrived from merged main; only intended release stamps, changelog, and archive records changed on the candidate.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for the exact publication and post-publication proof.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.0-rc.2 Agent Protocol" in candidate release artifacts. Updated by: 1.1

## Expectation Coverage

- E1: One synchronized fixed prerelease from both merged increments (D1, D2). Covered by: 1.1
- E2: Immutable npm readback and post-publication real host evidence. Durable owner: https://github.com/TanglmChris/keel/issues/544
