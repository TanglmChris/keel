## 1. Prepare the fixed retirement package

- [x] 1.1 Synchronize the 6.0.0-rc.1 package and verify its explicit distribution alias
  - Covers:
    - D1
    - D2
  - Touch:
    - .github/workflows/publish.yml
    - bin/keel.js
    - plugins/keel/scripts/session-start.js
    - plugins/keel/scripts/release-version.js
    - scripts/bump_version.js
    - scripts/validation/hosts.py
    - src/core/context.js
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
    - Reason: This packages previously merged behavior and validates synchronized release metadata.
    - M1: Compare package and lock metadata to the candidate baseline. Preserve all non-root dependency records and Node floor. Run the public CLI version, plugin manifest, and package listing checks. Verify doctor and SessionStart read the entire preview stamp.
    - M2: Run npm's publish dry-run. The reported registry alias must be retirement and the pack must include role state and explicit workflows while excluding retired runners. Verify the tagged workflow explicitly passes the manifest alias and preserves the historical default when no alias is declared.
  - Coupling: required
  - Candidate Boundary:
    - One correctly versioned release candidate on the dedicated off-main branch. Pass the local metadata and dry-run checks, then run the remote full gate on its exact commit.
  - Stop Rules:
    - Stop before publication if 6.0.0-rc.1 is already present, the dry-run targets latest, a dependency changes, or the verified remote commit differs.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:958c674d186de1d30718ea5a662526ac40c9538bb89b083eb2868127410e5b2d (keel 6.0.0)
    - M1: CLI and all manifests report 6.0.0-rc.1. Node >=22.20.0 and all 70 non-root lock entries are unchanged. Five existing public scenarios passed: version-alignment, native-plugin-manifests, fast-pre-push-doctor, doctor-reads-the-diagnosed-repository, runtime-version-drift. The shipping SessionStart hook accepted matching rc.1 stamps and detected a later stable 6.0.0 protocol.
    - M2: npm 11.19.0 dry-run with the tagged workflow's explicit flag reports retirement. Pack listing contains 96 files including the native role-state and workflow modules and excludes retired runners and skills. npm readback before release showed only latest=5.235.0 and an absent rc.1. The release event checks out the exact tag and adds the package alias only for that route.
    - Review:
      - Status: pass
      - Acceptance check: Version and protocol readers agree on the preview stamp. Stable ordering and the isolated publication alias preserve the stable distribution path. The owner approved moving dependent host verification after publication.
      - Scope check: 31 declared release paths and this change record. Package dependencies and Node floor match the baseline. No active host or default branch writes.
      - Findings: Durable owner: https://github.com/TanglmChris/kaiwu-ip/issues/476 for fixed-package readback, old lease preservation, and Flow's independently controlled production cutover.
    - Blocker: none
    - Reauthorizations: The 2026-12-11 publication task was recompiled after discovering npm treats 6.0.0 as its highest stable release even off latest. The approved isolated release uses an actual SemVer prerelease and its existing release readers.

## Invalidates

- I1: "Keel v5.235.0 Agent Protocol" and paired release markers on the dedicated retirement branch. Updated by: 1.1

## Expectation Coverage

- E1: One synchronized 6.0.0-rc.1 package with explicit non-default npm selection (D1, D2). Covered by: 1.1
- E2: Registry readback and safe retirement proof before workflow consumption (D3). Durable owner: https://github.com/TanglmChris/kaiwu-ip/issues/476#issuecomment-7620728021
