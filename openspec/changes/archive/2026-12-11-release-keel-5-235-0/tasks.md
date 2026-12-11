## 1. Prepare the authorized release candidate

- [x] 1.1 Align the npm, plugin and protocol release versions
  - Covers:
    - D1
    - D2
    - D3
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
    - Reason: The release step records previously validated behavior and synchronizes versioned artifacts.
    - M1: Verify the public version command, lock root and all plugin manifests agree. Compare every resolved dependency and the runtime floor against the original version. Run the native plugin manifests scenario and inspect a local npm pack inventory.
    - M2: Verify the release notes identify the shipped Node floor, bounded startup and portable workflow behaviors, and case-specific production validation timing.
  - Coupling: required
  - Candidate Boundary:
    - One version-aligned candidate. Finish only when the configured package, manifest, marker and locked graph checks agree.
  - Stop Rules:
    - Stop if a resolved dependency changes, the release version is already published, or an artifact outside this capsule needs to change.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:1f13d2b19e8d7e25a636b55650201dd37e2e4305d1d2e85848549c48c33f1c6f (keel 5.234.2)
    - M1: The source CLI reports keel 5.235.0. Native plugin manifests passed. The npm pack inventory includes the public CLI, versioned shrinkwrap, SessionStart hook and Core context. All 70 resolved package records match the baseline and the declared floor remains Node 22.20.0.
    - M2: The changelog covers bounded startup, portable workflow and the Node floor. It records owner approval to complete production-host verification after publication. The source distinguishes the isolated cross-harness evidence from production observations.
    - Review:
      - Status: pass
      - Acceptance check: One coherent candidate passed the local public-version, manifest and package inventory checks. Repository full-gate and official registry readback remain separate release steps.
      - Scope check: Only the enumerated version surfaces and release notes changed during this task. No dependency package or host setting changed.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 owns production post-release acceptance. Durable owner: https://github.com/TanglmChris/keel/issues/589 owns OpenSpec dependency remediation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "Keel v5.234.2 Agent Protocol" and the 5.234.2 release identity — tracked release and protocol surfaces. Updated by: 1.1

## Expectation Coverage

- E1: Prepare one consistent release without changing the pinned dependency graph (D1). Covered by: 1.1
- E2: Preserve the distinction between owner release acceptance and observed host behavior (D2, D3). Covered by: 1.1
