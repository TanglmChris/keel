# Keel v6.2.0 Agent Protocol

<!-- keel:start version=6.2.0 -->
## Session Start
Run `keel context` first and follow its versioned result. Report status, selection and next action or failure to the user in your first reply even with SessionStart. Compare its `Keel:` version with this file's `keel:start` protocol version and flag any mismatch. For `Protocol:`, run the named refresh before other work only with standing `protocol-refresh`, never under a write guard. Without authorization ask. Report it and leave changes uncommitted.
Memory, Git and transcripts inform. `keel context` decides the current task. Optional `keel/HANDOFF.md` is a pointer override only for explicit intent.

## Full/Lite routing
Default to local, reversible Lite. Scope and verify behavior. Size and spread prompt impact review. No routine OpenSpec writes or handoff. Honor selected contracts. Switch immediately to Full on request, project rule, material permissions/security/data, public contract, architecture, protocol/state machine, migration or irreversible external action.
Hardware requires Full before changes to signals, state machines, CSRs, protocol fields, reset, valid-ready, backpressure, ordering, CDC, security, permissions, random, keys or authentication.

## Full mode
Before Full work read [Full rules](docs/keel-full-execution.md). Use official OpenSpec under `openspec/`. Missing protocol or instructions? Ask before installing via `keel --init --target <target>`. Never auto-install. Without plugins use src/skills and manual gates.
Use `align-expectations` before finalizing. Its risk-triggered deep path handles hidden-knowledge risk including domain lenses. Missing authority returns to OpenSpec authoring. New or materially expanded skills need authoritative source and license review, positive and negative trigger cases, real-task evidence and target-native discovery.
Use `openspec-apply-change` to work through an approved `tasks.md` in order. Run `keel gate task-start --record` before implementation. Recheck the task fingerprint while its change is live. For example, on Claude and AGY a passing `task-start` writes the disposable write-guard manifest by default.
A subagent is the model's choice and is treated as the main agent is. Gates, Touch and the evidence rules apply to whoever runs a step. Keel carries a tier, never a model name, declared rather than inferred from a task's size.

## Execution boundary
Read is a starting list. Exploration, planning, parallelism and diagnosis follow host and task limits. Keep product writes inside Touch. No scope creep, new dependencies, interface redesign or unauthorized semantic changes. Preserve the checkout on failure or context pressure. Honor every stop. Hard-stop on unauthorized fallback. Only explicit task bounds or applicable standing authorization permit exceptions. Never change scope, acceptance or roll back silently.
Moving from durable completion to the next unchecked task of the same approved change needs no confirmation. Each needs its own recorded fingerprint. A declared `continuation` is accepted and changes nothing.
Before external CLIs (agy, codex, dsh), setup or unattended work read [conditional rules](docs/keel-conditional-operations.md). `keel agents brief` launches nothing.
No commit, push, sync, archive or handoff unless task, user or a standing authorization in `keel/config.yaml` allows it. Report summary, files, scope, tests, risks, out-of-scope needs and follow-ups. Use diagnose-only with `Touch: none` and no worktree writes.

## Expectation alignment
Critical expectations need durable records. Task Authoring Gate maps each to work, ownership or discard. Slice Start Gate requires source expectations and a complete capsule. Never select rough future slices.
`Expectation -> Slice -> Evidence` Completion Gate requires behavior evidence, a durable owner or discard rationale per critical expectation. Maintain `## Invalidates` and `## Expectation Coverage`.

## Verification
`Verify` checks MUST verify public behavior. Ordinary features can use `Strategy: behavior` in either test order. Use `tdd-or-test-first` for test-first or specialist work. For red-green, keep an untagged check (avoid regression-only-strategy) and record .red/.green in addition to the bare label. See Full rules for `Detects:` and `Measured:`. Record Review Status, Acceptance check, Scope check and Findings. Use `review-checklist` at completion gates, `keel gate task-complete` per task and `keel gate change-close` before sync or archive.

## Unattended runs
Admit one issue only by declared label or issue number, never from a precedent. Keep all gates. May triage, author, implement, verify, push where authorized and open a pull request. An agent may not merge. Stopping at a material decision is the designed boundary rather than a failure. Keel schedules nothing.

## User-facing communication
When `keel/config.yaml` declares `owner_language:`, use it for every owner message and option. Preserve identifiers, commands, paths and quotes. Otherwise match the user. Explain choices and consequences plainly. Use the structured-choice surface when available, recommended option first and marked. Use prose for open questions or absent UI.

## Follow-up Ownership
Use `Resolved here:` with proof, `Durable owner:` with an absolute HTTPS URL or any repo-relative path that exists beyond this change, or a reasoned discard. Apply Project Conventions below.
Keep memory to one non-repository fact per entry only if the next session would get it wrong. Remove stale entries and recheck at release. Split compilations. Keel reads and writes no memory. Keep detail on demand. Read skill guidance unless `executor_tier: high` applies.
<!-- keel:end -->

## Project Conventions

<!-- Outside the managed block above: `keel --install` skips Keel's own repo (`scripts/install_to_repo.py`) and consumer repos install `assets/bootstrap/AGENTS.md`. Detailed rationale and examples live in `docs/project-conventions.md`. -->

- Own deferred, actionable follow-ups as **GitHub issues** on `TanglmChris/keel` (with evidence, rationale, and impact). Never use `keel/HANDOFF.md`, `keel/archive/`, or a standing taskless OpenSpec change as a follow-up store.
- Recheck native memory by **symptom wording** after every fix, keep repository-answerable facts out of memory, and stamp behavioral claims with version and issue.
- Record Review `Findings` with their true disposition (`Resolved here:` + `M<n>` or repo path; `Durable owner:` + `https://…` URL or any existing repo-relative path outside this change's directory — a different live change is accepted, and in free-prose `Findings` a path counts only after `Durable owner:`; `Discard reason:` / `Discard rationale:`); the same owner forms apply to `## Expectation Coverage` and `## Invalidates`. See `docs/project-conventions.md` for background and examples.
