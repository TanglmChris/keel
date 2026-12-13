## Purpose

Define Keel's lightweight expectation-to-slice-to-evidence gates for task execution alignment.
## Requirements
### Requirement: Keel defines critical expectations as execution authority

Keel MUST treat documented critical expectations as the authority for task execution alignment. A critical expectation is a documented statement that affects completion definition or execution boundaries.

#### Scenario: Critical expectations are durable
- **WHEN** an expectation affects completion definition or execution boundaries
- **THEN** Keel guidance requires it to be captured in OpenSpec artifacts, Keel protocol text, task evidence, or an explicit durable follow-up owner
- **AND THEN** Keel guidance does not require future agents to reconstruct that expectation from chat history

#### Scenario: Non-critical discussion does not become tracked state
- **WHEN** a discussion contains examples, undecided ideas, style preferences, or unaccepted agent proposals
- **THEN** Keel guidance does not require those items to be tracked as critical expectations unless they are accepted into durable artifacts

### Requirement: Task Authoring Gate covers critical expectations

Keel MUST define a Task Authoring Gate that checks whether critical expectations relevant to the change are covered by executable slices, deferred to durable owners, or explicitly discarded with rationale.

#### Scenario: Task authoring covers expectations
- **WHEN** tasks are authored for a Keel change
- **THEN** Keel guidance requires each relevant critical expectation to be covered by at least one task slice, deferred to a durable follow-up owner, or discarded with an explicit reason
- **AND THEN** the gate remains focused on expectation coverage rather than general code quality

#### Scenario: Complex changes may use an expectation map
- **WHEN** a change has enough critical expectations that lightweight references become ambiguous
- **THEN** Keel guidance allows the change to add an explicit Expectation Map or expectation IDs
- **AND THEN** Keel guidance does not require expectation IDs for ordinary changes

#### Scenario: Authoring gate covers hidden-knowledge assumptions
- **WHEN** authoring grill or a domain lens identifies accepted hidden-knowledge assumptions
- **THEN** Keel guidance treats those assumptions as critical expectations when they affect completion definition or execution boundaries
- **AND THEN** tasks must cover, defer, or discard them before the relevant slice can be selected

### Requirement: Slice Start Gate blocks incomplete current execution contracts
Keel MUST block implementation of the current selected slice or explicitly authorized contiguous slice group until the compiled capsule resolves a complete executable task contract. Compact source tasks MAY inherit versioned defaults and Acceptance from referenced OpenSpec authority; fields need not be duplicated literally when the capsule resolves them without guessing.

#### Scenario: Selected slice has executable capsule
- **WHEN** an agent selects a current slice for implementation
- **THEN** Keel requires its `Covers` entries to resolve the source expectations and observable Acceptance
- **AND THEN** the compiled capsule contains Read, Touch, mode, verification strategy and checks, Stop or Autonomy boundary, ownership, and applicable coupling fields sufficient to execute without guessing

#### Scenario: Authoring coverage is checked at start
- **WHEN** a relevant critical expectation is not covered by an executable slice, durably deferred, or explicitly discarded with rationale
- **THEN** capsule compilation and `task-start` fail
- **AND THEN** implementation returns to OpenSpec authoring before product writes

#### Scenario: Incomplete selected slice hard-stops
- **WHEN** the selected current slice has an unresolved or ambiguous Covers reference, missing mode-specific scope, unsupported verification strategy, missing check, or incomplete stop/coupling authority
- **THEN** Keel requires the agent to stop before implementation and repair the OpenSpec task contract

#### Scenario: Future slices may stay rough
- **WHEN** a task file contains future or non-current slices
- **THEN** Keel allows those slices to remain non-executable drafts
- **AND THEN** Keel prohibits selecting those rough slices, projecting them into a native goal, or marking them complete

### Requirement: Completion Gate closes expectation evidence

Keel MUST define a Completion Gate that prevents completion claims until each critical expectation related to the completed work is verified, deferred to a durable owner, or explicitly discarded with rationale.

#### Scenario: Completed work has evidence closure
- **WHEN** an agent reports a task slice or task group complete
- **THEN** Keel guidance requires each related critical expectation to have behavior evidence, a durable follow-up owner, or an explicit discard reason
- **AND THEN** Keel guidance requires completion reporting to preserve unresolved follow-ups outside `keel/HANDOFF.md`

#### Scenario: Missing closure blocks completion
- **WHEN** a related critical expectation lacks evidence, durable owner, or discard rationale
- **THEN** Keel guidance prevents the agent from claiming completion until the expectation is closed or the task contract is updated

### Requirement: Keel keeps expectation gates lightweight

Keel MUST limit expectation gates to execution alignment checks and MUST NOT turn them into broad code quality review.

#### Scenario: Gates check alignment only
- **WHEN** Keel guidance describes Task Authoring, Slice Start, or Completion gates
- **THEN** the gate checks expectation coverage, executable task contracts, or evidence closure
- **AND THEN** the gate does not claim to replace tests, code review, `review-checklist`, or implementation quality judgment

### Requirement: Critical statements carry minimal provenance

Keel MUST distinguish critical accepted decisions, verified facts, assumptions, and unresolved questions inside existing OpenSpec sections without requiring a separate knowledge ledger.

#### Scenario: Critical statements use stable kind identifiers
- **WHEN** a statement affects scope, Acceptance, completion, or execution boundaries
- **THEN** it may use `D<n>`, `F<n>`, `A<n>`, or `Q<n>` according to its kind
- **AND THEN** it records a basis
- **AND THEN** assumptions and unresolved questions record a resolution gate or owner

#### Scenario: Tasks reference relevant provenance
- **WHEN** a critical decision, fact, assumption, or question affects an executable task
- **THEN** the task Covers field references its identifier
- **AND THEN** an implementation task does not proceed through an unresolved question that lacks authorized fallback

#### Scenario: Ordinary narrative remains lightweight
- **WHEN** background text does not affect completion or execution boundaries
- **THEN** Keel does not require a provenance identifier for that text

### Requirement: Unresolved critical-statement Covers references distinguish missing from unparsed
Keel MUST report a `D<n>`/`F<n>`/`A<n>`/`Q<n>` Covers reference that fails to resolve against `design.md` as missing when the identifier is textually absent from the file, and as unparsed — naming the accepted line shapes — when the identifier is present in the file but in none of them.

#### Scenario: Identifier absent from design.md is reported as missing
- **WHEN** a task's Covers references a critical-statement identifier that does not appear anywhere in the change's `design.md`
- **THEN** `keel gate task-start` fails with a message reporting the identifier as missing

#### Scenario: Identifier present but mis-shaped is reported as unparsed
- **WHEN** a task's Covers references a critical-statement identifier that appears in `design.md` but in none of the accepted line shapes (for example, in a heading, followed by a colon instead of a dash, or mentioned mid-line)
- **THEN** `keel gate task-start` fails with a message reporting the identifier as unparsed and naming the accepted line shapes

#### Scenario: A correctly-shaped identifier still resolves
- **WHEN** a task's Covers references a critical-statement identifier whose `design.md` line matches exactly one accepted shape
- **THEN** `keel gate task-start` resolves the reference as authority

### Requirement: Critical-statement lines are accepted in the shapes authors write
Keel MUST resolve a `design.md` critical-statement line whose identifier opens the line bare, wrapped in balanced `**`, after a CommonMark list bullet (`-`, `*`, or `+`), or both, followed by a dash and the statement. Keel MUST still fail a reference matching more than one line — in any mix of accepted shapes — as duplicated rather than picking one.

#### Scenario: A bulleted critical statement resolves
- **WHEN** a task's Covers references an identifier whose `design.md` line reads `- D2 — statement`
- **THEN** `keel gate task-start` resolves the reference as authority with the statement text

#### Scenario: A bold critical statement resolves
- **WHEN** a task's Covers references an identifier whose `design.md` line reads `**D2** — statement`
- **THEN** `keel gate task-start` resolves the reference as authority with the statement text

#### Scenario: A bulleted bold critical statement resolves
- **WHEN** a task's Covers references an identifier whose `design.md` line reads `- **D2** — statement`
- **THEN** `keel gate task-start` resolves the reference as authority with the statement text

#### Scenario: A bare critical statement still resolves
- **WHEN** a task's Covers references an identifier whose `design.md` line reads `D2 — statement`
- **THEN** `keel gate task-start` resolves the reference as authority, unchanged from before the shapes widened

#### Scenario: The same identifier in two shapes is duplicated
- **WHEN** a task's Covers references an identifier that matches two `design.md` lines, one bare and one bulleted or bold
- **THEN** `keel gate task-start` fails the reference as duplicated

### Requirement: Completion evidence includes semantic Review

Keel task Evidence MUST record the current agent's minimal semantic completion Review without creating a separate review artifact.

#### Scenario: Review records required judgments
- **WHEN** a task is ready for completion
- **THEN** its Evidence records Review `Status`, `Acceptance check`, `Scope check`, and `Findings`
- **AND THEN** the Review remains in the task's durable owner

#### Scenario: Report is not hidden gate state
- **WHEN** an agent produces the user-facing task Report
- **THEN** the Report summarizes delivery
- **AND THEN** required gate state remains in task Evidence rather than only in chat output

### Requirement: HANDOFF remains pointer-only

Keel MUST treat `keel/HANDOFF.md` as an optional override pointer and MUST NOT use it as the durable owner for expectation state, slice progress, evidence details, or a conversation summary.

#### Scenario: Cross-session continuation normally uses computed context
- **WHEN** Keel can uniquely derive the current owner and next action from explicit input or OpenSpec
- **THEN** continuation does not require `keel/HANDOFF.md`
- **AND THEN** detailed expectation state, slice progress, and evidence remain in OpenSpec artifacts

#### Scenario: Ambiguous continuation may use an override pointer
- **WHEN** human intent cannot be inferred uniquely
- **THEN** a versioned HANDOFF may point to the relevant OpenSpec owner and action with a concise reason
- **AND THEN** the full recovery context remains in design, specs, tasks, or archive evidence

### Requirement: Compact tasks do not duplicate accepted expectations
Keel MUST keep accepted observable behavior in OpenSpec specs or identified critical statements and MUST allow a task to reference that authority rather than restating it. A task-specific Acceptance clause is permitted only for a slice boundary or observable outcome not already expressed by the referenced authority.

#### Scenario: Covers is sufficient
- **WHEN** referenced scenarios fully define the slice's observable outcomes
- **THEN** the compact task omits duplicated Acceptance prose
- **AND THEN** the capsule records the resolved outcomes and provenance

#### Scenario: Task-specific delta is needed
- **WHEN** the slice narrows an authorized scenario or requires an additional observable completion boundary
- **THEN** the task records only that Acceptance delta
- **AND THEN** the capsule combines it with, but does not replace, the referenced authority

### Requirement: Verification strategy is selected during task authoring

Before execution the author MUST explicitly select the least-cost strategy sufficient to falsify Acceptance. The executor MAY choose test order for ordinary new features under `behavior`. User, domain and task-specific obligations take precedence regardless of model or tier. Any justified departure from required test-first practice MUST be recorded and authorized.

#### Scenario: Ordinary new public behavior
- **WHEN** adding a routine feature with independently observable acceptance and no stricter requirement
- **THEN** the author may choose behavior or vertical-tdd and name the public check and observable outcome
- **AND** behavior permits implementation and tests in either order

#### Scenario: New deterministic behavior uses vertical TDD
- **WHEN** a task adds independently testable deterministic behavior and vertical-tdd is selected or required
- **THEN** the executor takes one public behavior check red then green at a time and records both results

#### Scenario: Bug uses regression-first
- **WHEN** repairing an observable defect
- **THEN** reproduce the defect through the public interface and prove the fix with the same check under regression-first

#### Scenario: Special obligations survive
- **WHEN** work involves hardware, safety, permissions, equivalence, a mandatory sequence or other expressly constrained verification
- **THEN** authoring and Review preserve all applicable domain checks and stop on attempted substitution with behavior

#### Scenario: Alternative evidence is justified
- **WHEN** strict red-green would add no meaningful proof for documentation, diagnosis, configuration, generated snapshots or an expensive interactive surface
- **THEN** choose the applicable characterization, rendered-behavior, snapshot-characterization or evidence-first strategy
- **AND** retain required reasons and observable proof, with no downgrade to build success

### Requirement: Task Authoring Gate consumes aligned expectations
Before an affected task can become executable, Keel MUST require every material expectation discovered by quick/deep alignment to be accepted into durable authority, verified as a fact, assigned to a durable owner, or explicitly discarded with rationale.

#### Scenario: Aligned scenario becomes a slice
- **WHEN** alignment accepts an observable positive, negative, edge, or failure behavior
- **THEN** a spec scenario owns it and an applicable task Covers that authority
- **AND THEN** verification names evidence capable of proving it

#### Scenario: Non-goal is protected
- **WHEN** alignment accepts a non-goal or forbidden side effect that constrains execution
- **THEN** design/spec/task authority records it as a scope or stop boundary
- **AND THEN** task-start does not permit a slice whose capsule contradicts it

#### Scenario: Deferred expectation has an owner
- **WHEN** a material expectation is intentionally out of scope for the current change
- **THEN** it names a durable OpenSpec/archive owner and rationale
- **AND THEN** HANDOFF or chat memory is not accepted as that owner

### Requirement: Alignment is semantic and gates remain structural
Keel's deterministic gates MUST validate the durable shape and references created by alignment but MUST NOT claim to infer unstated user intent or replace current-agent semantic review.

#### Scenario: Structural alignment shape is missing
- **WHEN** an affected task references an unresolved Q, missing scenario, unowned material expectation, or absent observable verification boundary
- **THEN** deterministic authoring/start gates block the task

#### Scenario: User intent sufficiency is judged
- **WHEN** all required alignment references are structurally present
- **THEN** the current agent still judges whether they faithfully reflect user intent and repository facts
- **AND THEN** that judgment is recorded in authoring/task Review rather than hidden Core state

### Requirement: Gate-validated forms are expressed in the author-facing surface

Every form that a completion or close gate hard-validates MUST be expressed in
the author-facing surface an author reads — the `keel-spec-driven` tasks template
and the `tasks` artifact authoring instruction — not only in the validators. An
author who follows the shipped template and instruction MUST NOT hit an avoidable
completion or close hard-stop over a form the surface never described.

#### Scenario: Accepted Review Status tokens are documented for authors

- **WHEN** an author consults the `keel-spec-driven` tasks template or its `tasks` artifact instruction
- **THEN** the accepted Review `Status` tokens are enumerated there, including `done`
- **AND THEN** the author can record a passing Status without reading gate source

#### Scenario: Accepted Findings forms are documented for authors

- **WHEN** an author consults the tasks template or the `tasks` artifact instruction
- **THEN** the accepted Findings forms are enumerated: `none`, or a recorded finding carrying a durable owner — a `discard reason:`/`discard rationale:` prefix, a `keel/archive/…` path, an existing `openspec/changes/…` artifact, or any other repo-relative path that exists
- **AND THEN** the surface states that an observation worth recording must take one of these owned forms rather than a bare note, so it does not fail `finding-owner`

#### Scenario: Expectation Coverage section ships in the template

- **WHEN** an author starts a change from the `keel-spec-driven` tasks template
- **THEN** the template already contains a `## Expectation Coverage` section carrying a `- None.` default and an `- E<n>: … Covered by: <task ids>` example
- **AND THEN** the `tasks` artifact instruction requires and formats that section so `change-close` finds it rather than the author discovering the requirement only at close

### Requirement: Task Authoring Gate covers statements the change invalidates

Before any task can run, its change MUST declare invalidations in tasks.md. Each entry names the stale statement with a searchable quotation, its location, and a closure: named tasks in this change, a durable owner, or a reason for discard. Entries may wrap; parse each as a whole without reading past its bounds. Allow a single-line declaration for no invalidations. Keel checks shape; semantic review judges the phrase and any update.

#### Scenario: A change with no declaration cannot start its tasks
- **WHEN** `keel gate task-start` runs for a change whose tasks.md has no invalidation section
- **THEN** the gate fails with a problem naming the missing section and the closure forms it accepts
- **AND THEN** no guard manifest and no contract anchor are written

#### Scenario: Declaring nothing is a legitimate answer
- **WHEN** a change's invalidation section states that nothing is invalidated
- **THEN** the Task Authoring Gate accepts it and the change's tasks become executable
- **AND THEN** no further entry is demanded of that change

#### Scenario: A location without a symptom phrase is refused
- **WHEN** an invalidation entry names only files or paths and carries no searchable symptom phrase
- **THEN** the gate fails with a problem stating that the entry needs the wording a reader would search for
- **AND THEN** the diagnostic identifies which entry is incomplete

#### Scenario: A phrase that wraps across lines is a phrase
- **WHEN** an invalidation entry's quoted phrase begins on one line and ends on another
- **THEN** the Task Authoring Gate accepts the entry
- **AND THEN** an entry that carries no quotation anywhere in its body is still refused

#### Scenario: An entry must close
- **WHEN** an invalidation entry carries neither tasks that update it, nor a durable owner, nor a discard reason
- **THEN** the gate fails with a problem naming that entry as unclosed
- **AND THEN** the accepted closure forms are stated in the diagnostic

#### Scenario: Declared updates land in Touch before implementation
- **WHEN** an invalidation entry names tasks of this change as its updater
- **THEN** the declaration exists while tasks are being authored, so the affected paths can be declared in those tasks' Touch from the start
- **AND THEN** discovering the documentation surface does not require reauthorizing a capsule mid-task

#### Scenario: The declaration is not task authority
- **WHEN** the invalidation section changes
- **THEN** no task capsule fingerprint changes, because the section lives outside every task body
- **AND THEN** the section is not read as Acceptance, Touch, or verification authority

### Requirement: A durable owner may be any file the repository keeps, and a refusal names what it accepts

Review Findings, Expectation Coverage and Invalidates MUST share closure vocabulary. Accept a tracker reference by shape and an existing repo-relative path, including files in a different live change. Refuse missing paths, keel/HANDOFF.md, and references inside the selected change. Keel MUST explain each refusal and the accepted forms.

#### Scenario: A repo ledger is a legitimate owner

- **WHEN** an entry closes with a `Durable owner:` naming a repo-relative file that exists
- **THEN** the gate accepts it
- **AND THEN** the same path is accepted whether it closes an invalidation, an expectation, or a review finding

#### Scenario: An owner that does not exist is refused

- **WHEN** a `Durable owner:` names a repo-relative path with no file behind it
- **THEN** the gate refuses the entry and says the path does not exist
- **AND THEN** the refusal is distinguishable from an entry that named no owner at all

#### Scenario: The pointer override is still not an owner

- **WHEN** a `Durable owner:` names `keel/HANDOFF.md`
- **THEN** the gate refuses it even though the file exists
- **AND THEN** the refusal states that this file is a pointer override rather than a durable owner

#### Scenario: A pointer into the change's own directory is not an owner

- **WHEN** a `Durable owner:` names a path inside the selected change's own directory, such as its `design.md`
- **THEN** the gate refuses it even though the file exists
- **AND THEN** the refusal states that the directory moves when the change is archived, and names the forms that survive it
- **AND THEN** the same path is refused whether it closes an invalidation, an expectation, or a review finding

#### Scenario: Resolution evidence inside the change's own directory is refused too

- **WHEN** a `Resolved here:` names a path inside the selected change's own directory
- **THEN** the gate refuses it for the same reason

#### Scenario: A different live change is still a legitimate owner

- **WHEN** a `Durable owner:` names a path inside a live change directory that is not the selected change's
- **THEN** the gate accepts it

#### Scenario: A refusal states the accepted forms

- **WHEN** a gate refuses an entry for lacking a closure or a valid owner
- **THEN** the diagnostic names the forms it accepts, including the existing-path form
- **AND THEN** the diagnostic says a path is checked for existence when cited and not re-checked afterwards, and that a tracker reference is accepted on shape because gates never fetch it
- **AND THEN** the author does not have to discover the boundary by trying candidates

#### Scenario: Owner and resolution paths survive archive

- **WHEN** a durable owner or Resolved here path is within the selected change
- **THEN** refuse it and explain that archiving moves that directory

#### Scenario: Refusals state the limits of each check

- **WHEN** an owner or closure is refused
- **THEN** explain that paths are checked for existence at citation, with no later recheck, and tracker references are checked locally by shape without network access

### Requirement: Shipped version markers agree with the package version

A release MUST check that every shipped version marker agrees with the package, including npm metadata, native manifests, protocol, bootstrap, build, installer, validator, and OpenSpec overlays. Derive the checked markers from the shipped repository instead of a fixed list. Every release bump MUST refresh overlay markers across all initialized targets.

#### Scenario: Every shipped marker matches the package version

- **WHEN** the repository's shipped version markers are inspected at any commit
- **THEN** each one reports the package version
- **AND THEN** a marker left behind fails the check and is named with its path

#### Scenario: The release bump reaches every target

- **WHEN** the version is bumped for a release
- **THEN** the overlay markers of every initialized target are refreshed together
- **AND THEN** no target's markers depend on a separate manual step

#### Scenario: The marker list is derived, not fixed

- **WHEN** a new shipped surface carrying a version marker is added
- **THEN** the check covers it without being edited
- **AND THEN** the invariant cannot be satisfied by a list that stopped tracking reality

### Requirement: Semantic review checks the content a gate can only shape-check

Where a deterministic gate validates the form of a reference or a message but cannot reach its
content, the semantic review layer MUST make that check, and Keel MUST NOT move it into a gate.

A durable owner declared as a URL MUST already carry the content it claims to hold at the moment it
is cited. A failure message MUST name the actual cause of the failure it reports.

#### Scenario: A URL owner is checked for content at citation time

- **WHEN** an entry closes with a `Durable owner:` naming an absolute URL
- **THEN** semantic review confirms the referenced location already carries the content the entry claims it holds
- **AND THEN** an empty or absent target returns the work to create that content before the reference stands, rather than deferring the check to archive

#### Scenario: A failure message is checked against its actual cause

- **WHEN** one condition guards two distinct failure modes and reports a single message
- **THEN** semantic review requires the condition to be split so each failure reports its own cause
- **AND THEN** a message naming a cause that is not the cause is treated as a defect, because it sends a reader to a place with no problem in it

#### Scenario: Neither check migrates into a deterministic gate

- **WHEN** a change proposes to enforce either check in `task-start`, `task-complete`, or `change-close`
- **THEN** it is refused
- **AND THEN** the reason is that fetching a reference would make a gate non-local and non-offline, and judging whether a message misleads would require a model — the properties gates exist to avoid depending on

#### Scenario: Neither check judges quality

- **WHEN** semantic review evaluates a rationale it cannot assess, or wording it would have phrased differently
- **THEN** the checks concern only whether the content is present and whether the stated cause is the real one
- **AND THEN** no review outcome claims Keel judged the reasoning

### Requirement: A coverage claim is compared against the capsule it names

At change-close, compare every F, D, A, or Q identifier in a Covered by entry to the named tasks' Covers. Refuse uncovered identifiers, naming the entry, identifier, and where it is covered or that no task covers it. An entry without identifiers MUST pass unchanged. For any nonempty section report compared and unreferenced counts, including zero unreferenced. Review decides evidence sufficiency.

#### Scenario: A coverage claim names a task that does not cover the identifier

- **WHEN** an entry cites `F4` and is covered by a task whose `Covers:` does not name `F4`, while another task of the change does
- **THEN** `change-close` fails, naming the entry, `F4`, and the task that covers it

#### Scenario: A coverage claim names an identifier no task covers

- **WHEN** an entry cites an identifier that no task of the change names in its `Covers:`
- **THEN** `change-close` fails, naming the entry, the identifier, and that no task of this change covers it

#### Scenario: A coverage claim that agrees with its capsule passes

- **WHEN** an entry cites identifiers and every one of them appears in the `Covers:` of a task the entry names
- **THEN** the comparison raises no problem

#### Scenario: An entry citing no identifier is not refused

- **WHEN** an entry closes with `Covered by:` and cites no critical-statement identifier
- **THEN** the comparison raises no problem for it

#### Scenario: The close reports how much of the section it compared

- **WHEN** `change-close` evaluates a section declaring at least one entry
- **THEN** it reports the number of `Covered by:` entries it compared and the number it did not, whatever those numbers are

### Requirement: A disposition marker is recognized only where it opens its clause

A Findings marker MUST open its clause: start of value, line break or sentence-ending punctuation, optionally followed by a list bullet. Ignore mid-sentence markers. Detection and evidence capture MUST share this rule. Refuse a finding left without a disposition and explain the clause-opening requirement.

#### Scenario: A negated mention is not a disposition
- **WHEN** a `Findings` entry says a finding is *not* resolved here and closes with a durable owner
- **THEN** the negated phrase is not read as a resolution claim, and no resolution evidence is
  demanded of the word following it
- **AND THEN** the durable owner is accepted, so the entry completes

#### Scenario: A marker opening a clause still parses
- **WHEN** a marker is preceded by the start of the value, a line break in wrapped prose, or
  sentence-ending punctuation
- **THEN** it is read as a disposition exactly as before
- **AND THEN** its evidence is held to the same requirements

#### Scenario: A marker that opens no clause is refused, not ignored
- **WHEN** a `Findings` entry's only marker is preceded by a word
- **THEN** the entry is refused for carrying no disposition
- **AND THEN** the diagnostic names the requirement that a marker open its clause

#### Scenario: A disposition written as a sub-list item parses
- **WHEN** `Findings` is followed by a sub-list item `Resolved here: M1` naming a check this task declares, or `Resolved here:` naming a repo path that exists
- **THEN** the entry completes exactly as the same text on the label's line does
- **AND THEN** a sub-list `Resolved here:` naming an undeclared check is refused for that check, and a sub-list `Not resolved here:` is still not a resolution claim

### Requirement: A critical statement's owned extent is structural

Keel MUST resolve an accepted critical-statement opener together with its following indented continuation and nested list-item lines. The extent MUST end before a peer list item, a blank-line-separated paragraph at the opener's level, or a Markdown heading. Keel MUST preserve the existing accepted opener shapes and MUST continue to report a colon-shaped opener as unparsed rather than silently adding syntax.

#### Scenario: A nested bullet belongs to its decision
- **WHEN** `design.md` has `- D1 — decision` followed by a deeper-indented bullet
- **THEN** a task citing `D1` receives both lines as normalized authority text

#### Scenario: A following peer decision is separate
- **WHEN** `design.md` has `- D1 — first` followed by `- D2 — second` at the same indentation
- **THEN** a task citing only `D1` does not include `D2` in its authority text

#### Scenario: A colon-shaped opener remains a diagnosed authoring error
- **WHEN** `design.md` has `- D1: statement` and a task cites `D1`
- **THEN** `task-start` reports `D1` as unparsed and names the accepted dash shape

### Requirement: An owned extent follows Markdown nesting

Keel MUST treat a `#` line nested at or beyond the opener's list-item content column as owned content rather than a closing heading, and MUST treat an unindented line that directly continues the opener's paragraph as owned. A line that opens another critical statement (`D<n>`, `F<n>`, `A<n>`, or `Q<n>` followed by a dash, bare or bold) MUST end the extent even without a bullet or a blank line.

#### Scenario: A nested `#` line does not cut the decision short
- **WHEN** a cited `- D1 — decision` has a nested detail containing an indented `#` line followed by another nested bullet
- **THEN** editing that later nested bullet moves the task fingerprint

#### Scenario: A lazy continuation belongs to its decision
- **WHEN** `D1 — decision` is followed directly, with no blank line, by an unindented line that continues the sentence
- **THEN** editing that line moves the task fingerprint

#### Scenario: An adjacent unbulleted opener is a peer
- **WHEN** `D1 — first` is followed directly by `**D2** — second` with no bullet and no blank line
- **THEN** editing `D2` does not move the fingerprint of a task citing only `D1`

### Requirement: The review checklist does not restate mechanical refusals

`review-checklist` MUST NOT direct the agent to confirm evidence shape that `keel gate task-complete` already refuses on its own — a missing or drifted Contract anchor, or missing `.red`/`.green` Evidence for a red-green check — and MUST keep the judgments the gate cannot make, including that an evidence-first task names its observable proof and that behavior checks prove Acceptance.

#### Scenario: The checklist names only what the gate cannot judge
- **WHEN** a reader opens `review-checklist`'s Deterministic gate check, in source and in the shipped copy
- **THEN** it does not instruct confirming the Contract line's fingerprint or the presence of `.red`/`.green` Evidence
- **AND THEN** it still states that evidence-first tasks name their observable proof and that behavioral checks must prove Acceptance through the public interface
