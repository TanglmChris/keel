## MODIFIED Requirements

### Requirement: Keel overlays every action in the managed set

Keel MUST overlay generated OpenSpec skills and any remaining command entries for propose, apply, archive, and sync on every supported target with that surface. The overlay MUST state that Keel rules take precedence over conflicting generic OpenSpec instructions. Each action's separate requirement specifies its overlay content.

#### Scenario: Claude surfaces receive the overlay for every managed action

- **WHEN** `keel --init --target claude` runs in a repository
- **THEN** the `openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, and `openspec-sync-specs` skills under `.claude/skills/` each contain the Keel overlay marker
- **AND THEN** no file exists under `.claude/commands/opsx/`

#### Scenario: Codex surfaces receive the overlay for every managed action

- **WHEN** `keel --init --target codex` runs with `CODEX_HOME` set
- **THEN** the same four skills under `.codex/skills/` each contain the Keel overlay marker
- **AND THEN** `<CODEX_HOME>/prompts/opsx-propose.md`, `opsx-apply.md`, `opsx-archive.md`, and `opsx-sync.md` each contain the Keel overlay marker
- **AND THEN** the user's real `.codex/prompts` directory is not required for verification

#### Scenario: OpenCode surfaces receive the overlay for the actions it has

- **WHEN** `keel --init --target opencode` runs in a repository
- **THEN** the `openspec-apply-change`, `openspec-archive-change`, and `openspec-sync-specs` skills under `.opencode/skills/` each contain the Keel overlay marker
- **AND THEN** no `opsx-*.md` file exists under `.opencode/commands/`
- **AND THEN** no authoring overlay is written for `propose`, which this target does not receive

#### Scenario: A command file a repository still holds keeps its overlay

- **WHEN** a repository holds `.claude/commands/opsx/apply.md` from an earlier `both` delivery and `keel --install --target claude` runs
- **THEN** that file carries the Keel overlay marker alongside the skills

### Requirement: The consumer bootstrap names the record-write exemption

The bootstrap MUST explicitly state that a task can write to its own change directory without declaring it in Touch. Maintain the existing resident byte budget by removing less useful content.

#### Scenario: A consumer learns the exemption from the bootstrap alone

- **WHEN** a consumer repository's installed bootstrap is read
- **THEN** it states that Touch bounds product writes and that the change's own directory is exempt
- **AND THEN** a reader does not have to infer the exemption from a qualifier

#### Scenario: The block stays within its budget

- **WHEN** the bootstrap block is measured after the exemption is named
- **THEN** it is still under the byte and line budgets, which are unchanged
- **AND THEN** the content dropped to make room is named in the change that dropped it

### Requirement: The sync surface carries the overlay that governs it

Provide the sync overlay on every target that has propose, apply and archive overlays. It MUST require keel gate change-close --action sync and review-checklist before completion, invoke OpenSpec through keel openspec, and explain that sync promotes spec deltas so following archive uses --skip-specs. This overlay MUST NOT restrict subagents or add sync standing authorization.

#### Scenario: Installing projects the overlay onto the sync surface
- **WHEN** Keel installs its OpenSpec surface overlay into a repository
- **THEN** the sync command surface and the sync skill carry the overlay marker, alongside propose, apply, and archive
- **AND THEN** uninstalling removes it from the sync surface as it does from the others

#### Scenario: The sync overlay names the gate and the delta consequence
- **WHEN** the sync overlay is read
- **THEN** it names `keel gate change-close --action sync` and `review-checklist`
- **AND THEN** it states that sync promotes the spec delta and that a following archive uses `--skip-specs`

#### Scenario: Explore is deliberately uncovered
- **WHEN** the overlay is projected
- **THEN** the explore surface receives none, because it reaches no gate and changes no state

### Requirement: Uninstalling removes the overlay it installed

Uninstall and clear MUST use the install surface list on every target and remove only the overlay plus its separating whitespace. Preserve preceding bytes and never delete or empty the surface to remove the block. Dry-run lists each affected path and writes nothing. Missing files or blocks are counted and succeed.

#### Scenario: Uninstalling removes the overlay from every surface installing wrote it to
- **WHEN** a repository is installed and then uninstalled on any target
- **THEN** no surface that received the overlay still carries the marker, including surfaces outside the repository such as the Codex prompt directory
- **AND THEN** the surfaces are the ones the shared surface list names, not a second list written beside it

#### Scenario: The surrounding OpenSpec content survives
- **WHEN** the overlay is removed from a surface
- **THEN** the file still exists and its content is exactly the bytes that preceded the overlay
- **AND THEN** the blank line the install side inserted before the block is removed with it, so the file does not end in trailing blank lines

#### Scenario: A dry run reports the removal without performing it
- **WHEN** `--uninstall` runs with `--dry-run` against an installed repository
- **THEN** each surface that would be cleaned is named in the output
- **AND THEN** every surface still carries its overlay afterwards

#### Scenario: Uninstalling twice is not an error
- **WHEN** uninstall runs against a repository whose surfaces carry no overlay, or whose surface files are absent
- **THEN** it succeeds, reporting nothing removed rather than failing

### Requirement: Every overlay summary names the managed action set

Init, install, check, uninstall, clear and doctor summaries MUST derive their overlay labels from the same managed set. Identical installations name the same actions. Omit the authoring action from the command-surface label. Check the published Purpose and this capability's overlay coverage requirement against the code-owned action set.

#### Scenario: The refresh summary names the derived set

- **WHEN** `keel --init`, `keel --install`, or `keel --check` refreshes the overlay and reports its summary
- **THEN** the actions named in that line are the managed set the overlay covers
- **AND THEN** an action added to that set appears in the line without the line being edited

#### Scenario: Refresh and removal agree on one repository

- **WHEN** one repository is installed and then uninstalled
- **THEN** the refresh summary and the removal summary name the same actions
- **AND THEN** the health line from `--doctor` on that repository names those same actions

#### Scenario: A drifting summary is a failing check

- **WHEN** a summary line stops naming the managed set, whether by being written as a literal or by an action joining the set without reaching it
- **THEN** a verification check fails and names the line that drifted
- **AND THEN** the check distinguishes a summary that disagrees from a summary that is absent, so a line that was never printed is not reported as a line that printed the wrong thing

#### Scenario: The capability's own Purpose names the managed set

- **WHEN** the `## Purpose` line of this capability's published spec names a proper subset of the managed set
- **THEN** a verification check fails and names the Purpose line
- **AND THEN** the check reads the managed set from the code rather than from a literal of its own

#### Scenario: The requirement that states the set names all of it

- **WHEN** the requirement stating which actions carry an overlay names a proper subset of the managed set
- **THEN** a verification check fails and names that requirement
- **AND THEN** the check fails rather than passing silently when it cannot find that requirement at all

#### Scenario: Coverage verification targets the two authoritative statements

- **WHEN** either the published Purpose or the managed-set Requirement omits an action
- **THEN** fail and name that location, reading the set from its owning code rather than restating it or scanning unrelated prose

#### Scenario: Purpose edits use the published file

- **WHEN** the capability's Purpose changes
- **THEN** edit the published spec directly because OpenSpec deltas are requirement-scoped

### Requirement: Project init never downgrades OpenSpec surfaces

Before rewriting OpenSpec, keel --init MUST read the highest generatedBy version across skill surfaces. If newer than its selected OpenSpec, skip forced init and update and report both versions. Still refresh Keel protocol and overlays. Preserve normal behavior for equal, older or absent generatedBy stamps.

#### Scenario: Newer surfaces are left alone
- **WHEN** the repository's OpenSpec skills carry a `generatedBy` newer than Keel's OpenSpec and `keel --init` runs
- **THEN** those files keep their content, and init reports that it skipped the OpenSpec rewrite and why

#### Scenario: Older surfaces are still refreshed
- **WHEN** the repository's OpenSpec skills carry an older `generatedBy`
- **THEN** `keel --init` rewrites them with Keel's OpenSpec as before
