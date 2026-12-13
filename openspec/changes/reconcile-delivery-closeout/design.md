## Context

- F1 — A completed OpenSpec task or change gate validates Keel evidence and Review. It cannot verify a merge or business sign-off. Basis: `src/core/gates.js`.
- F2 — Managed result observers resolve an original attempt, and the goal records business acceptance separately. Basis: `src/core/workflow.js` and `src/core/delivery-goals.js`.
- F3 — GitHub reports a merged PR's actual base-side commit for merge, squash and rebase. Comparing that commit to the current target tip provides an ancestry check even for squashes. Basis: GitHub REST pull and compare documentation.

## Goals / Non-Goals

Recover an explicit delivery package and show actionable evidence after a merge, an interrupted session or a network outage. Use the existing goal for signature, OpenSpec for local completion and GitHub for live repository state. Never dispatch or retry tasks, infer acceptance, or clean resources.

## Decisions

- D1 — Track one immutable package by origin issue, original task and exact candidate SHA in the Git common directory. A package names its owner, trigger, primary PR, any additional PRs and related issues, original result through its goal, OpenSpec change when applicable, and temporary refs. All named PRs must match their candidate head and merge into their recorded base; the base must still contain the GitHub merge commit. Basis: #636's composite identity and partial-merge cases.
- D2 — Evaluate the original receipt, named goal acceptance which binds that package ID, and the task and change gates independently. Require all declared evidence. When missing, display the owner and the trigger. Explicitly record deferred, duplicate or superseded decisions with a reference. They cannot close based on this classification. Basis: #636 and the separate acceptance authority in F1–F2.
- D3 — Use read-only live checks and dry-run previews. An explicit local recovery step saves tracker observations and acknowledged risk IDs. Context reads local pending counts only. A checked-out, kept or dirty resource stays visible with its disposition and is never removed. Basis: #636's recovery and temporary resource boundary.
- D4 — A close operation, when admitted, rechecks positive evidence for the exact package and current issue, journals the request durably before sending it, and reads back the result. An ambiguous write or a reopen suppresses automatic retries and requires manual reconciliation. Basis: #636's failure and permission boundary.
- D5 — Require both a matching `issue-close:<owner>/<repo>` from the target repository's default-branch Keel policy and a per-issue confirmation over the current package, tracker observations, and policy. A scoped role grant uses the current worktree role. A standing authorization cannot stand in for confirmation. Basis: maintainer decision on #636.

## Risks / Trade-offs

The state is shared by local linked worktrees. Separate clones and GitHub actors do not share the local lock. GitHub issue updates expose no conditional state-transition compare-and-swap. Use one designated writer per target issue and treat ambiguous results and reopenings as requiring review. Default checks are useful with online evidence unavailable and surface those gaps without inventing status.

## Open Questions

None.
