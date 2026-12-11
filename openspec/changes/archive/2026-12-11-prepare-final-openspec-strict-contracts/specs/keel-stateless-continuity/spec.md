## MODIFIED Requirements

### Requirement: The context projection names the Keel that produced it

Context MUST print the Keel version that produced the projection. The resident protocol asks the receiving agent to report it beside the repository’s declared version even if the installed plugin has no version check. Keel does not install, update or select a version as part of this report.

#### Scenario: The context answer carries its own version
- **WHEN** `keel context` reports a status
- **THEN** the output names the Keel version that produced it
- **AND THEN** the version appears for every status, including idle and failure results, because a result that omits it cannot be compared

#### Scenario: The protocol asks for the comparison
- **WHEN** an agent reports the context result at session start
- **THEN** the resident protocol requires it to state the Keel version that answered beside the protocol version the repository declares
- **AND THEN** the requirement does not depend on the SessionStart hook having run, so a runtime too old to carry the comparison does not suppress it

### Requirement: A recorded commit identifier is recognized by what makes it one

The project-state check MUST refuse contextual hexadecimal commit identifiers only when the token contains a hexadecimal letter. Numeric evidence passes the hash rule. Independently reject prose that records commit, merge or dirty state, subject to Covers, quoted-span and task-field rules.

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

Recognize commit, master, main, HEAD and hash as whole ASCII words, including commits, committed, committing and hashes. Reject substring matches in ordinary words. The contextual hash rule MUST match its Chinese context words without ASCII word boundaries.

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

#### Scenario: Chinese merged and submitted wording carry distinct state meaning

- **WHEN** Chinese wording appears without a hash
- **THEN** refuse 未合入, 待合入, 已合入, and 合入 before master or main. Refuse 已提交, 未提交, 待提交 and 尚未提交 only when that line also names Git or a Git object.

### Requirement: A Covers citation is not a record of what it cites

Exempt the whole Covers field as bounded by the task compiler, from the label through the lines before the next field, from hash, commit, merge and dirty-state checks. A Covers entry MUST resolve to a requirement, scenario or design reference. Check the remaining lines normally under the task-field rule.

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

Check task lines for contextual commit identifiers and recorded commit, merge and dirty state only outside inline code, fenced code or spans quoted as "…", “…”, 「…」 or 《…》. Pass a line whose every match lies inside such spans. Read unquoted text on the same line. ASCII single quotes MUST NOT delimit a span. Covers independently exempts the whole field.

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

On task fingerprint drift, report recorded and current fingerprints and the capsule’s authority sources. State that Evidence, Review and the checkbox are excluded. Name the re-record declaration for checks with stable assertions and put the reason in Reauthorizations. Drift still blocks and MUST NOT claim which field changed or which check qualifies.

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

An owner MAY mark a change paused with a reason in its Keel OpenSpec configuration. Context MUST skip it during inference and name it with its reason, listing them all when every change is paused. Explicit selection can reach it and reports the pause. Unreadable declarations warn and leave the change unpaused. Pausing leaves gates, guard and completion behavior intact and Keel never pauses on its own.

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

### Requirement: Context names the refresh of an older managed protocol

For an older managed protocol only, context MUST report both versions, the inferred-target refresh command and standing-authorized, unauthorized or deferred status in text and JSON. An active guard defers refresh and an archived guard does not. Omit when the stamp agrees, is newer or unreadable, or the repo is Keel source. Keep status, selection and nextAction unchanged.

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

Within a task field from a two-space - Name: label to the next nonblank line with less than two-space indentation, the state check MUST refuse hash tokens only when bound by a state claim. Use line-wide rules outside fields and retain all commit, merge and submission wording refusals.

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

#### Scenario: Bound hashes and worktree state are claims

- **WHEN** a task field includes a hash, dirty or uncommitted
- **THEN** refuse a hash named directly by a context word, including commit, HEAD is at, or 已提交, and a hash followed by committed, merged or pushed. Refuse dirty or uncommitted after a copula or as a Status or State value. A context word elsewhere, an attributive use or a negated state passes. Continue refusing not committed and pending commit.

### Requirement: A change that belongs to another worktree does not set this session's status

Context MUST infer only local changes. A declared OpenSpec owner role belongs elsewhere if this worktree lacks that role. Without a declared owner, count a change elsewhere if another worktree branch touched its directory beyond default and this HEAD did not. Ignore dirty state. Report each other change’s status and owner or worktree and branch, without changing inferred status. If all are elsewhere, idle. Explicit selection still reaches them.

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

When the bound role is listed in read_only_roles and no explicit selection or HANDOFF applies, context MUST report idle with one reason, the readOnly role and no candidates. SessionStart and compaction report no selected change for the read-only session. Report and ignore invalid role names. Explicit selection and HANDOFF take precedence.

#### Scenario: A review session is quiet
- **WHEN** `read_only_roles:` lists `review`, the worktree is bound to `review`, and two active changes exist
- **THEN** `keel context` reports `idle` with the read-only reason and no candidates
- **AND THEN** the session-start note says no change is selected for the read-only session and does not ask to select an owner

#### Scenario: Explicit selection still works in a read-only session
- **WHEN** a read-only session runs `keel context --change <c>`
- **THEN** Keel selects `<c>`

### Requirement: An idle result points at the issues the branch was working on

Idle context MUST derive a recent field and the inspected range solely from Git: up to five distinct #<n> references in commits beyond default, newest commits first. Omit it if the default branch, extra commits or issue references are absent. Leave reasons and selection intact. SessionStart and compaction show one pointer line.

#### Scenario: An idle branch names its recent issues
- **WHEN** a worktree's branch has commits beyond `main` mentioning `#162`, then `#182`, then `#162` again, and no change is active
- **THEN** `keel context --json` reports `idle` with `recent.issues` `[162, 182]` and its reasons unchanged
- **AND THEN** the session projection prints them as recently referenced

#### Scenario: Nothing to point at adds nothing
- **WHEN** the session is on the default branch, or its commits reference no issue
- **THEN** the result has no `recent` field and the projection no such line

### Requirement: Context warns when work exists only on this machine

By default context MUST warn once with local-only branch, worktree and stash counts from local refs using keel sync status semantics and name that command. Omit the warning without a remote or matching work. Preserve status, selection, nextAction and the current-worktree uncommitted-path warning. SessionStart defers the repository-wide scan.

#### Scenario: A stash and a local-only branch are warned about

- **WHEN** the repository has one stash entry and one branch with no remote counterpart, and `keel context` runs normally
- **THEN** a warning counts one local-only branch and one stash and names `keel sync status`, and the JSON `status` and `nextAction` equal those of the same repository without them

#### Scenario: A clean repository or one with no remote adds nothing

- **WHEN** nothing is local-only, or the repository has no remote
- **THEN** `keel context` prints no sync warning

#### Scenario: Startup defers local-only inventory without changing selection

- **WHEN** the SessionStart projection requests context from a checkout with local-only work
- **THEN** Core keeps the same task context and leaves the repository-wide count to the explicit commands
