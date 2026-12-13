## 1. Release

- [x] 1.1 Synchronize 6.1.0 stamps and verify the packed commands
  - Covers:
    - D1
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
    - M1: Compare all stamp locations, Node floor, unchanged dependencies and default channel against 6.0.1.
    - M2: Test the actual tarball in isolation. Verify version, template, context, recording, completion and refusal when Strategy is missing. Run npm test before pushing.
  - Coupling: required
  - Candidate Boundary:
    - One complete 6.1.0 package and native plugin set including the reviewed feature changes.
  - Stop Rules:
    - Stop immediately for changed dependencies or distribution, stale code, conflicting tags or partial registry state. Only temporary stamp skew during regeneration is permitted. Require a matching packed CLI before completion and exact green CI before publishing.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:2099bdd0e88a1f811c0c8cd8aa3315706c5efc8ffa35c8bbe7226bb5062e4edf (keel 6.0.1)
    - M1: All 24 paths match the stamp list. Only versions changed in package and shrinkwrap compared with origin/main. Node >=22.20.0, OpenSpec 1.14.0, the default channel and independent Codex hooks are unchanged. Version alignment and both marketplace checks passed.
    - M2: npm pack SHA256 8038d3896389317676d3b1c47154834c8ff781294b1491cddf58a95a5fd0ecce. The unpacked 6.1.0 CLI blocked missing strategy, recommended --record for the template, refused pending results and completed with verified version and help output. npm test passed baseline plus 301 scenarios (224 deterministic, 77 stand-in host), plus 8 instruction and 3 offline evaluation tests.
    - Review:
      - Status: pass
      - Acceptance check: Packed public CLI and native descriptors match the approved feature changes. Publication depends on the remote gate.
      - Scope check: Only the declared release paths and this change record. No changes to hook trust or downstream projects.
      - Findings: none
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.1 Agent Protocol" — release stamps. Updated by: 1.1

## Expectation Coverage

- E1: Aligned stable release and packed behavior (D1). Covered by: 1.1
