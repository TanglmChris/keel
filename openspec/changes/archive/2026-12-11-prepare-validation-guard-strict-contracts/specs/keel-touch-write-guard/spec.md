## MODIFIED Requirements

### Requirement: Guarded write tools outside Touch are denied deterministically

With a valid Claude manifest, resolve each Edit, Write and NotebookEdit target. Deny repository paths outside normalized Touch and the task's own `openspec/changes/<change>/` record directory. Allow in-scope writes with inputs intact. Apply the repository-scope rule to paths outside the repository. The completion gate MUST use the same record-directory exemption.

#### Scenario: Out-of-Touch edit is denied
- **WHEN** a guarded session attempts a file-edit tool call targeting an in-repository path outside the normalized Touch list
- **THEN** the call is denied before execution
- **AND THEN** the denial names the exact offending path, the guarded change and task, and the clear or reauthorize commands

#### Scenario: In-Touch edit is untouched
- **WHEN** a guarded session attempts a file-edit tool call targeting a path inside the normalized Touch list
- **THEN** the call proceeds unmodified
- **AND THEN** the guard records no state change

#### Scenario: The guarded change's own records are writable undeclared
- **WHEN** a guarded session writes its own task's Evidence, Review, or checkbox, or any other path under the guarded change's `openspec/changes/<change>/` directory, without having declared it in Touch
- **THEN** the call proceeds, because those are the records the completion gate is waiting for rather than product writes
- **AND THEN** another change's directory, the archive tree, and every other in-repository path outside Touch are still denied

#### Scenario: Non-file-edit tools are unaffected
- **WHEN** a guarded session invokes tools other than the matched file-edit tools, other than a `Bash` call running `git push` while `push:<glob>` is declared
- **THEN** the guard performs no Touch interception
- **AND THEN** indirect write paths remain governed by resident-protocol discipline

### Requirement: Guard failure modes fail closed

An untrusted manifest MUST deny guarded repository writes and name recovery. Skip content hashes in the selected change directory. Its fingerprint covers contract drift while excluding checkbox and Evidence values. Deny writes after completion using the task checkbox itself.

#### Scenario: Invalid manifest denies
- **WHEN** the manifest exists but is unreadable, schema-invalid, or missing required fields
- **THEN** guarded file-edit calls are denied with a diagnostic
- **AND THEN** the diagnostic names `keel guard clear` and the reauthorization flow

#### Scenario: Authority drift denies
- **WHEN** the recorded authority content hashes no longer match the current files outside the guarded change's own directory, or fingerprint revalidation mismatches
- **THEN** guarded file-edit calls are denied
- **AND THEN** recovery requires returning through `task-start` and an explicit new `keel guard start`

#### Scenario: Recording progress is not authority drift
- **WHEN** a guarded task ticks its own checkbox or appends its own Evidence, changing the bytes of `openspec/changes/<change>/tasks.md`
- **THEN** the guard does not report authority drift and the task's remaining writes proceed
- **AND THEN** an edit in the same file that moves the compiled capsule fingerprint — Touch, Verify, Covers, or a boundary — is still reported as contract drift by the checks that compile the capsule

#### Scenario: Contract drift inside the change directory is caught where the capsule is compiled
- **WHEN** a guarded task edits its own contract — its Touch, Verify, Covers, title, or a boundary — without reauthorizing
- **THEN** `keel guard status` reports fingerprint drift and `keel gate task-complete` refuses the recorded anchor, because both compile the capsule and compare it
- **AND THEN** the write-time guard does not deny that task's next write on account of it, because a hook that cannot compile a capsule cannot separate a contract edit from a record write in the same file

#### Scenario: Completed task denies
- **WHEN** the guarded task's checkbox is already checked
- **THEN** guarded file-edit calls outside the record layer are denied, and `keel guard start` still refuses to authorize that task at all
- **AND THEN** the diagnostic directs the agent to clear the guard before any new authorization, while the task's own records stay writable so it can finish the Evidence its completion gate requires

### Requirement: The guard's scope is the repository it was started in

Determine repository scope from the event cwd and target path before reading or validating the manifest. A resolved path outside the repository MUST pass before any manifest-derived decision, including invalid manifest, authority drift or completion.

#### Scenario: An out-of-repository path passes while the manifest is invalid
- **WHEN** a guarded session edits a path outside the repository root and the manifest is unreadable or schema-invalid
- **THEN** the call proceeds
- **AND THEN** every in-repository path is still denied in that same state

#### Scenario: An out-of-repository path passes while authority has drifted
- **WHEN** a guarded session edits a path outside the repository root and recorded authority hashes no longer match
- **THEN** the call proceeds
- **AND THEN** an in-Touch path is still denied for that drift

#### Scenario: The boundary needs no manifest
- **WHEN** the guard decides whether a target lies outside the repository
- **THEN** it uses only the event's working directory and target path

### Requirement: A manifest whose change is gone is refused as stale

The hook and guard status MUST test the same live and archived change paths and distinguish a vanished change from a task or tasks.md parse miss under a live directory. Attach a distinct code and actionable remedy for a vanished change. Keep denying unless the matching archived tasks.md shows the guarded task checked complete.

#### Scenario: An archived change's manifest denies by naming the clear
- **WHEN** a manifest is active and its change directory has been archived with the guarded task unchecked
- **THEN** the guard denies the write and reports the manifest as stale, naming `keel guard clear`
- **AND THEN** it does not tell the reader to reauthorize the vanished task through `keel gate task-start`

#### Scenario: A finished task's archived change no longer guards
- **WHEN** a manifest is active, its task is checked complete, and its change directory is moved to `openspec/changes/archive/<date>-<change>/`
- **THEN** a write to a product file and a write to a new change's `proposal.md` each get no decision from the guard
- **AND THEN** `keel guard status` exits 0 with status `archived` and problem code `task-archived`, naming the archived directory and `keel guard clear`

#### Scenario: A task missing from a live tasks.md is unchanged
- **WHEN** a manifest's change directory exists but its task id is absent from `tasks.md`
- **THEN** the guard behaves exactly as it did before this requirement, enforcing Touch
- **AND THEN** the stale-manifest message is not produced

#### Scenario: Guard status names the clear for an archived change
- **WHEN** `keel guard status` runs against a manifest whose change directory no longer exists and has no archived copy showing the task checked
- **THEN** it reports the manifest as stale, names the directory that is gone, and names `keel guard clear`
- **AND THEN** it does not direct the reader to reauthorize the vanished task, which `keel gate task-start` and `keel guard start` both refuse for a change that is not there

#### Scenario: Guard status is unchanged for a task missing from a live tasks.md
- **WHEN** `keel guard status` runs against a manifest whose change directory exists but whose task id is absent from `tasks.md`
- **THEN** it reports the same status, the same problem code, and the same message it reported before this requirement covered it
- **AND THEN** the two states no longer produce identical output

#### Scenario: A completed archived task clears guard applicability

- **WHEN** the live change is gone and the archived tasks.md has the selected task checked
- **THEN** the hook leaves the write undecided. Guard status exits zero with archived and task-archived and names the archived directory and keel guard clear.

#### Scenario: A live parse miss and a vanished unfinished change have distinct recovery

- **WHEN** a manifest target cannot be matched
- **THEN** a live directory with missing or unmatched tasks.md retains parse-miss refusal and the reauthorization remedy. A vanished change with no matching completed archive remains denied and gives its own recovery without asking to reauthorize a nonexistent task.

### Requirement: The manifest records what was dirty when the task started

At authorized task-start, capture the dirty paths, rename representation and content hashes or explicit absence using the same worktree reader as completion. Capture before writing the manifest alongside Touch and fingerprint. The manifest remains disposable. A manifest missing the snapshot MUST use unattributed completion reporting, distinct from a clean recorded start.

#### Scenario: The set is recorded when the task is authorized
- **WHEN** `keel gate task-start` writes the guard manifest for a task
- **THEN** the manifest records the dirty-path set observed at that moment
- **AND THEN** the manifest's own path is not part of that set

#### Scenario: The recorded set carries a content signature
- **WHEN** `keel gate task-start` records a dirty path
- **THEN** the manifest carries that path's content signature alongside its name
- **AND THEN** a path with nothing to read at that moment records an explicit absent signature rather than omitting the entry or recording the path name alone

#### Scenario: A manifest without the record does not claim a clean start
- **WHEN** the completion gate reads a manifest carrying no recorded dirty-path set
- **THEN** it reports dirty paths without attributing them
- **AND THEN** it does not fail the task on paths it cannot attribute

### Requirement: A push outside the declared branches is refused

When any `push:<glob>` is declared, Claude MUST inspect every Bash git push even with no active manifest or other invalid authorization. Deny branches outside the globs and name the target and globs. Pass calls without git push or push globs through this check. Branch locks stay separate. Codex's guard remains manual.

#### Scenario: A push to a declared branch passes
- **WHEN** `push:claude/*` is declared and a `Bash` call runs `git add -A && git push -u origin claude/fix`
- **THEN** the call proceeds

#### Scenario: A push to main is refused without a task
- **WHEN** `push:claude/*` is declared, no guard manifest exists, and a `Bash` call runs `git push origin HEAD:main`
- **THEN** the call is denied, naming `main` and `claude/*`

#### Scenario: A push with no refspec uses the branch's push destination
- **WHEN** `push:claude/*` is declared and `git push` runs on a branch whose push destination is `origin/main`
- **THEN** the call is denied naming `main`, and the same command on a branch pushing to `origin/claude/fix` proceeds

#### Scenario: An undetermined target is refused with the explicit form
- **WHEN** `push:claude/*` is declared and a `Bash` call runs `git push --all origin`, or `git push origin "$BRANCH"`
- **THEN** the call is denied and the reason names `git push origin <branch>`

#### Scenario: A directory change before a push is refused with the -C form
- **WHEN** `push:claude/*` and `push-protected:main@chief` are declared in the session's repository, and a `Bash` call runs `cd <other repository> && git push <url> main:main`, or `cd <subdirectory> && git push origin claude/fix`
- **THEN** each call is denied, the reason names `git -C <directory> push` and does not name the role `chief`, and `git -C <other repository> push <url> main:main`, whose repository declares nothing, proceeds

#### Scenario: Nothing is checked without a push scope
- **WHEN** `authorize:` declares a bare `push`, or no `push` at all, and a `Bash` call runs `git push origin HEAD:main`
- **THEN** the guard does not intercept it

#### Scenario: Push destinations must be determinable

- **WHEN** Claude checks a branch-restricted Bash git push
- **THEN** resolve src:dst to dst, src alone to src, HEAD to the current branch, :dst to the deleted branch, and omitted refspec to the configured push destination. Refuse undetermined targets including --all, --branches, --mirror, --tags, unknown options, shell expansion, tag refspecs and absent configured destination, naming git push origin <branch> as the remedy.

#### Scenario: Preceding directory changes prevent a push decision

- **WHEN** cd or pushd precedes git push in the same Bash call
- **THEN** deny even an explicit refspec, name the preceding directory change and suggest git -C <directory> push.

### Requirement: A push to a protected branch is asked, not refused

When push-protected is declared, Claude MUST inspect git push even without push globs. Pass a matching ordinary push glob unless it carries tags. Otherwise ask once for a matching protected glob, naming the branch and storing no approval. Deny other targets. Deny and name a mismatched declared role or bypassPermissions or dontAsk mode.

#### Scenario: The coordinator is asked, once per push
- **WHEN** `push-protected:main@iecc-pm` is declared, the session is bound to `iecc-pm` in `default` mode, and runs `git push origin HEAD:main` twice
- **THEN** the guard returns `ask` naming `main` both times, and writes nothing

#### Scenario: Another role is refused
- **WHEN** the same push runs in a session bound to `rtl`
- **THEN** the guard denies it naming `iecc-pm`

#### Scenario: A mode that cannot ask is refused
- **WHEN** the coordinator's push runs with `permission_mode` `bypassPermissions`
- **THEN** the guard denies it naming the mode

#### Scenario: Other branches are unchanged
- **WHEN** `push:claude/*` and `push-protected:main` are declared
- **THEN** a push to `claude/fix` passes and a push to `release` is denied

### Requirement: A push that carries tags is a tag push

With push or push-protected declarations, Claude MUST treat annotated tag carriage as a tag push. Follow the last --follow-tags or --no-follow-tags, otherwise resolve push.followTags including git -c. A plain branch grant is insufficient. Route through protected role and permission checks only when all targets match protected entries. Otherwise deny naming tag carriage and --no-follow-tags.

#### Scenario: A granted branch pushed with --follow-tags is refused
- **WHEN** `push:flow-*` is declared and a `Bash` call runs `git push --follow-tags origin flow-release`
- **THEN** the call is denied, and the reason names `--follow-tags` and `--no-follow-tags`

#### Scenario: Config that carries tags is refused the same way
- **WHEN** `push:flow-*` is declared and the repository sets `push.followTags=true`, and a `Bash` call runs `git push origin flow-release`, or `git -c push.followTags=true push origin flow-release` runs where it is unset
- **THEN** each call is denied, naming `push.followTags`

#### Scenario: Turning tag carriage off restores the branch push
- **WHEN** the same declaration holds and a call runs `git push --follow-tags --no-follow-tags origin flow-release`, or `git -c push.followTags=false push origin flow-release` where the repository sets it
- **THEN** the call proceeds

#### Scenario: The coordinator is asked about main with its tags
- **WHEN** `push:flow-*` and `push-protected:main@iecc-pm` are declared and the session bound to `iecc-pm` runs `git push --follow-tags origin main` in `default` mode
- **THEN** the guard returns `ask`, and the reason names `main` and annotated tags; the same push from a session bound to `rtl` is denied naming `iecc-pm`

#### Scenario: Environment config is not read past
- **WHEN** `push:flow-*` is declared and a call runs `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=push.followTags GIT_CONFIG_VALUE_0=true git push origin flow-release`
- **THEN** the call is denied naming `GIT_CONFIG_COUNT`

#### Scenario: Tag pushes disclose their scope and uncertain Git config

- **WHEN** a guarded command pushes tags or starts git with a GIT_CONFIG* assignment
- **THEN** name annotated tags in the protected ask reason. Deny pushes preceded by a GIT_CONFIG* assignment as indeterminate and name the variable.
