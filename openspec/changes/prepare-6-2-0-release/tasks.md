## 1. Verify approved Codex adoption and prepare 6.2.0

- [x] 1.1 Preserve a previously registered restrictive policy on adoption
  - Covers:
    - F2
    - F3
    - D1
    - D2
    - keel-codex-host-team / Explicit Codex adoption can preserve a registered restricted policy
  - Touch:
    - src/core/codex-generation.js
    - scripts/test_codex_workflow_e1_native.py
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Run the real Codex 0.173.0 loopback adoption check with a previously approved restricted permission profile. Verify the original result before and after adoption, the explicit new qualification, rejection of old generation or proof, and an actual new result at the new generation.
    - M2 (regression): Existing managed Codex lifecycle, adoption, and original receipt tests pass with policy drift still refused.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:dea5600bacb70e3ce814f8fc3d4469114006eecad9e6c08507b153af5209c099 (keel 6.1.0)
    - M1: The real 0.173.0 restricted E1 profile kept its approval policy and single writable directory. The original result survived, and the successor delivered a new result only after requalification. A mismatched policy, stale proof, stale generation and replay were all refused.
    - M1.red: The repository --adopt native fixture reached confirmation and failed with keel codex: policy drift, despite the matching registered profile.
    - M1.green: The same --adopt fixture emitted generation 1, policy_unchanged true, original_receipt true and successor_result true, with no unapproved dispatch.
    - M2: 53 Codex host and onboarding tests passed. The final source rerun passed all six focused role tests, bilingual guide validation and strict change validation.
    - Review:
      - Status: pass
      - Acceptance check: Public adopt, result, doctor and qualified deliver on a real isolated App Server exercised the same registered policy, a differing policy and both generations.
      - Scope check: Only the declared native policy path, fixture and bilingual guides changed.
      - Findings: Resolved here: M1
    - Blocker: none
    - Reauthorizations: none

- [ ] 1.2 Build and validate the draft release candidate
  - Covers:
    - F1
    - D3
    - keel-release-artifact / A candidate verifies installed managed role adoption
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
    - README.md
    - README.zh-CN.md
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
    - Reason: This slice packages previously integrated functionality and the verified correction as one candidate.
    - M1: The synchronized CLI, protocol and manifests agree at 6.2.0 and full repo tests and strict OpenSpec validation pass. Dependency lines, Node support floor, release workflow and independent hook version remain stable from merged main.
    - M2: Pack and install the versioned artifact offline. Check installed OpenSpec dependency and help, and rerun native adoption against the installed CLI. Verify the artifact digest. Retain draft state at delivery.
  - Coupling: required
  - Candidate Boundary:
    - Prepare one stable 6.2.0 release candidate from merged main plus the verified policy correction. Provisional version drift is allowed only inside the version tool operation and before verification.
  - Stop Rules:
    - Stop the candidate on disagreement between read versions or a failed installed proof. Keep the worktree and record the exact evidence.
    - Stop immediately if publication, tagging, a ready PR or a production operation would be needed. The maintainer reserved each of those decisions.

## Invalidates

- I1: "Development CLI (after 6.1.0)" — docs/cli-team.md. Updated by: 1.2
- I2: "开发版（6.1.0 之后）" — docs/cli-team.zh-CN.md. Updated by: 1.2

## Expectation Coverage

- E1: A historically qualified receipt and restrictive permissions survive exact, authorized adoption (D1, D2). Covered by: 1.1
- E2: A reproducible installed candidate is available for the maintainer's publication decision (D3). Covered by: 1.2
