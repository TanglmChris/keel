## 1. Qualify the original managed endpoint

- [x] 1.1 Upgrade and withdraw a checked Codex workflow plan
  - Covers:
    - D1
    - D2
    - D3
    - keel-portable-task-execution / Upgrade an existing managed Codex registration in place
  - Touch:
    - src/core/codex-host.js
    - src/core/codex-onboarding.js
    - bin/keel.js
    - scripts/test_codex_onboarding.js
    - scripts/test_codex_host.js
    - scripts/test_codex_workflow_e1_native.py
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Exercise the public legacy and migrated upgrade path, preserve policy, history and claims, reject stale or unsafe plans, prove rollback and same-ID E1 delivery with one turn.
    - M2 (regression): Run isolated public Codex onboarding and managed host tests and bilingual docs checks. Verify a real isolated 0.173.0 original after process restart using a private loopback provider and persistent profile.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:f48fbd36c0c3856fed3e55c903720bc15ef5a87d81fbc25d331da883fa4daed3 (keel 6.0.0-rc.5)
    - M1: Original and migrated fixtures retain history, reviewer and old receipt. Unused rollback restores original. A subsequent migration invalidates the approved ID. Changed registry/history, active work, Goal, tools, policy drift, wrong versions, locks and stale plans refuse.
    - M1.red: Public inspect-upgrade returned exit 1 and the old codex usage string at the first plan assertion on rc.5.
    - M1.green: Both upgrade tests pass. The migrated role exposes its new approved ID. First and repeated E1 submission produce one turn. Withdrawal after delivery refuses and preserves the claim.
    - M2: All 47 host and onboarding tests and 23 docs scenarios pass. Rechecked the skipped pinned validator separately against OpenSpec 1.14.0, 42 published specs valid. Isolated Codex 0.173.0 --upgrade fixture restarted the private server twice on the same rollout, verified the old receipt, preserved on-request policy and executed one new turn, two provider requests including the pre-upgrade delivery.
    - Review:
      - Status: pass
      - Acceptance check: Native persistence and mock endpoint generation checks complement the public contract tests.
      - Scope check: Codex onboarding, host, help, tests and paired operator guides only. Deployment controls exclusive writers.
      - Findings: Resolved here: M1 rejects history changes during native quiescence checks.
    - Blocker: none
    - Reauthorizations: none

## 2. Prepare the opt-in release

- [x] 2.1 Synchronize 6.0.0-rc.6 stamps and verify the packed commands
  - Covers:
    - D4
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
    - M1: Compare all stamp locations, Node floor, unchanged dependencies and retirement alias against rc.5.
    - M2: Run isolated upgrade and receipt proof using the unpacked npm archive and check its exact version.
  - Coupling: required
  - Candidate Boundary:
    - One complete rc.6 package and native plugin set including the reviewed upgrade.
  - Stop Rules:
    - Stop immediately for changed dependencies or distribution, stale code, conflicting tags or partial registry state. Only temporary stamp skew during regeneration is permitted. Require a matching packed CLI before completion and exact green CI before publishing.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:df8568461552d749e2075c389f9f22a645f6ecccd6a6e70b52d88bca66605bd8 (keel 6.0.0-rc.5)
    - M1: The version-alignment scenario passed. CLI, protocol, marketplace and plugin manifests report 6.0.0-rc.6. Only version fields changed in package and lock from rc.5. Node >=22.20.0, OpenSpec 1.14.0 and retirement are retained.
    - M2: npm pack produced 96 files. The unpacked CLI reported 6.0.0-rc.6 and passed both public upgrade tests plus the real isolated 0.173.0 --upgrade scenario with two restarts, an old receipt and one new workflow turn.
    - Review:
      - Status: pass
      - Acceptance check: Packed execution and published entry points share the reviewed behavior. Exact candidate CI and official readback are required before downstream notification.
      - Scope check: Version generator touched only the aligned stamps and release notes.
      - Findings: Resolved here: M1 and M2.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "先按下文登记已授权的原线程" — docs/cli-team.zh-CN.md and English equivalent in docs/cli-team.md. Updated by: 1.1
- I2: "Keel v6.0.0-rc.5 Agent Protocol" — synchronized release surfaces. Updated by: 2.1

## Expectation Coverage

- E1: Preserve original identity and claims through inspection, upgrade, rollback, failure and native restart (D1, D2, D3). Covered by: 1.1
- E2: Ship a verified installable release (D4). Covered by: 2.1
- E3: Exact public release evidence and deployment guidance. Durable owner: https://github.com/TanglmChris/keel/issues/624
