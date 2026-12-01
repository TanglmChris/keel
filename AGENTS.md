# Keel v5.233.0 Agent Protocol

<!-- keel:start version=5.233.0 -->
## Session Start
- Before deciding what to do, run `keel context` and follow its versioned result; its read list is where to start, not a limit.
- State that result — status, any selection, and the next action or failure reason — to the user in your first reply, unasked, even if the host also displays the projection directly.
- State the `Keel:` version that projection reports beside the protocol version in this file's `keel:start` marker, and say so plainly when they disagree, whether or not the SessionStart hook mentioned versions (an older plugin may stay silent).
- When `keel context` prints a `Protocol:` line, run the named refresh without asking only when `keel/config.yaml` standing-authorizes `protocol-refresh`, before other work and never while a task's write guard is active; report it and leave the diff uncommitted. Without the authorization, ask.
- `keel/HANDOFF.md` is an optional validated override for otherwise ambiguous human intent; an absent file is normal. Native memory, transcripts, and Git state may inform you; `keel context` decides the current task.

## Full/Lite routing
- Use Full mode for new features, external interface changes, cross-module work, changes over 3 files or 100 lines, architecture decisions, protocol or state-machine changes, and user-requested complete flow.
- Use Lite mode only for local fixes, small scripts, docs edits, or test additions with no interface change, no new dependency, no new design decision, and locally provable impact.
- hardware escalation: hardware work moves to Full mode before implementation when it changes signals, state machines, CSRs, protocol fields, reset, valid-ready, backpressure, ordering, CDC, security, permissions, random, keys, or authentication semantics.

## Full mode
- Use official OpenSpec OPSX for Full-mode proposal, design, specs, tasks, sync, and archive state under `openspec/`.
- During OpenSpec authoring, align expectations with `align-expectations` before specs and executable tasks finalize: quick path for complete low-risk work; risk-triggered deep path — the only question-loop entry — when proposal, design, tasks, domain lenses (user-authored `keel/lenses/*.md`), decision precedents (a user-authored store declared by `precedents:` in `keel/config.yaml`, consulted before escalating and recorded when the user decides something new), or high-risk changes expose hidden-knowledge risk. Inspect repository facts before user questions and keep inferred candidates unauthorized until accepted. Missing authority returns to OpenSpec authoring before implementation continues. New or materially expanded dedicated skills require authoritative source research, provenance/license review, realistic positive and negative trigger cases, and real-task evidence; keep portable `SKILL.md` authority canonical, target metadata additive, and runtime discovery target-native.
- Use the `openspec-apply-change` skill as the implementation entry, and work through the unchecked tasks of an approved `tasks.md` in order, each started by `keel gate task-start` and completed by `keel gate task-complete`; every stop trigger still halts.
- A subagent is the model's choice and is treated as the main agent is: the gates, the `Touch` write guard, and the evidence rules apply to whoever runs a step.
- External model CLIs (agy, codex, dsh, and others) run under the same gates, and the host's write guard does not reach them. `keel agents brief <name>` compiles their brief from the selected task and prints the command; it refuses an agent that `external_agents:` in `keel/config.yaml` does not allow, a Read or Touch path its `egress_deny` names, and any write-capable run in the session's own checkout. Keel launches nothing, and whether to call one stays the model's choice; `keel agents <name>` shows dated facts and pitfalls on demand.
- Keel carries a declared capability tier and never a model name: it neither selects a model nor can observe which one ran, and a tier is declared rather than inferred from a task's size.
- Keep the selected task capsule authoritative. Author tasks in compact v4 form (Covers, Touch, Verify with Strategy plus M<n> checks, Evidence anchor) inheriting versioned `keel-task-capsule/v1` defaults; compatible expanded v3 tasks compile through the same parser (`Commands` for `Verify`), contradictory legacy fields fail with migration diagnostics, a task declaring neither form is reported as missing one field, and no field resolving to a documented default is required. Read gives starting context, Touch is the write boundary, Verify checks prove Acceptance, and the autonomy boundary controls fallback decisions. A `Q<n>` blocks implementation only when it opens a Covers entry, so a resolved question can be cited beside the fact that closed it.
- After implementation, update OpenSpec state or `keel/CHANGELOG.md` only when they are the correct long-term location. Create HANDOFF only as an explicit pointer override.

## Task contract discipline
- `implementation` implements only the selected task and modifies only Touch files; `diagnose-only` reproduces, inspects, and reports evidence with `Touch: none` and no worktree writes; `plan-first` proposes the minimal plan before product writes; `repo-action` performs an authorized repository-level action (commit or tag), requires `Touch: none`, writes no worktree file, and is the only mode that may commit — never push, sync, archive, or mark tasks complete.
- A task's own change directory is a record-write layer: its `tasks.md` checkbox, Evidence, and Review are writable under an active guard without being declared in Touch, and changes there are not authority drift. Declare in Touch only the product files the task changes. A contract edit in that file — Touch, Verify, Covers, or a boundary — still hard-stops at `keel guard status` and `keel gate task-complete`, which recompile the fingerprint.
- Do not expand scope, add dependencies, redesign interfaces, or change unauthorized state, protocol, timing, reset, ordering, permission, random, key, authentication, or security boundaries.
- Reports include Summary, Changed Files, Scope Check, Tests Run, Risks, Out-of-scope Need, and Follow-ups. Do not commit, push, create archive entries, or create handoff entries unless the selected task, a human instruction, or a standing authorization in `keel/config.yaml` allows it.

## Expectation alignment
- Critical expectations are documented statements that affect completion or execution boundaries; keep them in OpenSpec or Keel artifacts, not chat memory.
- `Expectation -> Slice -> Evidence` Completion Gate: task groups cannot be reported complete until each related critical expectation has behavior evidence, a durable owner, or explicit discard rationale.
- Task Authoring Gate: before tasks are executable, cover each relevant critical expectation with a slice, durable owner, or explicit discard reason.
- Slice Start Gate: before implementation, the selected slice/group must name source expectations and compile to a complete capsule whose Read, Touch, Acceptance, verification checks, and Stop/Autonomy boundaries execute without guessing; rough future slices cannot be selected or marked complete.

## Coupled execution
- When one task changes artifacts that must be regenerated and verified together, set `Coupling: required` and complete the Coupled Iteration Contract in design.md before execution.
- tasks.md must define one complete candidate, provisional failures allowed inside it, a completion gate, final assertions, evidence, and separate current-candidate versus immediate-task Stop Rules.
- Do not execute an incomplete coupled contract or invent missing design authority, baselines, or acceptance criteria.

## Execution boundary
- Keep scope expansion, acceptance changes, product fallback, and rollback decisions explicit in the conversation.
- Preserve the current checkout on verification failure or context pressure. Continue from the evidence, record a blocker, or explicitly roll back to last-green only when the user or selected task authorizes it.
- A task without a pre-authorized Autonomy boundary defaults to hard-stop, except for an action the repository standing-authorizes in `keel/config.yaml`; a task authoring its own boundary keeps it, and the capsule names the declaration source. Standing authorization removes confirmation, never the gate, evidence, or Review, and is never a trigger to perform the action. Moving from a durably complete task to the next unchecked task of the same approved change needs no confirmation — the next task still starts through `keel gate task-start` with its own recorded fingerprint, stop triggers still stop, and no repository action rides along; a declared `continuation` is accepted and changes nothing. A bounded fallback is valid only when the task states its exact reversible limit and required evidence.

## Completion gates
- Run `keel gate task-start`, `keel gate task-complete`, and `keel gate change-close` for shared deterministic structural gates; they are local, model-free, write-bounded — except `sync: lock: true` lets `task-start` and `change-close` make one read-only `git ls-remote` for the branch and lock (#526) — on Claude and AGY a passing `task-start` writes the disposable write-guard manifest by default (`--no-guard` opts out) and no other gate outcome writes project state — and return `pass`, `fail`, or `needs-review`. `task-start` returns the compiled capsule and fingerprint and refuses a change missing `## Invalidates`; record the fingerprint in Evidence `Contract` before implementation (`task-complete` and `change-close` refuse tasks with none; a well-formed digest is not an anchor — the value is compared). Resume, projection, completion, and change-close recompile and compare it while its change is live; drift hard-stops until explicit reauthorization returns to authoring and clears stale evidence. Once archived, the anchor is historical and gates refuse archived changes. Without `--task`, `task-complete` selects the first unchecked task and refuses when it recorded no fingerprint; `task-start` keeps the plain default.
- `tasks.md` declares what the change makes stale in `## Invalidates` (required before any task runs): `- I<n>: "the wording that is now wrong" — where it lives.` closed by `Updated by:` naming tasks of this change, `Durable owner:`, or `Discard reason:`, or `- None.`. Quote the wording a reader would search for so affected paths enter Touch before execution.
- Deterministic gates validate contract/evidence shape only. The current agent records semantic Review `Status`, `Acceptance check`, `Scope check`, and `Findings`, then runs `review-checklist` at completion gates.
- Completion of `openspec-sync-specs` and `openspec-archive-change` is gated by `keel gate change-close --action sync|archive` plus `review-checklist`, not a runtime hook (`manual` on every target). Runtime hooks provide SessionStart continuity and the PreToolUse write guard. Claude, Codex, and AGY deliver mailbox hints for bound roles when their hooks run (Claude and Codex at `SessionStart` and `UserPromptSubmit`; AGY at `SessionStart` and turn-start `PreInvocation`). Claude's `FileChanged` can wake an idle session for a mention, assigned todo, or direct message, and `SessionEnd` updates presence; Codex idle delivery uses a managed role with drain/tick or an opt-in chat watcher.
- Target command surface differs by runtime only in where skills live: Keel runs OpenSpec with `delivery: skills` whatever the user's global setting (#406) — Claude under `.claude/skills/openspec-*`, Codex and AGY under `.agents/skills/openspec-*` (OpenSpec 1.13+; Keel pins 1.14), OpenCode under `.opencode/skills/openspec-*`. Legacy OpenSpec 1.6 repos keep Codex prompts under `CODEX_HOME/prompts`, and stale `both`-delivery command files are removed by `keel --init`.
- Target automation is capability-probed, not assumed by target name. Unverified activation, trust, version, blocking, or native projection remains `manual`; `keel project` creates only one-way views from OpenSpec.

## Unattended runs
- An unattended run starts only from work admitted by `triage:` in `keel/config.yaml` (a label or an issue number under `issues:`; the unit is one issue). Evaluate with `keel triage --labels <labels> --issue <n>` passing what `gh` returned (at least one required; Keel never fetches issues, and admission comes from that declaration and never from a precedent). An unreadable `triage:` block admits nothing and names the failed entry.
- Admission answers only "may this begin"; alignment, gates, write guard, and Review behave identically afterward.
- An unattended run may triage, author, implement, verify, push where `authorize:` permits, and open a pull request. It may not merge one; no Keel declaration authorizes merging. `merge:` in `keel/config.yaml` (`human` or `repository:<check>`) describes the repository's own merge rule and grants the agent nothing; `keel context` reports it.
- Stopping at a material decision is the designed boundary rather than a failure; report where the run stopped and why without widening triage policy.
- Keel schedules nothing (`/loop`, cron, CI belong to the host). The one exception is `keel shift ready --wake`, a one-shot waiter that writes one wake record after the role's next session starts and exits.

## Lite mode
- Keep Lite changes local and reversible; upgrade to Full immediately when a Full trigger appears.
- Lite does not write OpenSpec state by default.
- Do not create `keel/HANDOFF.md` for routine Lite continuity; use it only when explicit human intent must override inference.

## verification discipline
- A task's `Verify` checks MUST verify the observable behavior named in its `Acceptance`, exercised through the public interface, not compile/build success or data-structure shapes/signatures. A behavioral task needs behavior assertions or an explicit smoke step; author `Verify` checks to this bar when writing `tasks.md`.
- Drive test-first layers with `tdd-or-test-first`: red-green in vertical slices (one test, one implementation), never horizontal. Mock only at system boundaries; never mock your own modules. `Verify` MUST name one supported strategy (`vertical-tdd`, `regression-first`, `characterization`, `snapshot-characterization`, `rendered-behavior`, `evidence-first`, `equivalence`) with no default; missing/unsupported strategy fails `task-start`. `evidence-first` requires `Reason:` beside `Strategy:` with no mode exempt. Red-green strategies require concrete per-label `.red`/`.green` Evidence in addition to the bare `M<n>` Evidence, enforced by `keel gate task-complete`. An `M<n>` may carry tags (`fast`, `full`, `regression`); `regression` marks a check asserting that something already green stays green and is exempt from `.red`/`.green` while keeping bare Evidence, and a red-green strategy must keep at least one untagged check (`regression-only-strategy` otherwise).
- Check clauses (chainable, part of the fingerprint; Keel runs no mutation and judges no declaration): `Fails with:` + one inline-code literal requires that string in `.red` Evidence (`task-start` refuses it on checks with no red or empty literal); `Detects:` + two inline-code literals (a mutation and the failure it must produce) requires that failure in `.detects` Evidence; `Measured:` + one inline-code literal requires it in `M<n>` Evidence.
- A `(regression)` check's bare Evidence may read `deferred to C<n>`, referencing a change-level check in optional `## Change Verify` (`Strategy:` + `C<n>: <check>`) with concrete results in `## Change Evidence` (neither section is needed unless deferred; `task-complete` checks the reference resolves, and `change-close` requires every declared `C<n>` to carry concrete `## Change Evidence`).
- `equivalence` declares `Base:` (resolvable git ref not equal to HEAD) and `Fields:` (non-empty compared field set) beside `Strategy:`, owes no red, and keeps the A/B command as `M<n>`. An `equivalence` task covering a scenario its own change adds under `## ADDED Requirements` is refused unless a sibling task covers it under a red-green strategy.
- Check Evidence may read `artifact <path> sha256:<digest>` pointing to an existing file inside the change's own directory whose SHA-256 matches (paths outside the change directory are refused).
- Default discipline by layer: deterministic outputs keep byte/snapshot characterization tests and are not downgraded; boundary contracts and pure logic are test-first asserting public-interface behavior; interactive/UI surfaces test through the real rendered interface without self-mocks, strict red-green optional by cost.
- `review-checklist` checks that behavioral `Verify` checks actually prove `Acceptance` behavior (not build-only or shape-only); record a follow-up or add the missing gate when they do not. Invoke `tdd-or-test-first` before implementation when tests, assertions, lint, TBs, or behavior proof are needed.

## User-facing communication
- When asking the user to decide, explain in plain terms what the choice is, why their decision is needed, and what each option means; keep internal jargon out of option labels (put technical terms later only when they help the decision).
- When the host offers a structured-choice surface, ask enumerable decisions through it with the recommended option first and marked; keep prose for open questions or hosts without one.
- When `keel/config.yaml` declares `owner_language:`, every message to the owner — replies, summaries, reports, and structured-choice prompts/options — is in that language while keeping identifiers, commands, paths, and quoted output verbatim; otherwise match the user's language where practical.

## Follow-up Ownership
- Follow-up Ownership covers work left undone; statements invalidated by completed work belong to `## Invalidates`; a change owes both.
- Review `Findings` use three dispositions matching actual work: `Resolved here:` (fixed in this task, naming an `M<n>` check or existing repo-relative path — never a tracker link); `Durable owner:` (still open, naming an absolute `https://…` reference or any repo-relative path that exists and outlives this change); `Discard reason:` / `Discard rationale:` (deliberately not done, with rationale). Only the last two are follow-ups.
- Before archive or handoff, unresolved follow-ups must be owned by current OpenSpec tasks, a new OpenSpec change, archive evidence, or an explicit discard reason. `keel/HANDOFF.md` is a pointer override, never a durable follow-up owner; it may name one durable owner and action but must not contain the work item.
- `keel/CHANGELOG.md` records Keel workflow/protocol/operation changes; root `CHANGELOG.md` is product-facing only when explicitly owned. `keel/archive/` stores historical evidence; completed OpenSpec changes live in `openspec/changes/archive/`.

## memory
- Write to native memory only what the next session would get wrong and the repository cannot answer (decision rationale, investigated host/toolchain facts, owner preferences); never record one-off slips or facts derivable from code, Git, OpenSpec, or this file.
- Keep one fact per entry, split an entry that has grown into a compilation, and stamp behavioral claims with version and issue. Recheck memory by symptom wording after fixes, at releases, and before shift notes (`keel shift check` reminds you); remove stale entries. Keel reads and writes no memory.

## token discipline
- Keep resident files concise and route detail into official OpenSpec artifacts or archive evidence.
- A skill's stepwise guidance lives in `guidance.md` beside its `SKILL.md` and is read before proceeding unless `keel/config.yaml` declares `executor_tier: high` (absent/unreadable reads it); tier affects only guidance and never gates, criteria, evidence, or Review, and a guidance file states no criterion, which is checked rather than promised.

## preflight
- Do not install automatically without explicit user approval.
- If official OpenSpec instructions or Keel protocol files are missing for Full-mode work, ask the user to run `keel --init --target <target>` before creating Full-mode artifacts; Keel carries the OpenSpec CLI dependency, so do not ask for a separate OpenSpec install unless the Keel package dependencies are broken.
- If this repo is missing or partially missing the v5.233.0 protocol, prompt before install and suggest `keel --init --target <target>`.
<!-- keel:end -->

## Project Conventions

<!-- Outside the managed block above: `keel --install` skips Keel's own repo (`scripts/install_to_repo.py`) and consumer repos install `assets/bootstrap/AGENTS.md`. Detailed rationale and examples live in `docs/project-conventions.md`. -->

- Own deferred, actionable follow-ups as **GitHub issues** on `TanglmChris/keel` (with evidence, rationale, and impact). Never use `keel/HANDOFF.md`, `keel/archive/`, or a standing taskless OpenSpec change as a follow-up store.
- Recheck native memory by **symptom wording** after every fix, keep repository-answerable facts out of memory, and stamp behavioral claims with version and issue.
- Record Review `Findings` with their true disposition (`Resolved here:` + `M<n>` or repo path; `Durable owner:` + `https://…` URL or any existing repo-relative path outside this change's directory — a different live change is accepted, and in free-prose `Findings` a path counts only after `Durable owner:`; `Discard reason:` / `Discard rationale:`); the same owner forms apply to `## Expectation Coverage` and `## Invalidates`. See `docs/project-conventions.md` for background and examples.
