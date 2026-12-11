## MODIFIED Requirements

### Requirement: Covers resolves durable authority and Acceptance

Resolve each Covers entry to one OpenSpec scenario or critical D/F/A statement. Derive observable Acceptance from that authority and any explicit task delta. A first segment naming an existing capability MUST NOT degrade to free text at any segment count. Name an unresolvable candidate containing the literal hierarchy separator ` / ` in its own name.

#### Scenario: Scenario reference derives Acceptance
- **WHEN** `Covers` uniquely names an OpenSpec scenario
- **THEN** the capsule includes that scenario's observable outcomes and source location
- **AND THEN** the task does not need to duplicate the same Acceptance text

#### Scenario: Critical expectation coverage is closed
- **WHEN** a relevant critical expectation affects the selected task
- **THEN** the capsule identifies its executable slice, durable deferral owner, or explicit discard rationale
- **AND THEN** compilation fails when none exists

#### Scenario: Ambiguous or missing reference fails
- **WHEN** a `Covers` reference is missing, duplicated, unresolved, or points to an unresolved Q<n> without authorized fallback
- **THEN** compilation fails with the offending reference and reason
- **AND THEN** Keel does not match a similar heading heuristically

#### Scenario: Separator collision is named
- **WHEN** a `Covers` reference cannot resolve and the target capability contains a requirement or scenario whose own name contains the ` / ` separator
- **THEN** the `unresolved-covers` diagnostic states that the name contains the separator and cannot be referenced
- **AND THEN** the author is not left to infer the cause from a reference that looks correct

#### Scenario: Over-segmented capability reference does not degrade silently
- **WHEN** a `Covers` reference carries more segments than the hierarchy allows and its first segment names a capability whose spec exists
- **THEN** it is reported as an unresolved reference rather than accepted as a free-text reference
- **AND THEN** a free-text reference whose first segment names no existing capability is still accepted unchanged

### Requirement: An unresolved reference into an existing capability names what failed

An unresolved Covers reference MUST report the failed segment. If its second segment names a scenario instead of a requirement, state the owning requirement and full corrected reference. If the capability has no spec, report that fact. Keep the failure code and never choose a near match.

#### Scenario: A Scenario offered as a Requirement is named as one
- **WHEN** a `Covers` reference's second segment names a Scenario the capability declares rather than a Requirement
- **THEN** the `unresolved-covers` diagnostic names the Requirement that Scenario sits under and states the corrected three-segment reference
- **AND THEN** the reference is still refused

#### Scenario: A name the spec does not declare is reported as read
- **WHEN** a `Covers` reference names an existing capability whose spec declares neither that Requirement nor a Scenario by that name
- **THEN** the diagnostic states that the capability's spec was read and holds no such name, and states the hierarchy
- **AND THEN** the reference is still refused

#### Scenario: A capability with no spec is distinguished from a name that is absent
- **WHEN** a `Covers` reference's first segment names a capability for which no spec exists
- **THEN** the diagnostic states that no spec declares that capability
- **AND THEN** it does not describe the remaining segments as the cause

#### Scenario: A Scenario declared under more than one Requirement offers no correction
- **WHEN** the named Scenario appears under more than one Requirement of the capability
- **THEN** the diagnostic names the Requirements it appears under
- **AND THEN** it states no single corrected reference

#### Scenario: What resolves is unchanged
- **WHEN** a `Covers` reference resolves to a Requirement or Scenario
- **THEN** it compiles to the same authority, source, and Acceptance as before
- **AND THEN** no diagnostic is added to a reference that resolves

### Requirement: Verification strategy and evidence labels are connected

A task capsule MUST declare a supported strategy and one or more unique ordered M<n> checks proving Acceptance through a public interface or authorized alternative. No strategy default applies. Evidence-first carries the author’s reason. Optional fast or full after the label records the verification layer, with full as the default. Layer tags leave red-green, required evidence and change-close rules intact.

#### Scenario: Behavioral strategy requires behavioral proof
- **WHEN** a task uses vertical-tdd, regression-first, characterization, snapshot-characterization, or rendered-behavior
- **THEN** its checks and Evidence identify the behavior exercised and the public interface used
- **AND THEN** build-only, signature-only, collection-shape-only, or self-mocked evidence does not satisfy the capsule

#### Scenario: Red and green evidence use the same check
- **WHEN** the selected strategy requires red-green execution
- **THEN** Evidence records the applicable `M<n>.red` and `M<n>.green` outcomes for the same behavior check
- **AND THEN** the task cannot complete with green-only evidence unless an explicit, authorized characterization rationale applies

#### Scenario: Evidence-first is explicit
- **WHEN** a docs, configuration, diagnosis, or other non-behavioral task cannot use a meaningful red-green loop
- **THEN** the task declares `evidence-first` and states its reason beside the strategy
- **AND THEN** the compiled capsule carries that reason, and its checks state the observable artifact or diagnosis evidence that proves Acceptance

#### Scenario: A strategy is never inherited
- **WHEN** a task declares a verification form but names no strategy
- **THEN** the capsule does not resolve one from a default
- **AND THEN** the omission is reported rather than compiled into a strategy the task did not name

#### Scenario: Checks may declare a verification layer
- **WHEN** a check is written with a `(fast)` or `(full)` tag after its `M<n>` label
- **THEN** the compiled capsule records that check's verification layer, and a check with no tag compiles as `full`
- **AND THEN** the tag does not alter the check text, its Evidence label mapping, or the red-green and change-close requirements

### Requirement: Expanded v3 tasks normalize through the same compiler

Keel MUST compile compatible expanded v3 and compact v4 through one parser and emit compact templates. V3 requires the same fields with Commands replacing Verify. Omit fields already defaulted, derived, unused or checked conditionally. Nonconcrete Verify diagnoses its own placeholder rather than switching schemas. With neither Verify nor Commands report only the missing verification declaration.

#### Scenario: Compatible expanded and compact tasks agree
- **WHEN** an expanded v3 task and compact v4 task express the same executable authority
- **THEN** they compile to equivalent capsule authority and the same fingerprint

#### Scenario: Expanded field contradicts a v4 rule
- **WHEN** an explicit legacy field conflicts with a mode rule, default, resolved scenario, verification strategy, or coupling contract
- **THEN** compilation fails with a migration diagnostic
- **AND THEN** Keel does not silently prefer either value

#### Scenario: Non-concrete Verify is reported, not silently downgraded
- **WHEN** a task declares `Verify` and the concreteness test judges it unfilled
- **THEN** the diagnostics name the matched token and state that compact detection requires a concrete `Verify`
- **AND THEN** the task is not reported as missing the expanded v3 fields it never declared

#### Scenario: A task declaring no verification form reports one problem
- **WHEN** a task declares neither `Verify` nor `Commands`
- **THEN** the diagnostics say that no verification form was declared and name `Verify` as the compact field to add
- **AND THEN** the diagnostics do not list the expanded v3 fields the task never declared

#### Scenario: A defaulted or derived field is not required
- **WHEN** an expanded v3 task omits a field whose value the compiler supplies from a documented default, derives from other authority, or consumes nowhere
- **THEN** the task is not reported as missing that field
- **AND THEN** a field owned by the coupling contract is reported only when `Coupling: required`

#### Scenario: Documented patterns in inline code are concrete
- **WHEN** a field's text carries unfilled-token forms only inside inline code spans, such as a filename pattern or prose naming the token forms themselves
- **THEN** the concreteness test judges the field filled
- **AND THEN** the same token form written outside inline code is still judged unfilled
- **AND THEN** a field whose entire text is one inline code span is not judged empty by the stripping

### Requirement: A regression check declares itself and is exempt from red-green

A regression-tagged M<n> MUST provide its bare evidence and is exempt from red and green slots. Red-green strategies retain at least one untagged check. Compile the tag into the capsule and fingerprint. Untagged checks compile as before.

#### Scenario: A regression guard stands as its own check

- **WHEN** a task under a red-green strategy declares a check tagged `(regression)` alongside an untagged behavior check
- **THEN** completion requires `.red` and `.green` only for the untagged check
- **AND THEN** the tagged check still fails completion if its bare-label Evidence is missing

#### Scenario: A red-green strategy cannot be emptied out

- **WHEN** every check in a task under a red-green strategy is tagged `(regression)`
- **THEN** the gate refuses the task and states that at least one check must carry the strategy
- **AND THEN** the diagnostic distinguishes this from missing evidence

#### Scenario: Untagged checks compile unchanged

- **WHEN** a task declares only untagged checks
- **THEN** its compiled capsule and fingerprint are identical to what the same task compiled before the tag existed
- **AND THEN** no already-recorded contract anchor is invalidated by this capability

#### Scenario: Red and green are additional to the bare label

- **WHEN** an author reads the tasks template for what a red-green strategy must record
- **THEN** it states that `.red` and `.green` entries accompany the bare `M<n>` Evidence rather than replacing it
- **AND THEN** an author following the template does not meet a missing-evidence refusal for the label itself

### Requirement: A critical-statement Covers entry may carry a trailing annotation

Resolve a Covers entry opening with D<n>, F<n>, A<n> or Q<n> and a dash annotation to its design statement. The annotation MUST NOT count as authority or be compared. Require whitespace or an em dash immediately after the identifier for this form. Leave colon forms and free-text references unchanged.

#### Scenario: An annotated critical-statement entry resolves as the statement
- **WHEN** a task's Covers entry reads `D2 — an annotation` and `design.md` carries D2 in an accepted shape
- **THEN** `keel gate task-start` resolves the entry as critical-statement authority for D2 with the `design.md` statement text

#### Scenario: An annotated entry whose identifier is absent fails loudly
- **WHEN** a task's Covers entry reads `D2 — an annotation` and D2 does not appear in the change's `design.md`
- **THEN** `keel gate task-start` fails the reference as missing rather than passing it as an unlinked free-text reference

#### Scenario: Colon-form and hyphenated free text stay free text
- **WHEN** a task's Covers entry reads `E1: observable behavior` or opens with text like `D2-compatible`
- **THEN** the entry resolves exactly as it did before this requirement, without becoming a critical-statement reference

### Requirement: A non-concrete required field names the token that made it non-concrete

For required Covers, Verify, Evidence and v3 Commands, a matched unfilled-slot token MUST be named, with advice to wrap literal tokens in inline code. Empty, none and pending retain the generic diagnostic. Match the nonconcrete M<n> check diagnostic style and keep verdict and code unchanged.

#### Scenario: An unfilled slot in a required field is named
- **WHEN** a required task field carries an unfilled-slot token outside inline code
- **THEN** the diagnostic names the matched token
- **AND THEN** the diagnostic states that the token may be fenced in inline code when it is literal text
- **AND THEN** the field is still reported as not concrete

#### Scenario: An empty required field keeps the unqualified diagnostic
- **WHEN** a required task field is empty or explicitly `none` or `pending`
- **THEN** the diagnostic states that the field must be concrete without naming a token

#### Scenario: A prose token is reported rather than tolerated
- **WHEN** a required field carries an unfilled-token form inside ordinary prose, such as a numeric range written with bare angle brackets
- **THEN** the field is judged non-concrete and the matched span is named
- **AND THEN** the accepted repair is to reword or to fence the text, not a widened token pattern

### Requirement: A task body ends at the next task or the next heading

Every consumer MUST use one task boundary ending at the next task or the next column-zero ## heading, whichever comes first. An indented heading remains field text and preserves later task fields. Share heading recognition with change-level sections.

#### Scenario: A change-level section is not the last task's Evidence
- **WHEN** a tasks file declares `## Invalidates` or `## Expectation Coverage` after its last task
- **THEN** that section's lines are not appended to any task field
- **AND THEN** an unfilled-slot token quoted inside the section does not make the last task's `Evidence` non-concrete

#### Scenario: A group heading is not the previous task's field
- **WHEN** a tasks file declares a task group heading between two tasks
- **THEN** that heading is not appended to the preceding task's last field

#### Scenario: A quoted invalidation phrase satisfies both checks
- **WHEN** an `## Invalidates` entry quotes stale wording that contains an unfilled-slot token
- **THEN** the double-quoted phrase satisfies the searchable-phrase check
- **AND THEN** the same text does not make any task's `Evidence` non-concrete

#### Scenario: The anchor search uses the task's own extent
- **WHEN** the `Contract` anchor of the last task is located for recording
- **THEN** the search covers only that task's body and does not reach a trailing section

#### Scenario: An indented heading does not end a task
- **WHEN** a task body carries an indented `##` line before later fields
- **THEN** the task compiles with every field declared after that line

### Requirement: A change-level section ends at the next heading or the next task

Bound Invalidates and Expectation Coverage by the next column-zero ## heading or parsed task, using one shared computation. A section’s position MUST NOT affect its verdict. Task lines never close, satisfy, or add section entries, including none and Covers E<n> or I<n>.

#### Scenario: A section above the task list is read as written
- **WHEN** `## Expectation Coverage` sits above the task list and every entry it declares is closed
- **THEN** `change-close` returns the same verdict it returns for the identical section in the file's tail
- **AND THEN** no problem names an entry that the section closes

#### Scenario: A task's own Covers entries are not section entries
- **WHEN** `## Expectation Coverage` sits above a task that declares `- E<n>:` lines under its `Covers`
- **THEN** those lines are not judged as coverage entries
- **AND THEN** no problem reports an `E<n>` that the section closes as lacking a closure

#### Scenario: An entry a task body appeared to close is still refused
- **WHEN** a change-level section sits above the task list, declares an entry with no closure, and a task body carries a field entry of `none`
- **THEN** the gate refuses the entry and names it
- **AND THEN** the section is not treated as having declared `- None.`

#### Scenario: Both change-level sections share the boundary
- **WHEN** `## Invalidates` sits above the task list
- **THEN** `task-start` reads only that section's own entries
- **AND THEN** it reports the same problems it reports for the identical section in the file's tail

#### Scenario: The tail position is unchanged
- **WHEN** a change-level section is the file's last section
- **THEN** every verdict, problem code, and message is what it was before the boundary gained its task half

#### Scenario: An indented heading does not end a section
- **WHEN** a tail-position change-level section carries an indented `##` line followed by an entry with no closure
- **THEN** the gate refuses that entry and names it

### Requirement: A check may declare the defect it detects

Detects: MAY end a check with two inline-code literals separated by ->, a mutation and its expected failure. Task-complete MUST find the failure in that check’s .detects Evidence. Include the clause in the fingerprint and allow it for regression checks. Keel records the claim for Review without running or judging the mutation.

#### Scenario: A declared injection requires its failure in evidence
- **WHEN** a check closes with `Detects:` naming a mutation and the failure it must produce
- **THEN** `task-complete` requires that failure literal in a `.detects` Evidence entry for that check
- **AND THEN** the clause is part of the fingerprint, so editing the injection later reports as drift

#### Scenario: A regression check may declare an injection
- **WHEN** a `(regression)`-tagged check closes with `Detects:`
- **THEN** the declaration is accepted and enforced
- **AND THEN** the check stays exempt from `.red` and `.green`, because the injection is what stands
  in for a red it cannot honestly have

#### Scenario: A malformed injection clause is refused by name
- **WHEN** a check carries a `Detects:` marker that is not a closing clause with both literals
- **THEN** task-start refuses it, naming the check
- **AND THEN** the marker is not ignored, because ignoring it would leave the author believing an
  injection is enforced when none was parsed

### Requirement: A check may bind a number to the measurement behind it

A check MAY end with Measured: and one inline-code literal. Task-complete MUST require that literal in the same check’s bare M<n> Evidence. Apply only to checks that declare it, leaving other numbers unbound.

#### Scenario: A declared measurement must appear in the check's own output
- **WHEN** a check closes with `Measured:` naming a literal
- **THEN** `task-complete` requires that literal in that check's `M<n>` Evidence
- **AND THEN** a literal absent from the recorded output fails, naming the check and the literal

#### Scenario: A number with no declaration is not checked
- **WHEN** Evidence states a number in inline code and no check declared it
- **THEN** no gate requires it to appear in any command output
- **AND THEN** nothing reports the number as verified
