## 1. Freeze the synchronized prerelease candidate

- [x] 1.1 Prepare 6.0.0-rc.2 using the established retirement release route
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
    - Reason: This packages previously reviewed source changes and verifies release metadata as one candidate.
    - M1: Run the public version, host manifest, and protocol checks on the candidate. Compare its Node floor and complete dependency graph to the baseline.
    - M2: Inspect the packed artifact and manifest tag. Verify the existing tagged release job explicitly uses retirement and the stable version remains 5.235.0. The candidate must contain the approved portable approval and OpenSpec release changes.
  - Coupling: required
  - Candidate Boundary:
    - One versioned off-main candidate containing the approved main increment and the prior retirement route. Local assertions precede the exact commit's remote full gate.
  - Stop Rules:
    - Stop before publishing if the tag is occupied, the artifact or dependency graph differs, the alias points to latest, or the exact candidate lacks successful full-gate evidence.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:718e3c35761d2b830ba8779a5f43ef6cd5de14d086678b937c39b891b3a45748 (keel 6.0.0-rc.1)
    - M1: The CLI reports keel 6.0.0-rc.2. All plugin manifests and marketplace version pins match. Five release and protocol scenarios passed. Node remains >=22.20.0; all 70 non-root lock entries are identical and the package and lock differ only by their own versions.
    - M2: Inspected the actual 96-path packed artifact, including workflow, role state, native waitingOnApproval and project-only OpenSpec support, with retirement selected in its manifest. The existing tagged publish workflow is byte-identical to the successful rc.1 route. npm readback before this candidate reported latest 5.235.0 and retirement 6.0.0-rc.1. The candidate includes merged main c7113cdc7e00d33f90de3666810f23ca5fe01053.
    - Review:
      - Status: pass
      - Acceptance check: Existing runtime and manifest tests plus the actual pack prove agreement and preserve the fixed retirement route.
      - Scope check: Only release version markers, manifests, changelog and archived evidence differ from the approved merge.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for publication readback and real host follow-through.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.0-rc.1 Agent Protocol" in the dedicated candidate versioned artifacts. Updated by: 1.1

## Expectation Coverage

- E1: Synchronized opt-in prerelease with the approved main improvements (D1, D2). Covered by: 1.1
- E2: Registry integrity, real host verification and the consumer handoff. Durable owner: https://github.com/TanglmChris/keel/issues/544
