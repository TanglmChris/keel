## 1. Freeze the synchronized prerelease candidate

- [x] 1.1 Prepare 6.0.0-rc.5 using the established retirement release route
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
    - Reason: This task packages already reviewed public behavior on the existing release route.
    - M1: Verify exact versions, Node minimum and pinned dependencies against rc.4. Inspect all CLI and native manifests.
    - M2: Verify actual packed code and release alias, approved main composition, and unchanged tagged publish logic.
  - Coupling: required
  - Candidate Boundary:
    - One exact prerelease candidate with verified model failure handling and native recovery documentation.
  - Stop Rules:
    - Stop before publishing with inconsistent metadata, graph or package, occupied tag, wrong alias, or no exact passing source gate.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:c44ca9c69f32f0022768df180972fb167605157c3199a98b4010fd75c6efca23 (keel 6.0.0-rc.4)
    - M1: Actual CLI, npm package and shrinkwrap root, installed protocol and every native or marketplace manifest report 6.0.0-rc.5. Node remains >=22.20.0 and all 70 non-root lock records match rc.4.
    - M2: The actual 96-path npm pack includes typed model-unavailable logic and sets retirement. Both approved merge commits 351de230 and 37b91647 are present, including the native approval notes in the source documentation. The prerelease publish workflow is byte-identical to rc.4.
    - Review:
      - Status: pass
      - Acceptance check: Exact CLI, lock, native manifest, source composition and packed route are verified.
      - Scope check: Only version stamps and the release entry changed outside the reviewed source and archive.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for the official artifact and native consumer verification.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.0-rc.4 Agent Protocol" on aligned release surfaces. Updated by: 1.1

## Expectation Coverage

- E1: Package the approved Codex improvements on the existing opt-in route (D1, D2). Covered by: 1.1
- E2: Exact npm readback, native behavior and downstream handoff. Durable owner: https://github.com/TanglmChris/keel/issues/544
