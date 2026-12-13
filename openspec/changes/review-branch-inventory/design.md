## Context

F1 — A missing roles.json throws from owned() in src/core/branches.js on cf7b2425. Worktree and merged views answer different questions. The role view must remain narrow.

## Decisions

D1 — Use an empty mapping only for ENOENT. Malformed records fail visibly. Never create an inventory as a side effect.
D2 — Add branches inventory with per-name local and cached origin tips, target, owner(s), checkout(s), keep reasons and next action. Mark cached data unverified and PR status unknown. git cherry can suggest patch equivalence but cannot authorize deletion. After change-close point to inventory, never enumerate in a gate. Respect branches.keep.
D3 — Pruning remains explicit. Owner approved gh for network pruning on 2026-12-13. Require matching fetch/push repository and complete GitHub open head/base evidence before any delete. Local bare repositories have no hosting service. Intersect the pre-fetch and post-fetch lists and compare-and-delete by SHA. Reject missing evidence. No inference from a review hint.

## Risks / Trade-offs

Patch comparisons may be expensive, so enumeration is on demand. Squashed multi-commit changes can evade single-patch comparisons, so check the combined diff too. Empty history, missing upstream and conflicting evidence are uncertainty.
