## Purpose

Define how a repository declares standing authorization for named repository actions, how a task inherits or overrides it, what it can never authorize, and how the authorization source is reported.

## Requirements

### Requirement: A repository declares standing authorization in a closed vocabulary

Keel MUST read optional authorize in keel/config.yaml as the owner’s standing permission. The closed names are `commit`, `push`, `release`, `archive`, `continuation`, `issue`, `protocol-refresh`, `chat-reply`, `issue-close`, `cleanup`, `push-protected`, `shift-restore`, `self-shift`, `delete-branch`, `push-tag`, `device-sync`. Absent, empty or invalid declarations authorize nothing. Issue, issue-close, cleanup, chat-reply, push-protected, delete-branch and push-tag require a resource.

#### Scenario: A declared action is authorized for the whole repository
- **WHEN** `keel/config.yaml` declares `authorize:` listing `commit` and `push`
- **THEN** Keel resolves `commit` and `push` as standing-authorized for that repository
- **AND THEN** `release`, `archive`, `continuation`, `issue`, `protocol-refresh`, `chat-reply`,
  `issue-close`, and `cleanup` remain unauthorized because they were not listed

#### Scenario: No declaration preserves current behavior
- **WHEN** `keel/config.yaml` is absent, or declares no `authorize:` block, or declares an empty one
- **THEN** no action is standing-authorized
- **AND THEN** every autonomy default resolves exactly as it does without this capability

#### Scenario: An unrecognized action name is reported, not granted
- **WHEN** the `authorize:` block lists a name outside the closed set
- **THEN** Keel reports a configuration error naming the offending entry and the accepted names
- **AND THEN** the unrecognized entry authorizes nothing, and is not silently dropped

#### Scenario: A `sync` entry names the `change-close --action` confusion specifically
- **WHEN** the `authorize:` block lists `sync` among its entries
- **THEN** the reported configuration error states that `sync` is a `change-close --action` value,
  not an `authorize:` name
- **AND THEN** it points at `archive` as the name to declare instead
- **AND THEN** an unrecognized entry that is not `sync` (for example `deploy`) does not gain this
  sentence

#### Scenario: `keel context` reports the same failure without a separate `--doctor` call
- **WHEN** `keel/config.yaml`'s `authorize:` block lists an unrecognized action
- **THEN** `keel context`'s warnings include the same configuration error `keel --doctor` reports
- **AND THEN** `keel context`'s `status` and `nextAction` are unchanged by the broken declaration,
  exactly as an uncommitted git path is reported without changing selection

#### Scenario: A tracker action is declared with the repository it reaches
- **WHEN** the `authorize:` block lists `issue:<owner>/<repo>` whose scope is two non-empty
  segments
- **THEN** Keel resolves opening an issue on that named repository as standing-authorized
- **AND THEN** no other repository is authorized by that entry, whatever the agent's credentials
  can reach

#### Scenario: A bare tracker action is refused with the form it needs
- **WHEN** the `authorize:` block lists `issue` with no scope
- **THEN** Keel reports a configuration error naming `issue` and the `issue:<owner>/<repo>` form it
  requires
- **AND THEN** the declaration authorizes nothing, including the entries listed beside it

#### Scenario: A malformed scope is an unrecognized entry
- **WHEN** the `authorize:` block lists a scoped entry whose scope is not two non-empty segments
- **THEN** Keel reports it as an unrecognized entry, naming it
- **AND THEN** the whole declaration authorizes nothing, exactly as any other unrecognized entry
  voids it

#### Scenario: `device-sync` is accepted bare and authorizes only Keel's lock-ref pushes
- **WHEN** the `authorize:` block lists `device-sync`
- **THEN** Keel resolves it as standing-authorized without a resource, and a session's own `git push` is neither authorized nor refused by it
- **AND THEN** it authorizes Keel's commands to push only lock refs under `refs/keel/lock/`, and a work branch still needs `push` or a matching `push:<glob>`

#### Scenario: Invalid names report their accepted form on both surfaces

- **WHEN** an authorization entry is invalid
- **THEN** doctor and context both report the error. A bare resource-scoped entry names its required form. For sync, explain that it is a change-close action and archive is the authorization name for the archive gate.

### Requirement: A task inherits standing authorization only where it authored none

Keel MUST apply a standing authorization as the default a task did not author. A task that
declares its own `Autonomy boundary:` MUST keep that boundary unchanged, and a standing
authorization MUST NOT override, widen, or narrow it.

#### Scenario: A task without an authored boundary inherits the declaration
- **WHEN** a task declares no `Autonomy boundary:` and the repository authorizes `commit`
- **THEN** the compiled capsule resolves `commit` as authorized instead of `Default: hard-stop`
- **AND THEN** actions the repository did not declare still resolve to hard-stop

#### Scenario: An authored boundary wins over the declaration
- **WHEN** a task declares an explicit `Autonomy boundary:` and the repository declares an
  `authorize:` block
- **THEN** the compiled capsule carries the task's authored boundary
- **AND THEN** the repository declaration does not alter it

#### Scenario: The capsule names where an authorization came from
- **WHEN** a capsule carries an authorization inherited from the repository declaration
- **THEN** the capsule and the gate result identify the repository declaration as its source
- **AND THEN** a reader can distinguish an inherited authorization from a task-authored one

### Requirement: Standing authorization covers the action and never its proof

Keel MUST NOT let a standing authorization weaken, skip, or make conditional any gate, evidence
requirement, semantic Review, or write guard. A standing authorization MUST authorize only the
decision to proceed with a named action once its own checks have passed.

#### Scenario: A failing gate still stops a declared action
- **WHEN** `push` is standing-authorized and the task's completion gate returns `fail` or
  `needs-review`
- **THEN** the gate result is unchanged by the declaration
- **AND THEN** the action does not proceed on the strength of the authorization

#### Scenario: A declaration does not suppress reporting
- **WHEN** an action proceeds under a standing authorization
- **THEN** its command evidence, gate result, and Review are recorded exactly as they would be
  without the declaration
- **AND THEN** the declaration removes the confirmation, not the record

#### Scenario: A declaration is not a trigger
- **WHEN** an action is standing-authorized but the workflow has not reached the point where that
  action occurs
- **THEN** Keel does not initiate the action
- **AND THEN** no scheduler, backlog selection, or next-task inference is implied by the
  authorization

### Requirement: Continuing to the next approved task needs no authorization

After durable completion in an approved change, start the next unchecked task in order without confirmation or authorization. Record its own task-start fingerprint and retain all gates, evidence, Review and write guard. Every stop condition still stops, including blocker, drift, out-of-scope need, material choice, unresolved Q<n> and Stop Rules. Continuation grants no repository action. The legacy scope MUST remain accepted without effect.

#### Scenario: Continuation authorizes no repository action
- **WHEN** `keel/config.yaml` declares `authorize:` listing only `continuation`
- **THEN** Keel resolves `continuation` as standing-authorized and reports it so
- **AND THEN** `commit`, `push`, `release`, and `archive` all remain unauthorized

#### Scenario: A capsule inherits continuation and names its source
- **WHEN** a task authors no `Autonomy boundary:` and the repository authorizes `continuation`
- **THEN** the compiled capsule carries the inherited authorization naming `keel/config.yaml` as
  its source
- **AND THEN** actions the repository did not declare still resolve to hard-stop

#### Scenario: The declaration is inert to gates and selection
- **WHEN** two otherwise identical repositories differ only in a declared `continuation`
- **THEN** every gate returns the same status and problem set in both
- **AND THEN** `keel context` reports the same status and next action in both

#### Scenario: The next task still starts through its own gate
- **WHEN** a task is durably complete and the next unchecked task belongs to the same approved change
- **THEN** the next task starts through `keel gate task-start` without a confirmation
- **AND THEN** its own fingerprint is recorded before implementation, exactly as an attended start
  records one

### Requirement: A scope is a declaration Keel carries, and only a push scope is enforced

Keel MUST report scoped authorization in doctor and the capsule’s inherited autonomy. Validate declaration shape locally without checking repository existence. The Claude write guard enforces push:<glob> under its own rules. Keel does not run or observe tracker clients and MUST NOT claim to enforce the other scopes.

#### Scenario: The doctor reports the scope beside the action
- **WHEN** `keel --doctor` runs against a repository declaring a scoped tracker authorization
- **THEN** the per-action line for `issue` reports it as authorized and names the scope it is
  bounded to
- **AND THEN** the line does not report `not authorized` merely because the declared entry is not
  the bare action name

#### Scenario: The scope's shape is checked and its existence is not
- **WHEN** a scoped entry names a repository that does not exist or cannot be reached
- **THEN** Keel accepts it on its shape and performs no network call to confirm it
- **AND THEN** an entry whose shape is wrong is still refused, so the check is on the form rather
  than on nothing

### Requirement: A protocol-refresh authorization covers refreshing an older managed protocol

`protocol-refresh` MUST be an accepted `authorize:` name that takes no scope. It MUST cover exactly one action: running the refresh `keel context` names while it reports the repository's managed protocol as older than the running Keel. It MUST NOT cover committing the result, and it MUST NOT cover a refresh while a task's write guard is active. Like every standing authorization, it MUST remove only the confirmation.

#### Scenario: The name is accepted and reported
- **WHEN** `keel/config.yaml` declares `authorize:` listing `protocol-refresh`
- **THEN** the declaration is read without error, and `keel --doctor` reports `protocol-refresh` as authorized

#### Scenario: Other names stay unauthorized
- **WHEN** only `protocol-refresh` is declared
- **THEN** `commit`, `push`, `release`, `archive`, `continuation`, and `issue` remain unauthorized

### Requirement: A push authorization may name the branches it reaches

Keel MUST accept bare push or one or more push:<glob> entries. A scoped push reaches only matching targets. Use branch-name characters and * where one star stays in a segment and two cross segments. Refuse malformed scopes and a declaration mixing bare and scoped push, naming both. Doctor reports globs and names Claude write-guard enforcement.

#### Scenario: A push scope is reported with its enforcement
- **WHEN** `authorize:` lists `push:claude/*` and `push:worktree-*`
- **THEN** `keel --doctor` reports `push` as authorized, scoped to both globs, and states that the Claude write guard enforces them

#### Scenario: A bare push beside a scoped one is refused
- **WHEN** `authorize:` lists both `push` and `push:claude/*`
- **THEN** Keel reports a configuration error naming both entries, and the declaration authorizes nothing

### Requirement: Closing an issue and cleaning the scratchpad are named and carried

Accept issue-close:<owner>/<repo> for closing with a resolution comment. Bare issue-close MUST be refused with the required form. Accept only cleanup:scratch for a session’s own temporary output and worktrees after verifying they are merged and unused. It grants no branch deletion or access to another session’s files. Carry both to doctor and inherited autonomy without claiming enforcement.

#### Scenario: The new names are carried with their scope
- **WHEN** `authorize:` lists `issue-close:acme/widgets` and `cleanup:scratch`
- **THEN** `keel --doctor` reports `issue-close` scoped to `acme/widgets` and `cleanup` scoped to `scratch`, and a task authoring no boundary inherits both entries

#### Scenario: A wrong form is refused with the one it needs
- **WHEN** `authorize:` lists a bare `issue-close`, or `cleanup:runs`
- **THEN** Keel reports a configuration error naming the entry and the `issue-close:<owner>/<repo>` or `cleanup:scratch` form

### Requirement: Every line of the authorize block is read

Read each indented nonblank, noncomment authorize line and end the block only at column zero. A list item supplies text after - with a trailing space-hash comment removed. Other entries supply trimmed text. Classify every entry and name malformed or unknown lines. Any invalid entry MUST invalidate the entire declaration. The Claude push guard uses the same comment rule.

#### Scenario: An item with a space is refused, not dropped
- **WHEN** `authorize:` lists `commit`, then `push:main branch`, then `release`
- **THEN** `keel --doctor` exits non-zero naming `push:main branch`, and neither `commit` nor `release` is reported authorized

#### Scenario: A trailing comment does not drop an item
- **WHEN** `authorize:` lists `commit  # owner, 2026-10-11` and `push:claude/*  # sessions push their own branches`
- **THEN** `keel --doctor` reports `commit` authorized and `push` scoped to `claude/*`, and the Claude write guard refuses `git push origin HEAD:main`

### Requirement: A protected branch is pushed only with the user's approval of that push

`authorize:` MAY declare `push-protected:<branch glob>` or `push-protected:<branch glob>@<role pattern>`, more than once. The glob MUST use branch-name characters and `*`, and the role pattern MUST use chat-role characters and `*`; anything else MUST be refused as malformed, and a bare `push` beside it MUST be refused naming both. `keel --doctor` MUST report `push-protected` with its globs and roles and state that the Claude write guard asks the user for each push to them.

#### Scenario: A protected branch is reported
- **WHEN** `authorize:` lists `push:claude/*` and `push-protected:main@iecc-pm`
- **THEN** `keel --doctor` reports `push-protected` scoped to `main@iecc-pm` and that each push to it is asked

#### Scenario: A malformed protected entry is refused
- **WHEN** `authorize:` lists `push-protected:main@Not A Role`, or a bare `push` beside `push-protected:main`
- **THEN** `keel --doctor` exits non-zero naming the entry

### Requirement: A scoped authorization may name the roles it applies to

Issue, issue-close, cleanup, chat-reply, scoped push, push-protected and push-tag MAY suffix @<pattern> using role characters and *. Apply a role-limited entry only to a matching session and keep unqualified behavior. Reject malformed patterns as invalid scopes. Doctor MUST list the scopes that apply to each bound role.

#### Scenario: Grants follow the role
- **WHEN** `authorize:` lists `push:design-*@rtl`, `push:review-*@ver*`, `issue:acme/widgets@rtl` and `chat-reply:soc@verify`, with `rtl` and `verify` bound
- **THEN** `keel --doctor` in rtl's worktree reports `issue` authorized and `chat-reply` not authorized, verify's reports the reverse, and both list the entries per role; the guard allows `git push origin design-x` from rtl and refuses it from verify naming `rtl`, allows `review-x` from verify, and refuses `design-x` from a session of role `spec`, which no entry names

#### Scenario: A malformed role pattern is refused
- **WHEN** `authorize:` lists `issue:acme/widgets@Not A Role`
- **THEN** `keel --doctor` exits non-zero naming the entry

#### Scenario: Effective scopes and protected push diagnostics reflect the session role

- **WHEN** a session reads scoped authority or invokes git push
- **THEN** context, capsule autonomy, chat-reply groups and doctor action lines omit other-role scopes and all restricted scopes for an unbound session, except push-protected stays listed with its pattern. Claude activates push checks if any role has a push scope, allows only matching-role entries and names the pattern when another role holds the branch grant.

### Requirement: A tag push is granted by its own scoped name

`authorize:` MAY declare `push-tag:<tag glob>` or `push-tag:<tag glob>@<role pattern>`, more than once. The glob MUST use tag-name characters and `*`, and a bare `push-tag`, a malformed glob or a malformed role pattern MUST be refused naming the required form. A `push-tag:` entry MUST NOT make a bare `push` beside it a mixed declaration, because it widens no branch.

#### Scenario: Doctor reports the grant and says it is enforced
- **WHEN** `authorize:` lists `push-tag:v*` and `push-tag:cbb-parked-*@kaiwu-pm-cbb`
- **THEN** `keel --doctor` reports `push-tag` authorized and scoped to `v*`, names the role-limited entry, and says the Claude write guard enforces it

#### Scenario: A wrong form is refused naming the form
- **WHEN** `authorize:` lists a bare `push-tag`, `push-tag:v$` or `push-tag:v*@Not`
- **THEN** `keel --doctor` fails and names `push-tag:<tag glob>`

#### Scenario: A bare push beside a tag grant is not mixed
- **WHEN** `authorize:` lists `push` and `push-tag:v*`
- **THEN** `keel --doctor` accepts the declaration
