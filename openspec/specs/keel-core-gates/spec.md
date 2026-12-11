## Purpose

Define Keel's shared deterministic task and change gates and their boundary with agent-owned semantic review.
## Requirements
### Requirement: Keel Core owns deterministic gate logic

Keel MUST implement task and change gate policy once in a shared Core. Target hooks, commands, and plugins MUST consume the Core result and MUST NOT maintain independent OpenSpec parsers or completion rules.

#### Scenario: Target automation calls shared Core
- **WHEN** a target-native hook invokes a Keel task or close gate
- **THEN** the hook consumes the shared Core result
- **AND THEN** the hook contains only target event mapping and result presentation or blocking behavior

#### Scenario: Manual execution uses the same gate
- **WHEN** a target lacks reliable native automation
- **THEN** the explicit Keel command runs the same Core gate used by automated adapters

### Requirement: Keel exposes three gate stages

Keel MUST expose `task-start`, `task-complete`, and `change-close` stages with explicit change/task selection or conservative unique inference.

#### Scenario: Task-start validates executable structure
- **WHEN** `task-start` evaluates a selected task
- **THEN** it checks Covers, Read, Touch, Acceptance, Commands, mode, Stop or Autonomy boundaries, and any required Coupled Iteration Contract
- **AND THEN** a structurally incomplete task does not pass

#### Scenario: Task-complete validates durable completion evidence
- **WHEN** `task-complete` evaluates a selected task or authorized contiguous task group
- **THEN** it checks every required command label has concrete Evidence
- **AND THEN** it checks Review status and blocker or finding ownership

#### Scenario: Change-close validates closure
- **WHEN** `change-close` evaluates sync or archive readiness
- **THEN** it checks expectation closure, task completion consistency, Review evidence, unresolved follow-up ownership, and action-specific prerequisites
- **AND THEN** missing closure does not pass

### Requirement: Semantic judgment remains agent-owned

Keel MUST NOT claim that deterministic gate structure proves product intent, behavioral test sufficiency, design quality, or risk completeness. Required semantic conclusions MUST be recorded by the current agent in task Review evidence. Wherever a durable follow-up owner is required, the accepted forms MUST include an external tracker reference alongside the repository-local forms.

#### Scenario: Completion Review is required
- **WHEN** a task is presented to `task-complete`
- **THEN** its Evidence contains Review `Status`, `Acceptance check`, `Scope check`, and `Findings`
- **AND THEN** a missing or non-passing required Review produces `needs-review`

#### Scenario: Findings require durable ownership
- **WHEN** Review identifies an unresolved finding
- **THEN** `task-complete` requires a durable OpenSpec task, new change, archive-evidence owner, absolute `http` or `https` tracker reference, or explicit discard rationale
- **AND THEN** `keel/HANDOFF.md` is not accepted as that owner

#### Scenario: An external tracker owns a finding without a local proxy file
- **WHEN** a Review `Findings` value or an `## Expectation Coverage` `Durable owner:` entry names an absolute `http` or `https` reference
- **THEN** the gate accepts it as a durable owner without requiring a repository-local file written only to satisfy the shape
- **AND THEN** both checks accept the tracker form, and every form either check accepted before is still accepted

#### Scenario: Gate does not reinterpret acceptance
- **WHEN** command Evidence and Review are present
- **THEN** Core validates their required shape and references
- **AND THEN** Core does not replace `review-checklist` by independently judging whether the command proves Acceptance

### Requirement: Dirty-worktree attribution is conservative

Task-complete MUST attribute dirty paths only from a trustworthy base. An explicit base takes precedence over the recorded start snapshot. Compare content for paths already dirty, exempting only unchanged ones. Attribute both rename endpoints. Without either base, leave scope attribution to semantic Review evidence.

#### Scenario: Dirty worktree without base or record needs review
- **WHEN** task completion runs in a dirty worktree with no explicit trustworthy base and no recorded task-start dirty set
- **THEN** Keel exposes the dirty state as a warning or `needs-review`
- **AND THEN** it does not fail solely because unrelated dirty paths exist
- **AND THEN** it does not claim those paths belong to the task

#### Scenario: A write outside Touch is refused without the caller asking
- **WHEN** a task records its dirty-path set at task start, a path outside its Touch becomes dirty afterwards, and task completion runs with no explicit base
- **THEN** completion fails naming that path as outside Touch
- **AND THEN** the refusal does not require the caller to have supplied a comparison base

#### Scenario: A path already dirty at task start is not attributed
- **WHEN** a path outside Touch was already dirty when the task started and its content at completion still matches the content recorded then
- **THEN** completion does not attribute it to the selected task

#### Scenario: A path already dirty at task start whose content changed is attributed
- **WHEN** a path outside Touch was already dirty when the task started, and its content at completion no longer matches the content recorded then
- **THEN** completion attributes it to the selected task as outside Touch
- **AND THEN** this holds regardless of whether the path is currently dirty for the same reason it was dirty at task start or a different one — only the content comparison decides

#### Scenario: An explicit base takes precedence over the recorded set
- **WHEN** task completion runs with an explicit trustworthy base and a recorded task-start dirty set both available
- **THEN** the comparison answers against the supplied base
- **AND THEN** a path changed since that base but already dirty at task start is still attributed

#### Scenario: The unattributed-dirty warning keeps naming its paths
- **WHEN** completion reports dirty paths it did not attribute to the selected task
- **THEN** it names those paths rather than only counting them
- **AND THEN** a rename's two endpoints both appear, so the warning remains usable as the only surface that shows what the worktree parser produced

#### Scenario: Explicit base enables path comparison
- **WHEN** the caller supplies a valid comparison base
- **THEN** Keel may compare changed paths to Touch
- **AND THEN** paths outside Touch produce a deterministic scope failure

#### Scenario: Nested paths match double-star Touch globs
- **WHEN** the caller supplies a valid comparison base and the task Touch list contains a `**` glob entry
- **THEN** changed paths nested arbitrarily deep under the glob's base directory are attributed inside Touch
- **AND THEN** the comparison does not report a false `outside-touch` scope failure for those paths

#### Scenario: The gate's own guard manifest is never outside Touch
- **WHEN** the caller supplies a valid comparison base and the disposable guard manifest `keel/guard.json` is present as a changed or dirty path
- **THEN** the comparison does not attribute the manifest as an outside-Touch scope failure and completion needs no prior `keel guard clear`
- **AND THEN** every other path outside Touch still produces a deterministic scope failure

#### Scenario: The selected change's authoring artifacts are never outside Touch
- **WHEN** the caller supplies a valid comparison base and changed paths exist under the selected change's own `openspec/changes/<change>/` directory
- **THEN** the comparison does not attribute those authoring artifacts as outside-Touch scope failures
- **AND THEN** paths under other changes' directories, the archive tree, `openspec/specs/`, and `openspec/schemas/` still produce deterministic scope failures when outside Touch

#### Scenario: A completed task's uncommitted work is not the next task's scope failure
- **WHEN** the caller supplies a valid comparison base and a changed path outside the selected task's Touch is declared in the Touch of another task of the same change that is checked complete
- **THEN** the comparison does not attribute that path to the selected task
- **AND THEN** it reports the exclusion, naming the path and the completed task that declares it, because a base comparison cannot establish which task wrote the path

#### Scenario: An unfinished task's Touch grants nothing
- **WHEN** a changed path outside the selected task's Touch is declared only by a task of the same change that is not checked complete, or by no task at all
- **THEN** the path still produces a deterministic `outside-touch` scope failure
- **AND THEN** a task whose Touch is `none` contributes no path claims

#### Scenario: A rename within Touch attributes to both endpoints
- **WHEN** the caller supplies a valid comparison base and a tracked file is renamed so the worktree reports one `old -> new` entry whose old and new paths are both listed in Touch
- **THEN** the comparison attributes the old and new paths independently, each inside Touch
- **AND THEN** it does not report a false `outside-touch` scope failure for the combined rename entry

#### Scenario: Keel stores no baseline
- **WHEN** `task-start` completes
- **THEN** Keel does not persist a diff snapshot or an execution baseline for later completion
- **AND THEN** the one hash set it does persist is the per-path content signature this same requirement's dirty-at-task-start exemption depends on, scoped to that attribution and nothing broader

#### Scenario: Git status failure stops baseline recording
- **WHEN** a guarded task-start or explicit guard start cannot run Git status or Git returns a failure in an existing worktree
- **THEN** the command reports `git-status-unavailable` and retains the prior manifest and anchor bytes

#### Scenario: Git status failure stops scope completion
- **WHEN** the task has a recorded dirty set or an explicit base and worktree status becomes unavailable
- **THEN** task-complete fails naming the unavailable Git evidence and retains the task record

#### Scenario: Guard enforcement in a directory without Git attribution
- **WHEN** a guard starts in an ordinary directory without Git metadata
- **THEN** it records its Touch rules without a dirty baseline

#### Scenario: Scope attribution preserves its documented exemptions

- **WHEN** a known comparison attributes changed paths
- **THEN** ignore the disposable keel/guard.json and the selected change’s own record directory as outside-Touch failures. Exclude paths in a completed sibling task’s Touch and report that exclusion. Refuse attributed paths outside the selected task’s Touch.

#### Scenario: Unavailable Git evidence cannot be recorded as clean

- **WHEN** Git status fails while starting or completing a selected task
- **THEN** a guard requesting a Git baseline refuses without replacing the existing manifest or anchor. Completion reports git-status-unavailable when a base or snapshot was declared. Without either, report failure without claiming cleanliness. A non-Git directory may enforce Touch without Git attribution.

### Requirement: All gate stages consume one normalized task contract
Keel Core MUST parse and compile a selected task once through the shared task-capsule module. `context`, `task-start`, `task-complete`, `change-close`, projection, adapters, and validators MUST consume that normalized result and MUST NOT derive independent field defaults or task completion rules.

#### Scenario: Parser behavior is shared
- **WHEN** the same task is evaluated by context, a gate, or a target projection
- **THEN** every consumer receives the same capsule schema, diagnostics, resolved authority, and fingerprint
- **AND THEN** a fixture cannot pass one consumer because another consumer reparsed the Markdown differently

#### Scenario: Invalid contract blocks every consumer
- **WHEN** capsule compilation returns a structural diagnostic
- **THEN** `task-start` fails and projection is blocked
- **AND THEN** context reports the task as blocked rather than presenting a partially executable next action

### Requirement: Task-start validates executable semantics and labels
`task-start` MUST validate supported mode values, mode-specific Touch behavior, resolvable Covers authority, verification strategy, unique contiguous `M<n>` labels, command-to-evidence expectations, stop/autonomy boundaries, and conditional coupling fields.

#### Scenario: Unsupported mode fails
- **WHEN** a selected task declares a mode outside implementation, diagnose-only, or plan-first
- **THEN** `task-start` fails with the invalid value and supported set

#### Scenario: Command labels are malformed or disconnected
- **WHEN** verification labels are duplicated, non-contiguous, not `M<n>`, missing a check, or cannot map to required evidence
- **THEN** `task-start` fails before implementation

#### Scenario: Diagnose-only none is valid
- **WHEN** a diagnose-only task compiles with `Touch: none`
- **THEN** `task-start` accepts the no-write scope
- **AND THEN** its capsule prohibits product writes

### Requirement: Gate results expose capsule and fingerprint evidence

The versioned task-start result MUST expose the capsule schema, normalized capsule, fingerprint and diagnostics. With explicit --record and a passing compile, replace only the selected Contract anchor and add required missing Evidence slots in canonical order. Refuse without writing if the task cannot compile apart from missing slots. Report the action, warn on stale evidence after a changed anchor and report recorded versus current status at later task gates.

#### Scenario: Passing start exposes recording data
- **WHEN** `task-start` passes
- **THEN** its JSON includes `keel-task-capsule/v1`, the fingerprint algorithm and value, and the complete normalized contract
- **AND THEN** human-readable output identifies the fingerprint without dumping unnecessary capsule detail

#### Scenario: Explicit record replaces only the Contract anchor
- **WHEN** `task-start` passes with `--record` and the selected task's Evidence contains the line `- Contract: pending`
- **THEN** the gate replaces exactly that line with the compiled `keel-task-capsule/v1` fingerprint line consumed by the existing anchor read path, and reports the outcome as `recorded`
- **AND THEN** no other line of `tasks.md` changes, and the recompiled fingerprint is unchanged so any active guard stays valid

#### Scenario: Reauthorization replaces a recorded anchor and warns
- **WHEN** `--record` is passed and the selected task's `- Contract:` line already carries a fingerprint that differs from the freshly compiled one
- **THEN** the gate replaces that line with the new fingerprint line, reports the outcome as `rerecorded`, and carries the replaced value in the result
- **AND THEN** it warns that the previous contract's execution evidence is stale, naming the previous fingerprint, and no other line of `tasks.md` changes

#### Scenario: Re-recording an unchanged contract writes nothing
- **WHEN** `--record` is passed and the selected task's `- Contract:` line already carries exactly the freshly compiled fingerprint line
- **THEN** the gate reports the outcome as `unchanged` and leaves `tasks.md` byte-identical
- **AND THEN** it emits no stale-evidence warning, because the contract did not move

#### Scenario: Record without a Contract anchor refuses
- **WHEN** `--record` is passed for a task that has no `- Contract:` Evidence line and also declares no `Strategy:` in its Verify
- **THEN** `task-start` fails with the strategy diagnostic rather than filling slots around an authoring error
- **AND THEN** it writes nothing, not even the guard manifest, and behavior without `--record` remains byte-identical to the pre-flag gate

#### Scenario: Record fills a task's missing record slots
- **WHEN** `--record` is passed for a valid `vertical-tdd` task with checks `M1` and `M2 (regression)` whose Evidence is absent
- **THEN** the gate adds an Evidence block with the recorded Contract line, `M1`, `M1.red`, `M1.green`, `M2`, a pending Review with its four fields, `Blocker: none`, and `Reauthorizations: none`, and reports the outcome as `recorded`
- **AND THEN** no line outside that task's Evidence changes, and running the same command again leaves `tasks.md` byte-identical

#### Scenario: Record keeps what the author already wrote
- **WHEN** `--record` is passed and the task's Evidence already carries a concrete `M1` result but no `M1.red`
- **THEN** the gate adds only the missing slots and leaves the `M1` line unchanged

#### Scenario: Record places added slots in template order
- **WHEN** `--record` is passed for a valid `vertical-tdd` task whose Evidence already holds `Contract: pending`, `Blocker: none`, and `Reauthorizations: none`, in that order
- **THEN** the Evidence comes out as the Contract line, each check's `M<n>`, `.red`, `.green`, and `.detects` slots, the Review block, `Blocker: none`, and `Reauthorizations: none`, in that order
- **AND THEN** when the Evidence already holds a concrete `M1` line followed by `Review`, the added `M1.red` and `M1.green` come directly after that `M1` line

#### Scenario: Without record, missing slots are named with the fix
- **WHEN** `task-start` runs without `--record` for a task lacking an `M<n>` Evidence line
- **THEN** it fails with `evidence-label-mismatch`, and the message names `--record` as the way to add the missing slots

#### Scenario: Completion sees contract drift
- **WHEN** the recorded start fingerprint differs from fresh compilation
- **THEN** `task-complete` fails with both values and the authority areas that changed when they can be determined deterministically
- **AND THEN** it does not accept otherwise complete Evidence

#### Scenario: Gates remain read-only
- **WHEN** a gate returns a capsule, fingerprint, or drift result
- **THEN** it stays read-only toward task authority: it does not clear evidence, repair the task, or accept new authority, and it does not write the start anchor unless the caller explicitly passed `--record`
- **AND THEN** the disposable guard manifest and the explicit `--record` anchor replacement, each written only by a passing `task-start`, are the only artifacts any gate may write

#### Scenario: Recording adds only implied slots to the selected evidence block

- **WHEN** a passing task-start --record finds an incomplete Evidence block
- **THEN** insert Contract, bare M<n>, required red and green except for tagged regressions, detects for checks with Detects, Review Status/Acceptance check/Scope check/Findings, Blocker and Reauthorizations where missing. Use pending except for defaults of none. Insert each near its predecessor in the declared order or first if none exists. Preserve old lines except for the Contract anchor and leave every other task and field untouched.

### Requirement: task-start refuses an undeclared strategy and an unjustified evidence-first

Task-start MUST refuse a Verify declaration without a strategy, naming the accepted strategies. Evidence-first always requires a concrete Reason beside Strategy. Compile it into Verify rather than recognizing it as a check. The gate checks shape and Review judges substance. No mode, tag or other field exempts it.

#### Scenario: A task names no strategy

- **WHEN** `task-start` compiles a task that declares `Verify` or `Commands` but no strategy
- **THEN** it returns `fail` and names the supported strategies
- **AND THEN** it does not report the task as using `evidence-first`

#### Scenario: An evidence-first task states no reason

- **WHEN** `task-start` compiles a task declaring `evidence-first` with no reason, or with a placeholder reason
- **THEN** it returns `fail` and names the reason as what is missing

#### Scenario: An evidence-first task states its reason

- **WHEN** an `evidence-first` task declares a concrete reason beside its strategy
- **THEN** `task-start` passes and the compiled capsule carries the reason in its verification block
- **AND THEN** the reason is not parsed as a check and takes no `M<n>` Evidence label

#### Scenario: A red-green task needs no reason

- **WHEN** a task declares vertical-tdd, regression-first, characterization, snapshot-characterization, or rendered-behavior
- **THEN** `task-start` does not require a reason

### Requirement: A quoted disposition marker is not a disposition

Ignore every inline-code disposition marker when reading Review Findings. A quoted marker MUST leave real dispositions unchanged and alone cannot produce a resolution with unusable evidence. A genuine rejection for unusable resolution evidence MUST report the value read.

#### Scenario: A finding discusses the marker and owns its finding

- **WHEN** a Findings block names a disposition marker inside inline code and records a genuine `Durable owner:` reference
- **THEN** `task-complete` accepts the block
- **AND THEN** it reports no resolution-evidence problem

#### Scenario: A quoted marker does not eclipse a real one

- **WHEN** a Findings block names a disposition marker inside inline code and also records a real resolution naming a check the task declares
- **THEN** `task-complete` accepts the block

#### Scenario: A block whose only marker is quoted has no disposition

- **WHEN** a Findings block's only disposition marker is inside inline code
- **THEN** `task-complete` refuses it as carrying no disposition
- **AND THEN** it does not refuse it as a resolution whose evidence is unusable

#### Scenario: The refusal names what was read

- **WHEN** a resolution's evidence is neither a declared check nor a path that exists
- **THEN** the refusal names the text Keel read as that evidence

### Requirement: A reference is judged against what the task declares

When Keel judges a reference to an `M<n>` check, it MUST resolve the declared set from the
verification form the task itself declares. Keel MUST NOT report a reference as naming an
undeclared check because the task's contract did not compile.

A problem with one check's declaration MUST be reported as that problem alone.

#### Scenario: A malformed check does not disown its own references

- **WHEN** a task's `M<n>` declaration carries an unfilled slot and its Findings resolves a finding to that same `M<n>`
- **THEN** the gate reports the unfilled slot
- **AND THEN** it does not report the reference as naming a check the task does not declare

### Requirement: task-start states the red-green obligation

When a task declares a strategy requiring red-green execution, `keel gate task-start` MUST report
which of its checks will require `.red` and `.green` Evidence at completion, and which are exempt.

This MUST be a warning: `task-start` MUST NOT refuse a task for an obligation that belongs to
completion, and what completion requires MUST NOT change.

#### Scenario: The obligation is stated when the contract is accepted

- **WHEN** `task-start` accepts a task whose strategy requires red-green execution
- **THEN** it warns which checks will owe `.red` and `.green` Evidence
- **AND THEN** the task still passes

#### Scenario: A strategy without red-green says nothing

- **WHEN** `task-start` accepts a task whose strategy does not require red-green execution
- **THEN** it reports no red-green obligation

### Requirement: A shared explanation is printed once

When several gate problems share one rule explanation, the rendered text MUST print each problem
and MUST print each distinct explanation once rather than once per problem.

The machine-readable result MUST carry the explanation with every problem it belongs to.

#### Scenario: One explanation, several violations

- **WHEN** a gate reports several problems that share a rule explanation
- **THEN** the rendered text contains that explanation exactly once
- **AND THEN** each problem's own text still names the item it is about

#### Scenario: The JSON result is not deduplicated

- **WHEN** the same gate runs with `--json`
- **THEN** every problem carries its own explanation

### Requirement: A re-record may carry what the author declares survived it

Task-start --record MUST accept declared retained evidence only for checks in the compiled contract whose assertions the author says survived. Report declared unaffected checks separately from stale checks after a changed fingerprint. Keel does not verify an author’s declaration and completion requirements still apply.

#### Scenario: The warning names only what is still stale

- **WHEN** a re-record lands a different fingerprint and the author declares two of three checks unaffected
- **THEN** the report names the remaining check as stale
- **AND THEN** it names the declared checks and attributes the narrowing to the declaration

#### Scenario: The blanket warning names the declaration that narrows it

- **WHEN** a re-record lands a different fingerprint and no declaration is given
- **THEN** the report names `--keep-evidence`, states that it applies to a check whose assertion did not move, and states that the reason belongs in `Reauthorizations`
- **AND THEN** it names no check as unaffected

#### Scenario: The narrowed warning does not repeat the suggestion

- **WHEN** a re-record lands a different fingerprint and a declaration is given
- **THEN** the report does not suggest the declaration its reader just used

#### Scenario: A declaration names a check that does not exist

- **WHEN** a declaration names something the compiled contract does not declare as a check
- **THEN** `task-start` refuses it

#### Scenario: A declaration without a re-record is refused

- **WHEN** a declaration is given without a re-record
- **THEN** `task-start` refuses it

#### Scenario: Completion is unchanged

- **WHEN** a task completes after a declaration was made
- **THEN** every `M<n>` still requires its own Evidence, red-green still applies, and the semantic Review still runs

#### Scenario: A compiler-only re-record keeps the evidence, verified

- **WHEN** a task's drift is diagnosed as a compiler change and `task-start --record` re-records it with no declaration
- **THEN** the report says the evidence stands, names the recording commit and both Keel versions, and names no check as stale

#### Scenario: Re-record explains unchanged evidence only where appropriate

- **WHEN** a different fingerprint is recorded
- **THEN** without a declaration name the option for an unchanged assertion and require the reason in Reauthorizations. Do not guess which checks survived. If diagnosed as a compiler change, name the verified commit, say the evidence stands and report no stale checks. With a declaration, omit the invitation to use it. Reject a declaration outside --record or for nonexistent checks.

### Requirement: Completion evidence follows verification strategy
`task-complete` MUST validate that every required `M<n>` label has concrete strategy-appropriate Evidence and that the existing semantic Review covers the resolved Acceptance and Touch scope.

#### Scenario: TDD evidence is incomplete
- **WHEN** a red-green strategy requires `M1.red` and `M1.green` but one is absent, pending, or non-concrete
- **THEN** `task-complete` does not pass

#### Scenario: Evidence-first task is complete
- **WHEN** every evidence-first check has concrete observable evidence and semantic Review is pass
- **THEN** structural completion may pass without invented red-green records

### Requirement: Gate execution is deterministic and write-bounded

Core gates MUST run without model calls or network. With sync: lock: true, only task-start and change-close may make one read-only git ls-remote for the current branch and lock. A passing task-start on Claude may write the disposable guard unless --no-guard. Explicit --record may write the selected Evidence anchor as specified. Task-complete, change-close, fail and needs-review write no project state. Return pass, fail or needs-review in one versioned result.

#### Scenario: Passing gate is process success
- **WHEN** every deterministic requirement for a gate is satisfied
- **THEN** gate status is `pass`
- **AND THEN** the command exits successfully

#### Scenario: Policy non-pass is distinguishable
- **WHEN** a gate detects a contract failure or required semantic review is absent
- **THEN** status is `fail` or `needs-review`
- **AND THEN** the process result is nonzero and distinguishable from an operational error

#### Scenario: Gate does not mutate evidence
- **WHEN** a gate evaluates task or change state
- **THEN** it does not mark tasks complete, write Review evidence, update HANDOFF, or repair artifacts
- **AND THEN** the guard manifest and the explicit `--record` Contract-anchor replacement, each written only by a passing `task-start`, are the sole exceptions to gate write-freedom

#### Scenario: Without the declaration no gate touches the network
- **WHEN** a repository declares no `sync:` and runs `task-start` and `change-close` with its remote unreachable
- **THEN** both return the verdict they return with no remote at all, and neither runs `ls-remote`

### Requirement: Accepted Review Status vocabulary is single-sourced and includes `done`

Keel MUST define the accepted Review `Status` vocabulary once as a single shared
constant consumed by both the completion gate and the context "already reviewed"
probe, and that vocabulary MUST include `done` alongside the existing passing
tokens. The two consumers MUST NOT maintain independent copies of the accepted
set.

#### Scenario: Gate and context share one accepted set

- **WHEN** the completion gate and the context already-reviewed probe each evaluate a Review `Status`
- **THEN** both derive the accepted set from the same shared constant
- **AND THEN** a `Status` token accepted by one is accepted by the other

#### Scenario: `done` completes on the Status axis

- **WHEN** a task presented to `task-complete` records Review `Status: done` with otherwise complete evidence
- **THEN** the gate treats the Review as passing on the Status axis
- **AND THEN** completion is not blocked solely because the token is `done` rather than `pass`

### Requirement: Gate rejections for validated forms name the field and accepted forms

When a completion or close gate rejects a hard-validated form — the Review
`Status` vocabulary, the Findings ownership shape, or the `## Expectation
Coverage` section — the resulting error MUST name the failing field or section
and MUST show the accepted forms or a minimal format sample, so an author can
repair from the message without reading validator source.

#### Scenario: Status rejection names the field and lists accepted tokens

- **WHEN** `task-complete` produces `semantic-review` because the Review `Status` is outside the accepted set
- **THEN** the error names the `Status` field and lists the accepted tokens, including `done`

#### Scenario: Findings rejection shows the accepted ownership forms

- **WHEN** `task-complete` produces `finding-owner` because a non-`none` Findings value has no durable owner
- **THEN** the error names the `Findings` field and shows the accepted forms: a `discard reason:`/`discard rationale:` prefix, a `keel/archive/…` path, an existing `openspec/changes/<change>/…` artifact, any other repo-relative path that exists, or an absolute `http`/`https` tracker reference
- **AND THEN** the error states that `keel/HANDOFF.md` is not an accepted owner

#### Scenario: Expectation Coverage rejection carries a format sample

- **WHEN** `change-close` produces `expectation-coverage` because the section is missing or declares no `E<n>` closure
- **THEN** the error names the `## Expectation Coverage` section and carries a minimal `- E<n>: … Covered by: <task ids>` format sample

### Requirement: The tasks template emits a record-compatible Contract anchor

The shipped `keel-spec-driven` tasks template MUST emit the Contract evidence
anchor as the literal line `- Contract: pending`, so that `keel gate task-start
--record` can anchor a freshly-scaffolded task without manual editing. Validation
MUST enforce that the template's anchor stays in this record-compatible form.

#### Scenario: Fresh scaffold is record-able

- **WHEN** a task is scaffolded from the shipped tasks template and `task-start` passes with `--record`
- **THEN** the gate finds the literal `- Contract: pending` anchor and replaces it with the compiled fingerprint line
- **AND THEN** no manual editing of the anchor is required first

#### Scenario: Template anchor form is validated

- **WHEN** validation inspects the shipped tasks template
- **THEN** it requires the Contract anchor to be the literal `- Contract: pending`
- **AND THEN** it does not require a descriptive suffix that the `--record` matcher would reject

### Requirement: A contract anchor is reverifiable while its change is live

Keel MUST state that contract fingerprints can be recompiled and compared at resume, projection and completion while a change is live. Once archived the anchor becomes historical and Keel MUST NOT claim the archived task recompiles to the recorded digest.

#### Scenario: A live anchor recompiles to its recorded value

- **WHEN** a task of an active change is recompiled at resume, projection, or completion
- **THEN** its fingerprint equals the value recorded in its Evidence `Contract` line unless the contract genuinely changed
- **AND THEN** a difference is contract drift and hard-stops

#### Scenario: An archived anchor is a record, not an assertion

- **WHEN** a task under `openspec/changes/archive/` is recompiled
- **THEN** the difference from its recorded anchor is expected, because the change directory it names has been renamed
- **AND THEN** the documented guarantee does not claim otherwise, so the difference is not read as drift

### Requirement: task-complete infers only a task that has started
When no task is named explicitly, `task-complete` MUST NOT infer a task whose Evidence `Contract` anchor holds no compiled fingerprint. It MUST refuse with a selection diagnostic that names the task it would have inferred, the most recently checked task, and the explicit selection flag. `task-start` MUST keep the first-unchecked default, because a task that has not started is the task it selects.

#### Scenario: The inferred task has never started
- **WHEN** `task-complete` runs without an explicit task and the first unchecked task records no fingerprint in its Evidence `Contract` anchor
- **THEN** the gate refuses on selection rather than reporting that task's readiness problems
- **AND THEN** the diagnostic names the inferred task, the most recently checked task, and the explicit selection flag

#### Scenario: The inferred task has recorded its start fingerprint
- **WHEN** `task-complete` runs without an explicit task and the first unchecked task records a compiled fingerprint in its Evidence `Contract` anchor
- **THEN** the gate evaluates that task's completion evidence as before

#### Scenario: An explicitly named task is never second-guessed
- **WHEN** `task-complete` runs with an explicit task selection
- **THEN** the selection diagnostic does not apply and the named task is evaluated

### Requirement: Completion requires a recorded start fingerprint
`task-complete` MUST refuse a task whose Evidence `Contract` anchor holds no compiled fingerprint, whether that task was named explicitly or inferred, and MUST name the command that records one. A task that recorded no anchor has no drift detection, so completion MUST NOT report it as gated. `task-start` MUST NOT require an anchor, because it runs before one can exist.

#### Scenario: A named task with no recorded anchor is refused
- **WHEN** `task-complete` evaluates an explicitly named task whose `Contract` anchor holds no compiled fingerprint
- **THEN** the gate does not pass
- **AND THEN** the diagnostic names the anchor and the command that records it

#### Scenario: A recorded anchor is compared, not counted
- **WHEN** `task-complete` evaluates a task whose `Contract` anchor holds a compiled fingerprint
- **THEN** the anchor is compared against the recompiled fingerprint, and a difference fails the gate
- **AND THEN** the presence of a well-formed digest is not by itself sufficient to satisfy the anchor requirement

#### Scenario: task-start does not require an anchor
- **WHEN** `task-start` evaluates a task whose `Contract` anchor holds no compiled fingerprint
- **THEN** the missing anchor is not reported as a problem

### Requirement: A recorded anchor is compared against the recompiled fingerprint

Task-complete MUST recompile the selected capsule and fail when its fingerprint differs from the recorded Contract anchor. Report both values and the reauthorization command and its unchanged-check declaration. Old evidence is stale except for diagnosed compiler changes, where it stands. An optional schema prefix does not control matching.

#### Scenario: A contract edited after recording is refused
- **WHEN** a task's Touch, Verify, Covers, or a boundary is changed after its anchor was recorded, and `task-complete` evaluates it
- **THEN** the gate fails with a contract-drift diagnostic
- **AND THEN** the diagnostic names both the recorded and the recompiled fingerprint, names the reauthorization command, and states that evidence recorded under the previous contract is stale

#### Scenario: The drift refusal names the declaration its own command accepts
- **WHEN** a contract-drift diagnostic names `keel gate task-start --record`
- **THEN** it also names `--keep-evidence` and the condition under which it applies

#### Scenario: An anchor holding a foreign fingerprint is refused
- **WHEN** the recorded anchor is a well-formed digest that the task's own capsule does not compile to
- **THEN** the gate fails rather than accepting the anchor on its shape

### Requirement: change-close compares the anchor of every checked task

Change-close MUST recompile each checked task and compare its anchor. A missing or different anchor fails except for diagnosed standing-authorization drift, where it passes and warns with the task name. Identify the task and give a remedy other than completing it again.

#### Scenario: Drift introduced after completion is caught at the close
- **WHEN** every task is checked, a task's contract is then edited without reauthorizing, and `change-close` runs
- **THEN** the gate fails and names the task whose anchor no longer matches

#### Scenario: A checked task with no anchor fails the close
- **WHEN** a checked task's Evidence `Contract` anchor holds no compiled fingerprint and `change-close` runs
- **THEN** the gate fails rather than closing a change whose completion cannot be verified
- **AND THEN** the diagnostic does not tell the reader to complete a task that is already complete

#### Scenario: An unchanged change closes as before
- **WHEN** every checked task's anchor matches its recompiled fingerprint
- **THEN** the anchor comparison contributes no problem

#### Scenario: A standing-authorization change does not drift a completed task

- **WHEN** a checked task inherits the standing authorization, its anchor and sources were committed, `keel/config.yaml` then replaces `push:main` with `push-protected:main`, and `change-close` runs
- **THEN** the gate passes and warns naming the task and the standing authorization
- **AND THEN** `task-complete` on an unchecked task inheriting the same change still fails with contract drift

### Requirement: Drift names its cause when Git ties the anchor to a commit

Task-start --record MUST append (keel <version>) to the anchor and readers still accept anchors without it. On drift, gates and context look for the newest commit containing the task’s recorded digest and compile its sources with the current compiler. Git or compile errors leave the cause unspecified. Diagnosed compiler drift still fails and names task-start --record.

#### Scenario: A compiler change is named as one
- **WHEN** a task's committed sources compile to today's fingerprint, its anchor holds another digest, and the anchor names `keel 5.0.0`
- **THEN** `task-complete` fails with contract drift naming a compiler change, the recording commit, `5.0.0`, and the running version, and says no `--keep-evidence` is needed

#### Scenario: An edit is named by the field it changed
- **WHEN** a task's anchor was recorded and committed, and its Touch is then edited
- **THEN** `task-complete` fails with contract drift naming `touch` and the recording commit

#### Scenario: An anchor no commit explains claims nothing
- **WHEN** a task's anchor holds a digest its committed sources do not compile to, and names the running Keel version
- **THEN** `task-complete` fails with contract drift that names no cause and no changed field

#### Scenario: Historical compilation distinguishes contract and compiler changes

- **WHEN** Git finds the anchor and the current compiler can compile that commit
- **THEN** if the digest matches the old anchor, name the commit and changed fields. If the commit compiles to today’s digest and the anchor names a different Keel version, name a compiler change, the commit and both versions and state that --keep-evidence is unnecessary. Otherwise report drift without attributing a cause.

### Requirement: Git path output is read in a form that carries no escaping

Keel MUST read changed and dirty paths from Git in NUL-separated form, so that no path it compares against Touch has been quoted or escaped. Keel MUST NOT rewrite backslashes in Git path output: Git emits forward slashes on every platform, and rewriting them corrupts any escape sequence that reaches the reader.

A path a task declares in Touch MUST be attributed to Touch whatever characters it contains, including non-ASCII characters, spaces, quotes, and backslashes.

#### Scenario: A non-ASCII path in Touch is not an outside-Touch failure
- **WHEN** a task declares a path containing non-ASCII characters in Touch and that file is the only change
- **THEN** `task-complete` attributes it inside Touch
- **AND THEN** no `outside-touch` problem names an escaped or partially decoded form of the path

#### Scenario: Spaces and quotes survive the read
- **WHEN** changed paths contain spaces, double quotes, or backslashes
- **THEN** each is compared against Touch as the filesystem spells it
- **AND THEN** the comparison does not depend on which Git subcommand reported the path

#### Scenario: A rename reports both endpoints undamaged
- **WHEN** a rename is reported whose endpoints contain characters Git would otherwise escape
- **THEN** both endpoints are attributed independently
- **AND THEN** neither endpoint is dropped or merged into the other

### Requirement: A finding resolved in its own task is recorded as resolved

Task-complete MUST accept Resolved here for work fixed in the selected task, with an existing repo-relative path or its M<n> label. Reject a marker without evidence, HTTP(S) as resolution evidence, and keel/HANDOFF.md as any disposition owner. Preserve prior forms and require durable ownership for unresolved work needing follow-up. The finding-owner diagnostic puts its Durable owner path instruction before the list of accepted forms.

#### Scenario: A finding fixed in the task passes without a discard reason
- **WHEN** Review `Findings` records a finding as resolved in this task and names an `M<n>` check of the same task as the evidence
- **THEN** `task-complete` accepts it without requiring a durable owner or a discard reason
- **AND THEN** the same text with no evidence named is refused

#### Scenario: Resolution evidence may be a path that exists
- **WHEN** a resolved finding names a repo-relative path as its evidence
- **THEN** the gate accepts it when that path exists and refuses it by name when it does not
- **AND THEN** an `http` or `https` reference is refused as resolution evidence while remaining accepted as a durable owner

#### Scenario: The accepted-forms diagnostic names all three dispositions
- **WHEN** `task-complete` produces `finding-owner` for a Findings value carrying no recognized disposition
- **THEN** the message names the resolved-here form and its evidence requirement alongside the durable-owner and discard forms
- **AND THEN** it still directs a path to be named after `Durable owner:` so it reads as the owner rather than a file the finding mentions

#### Scenario: The actionable instruction leads the diagnostic
- **WHEN** `task-complete` produces `finding-owner` for a Findings value carrying no recognized disposition
- **THEN** the sentence directing a path to be named after `Durable owner:` appears before the sentence naming the `Resolved here:` form
- **AND THEN** the three disposition forms named in the prior scenario are unchanged in content, only in position relative to the instruction

### Requirement: Two tasks shaped like one behavior are named at task-start

For a red-green task, task-start MUST warn if a sibling task has identical Touch and name that sibling. Keep gate status and exit code unchanged. Review asks the same question at completion, when evidence can show whether the split is vertical.

#### Scenario: An identical Touch set under a red-green strategy is named
- **WHEN** `task-start` selects a task whose Touch set matches another task in the same change and whose strategy is red-green
- **THEN** the result carries a warning naming the other task
- **AND THEN** the status is unchanged and the exit code is unchanged, so the task starts normally

#### Scenario: A differing Touch set or a non-red-green strategy is silent
- **WHEN** no other task in the change declares the same Touch set, or the selected task's strategy is not red-green
- **THEN** no warning about task shape is produced

### Requirement: A declared path is extracted by where it ends, not by what it is made of

Every gate reader MUST use one extractor for paths declared in Findings. Prefer a leading backticked path, including spaces, or the first valid bare run. Only if neither works may a later backticked path supply the value. Require the selected path to exist. Unrecognized and nonexistent paths have distinct diagnostics, including root filenames.

#### Scenario: A path with non-ASCII directories is accepted
- **WHEN** a `Durable owner:` names an existing file whose directory names are not ASCII
- **THEN** the gate accepts it
- **AND THEN** no problem reports a truncated prefix of that path as missing

#### Scenario: A path is not required to begin with an ASCII segment
- **WHEN** the first segment of a declared path is not ASCII
- **THEN** the path is still extracted and checked

#### Scenario: A path in a sentence without spaces ends at its punctuation
- **WHEN** a declared path is followed immediately by a CJK sentence terminator and more prose, with no whitespace between the path and the terminator
- **THEN** the extracted path is the path alone
- **AND THEN** a path whose own segments are CJK words is still extracted in full

#### Scenario: A citation does not outrank the declaration
- **WHEN** a value names a path and then, later in the same value, quotes another path in backticks
- **THEN** the gate reads the path the value opened with
- **AND THEN** the quoted path is read only when the value declares no path before it

#### Scenario: A file at the repository root is nameable
- **WHEN** a `Durable owner:` or a `Resolved here:` names an existing repository-root file such as `AGENTS.md`, with no path separator
- **THEN** the gate accepts it
- **AND THEN** the same file spelled `./AGENTS.md` is accepted as it already was

#### Scenario: A value that is not a path stays unrecognized
- **WHEN** a declared owner is a bare word such as `pending`, or a version string such as `5.44.0`
- **THEN** the gate refuses it as unrecognized rather than reporting a file that does not exist

#### Scenario: A path containing whitespace is declared in backticks
- **WHEN** a value begins with a backticked path containing a space
- **THEN** the gate reads the whole path rather than stopping at the space
- **AND THEN** a value that declares no other path still reads a backticked path written later in it

#### Scenario: A path ending a sentence is not extended by its punctuation
- **WHEN** a declared path is immediately followed by sentence punctuation, ASCII or CJK
- **THEN** the punctuation is not treated as part of the path
- **AND THEN** a repository-root file ending a sentence is still recognized as a path

#### Scenario: A path that does not exist is still refused
- **WHEN** a declared path is extracted in full and no such file exists
- **THEN** the gate refuses it and names the path it looked for
- **AND THEN** a reader that names the missing path names a repository-root name as it names one carrying a separator

#### Scenario: Bare paths preserve Unicode and sentence boundaries

- **WHEN** a Findings path is declared as a bare run
- **THEN** end the run at whitespace or punctuation that terminates a sentence in scripts without word separators. Keep ASCII punctuation inside and trim trailing ASCII and CJK punctuation before classifying. Accept any script in path segments and no character whitelist. Recognize a separator or short alphanumeric extension beginning with a letter. Reject tokens such as pending or version numbers. Report each unusable owner and name a missing filename uniformly whether or not it has a separator.

### Requirement: A gate whose contract failed to compile derives no problem from a schema fallback

For an unusable contract, task-complete MUST report its compiler diagnostics without deriving problems from a fallback schema such as Commands on v4. Preserve gate verdicts and evidence checks for the real labels in valid v3 contracts.

#### Scenario: An unusable contract reports its diagnostics alone
- **WHEN** `task-complete` runs on a compact task whose contract carries a diagnostic
- **THEN** the reported problems name the field that carries the diagnostic
- **AND THEN** no problem states that `Commands` must define at least one `M<n>`

#### Scenario: Suppression does not turn a refusal into a pass
- **WHEN** the derived verification-form problem is suppressed because the contract is unusable
- **THEN** the gate still returns `fail` on the compiler's own diagnostics

#### Scenario: A task declaring no verification form is still refused, naming the compact field
- **WHEN** `task-complete` runs on a task declaring neither `Verify` nor `Commands`
- **THEN** the gate refuses it and the refusal names `Verify` as the field to add
- **AND THEN** no problem names `Commands` as a field that must define checks

### Requirement: A Review entry is the text written under its label

Read each Review entry from its label and through its continuation lines, stopping at the next sibling with the same or shallower indentation and at the end of Review. The gate MUST preserve evidence concreteness, status vocabulary, owner forms, dispositions and diagnostic codes and wording. Verdict changes only when previously omitted text now applies.

#### Scenario: A durable owner below the first line is read
- **WHEN** a Review `Findings` wraps across several lines and names its durable owner on a line below the first
- **THEN** `task-complete` accepts the owner
- **AND THEN** the verdict is the one it returns for the identical text joined onto a single line

#### Scenario: A finding written below a none first line is not invisible
- **WHEN** a Review `Findings` reads `none` on its first line and records a finding with no disposition on a line below it
- **THEN** `task-complete` refuses it with `finding-owner`
- **AND THEN** the finding is not treated as absent because the first line said `none`

#### Scenario: A Review entry stops at its sibling
- **WHEN** a Review `Findings` wraps and another Review or Evidence entry follows it
- **THEN** the following entry's text is not read as part of `Findings`
- **AND THEN** a `Findings` that carries no disposition of its own is still refused, whatever the entries below it contain

#### Scenario: An unwrapped Review entry is unchanged
- **WHEN** every Review entry of a task occupies exactly one line
- **THEN** each entry's value, and every resulting verdict, problem code, and message, is what it was before the bound gained its continuation lines

### Requirement: A rejection becomes a Reauthorizations entry the author writes, not a gate write

Only the author MAY write Reauthorizations beside Blocker in Evidence. No gate writes it. Task-complete MUST read the whole value through the next sibling at same or shallower indentation. Absent, none or pending are allowed. Other values must be concrete, with no empty text, <slot>, TODO, TBD or PLACEHOLDER. Do not verify events or counts. A concrete log entry does not block task completion.

#### Scenario: An absent entry needs nothing
- **WHEN** a task's `Evidence` declares no `Reauthorizations` entry at all
- **THEN** `task-complete` reports no `reauthorizations-shape` problem

#### Scenario: A bare none needs nothing
- **WHEN** a task's `Evidence` reads `Reauthorizations: none`
- **THEN** `task-complete` reports no `reauthorizations-shape` problem

#### Scenario: A wrapped concrete record is accepted whole
- **WHEN** a task's `Evidence` records one or more concrete `Reauthorizations` entries, wrapped across several indented lines
- **THEN** `task-complete` reports no `reauthorizations-shape` problem
- **AND THEN** the verdict is the one it returns for the identical text joined onto a single line

#### Scenario: An unfilled slot is refused
- **WHEN** a task's `Evidence` `Reauthorizations` entry carries an unfilled `<slot>` token rather than concrete text
- **THEN** `task-complete` reports a `reauthorizations-shape` problem naming the unfilled token

#### Scenario: A concrete record does not block completion
- **WHEN** a task's `Evidence` `Reauthorizations` entry is concrete and every other required check passes
- **THEN** `task-complete` still passes, unlike a concrete `Blocker` entry

### Requirement: A change declares checks that run once for the whole change

Change Verify MAY declare Strategy and contiguous ordered C<n> checks from C1, with matched Change Evidence entries. A regression-tagged M<n> may use deferred to C<n> as its bare Evidence. Task-complete MUST resolve that reference and change-close MUST require concrete evidence for every declared C<n>. No section is mandatory if no task defers.

#### Scenario: A regression check defers to a change-level check
- **WHEN** a `(regression)`-tagged `M<n>` check's bare Evidence reads `deferred to C1` and `## Change Verify` declares `C1`
- **THEN** `task-complete` does not require `M<n>`'s own concrete result
- **AND THEN** `change-close` requires `## Change Evidence` to carry concrete evidence for `C1`

#### Scenario: Only a regression-tagged check may defer
- **WHEN** an untagged `M<n>` check's bare Evidence reads `deferred to C1`
- **THEN** `task-complete` fails, naming the check and stating that only a `(regression)`-tagged check may defer

#### Scenario: A deferred check must resolve
- **WHEN** an `M<n>` check's Evidence defers to a `C<n>` that `## Change Verify` does not declare
- **THEN** `task-complete` fails, naming the unresolved label

#### Scenario: Deferral without a Change Verify section is refused
- **WHEN** any task's Evidence defers to a `C<n>` and `tasks.md` declares no `## Change Verify` section
- **THEN** `change-close` fails, naming the missing section

#### Scenario: A change with no deferred check needs neither section
- **WHEN** no task's Evidence defers to a change-level check
- **THEN** `change-close` reports nothing about `## Change Verify` or `## Change Evidence`, whether or not either section is present

#### Scenario: Change Verify labels are contiguous and concrete
- **WHEN** `## Change Verify` declares labels that are non-contiguous, duplicated, or carries a non-concrete check
- **THEN** `change-close` fails, naming the shape problem

#### Scenario: A declared change-level check needs its own evidence even when unreferenced
- **WHEN** `## Change Verify` declares a `C<n>` that no task's Evidence defers to
- **THEN** `change-close` still requires concrete `## Change Evidence` for that `C<n>`

### Requirement: A declared failure signature is enforced against the recorded red

Task-complete MUST find each declared failure literal in that check’s .red Evidence and name the check and missing string on refusal. Checks without a signature keep normal completion. Task-start reports which red-green checks owing red declare a signature. Adequacy remains unjudged.

#### Scenario: A red that does not show the declared failure is refused

- **WHEN** a check declares a failure signature and its `.red` Evidence does not contain that string
- **THEN** `keel gate task-complete` fails
- **AND THEN** it names the check and the string that is missing

#### Scenario: A red showing the declared failure completes

- **WHEN** a check declares a failure signature and its `.red` Evidence contains that string
- **THEN** the declared signature raises no problem

#### Scenario: An undeclared check is unaffected

- **WHEN** a red-green check declares no failure signature
- **THEN** completion requires exactly the concrete `.red` and `.green` Evidence it required before

#### Scenario: The obligation names which checks declared a signature

- **WHEN** `keel gate task-start` reports the red-green obligation for a task
- **THEN** it names which of the checks owing a red declared a failure signature and which did not

### Requirement: Declared literals and recorded Evidence are compared with whitespace runs as one space

When `keel gate task-complete` checks a declared `Fails with:`, `Detects:`, or `Measured:` literal against the recorded Evidence, it MUST read every run of whitespace on both sides as one space, and MUST fold nothing else. Each refusal for a missing literal MUST state that runs of whitespace are compared as one space.

#### Scenario: A literal with aligned spaces matches the raw output
- **WHEN** a check declares `` Fails with: `FAIL  record reachable` `` with two spaces, and its `.red` Evidence quotes the raw output `FAIL  record reachable` with two spaces
- **THEN** `keel gate task-complete` raises no `red-missing-declared-failure`

#### Scenario: Different characters are still refused
- **WHEN** the same check's `.red` Evidence quotes `FAIL record unreachable`
- **THEN** `keel gate task-complete` fails with `red-missing-declared-failure`, and the message says runs of whitespace are compared as one space

### Requirement: change-close honors a declared skip of specs

`keel gate change-close` MUST NOT report `missing-delta-spec` for a change whose `.openspec.yaml` declares `skip_specs: true`, for `--action archive` and `--action sync`. A change that declares it and still carries any file under `specs/` MUST fail with a `skip-specs-with-specs` problem naming that file. A change without the declaration MUST still be required to carry a delta spec.

#### Scenario: A marked change without specs passes the delta-spec check
- **WHEN** a change declares `skip_specs: true`, has no `specs/` directory, and `change-close --action archive` runs
- **THEN** the result carries no `missing-delta-spec` problem

#### Scenario: A marked change that carries a spec fails by name
- **WHEN** a change declares `skip_specs: true` and holds `specs/demo/spec.md`
- **THEN** the result carries a `skip-specs-with-specs` problem naming `specs/demo/spec.md` and no `missing-delta-spec`

#### Scenario: An unmarked change still needs a delta spec
- **WHEN** a change has no `skip_specs` marker, or `skip_specs: false`, and no `specs/**/spec.md`
- **THEN** the result carries `missing-delta-spec`

### Requirement: Under the lock declaration, task-start requires this device's lock and pushed work

With `sync: lock: true`, `task-start` MUST fail unless one `git ls-remote` shows the branch's lock at the sha this device last pushed, that commit is `held` by this device and unexpired by its own `Expires`, and the remote's sha for the branch equals HEAD or has HEAD as an ancestor in the local objects. It MUST NOT acquire, renew or push. `task-complete` MUST be unchanged.

#### Scenario: A task starts while the device holds the lock
- **WHEN** the lock is held by this device and unexpired and the branch is pushed
- **THEN** `task-start` passes and `ls-remote` ran once

#### Scenario: A task does not start without the lock
- **WHEN** another device took the lock, or this device's lease expired, or no lock exists
- **THEN** `task-start` fails naming the state and `keel lock acquire --branch <b>`, and nothing was pushed

#### Scenario: A task does not start over unpushed commits
- **WHEN** the device holds the lock and the branch has a commit the remote lacks
- **THEN** `task-start` fails naming the commit and `git push origin <branch>`

#### Scenario: A stale tracking ref does not satisfy the gate
- **WHEN** `origin/feat` locally equals HEAD but the remote's `feat` is a commit the local objects do not contain
- **THEN** `task-start` fails naming both shas and `git fetch`

#### Scenario: An unreachable remote fails by name
- **WHEN** the remote cannot be reached while the lock is declared
- **THEN** `task-start` and `change-close` fail with `cannot verify` and git's error

#### Scenario: task-complete is unchanged
- **WHEN** the lock is declared and the task's own changes are uncommitted
- **THEN** `task-complete` returns what it returns without the declaration and runs no `ls-remote`

### Requirement: Under the lock declaration, change-close requires everything pushed

With `sync: lock: true`, `change-close` MUST apply the `task-start` conditions and in addition fail on any uncommitted or untracked path and unless the remote's sha for the branch equals HEAD. A repository with no remote MUST pass with a warning that nothing was checked. It MUST NOT write project state.

#### Scenario: change-close fails on an uncommitted path
- **WHEN** the lock is held, HEAD equals the remote's sha, and one path is uncommitted
- **THEN** `change-close` fails naming the path

#### Scenario: change-close passes when everything is pushed
- **WHEN** the lock is held, the tree is clean and HEAD equals the remote's sha
- **THEN** `change-close` passes the check
