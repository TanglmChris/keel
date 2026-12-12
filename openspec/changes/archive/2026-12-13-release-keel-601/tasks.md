## 1. Release

- [x] 1.1 Synchronize 6.0.1 stamps and verify the packed commands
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
    - M1: Compare all stamp locations, Node floor, unchanged dependencies and default channel against 6.0.0.
    - M2: Run isolated live hook discovery, trust and repeat checks using the unpacked npm archive and check its exact version.
  - Coupling: required
  - Candidate Boundary:
    - One complete 6.0.1 package and native plugin set including the reviewed hook refresh.
  - Stop Rules:
    - Stop immediately for changed dependencies or distribution, stale code, conflicting tags or partial registry state. Only temporary stamp skew during regeneration is permitted. Require a matching packed CLI before completion and exact green CI before publishing.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:6a867b15c991f979352e2cd1c7b92cd3af50b0a5ce6f49e326ae96a88eaf513f (keel 6.0.0)
    - M1: Version alignment, baseline, native marketplaces and install matrix passed. Node >=22.20.0 and OpenSpec 1.14.0 remain fixed. No diff against v6.0.0 in the independent hook bundle.
    - M2: Unpacked npm CLI reported 6.0.1. Real Codex 0.177.3 passed live refresh, dry run, no trust edits, repeated check, missing host, two turns and review on guard edit. Tarball SHA256 52331052ba6453c208bb17f1b19eecd51584eecd7c2887ca6e01b30c67e62485.
    - Review:
      - Status: pass
      - Acceptance check: Checked the packed CLI with native Codex. Exact remote gate and npm readback follow candidate creation.
      - Scope check: Only product stamps and release notes changed for packaging.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v6.0.0 Agent Protocol" — product stamps. Updated by: 1.1

## Expectation Coverage

- E1: Installable patch with verified native refresh and stable hook bytes (D1). Covered by: 1.1
