## MODIFIED Requirements

### Requirement: A repository declares which work may start without asking

`keel triage` MUST admit only matches to owner-declared labels or issue numbers under `triage:` in `keel/config.yaml`. Either is sufficient and both can coexist. A legacy bare list means labels. No declaration or an empty one admits nothing. The CLI MUST use at least one supplied label or issue number and never fetch them. Keel and unattended runs MUST NOT widen admission. The protocol MUST state both sources. Secondary guidance MAY link to it.

#### Scenario: A declared label admits an issue
- **WHEN** `keel/config.yaml` declares `triage:` accepting the label `auto` and an issue carrying
  that label is evaluated
- **THEN** Keel reports the issue admitted
- **AND THEN** the reason names the label that admitted it

#### Scenario: A declared issue number admits an issue
- **WHEN** `keel/config.yaml` declares `triage:` with `issues:` listing an issue's number and that
  issue is evaluated, carrying no accepted label
- **THEN** Keel reports the issue admitted
- **AND THEN** the reason names the number and that the repository's own declaration listed it,
  so a reader can tell which of the two sources answered

#### Scenario: A declaration written before the second source existed is unchanged
- **WHEN** `triage:` holds a bare list of labels with no `labels:` or `issues:` key
- **THEN** those entries are read as accepted labels and admit exactly the issues they admitted before
- **AND THEN** no entry in that list is read as an issue number

#### Scenario: Either source admits alone
- **WHEN** a repository declares both `labels:` and `issues:`
- **THEN** an issue matching either one is admitted
- **AND THEN** an issue matching neither is refused

#### Scenario: No declaration admits nothing
- **WHEN** `keel/config.yaml` declares no `triage:` block, or declares an empty one
- **THEN** every issue is refused
- **AND THEN** the refusal states that the repository has declared no triage policy, rather than
  implying the issue was judged unsuitable

#### Scenario: A refusal names the policy it failed
- **WHEN** an issue carrying no accepted label and holding no listed number is evaluated against a
  declared policy
- **THEN** the refusal names what the issue carried and both halves of what the declaration accepts
- **AND THEN** the reader can tell an unadmitted issue from an undeclared policy, and can tell a
  repository that declared only labels from one that declared only numbers

#### Scenario: A secondary surface points instead of repeating
- **WHEN** a surface other than `keel/config.yaml` and the unattended-run protocol, such as the
  `align-expectations` skill, needs to state how the two admission sources work
- **THEN** it may point to the protocol's own statement instead of restating it
- **AND THEN** `keel/config.yaml`'s comments and the protocol's own statement remain complete, so
  the pointer has a stable target

### Requirement: A triage declaration Keel cannot fully read admits nothing

An unrecognized `triage:` entry MUST invalidate the whole declaration and be named in the refusal. Each `issues:` entry MUST be a bare positive integer. An invalid spelling, including a leading `#`, MUST be named with the accepted form.

#### Scenario: An unreadable entry refuses the whole policy
- **WHEN** `triage:` declares an `issues:` entry that is not a bare number, or a sub-key that is
  neither `labels:` nor `issues:`, or mixes a bare list with sub-keys
- **THEN** no issue is admitted, including one that matches an entry Keel did read
- **AND THEN** the refusal names the entry it could not read and the forms it accepts

#### Scenario: The unreadable refusal is not the undeclared refusal
- **WHEN** an unreadable declaration refuses an issue
- **THEN** the reason states that the declaration could not be read, distinct from the reason given
  when a repository has declared no policy at all
- **AND THEN** the owner can tell a broken declaration from an absent one without reading the file
