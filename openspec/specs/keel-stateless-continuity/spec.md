## Purpose

Define stateless continuity resolution, the versioned context result, and the optional validated HANDOFF override.
## Requirements
### Requirement: Keel continuity is stateless

Keel MUST compute continuity from current durable inputs and MUST NOT persist active change, selected task, session identity, execution cursor, capability state, or a working-tree baseline.

#### Scenario: Repeated context calls recompute current state
- **WHEN** `keel context` runs twice and OpenSpec state changes between the calls
- **THEN** the second result reflects the current OpenSpec state
- **AND THEN** Keel does not read a prior context result or Keel-owned state cache

#### Scenario: Native runtime state is not continuity authority
- **WHEN** a target runtime has goals, todos, memory, transcripts, checkpoints, or subagent state
- **THEN** Keel does not require or treat those surfaces as the durable owner of the current change, task, evidence, or follow-up

### Requirement: Keel resolves continuity conservatively
Keel MUST resolve continuity in the order explicit selection, valid HANDOFF override, a read-only role's `idle`, unique actionable OpenSpec inference among the changes that belong to this worktree, then a non-ready status. Keel MUST classify authoring, executable task, and change-close owners as actionable, MUST NOT let storage-only zero-task backlogs compete with them, and MUST NOT use Git dirty state to choose a change or task.

#### Scenario: Explicit selection wins
- **WHEN** `keel context` receives a valid explicit change or task selection
- **AND WHEN** a different valid HANDOFF or inferred owner exists
- **THEN** the result selects the explicit owner
- **AND THEN** `selection.source` is `explicit`

#### Scenario: HANDOFF overrides inference
- **WHEN** no explicit selection is supplied
- **AND WHEN** a valid HANDOFF names a durable owner and action
- **THEN** the result uses that owner and action
- **AND THEN** `selection.source` is `handoff`

#### Scenario: Unique actionable OpenSpec state is inferred
- **WHEN** no explicit selection or HANDOFF exists
- **AND WHEN** exactly one authoring, executable-task, or change-close owner is actionable
- **THEN** the result selects that owner and action
- **AND THEN** `selection.source` is `inferred`

#### Scenario: Incomplete authoring remains actionable
- **WHEN** a scaffold or proposal has required OpenSpec artifacts still pending
- **THEN** context may identify its authoring action
- **AND THEN** it is not hidden merely because it has no executable task yet

#### Scenario: Storage-only standing backlog does not create ambiguity
- **WHEN** a change directory contains no proposal, design, specs, or task checkboxes and serves only as a zero-task follow-up store
- **THEN** context excludes it from actionable inference and reports a warning
- **AND THEN** explicit selection can still inspect it

#### Scenario: Invalid no-task change blocks instead of disappearing
- **WHEN** a change has authored proposal, design, specs, or a tasks artifact but cannot produce a valid next authoring, task, or close action
- **THEN** context reports it as blocked or ambiguous with the missing authority
- **AND THEN** it is not treated as a harmless storage-only backlog

#### Scenario: Multiple candidates are not guessed
- **WHEN** no explicit selection or HANDOFF exists
- **AND WHEN** multiple actionable OpenSpec owners or next actions are plausible
- **THEN** the result status is `ambiguous`
- **AND THEN** the result explains the candidates without selecting one

#### Scenario: Dirty paths are warnings only
- **WHEN** Git reports uncommitted paths
- **THEN** the context result may include those facts in `warnings`
- **AND THEN** the dirty paths do not determine `selection`

### Requirement: Keel context has one versioned result contract

`keel context` MUST expose JSON with `schemaVersion: 1`, one of `ready`, `ambiguous`, `blocked`, or `idle`, an optional selection, one supported next action, a minimal read list, reasons, and warnings. Human-readable output MUST render the same result.

#### Scenario: Ready context identifies the next action
- **WHEN** continuity resolves to one executable task whose contract is not yet complete
- **THEN** JSON status is `ready`
- **AND THEN** the selection identifies the change and task
- **AND THEN** `nextAction.kind` is `task-start`

#### Scenario: Evidence-ready unchecked task needs completion
- **WHEN** one unchecked task has all required command and Review evidence
- **THEN** the result identifies that task
- **AND THEN** `nextAction.kind` is `task-complete`

#### Scenario: Completed change needs close
- **WHEN** all tasks in the unique active change are complete
- **AND WHEN** the change has not completed its close action
- **THEN** `nextAction.kind` is `change-close`

#### Scenario: Non-ready domain state is not an operational error
- **WHEN** context computation succeeds with `ambiguous`, `blocked`, or `idle`
- **THEN** the command returns a successful process status
- **AND THEN** the JSON status and reasons describe the domain result

#### Scenario: Context parsing failure is operational
- **WHEN** Keel cannot parse required OpenSpec or HANDOFF input
- **THEN** the command reports an operational error distinct from a computed `blocked` result

### Requirement: HANDOFF is an optional validated override

Keel MUST treat an absent `keel/HANDOFF.md` as normal inference and MUST accept a new HANDOFF only when it contains `keel-handoff/v1` front matter with `owner`, `action`, and `reason`.

#### Scenario: New install omits HANDOFF
- **WHEN** Keel initializes or installs into a repository without `keel/HANDOFF.md`
- **THEN** Keel does not create the file
- **AND THEN** `keel context` remains usable through inference

#### Scenario: Valid override remains pointer-only
- **WHEN** HANDOFF uses `schema: keel-handoff/v1`
- **THEN** it contains only a durable owner pointer, supported action, and concise reason
- **AND THEN** it does not copy task progress, evidence, expectation state, or a conversation summary

#### Scenario: Stale override blocks instead of falling through
- **WHEN** HANDOFF points to a missing or completed owner
- **THEN** context status is `blocked`
- **AND THEN** Keel does not silently select a different inferred owner

#### Scenario: Legacy HANDOFF is preserved
- **WHEN** install, update, check, or doctor encounters a user-authored pre-v1 HANDOFF
- **THEN** Keel preserves its bytes
- **AND THEN** diagnostics identify it as legacy and describe explicit migration or clearing

#### Scenario: Clearing restores inference
- **WHEN** the user explicitly clears the HANDOFF override
- **THEN** the override is removed without changing its durable owner
- **AND THEN** the next context call returns to normal inference

### Requirement: Stateless continuation reconstructs fingerprinted task authority
Keel MUST reconstruct the selected task capsule from current OpenSpec artifacts on every start, resume, handoff, compaction, or worktree move and compare it with the fingerprint recorded in durable task evidence. It MUST NOT persist a session identity, execution cursor, or capsule cache as continuity authority.

#### Scenario: Matching fingerprint resumes
- **WHEN** a selected task has a recorded start fingerprint and fresh compilation matches it
- **THEN** context identifies the task's current start or completion action from durable Evidence
- **AND THEN** native session, goal, or transcript identity is unnecessary

#### Scenario: Fingerprint mismatch blocks continuation
- **WHEN** fresh compilation differs from the recorded start fingerprint
- **THEN** context is blocked with a contract-drift reason
- **AND THEN** it does not project or execute the changed task until explicit reauthorization

#### Scenario: No start anchor means task-start
- **WHEN** an executable task has no recorded start fingerprint
- **THEN** context selects `task-start`
- **AND THEN** existing product diffs or native progress do not substitute for the missing durable anchor

### Requirement: Minimal bootstrap preserves continuity without native plugin state
Keel v4 MUST install one concise AGENTS managed block that preserves the invariant continuity and ownership rules when the native plugin or hook is absent. Claude projects MUST import that AGENTS file without duplicating the full Keel protocol.

#### Scenario: Bootstrap is concise and idempotent
- **WHEN** Keel initializes or refreshes a repository repeatedly
- **THEN** AGENTS contains exactly one managed block under the defined size budget
- **AND THEN** user-authored content outside the block is byte-preserved

#### Scenario: Claude imports AGENTS
- **WHEN** a Claude project has or receives Keel bootstrap guidance
- **THEN** CLAUDE.md contains one effective `@AGENTS.md` import while preserving user-authored Claude-specific text
- **AND THEN** Windows does not require a symlink

#### Scenario: Hook is absent but continuity works
- **WHEN** plugin SessionStart projection does not run
- **THEN** the current agent follows the bootstrap to run `keel context`
- **AND THEN** OpenSpec/Git selection, task capsule, and gates remain correct without native state

### Requirement: Legacy resident protocol migration is conservative
Keel MUST replace only its known managed full-protocol block with the minimal v4 bootstrap and MUST preserve unknown or user-modified resident content.

#### Scenario: Known v3 managed block migrates
- **WHEN** AGENTS or CLAUDE contains a recognized Keel v3 managed block
- **THEN** update replaces that block with the v4 bootstrap/import shape
- **AND THEN** surrounding content remains byte-preserved

#### Scenario: Modified or legacy content is uncertain
- **WHEN** resident Keel-looking content cannot be matched to a known managed version
- **THEN** update preserves it and reports the path and manual resolution
- **AND THEN** it does not append a conflicting second full protocol silently

### Requirement: The context projection names the Keel that produced it

`keel context` MUST state the Keel version that produced its answer, on the surface the protocol already requires an agent to read. The resident protocol MUST ask the agent to report that version beside the protocol version the repository declares, so a disagreement reaches the human without depending on any runtime component being current.

This placement is required rather than incidental. A version check that lives only inside the plugin cannot report its own absence: when the installed plugin predates the check, its silence is indistinguishable from three versions agreeing. The repository is the only participant that cannot be stale, because the working tree is what every runtime reads.

Keel MUST NOT install, update, or select a version. It reports.

#### Scenario: The context answer carries its own version
- **WHEN** `keel context` reports a status
- **THEN** the output names the Keel version that produced it
- **AND THEN** the version appears for every status, including idle and failure results, because a result that omits it cannot be compared

#### Scenario: The protocol asks for the comparison
- **WHEN** an agent reports the context result at session start
- **THEN** the resident protocol requires it to state the Keel version that answered beside the protocol version the repository declares
- **AND THEN** the requirement does not depend on the SessionStart hook having run, so a runtime too old to carry the comparison does not suppress it

### Requirement: A recorded commit identifier is recognized by what makes it one

Keel's project state check MUST refuse a commit identifier recorded in an active `tasks.md`, and MUST recognize it by the property that makes a token hexadecimal rather than by the length of a digit run. A run carrying no hexadecimal letter MUST NOT be reported as a contextual commit identifier, because a phone number, timestamp, order number, port, or numeric fixture is ordinary evidence prose and refusing it asks an author to reword something that was true.

Keel MUST keep refusing recorded commit, merge, and dirty state by its wording, independently of any digit run on the line, so that narrowing what counts as a hash does not narrow the rule. This holds for every line an author writes as a statement, and what makes a line a statement is bounded by three other requirements rather than left to be inferred: a `Covers` field is a citation of a name that exists elsewhere, a quoted span is material the author cites, and inside a task field only a bound state claim is read for a hash or dirty state. None of the cited material is a record of state.

#### Scenario: A decimal number in evidence prose is not an identifier
- **WHEN** an active `tasks.md` line holds a run of decimal digits beside a word such as `commit` or `提交`
- **THEN** `keel --check` reports `keel state: ok`
- **AND THEN** no `state-error` names that line as a contextual commit identifier

#### Scenario: A recorded hexadecimal identifier is still refused
- **WHEN** an active `tasks.md` line holds a hexadecimal token of identifier length beside such a word
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: Recorded commit wording fails on its own
- **WHEN** an active `tasks.md` records commit, merge, or dirty state in words, outside any quoted span, and carries no hash-shaped token
- **THEN** `keel --check` still refuses it

### Requirement: A context word is a word and not a substring
The project-state check MUST treat the ASCII context words that make a hash-shaped token a recorded commit identifier — `commit`, `master`, `main`, `HEAD`, `hash` — as whole words. A word that merely contains one of them, such as `remaining`, `heading`, `domain`, or `maintains`, MUST NOT supply the context, because a word inside another word is not that word and refusing the line asks an author to reword something that was true.

The inflected forms an author actually writes MUST keep supplying the context: `commits`, `committed`, `committing`, and `hashes` name the act the rule exists to catch.

The Chinese context words MUST keep matching wherever they appear when they supply context to a hash-shaped token, because a word boundary is not defined between two characters that are both word characters, and requiring one would stop `已提交` and `未提交` from matching at all.

Where a Chinese state word is the whole of what the rule matches, with no hash-shaped token on the line, the check MUST distinguish the two families. `未合入`, `待合入`, `已合入`, and `合入` before `master` or `main` MUST be refused on their own, because 合入 names the Git act and carries no ordinary-prose reading. `已提交`, `未提交`, `待提交`, and `尚未提交` MUST be refused only when the same line also carries a word naming Git or a Git object, because 提交 is an ordinary transitive verb — 提交资料, 提交审核, 提交申请 — and refusing it bare makes the check reject a Chinese sentence whose English translation it accepts.

#### Scenario: A word that merely contains a context word supplies no context
- **WHEN** an active `tasks.md` line carries a hexadecimal token beside a word such as `remaining` or `heading`, and no context word of its own
- **THEN** `keel --check` reports `keel state: ok`
- **AND THEN** no `state-error` names that line as a contextual commit hash

#### Scenario: An inflected context word still supplies it
- **WHEN** an active `tasks.md` line carries a hexadecimal token of identifier length beside `committed`, `commits`, or `hashes`
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: A Chinese context word needs no boundary
- **WHEN** an active `tasks.md` line carries a hash-shaped token beside `已提交` or `未提交`
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: A merge state word is refused on its own
- **WHEN** an active `tasks.md` line records `已合入` or `未合入` and carries no hash-shaped token and no other Git word
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: A submission verb without a Git word is ordinary prose
- **WHEN** an active `tasks.md` Evidence line records that a user `已提交` paperwork to a third-party review queue, and no word on that line names Git or a Git object
- **THEN** `keel --check` reports `keel state: ok`
- **AND THEN** the same fact written in English is accepted as it already was, so the check does not depend on which language the author wrote in

#### Scenario: A submission verb beside a Git word is still refused
- **WHEN** an active `tasks.md` line records `已提交` beside a word such as `main`, `分支`, or `代码`
- **THEN** `keel --check` reports `keel state: failed` and names the line

### Requirement: A Covers citation is not a record of what it cites
A `Covers` field in an active `tasks.md` MUST be exempt from the rules that read prose for recorded commit, merge, and dirty state, and from the contextual commit-hash rule. A Covers entry is a citation whose segments must resolve to a requirement or scenario that exists in a spec, or to a design reference in the change's own design; naming a requirement about dirty state is not recording dirty state, and refusing it leaves an author no repair except renaming the requirement.

The exempt region MUST be the whole `Covers` field as the task contract compiler bounds it — the label line and every line under it up to the next field label — and not the label line alone, because every citation is written on a line below the label.

Every line outside a `Covers` field MUST still be read by both rules, within the bound that the task-field requirement sets, so that exempting a citation does not exempt the evidence around it.

#### Scenario: A citation naming a requirement about dirty state is accepted
- **WHEN** an active `tasks.md` cites a published requirement whose name contains `dirty`, `uncommitted`, or `commit hash`
- **THEN** `keel --check` reports `keel state: ok`
- **AND THEN** no `state-error` names any line of that `Covers` field

#### Scenario: The exemption is the field and not the label
- **WHEN** the citations sit on the lines below a `- Covers:` label rather than on the label line
- **THEN** those lines are exempt

#### Scenario: Prose outside the Covers field is still refused
- **WHEN** an `Evidence` or `Verify` line of the same task states that the worktree was dirty
- **THEN** `keel --check` reports `keel state: failed` and names that line

### Requirement: A quoted span is a citation and not a claim

The project-state check MUST read a `tasks.md` line for recorded commit, merge, and dirty state, and for a contextual commit identifier, only outside its quoted spans. A quoted span is an inline code span, a fenced code block, or a quotation span delimited by `"…"`, `“…”`, `「…」`, or `《…》`. Quoted material is content an author cites — a command that was run, an excerpt of output, a branch base, the name of a requirement — and citing a thing is not recording it.

A line whose every match lies inside a quoted span MUST pass. Text outside the quoted spans on the same line MUST still be read by both rules, so quoting one token does not exempt the sentence around it.

The ASCII single quote MUST NOT delimit a quotation span, because an apostrophe is not a quotation mark and treating it as one would silence the remainder of any line containing a contraction.

This requirement bounds what the rules read for every line. It is independent of the `Covers` field exemption, which bounds which lines the rules read at all.

#### Scenario: A command quoted in evidence is not a recorded state claim
- **WHEN** an active `tasks.md` line records that a Scope check ran `git status --short`, written inside an inline code span
- **THEN** `keel --check` reports `keel state: ok`
- **AND THEN** no `state-error` names that line

#### Scenario: An identifier quoted as data is not a recorded identifier
- **WHEN** an active `tasks.md` line names the branch base an `M<n>.red` check ran against, with the hexadecimal token inside an inline code span or a fenced code block
- **THEN** `keel --check` reports `keel state: ok`

#### Scenario: A requirement name quoted in prose is not a record of what it names
- **WHEN** an active `tasks.md` line outside any `Covers` field names a published requirement whose name contains `commit hash`, written inside a quotation span
- **THEN** `keel --check` reports `keel state: ok`

#### Scenario: Prose beside a quoted token is still read
- **WHEN** an active `tasks.md` line quotes a hexadecimal token and, outside the quotes, records that the work is `uncommitted`
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: An apostrophe does not open a quotation span
- **WHEN** an active `tasks.md` line contains a contraction such as `doesn't` and, after it, records dirty or commit state in words
- **THEN** `keel --check` reports `keel state: failed` and names the line

### Requirement: A reported drift names where the covered authority was read from

When Keel reports a task contract fingerprint drift, it MUST name the authority sources the
capsule resolved its text from, and MUST state that Evidence, Review, and the task checkbox are
not covered by the fingerprint.

Having directed the reader to re-record the anchor, the report MUST also name the declaration
that re-record accepts for a check whose assertion did not move, and MUST state that the reason
belongs in `Reauthorizations`.

Keel MUST continue to report both the recorded and the current fingerprint. Naming the sources
MUST NOT change what the fingerprint covers, when drift is detected, or that drift blocks.

Keel MUST NOT claim which field moved, because the previous capsule is not retained and only its
digest is. For the same reason it MUST NOT name which checks a declaration would apply to.

#### Scenario: Drift names its authority sources

- **WHEN** a task's recorded fingerprint differs from the capsule compiled now
- **THEN** the report names each distinct source the capsule resolved authority text from
- **AND THEN** it reports both fingerprints as before

#### Scenario: Drift says what it does not cover

- **WHEN** a drift is reported
- **THEN** the report states that Evidence, Review, and the checkbox do not move the fingerprint

#### Scenario: Drift names the declaration that narrows the re-verification

- **WHEN** a drift is reported and the reader is told to re-record the anchor
- **THEN** the report names `--keep-evidence`, states that it applies to a check whose assertion did not move, and states that the reason belongs in `Reauthorizations`

#### Scenario: Drift does not guess

- **WHEN** a drift is reported
- **THEN** the report does not name a field or statement as the one that changed, and does not name which checks a declaration would apply to

### Requirement: A change its owner paused is not inferred as the next action

A change MAY declare itself paused in its own OpenSpec change configuration, under a Keel-owned
key, together with a reason.

`keel context` MUST NOT infer a paused change as the next action. It MUST name each paused change
it skipped and report that change's reason, and MUST NOT skip one silently. When every active
change is paused, Keel MUST report that there is nothing to infer and list each paused change with
its reason, rather than reporting that no change exists.

Explicit selection MUST still reach a paused change, reporting that it is paused.

Pausing MUST NOT change what any gate, the write guard, or completion does. Keel MUST NOT pause a
change on its own.

A declaration Keel cannot read MUST leave the change unpaused and MUST be reported.

#### Scenario: Inference passes over a paused change

- **WHEN** one active change is paused and another is not
- **THEN** `keel context` selects the change that is not paused
- **AND THEN** it names the paused change and its reason

#### Scenario: Every change is paused

- **WHEN** every active change is paused
- **THEN** `keel context` reports that there is nothing to infer
- **AND THEN** it lists each paused change with its reason

#### Scenario: The owner selects a paused change

- **WHEN** `keel context --change` names a paused change
- **THEN** Keel selects it and reports that it is paused

#### Scenario: Pausing is not a gate

- **WHEN** a gate runs against a task of a paused change
- **THEN** its verdict is what it would be if the change were not paused

#### Scenario: An unreadable declaration pauses nothing

- **WHEN** a change's Keel configuration cannot be read as a pause declaration
- **THEN** the change stays available to inference
- **AND THEN** Keel reports that the declaration could not be read

### Requirement: The next action is reported as a command

When `keel context` reports a next action that has a command, it MUST report the invocation that
runs it, including every argument that invocation requires, and MUST carry the same string in its
machine-readable result.

The reported command MUST name its change and task explicitly rather than relying on inference.

Keel MUST NOT run the reported command.

#### Scenario: A gate action reports its invocation

- **WHEN** `keel context` reports a next action of `task-start`, `task-complete`, or `change-close`
- **THEN** it reports the command that runs it
- **AND THEN** the command names the change and the task explicitly

#### Scenario: A required argument appears in the command

- **WHEN** the next action is `change-close`
- **THEN** the reported command includes the action argument that `change-close` requires

#### Scenario: An action with no command reports none

- **WHEN** the next action has no command to run
- **THEN** Keel reports no command rather than an empty one

### Requirement: Context names the refresh of an older managed protocol

`keel context` MUST read the protocol version stamped in the repository's managed block. When that version is strictly older than the running Keel, it MUST report both versions, the refresh command with the repository's inferred target, and one of three states: standing-authorized, not authorized, or deferred because a task's write guard is active. A `keel/guard.json` that `keel guard status` reads as `archived` enforces nothing and MUST NOT defer the refresh. It MUST carry the same fields in its JSON result. It MUST report nothing when the stamp is equal, newer, or unreadable, or when the repository is Keel's own source. The report MUST NOT change `status`, `nextAction`, or selection.

#### Scenario: An older protocol names its refresh
- **WHEN** the managed block is stamped older than the running Keel and no authorization is declared
- **THEN** context prints one `Protocol:` line naming both versions and `keel --install --target <t>`, and says to ask before running it

#### Scenario: A declared authorization is reported on the line
- **WHEN** `authorize:` lists `protocol-refresh`
- **THEN** the line says the refresh is standing-authorized

#### Scenario: A write guard defers the refresh
- **WHEN** `keel/guard.json` exists and `keel guard status` does not read it as `archived`
- **THEN** the line says the refresh is deferred while a task's write guard is active, whatever is authorized

#### Scenario: An archived manifest does not defer the refresh
- **WHEN** `authorize:` lists `protocol-refresh` and `keel/guard.json` guards a task that is checked in its change's archived copy
- **THEN** the line says the refresh is standing-authorized and does not say it is deferred

#### Scenario: An aligned or newer protocol says nothing
- **WHEN** the stamp equals or is newer than the running Keel, or the repository is Keel's own source
- **THEN** context prints no `Protocol:` line, and its JSON carries no `protocol` field

#### Scenario: The target follows the installed surface
- **WHEN** the repository carries the Codex surface and no Claude import
- **THEN** the named command is `keel --install --target codex`

### Requirement: A task field refuses a state claim and not its provenance

Inside a task field of an active `tasks.md` — the region from a two-space `- Name:` label up to the next non-blank line indented less than two spaces — the project-state check MUST refuse a hash-shaped token only where a state claim binds it. That means a context word naming the token directly (`commit a1b2c3d`, `HEAD is at a1b2c3d`, `已提交 a1b2c3d`), or the token followed by `committed`, `merged`, or `pushed`. A token that a context word elsewhere on the line does not bind MUST pass, because a field cites the base a comparison ran against, the commit a result ran on, and the inputs a hash identifies, and `review-checklist` asks a Scope check to name that base.

Inside a task field, the check MUST refuse `dirty` and `uncommitted` only as a claim about the work's state: predicative after a copula (`is still uncommitted`, `was dirty`), or as the value of a `Status` or `State` label. An attributive use (`no dirty groups`, `pre-existing dirty paths`) and a negated one MUST pass, because the word names the design under test or another checkout as often as this repository's worktree. `not committed` and `pending commit` MUST stay refused.

Lines outside every task field MUST keep the line-wide rules, and the commit-hash wording, merge, and submission rules MUST be unchanged everywhere.

#### Scenario: A cited base in a Review field is evidence
- **WHEN** a task's Evidence `Scope check` names the base it compared against and an `Acceptance check` names the commit a result ran on, on lines that also carry `hashes` or `HEAD` elsewhere
- **THEN** `keel --check` reports `keel state: ok`

#### Scenario: A base named in an Acceptance criterion is a condition
- **WHEN** a task's Acceptance criterion bounds its scope relative to a named base and says to check `HEAD` before commit
- **THEN** `keel --check` reports `keel state: ok`

#### Scenario: A domain term or a negation is not dirty state
- **WHEN** a task field says a verifier saw `no dirty groups`, or that no edits were copied `from uncommitted` changes of another checkout
- **THEN** `keel --check` reports `keel state: ok`

#### Scenario: A bound state claim in a field is still refused
- **WHEN** a task field records `committed to main as a1b2c3d`, `HEAD is at a1b2c3d`, `已合入 a1b2c3d`, `the work is still uncommitted`, or `Status: dirty`
- **THEN** `keel --check` reports `keel state: failed` and names the line

#### Scenario: A line outside any task field keeps the line-wide rule
- **WHEN** a task title line or a notes section carries a context word and a hash-shaped token apart, or the word `dirty`
- **THEN** `keel --check` reports `keel state: failed` and names the line

### Requirement: A change that belongs to another worktree does not set this session's status

A change MAY declare its owner role as `owner: <role>` under the Keel-owned key of its OpenSpec change configuration. Inference MUST count a change as belonging to this worktree unless it belongs elsewhere: when it declares an owner role and this worktree is not bound to that role, or, when it declares none, when another worktree's branch has commits touching the change's directory beyond the default branch and this worktree's `HEAD` has none. Dirty state MUST NOT decide it. Inference MUST run over the changes that belong to this worktree as it would over all of them, and MUST report each change that belongs elsewhere with its status and its owner role or worktree and branch, without letting it make this session `blocked`, `ambiguous`, or `ready`. When every active change belongs elsewhere the status MUST be `idle`. Explicit selection MUST still reach a change that belongs elsewhere.

#### Scenario: Another worktree's blocked change is context, not a block
- **WHEN** worktree `review` has no change of its own and worktree `rtl` has committed a change on its branch that fails to compile
- **THEN** `keel context` in `review` reports `idle` and lists that change as blocked in worktree `rtl`
- **AND THEN** `keel context` in `rtl` still reports it `blocked`

#### Scenario: A declared owner role decides
- **WHEN** a change declares `owner: verify` and is present in two worktrees bound to `rtl` and `verify`
- **THEN** inference selects it in the `verify` worktree and lists it as belonging to `verify` in the `rtl` worktree

#### Scenario: Explicit selection reaches a change that belongs elsewhere
- **WHEN** `keel context --change` names a change that belongs to another worktree
- **THEN** Keel selects it

### Requirement: A read-only role infers nothing

`keel/config.yaml` MAY declare `read_only_roles:`, a list of chat role names whose sessions own no change. When this worktree's bound role is listed, `keel context` without explicit selection or a HANDOFF MUST report `idle` with one reason naming the role, MUST NOT list candidates, and MUST carry a `readOnly` field naming the role; the session-start and post-compaction note MUST report that no change is selected for a read-only session instead of asking to select an owner. An entry that is not a role name MUST be reported and ignored. Explicit selection and HANDOFF MUST keep their precedence.

#### Scenario: A review session is quiet
- **WHEN** `read_only_roles:` lists `review`, the worktree is bound to `review`, and two active changes exist
- **THEN** `keel context` reports `idle` with the read-only reason and no candidates
- **AND THEN** the session-start note says no change is selected for the read-only session and does not ask to select an owner

#### Scenario: Explicit selection still works in a read-only session
- **WHEN** a read-only session runs `keel context --change <c>`
- **THEN** Keel selects `<c>`

### Requirement: An idle result points at the issues the branch was working on

When `keel context` reports `idle`, it MUST carry a `recent` field listing up to five issue numbers that this branch's commits beyond the default branch reference as `#<n>`, newest commit first and without repeats, together with the range read. It MUST derive them from Git alone, MUST NOT add them to the result's reasons or select anything from them, and MUST omit the field when there is no default branch, the branch adds no commit, or no commit references an issue. The SessionStart and compaction projection MUST print the list on one line marked as a pointer.

#### Scenario: An idle branch names its recent issues
- **WHEN** a worktree's branch has commits beyond `main` mentioning `#162`, then `#182`, then `#162` again, and no change is active
- **THEN** `keel context --json` reports `idle` with `recent.issues` `[162, 182]` and its reasons unchanged
- **AND THEN** the session projection prints them as recently referenced

#### Scenario: Nothing to point at adds nothing
- **WHEN** the session is on the default branch, or its commits reference no issue
- **THEN** the result has no `recent` field and the projection no such line

### Requirement: The bootstrap states what memory may hold and when it is rechecked
The installed bootstrap block MUST tell the session three things about memory:
- write to memory only what the next session would get wrong without it and the repository cannot answer, and never a one-off slip;
- keep one fact per entry;
- recheck memory after a fix, at a release, and at a shift change.

The block MUST stay within its documented byte budget, and Keel MUST NOT read or write the host's memory.

#### Scenario: A fresh install carries the memory rule
- **WHEN** `keel --install` runs in an empty repository
- **THEN** its `AGENTS.md` managed block says memory holds only what the repository cannot answer, and names a recheck at a shift change, within the bootstrap byte budget

### Requirement: The HANDOFF format is documented without a skill

`keel --help` MUST state the HANDOFF format: YAML front matter with `schema: keel-handoff/v1`, `owner`, `action` naming one of `discuss`, `author`, `task-start`, `task-complete`, or `change-close`, and `reason`, and no other field. `README.md` and `README.zh-CN.md` MUST state the same fields and actions.

#### Scenario: Help names the fields and the actions
- **WHEN** `keel --help` runs
- **THEN** its output names `keel-handoff/v1`, `owner`, `action`, `reason`, and each of `discuss`, `author`, `task-start`, `task-complete`, and `change-close`

### Requirement: Context warns when work exists only on this machine

By default, `keel context` MUST add one warning, read from local refs without touching the network, when the repository holds a local-only branch, a worktree with uncommitted or unpushed work, or a stash, as `keel sync status` defines them. It MUST give the count of each kind and name `keel sync status`, MUST add nothing when there is none or when the repository has no remote, and MUST change neither `status`, the selection nor `nextAction`. The SessionStart projection MUST defer this repository-wide scan. The existing current-worktree uncommitted-paths warning is unchanged.

#### Scenario: A stash and a local-only branch are warned about

- **WHEN** the repository has one stash entry and one branch with no remote counterpart, and `keel context` runs normally
- **THEN** a warning counts one local-only branch and one stash and names `keel sync status`, and the JSON `status` and `nextAction` equal those of the same repository without them

#### Scenario: A clean repository or one with no remote adds nothing

- **WHEN** nothing is local-only, or the repository has no remote
- **THEN** `keel context` prints no sync warning

#### Scenario: Startup defers local-only inventory without changing selection

- **WHEN** the SessionStart projection requests context from a checkout with local-only work
- **THEN** Core keeps the same task context and leaves the repository-wide count to the explicit commands

### Requirement: Context sends the session to the lock before a task

Where `sync: lock: true` is declared and `keel context` would report `task-start` or `task-complete` next while the branch's last fetched lock is not held live by this device, it MUST report `nextAction` `shift-resume` with `keel shift resume` when the lock is released or expired by this worktree's role, else `lock-acquire` with `keel lock acquire --branch <b>`, naming the holder in the reasons. It MUST keep `status` and the selection.

#### Scenario: A branch held elsewhere sends the session to acquire
- **WHEN** context would be `ready` with `task-start`, and the fetched lock of the branch is held live by another device
- **THEN** `nextAction.kind` is `lock-acquire` with `keel lock acquire --branch feat`, the reasons name the holder, and `status` and the selection are unchanged

#### Scenario: A released lock of this role sends the session to resume
- **WHEN** the lock was released by this worktree's role on another device
- **THEN** `nextAction.kind` is `shift-resume` with `keel shift resume`

#### Scenario: A device that holds the lock is not redirected
- **WHEN** this device holds a live lock
- **THEN** `nextAction` is what it is without the declaration

### Requirement: Managed host bindings do not select continuity authority

Codex managed-role bindings in the chat store MUST describe only local endpoint, worktree, thread and delivery lifecycle state. They MUST NOT select an OpenSpec owner, grant task authority, or replace keel context. Starting a role MUST NOT adopt an unrelated desktop chat.

#### Scenario: An addressed record wakes a managed role
- **WHEN** Keel drains a waking unread record for an owned Codex role
- **THEN** the work input retains the chat data-only warning and requests repository authority inspection before acting
- **AND THEN** the binding does not select or authorize an OpenSpec task
