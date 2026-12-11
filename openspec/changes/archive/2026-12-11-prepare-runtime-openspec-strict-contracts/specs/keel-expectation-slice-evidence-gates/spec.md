## MODIFIED Requirements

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
