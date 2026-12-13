# Full work in the Keel repository

Resolve the selected task before writing. With no plugin use the CLI and the canonical skills in `src/skills/`. Additional permitted reads, including local help, need no new plan. When no stop applies, use new evidence to retry the same check or refine the implementation inside the agreed boundaries. A different mandatory check, scope expansion or product fallback needs authority.

## Authoring
- Before finalizing specs and tasks, use the quick path for complete low-risk work. Only the deep path opens a question loop. Inspect proposal, design, tasks, facts, applicable keel/lenses/*.md and any user-owned `precedents:` store in keel/config.yaml before escalating risk. Record new decisions there when configured. Inferences require acceptance. Keep portable SKILL.md canonical, target metadata additive, and review provenance.
- Author compact v4 tasks with Covers, Touch and Verify (Strategy and M<n>). `task-start --record` creates omitted Evidence and anchors the `keel-task-capsule/v1` contract before implementation. Expanded v3 Commands maps to Verify. Resolve contradictions and missing authority first. Only a Q<n> opening a Covers entry blocks execution.
- Only update OpenSpec state or keel/CHANGELOG.md when it owns the result.

## Task contract discipline
- Implement only the selected task. In `diagnose-only`, reproduce and report without writes. In `plan-first`, propose a minimal plan before product edits. Only `repo-action` may commit or tag when authorized. It and diagnosis require Touch: none. No worktree writes, push, sync, archive or task completion in repo-action.
- Touch lists product files. The change’s own checkbox, Evidence and Review remain writable. A contract edit, including Covers, Verify, Touch or boundaries, triggers fingerprint drift at guard status and completion.
- Preserve state, protocol, timing, reset, ordering, permissions, random, key, authentication and security boundaries unless explicitly authorized.


## Expectation alignment
- Keep critical execution and completion expectations in OpenSpec or Keel artifacts.
- Apply the resident Completion Gate to every related expectation before claiming a group complete.
- Task Authoring Gate requires a slice, durable owner or reasoned discard per critical expectation.
- Slice Start Gate requires a complete capsule with unambiguous Read, Touch, Acceptance, checks and Stop/Autonomy boundaries. Draft slices cannot be selected or completed.

## Coupled execution
- When one task changes artifacts that must be regenerated and verified together, set `Coupling: required` and complete the Coupled Iteration Contract in design.md before execution.
- tasks.md must define one complete candidate, provisional failures allowed inside it, a completion gate, final assertions, evidence, and separate current-candidate versus immediate-task Stop Rules.
- Do not execute an incomplete coupled contract or invent missing design authority, baselines, or acceptance criteria.

## Execution boundary
- Keep scope expansion, acceptance changes, product fallback, and rollback decisions explicit in the conversation.
- Preserve the current checkout on verification failure or context pressure. Continue from the evidence, record a blocker, or explicitly roll back to last-green only when the user or selected task authorizes it.
- Default to hard-stop. An explicit task boundary takes precedence over standing authorization in keel/config.yaml. Check the source in the capsule. Standing permission removes confirmation only. It never initiates an action or waives gates, evidence or Review. Continuing a change grants no repository action. A bounded fallback requires an exact reversible limit and evidence.

## Completion gates
- Local, model-free gates return pass, fail or needs-review. With sync lock enabled, start and close may query the branch and lock once via git ls-remote. Only passing task-start may write a guard by default (--no-guard opts out). Record its fingerprint in Evidence Contract before work. Resume, projection, completion and close compare the live anchor. Missing or mismatched fingerprints block completion and close. Drift requires explicit reauthorization, reauthoring and clearing stale evidence. Gates reject archived changes. With no --task, task-complete checks the first unchecked task and refuses an unanchored selection.
- `tasks.md` declares what the change makes stale in `## Invalidates` (required before any task runs): `- I<n>: "the wording that is now wrong" — where it lives.` closed by `Updated by:` naming tasks of this change, `Durable owner:`, or `Discard reason:`, or `- None.`. Quote the wording a reader would search for so affected paths enter Touch before execution.
- Deterministic gates validate contract/evidence shape only. The current agent records semantic Review `Status`, `Acceptance check`, `Scope check`, and `Findings`, then runs `review-checklist` at completion gates.
- Completion of `openspec-sync-specs` and `openspec-archive-change` is gated by `keel gate change-close --action sync|archive` plus `review-checklist`, not a runtime hook (`manual` on every target). Runtime hooks provide SessionStart continuity and the PreToolUse write guard. Workflow callers use explicit native delivery and observe execution through receipts.

## Verification discipline
- Each `Verify` check must exercise public behavior that can falsify Acceptance. Name the input and expected outcome, including boundaries as needed. Mock only system boundaries.
- Choose explicitly. For ordinary features use `Strategy: behavior` in either order and record each observed M<n> result once. No TDD skill required. Missing or unsupported strategy fails start.
- User and domain requirements take priority. Consult matching lenses. Use `tdd-or-test-first` for defects (`regression-first`), chosen or required `vertical-tdd`, hardware, permissions, safety and other specialist checks. Both red-green strategies take one failing check through its fix before the next. Keep bare results and .red/.green. A previously passing `(regression)` needs only its bare result. Keep at least one untagged check for red-green. `fast` and `full` mark check cost.
- Check clauses (chainable, part of the fingerprint; Keel runs no mutation and judges no declaration): `Fails with:` + one inline-code literal requires that string in `.red` Evidence (`task-start` refuses it on checks with no red or empty literal); `Detects:` + two inline-code literals (a mutation and the failure it must produce) requires that failure in `.detects` Evidence; `Measured:` + one inline-code literal requires it in `M<n>` Evidence.
- A `(regression)` check's bare Evidence may read `deferred to C<n>`, referencing a change-level check in optional `## Change Verify` (`Strategy:` + `C<n>: <check>`) with concrete results in `## Change Evidence` (neither section is needed unless deferred; `task-complete` checks the reference resolves, and `change-close` requires every declared `C<n>` to carry concrete `## Change Evidence`).
- `equivalence` declares `Base:` (resolvable git ref not equal to HEAD) and `Fields:` (non-empty compared field set) beside `Strategy:`, owes no red, and keeps the A/B command as `M<n>`. An `equivalence` task covering a scenario its own change adds under `## ADDED Requirements` is refused unless a sibling task covers it under a red-green strategy.
- Check Evidence may read `artifact <path> sha256:<digest>` pointing to an existing file inside the change's own directory whose SHA-256 matches (paths outside the change directory are refused).
- Preserve exact output coverage with `characterization` or `snapshot-characterization`. Exercise real UI via `rendered-behavior`. Reserve `evidence-first` for cases without a meaningful red and give `Reason:` in every mode.
- Use `debug-failure` for unexplained failures or stop decisions. Expected reds and permitted provisional failures need no extra workflow. At completion `review-checklist` rejects weak proof and any bypass of specialist requirements.

## Follow-up Ownership
- Follow-up Ownership covers work left undone; statements invalidated by completed work belong to `## Invalidates`; a change owes both.
- Review `Findings` use three dispositions matching actual work: `Resolved here:` (fixed in this task, naming an `M<n>` check or existing repo-relative path — never a tracker link); `Durable owner:` (still open, naming an absolute `https://…` reference or any repo-relative path that exists and outlives this change); `Discard reason:` / `Discard rationale:` (deliberately not done, with rationale). Only the last two are follow-ups.
- Before archive or handoff, unresolved follow-ups must be owned by current OpenSpec tasks, a new OpenSpec change, archive evidence, or an explicit discard reason. `keel/HANDOFF.md` is a pointer override, never a durable follow-up owner; it may name one durable owner and action but must not contain the work item.
- `keel/CHANGELOG.md` records Keel workflow/protocol/operation changes; root `CHANGELOG.md` is product-facing only when explicitly owned. `keel/archive/` stores historical evidence; completed OpenSpec changes live in `openspec/changes/archive/`.

## token discipline
- Keep resident files concise and route detail into official OpenSpec artifacts or archive evidence.
- A skill's stepwise guidance lives in `guidance.md` beside its `SKILL.md` and is read before proceeding unless `keel/config.yaml` declares `executor_tier: high` (absent/unreadable reads it); tier affects only guidance and never gates, criteria, evidence, or Review, and a guidance file states no criterion, which is checked rather than promised.

## Superseded changes

Use `keel change status` to see active and retired changes in a local Git repository. A successor decision uses a separate terminal state with its own audit record. Record the actual decision and a durable replacement reference. Preview and review the exact evidence before confirming it.

```bash
keel change retire --change old-plan --by openspec/changes/new-plan --authority 'Owner review reference' --scope 'Old deployment plan' --reason 'New plan adopted' --evidence 'Original acceptance artifact covers task 1.1'
```

Repeat the preview command with `--confirm <digest>` after the owner confirms. Keel checks guards, linked copies and unfinished dependent tasks. It moves only the original checkout's change into a superseded archive. It keeps checked and unchecked tasks, findings, original proposed specs and evidence. Previously tracked evidence that the destination ignores is staged to preserve it. Commit the retirement separately where authorized. Linked worktrees retain their files and recognize the retirement through the Git common directory. Fresh clones read the committed archive record.

After interruption, check `keel change status --change old-plan` and retry the exact confirmation in its original worktree. A changed snapshot needs reconciliation. Use the usual completion and change-close gates for an accepted archive.
