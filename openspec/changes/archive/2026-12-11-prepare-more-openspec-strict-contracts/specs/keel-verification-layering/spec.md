## MODIFIED Requirements

### Requirement: keel --install --with-git-hooks scaffolds a fast local pre-push

`keel --install --with-git-hooks` MUST require a declared `fast_check`, write `.githooks/pre-push` as a `#!/bin/sh` script running that check, and set the repo's `core.hooksPath` to `.githooks`. Plain install MUST leave Git config and hooks alone. `keel --uninstall` and `keel --clear` MUST unset that config only when it equals `.githooks`, preserving the committed pre-push file.

#### Scenario: Flag generates the hook and sets hooksPath
- **WHEN** `keel --install --with-git-hooks` runs in a repo that declares `fast_check`
- **THEN** it writes `.githooks/pre-push` as a `#!/bin/sh` script that runs the declared `fast_check`
- **AND THEN** it sets `core.hooksPath` to `.githooks` and reports both actions

#### Scenario: Plain install never touches git config
- **WHEN** `keel --install` runs without `--with-git-hooks`
- **THEN** it does not write `.githooks/pre-push` and does not change `core.hooksPath`
- **AND THEN** the repo's git hook configuration is left exactly as it was

#### Scenario: Flag refuses without a declared fast check
- **WHEN** `keel --install --with-git-hooks` runs in a repo with no declared `fast_check`
- **THEN** it refuses and reports that a `fast_check` must be declared in `keel/config.yaml`
- **AND THEN** it does not write a hook or change `core.hooksPath`

#### Scenario: Uninstall reverts only a keel-set hooksPath
- **WHEN** `keel --uninstall` or `keel --clear` runs where `core.hooksPath` equals `.githooks`
- **THEN** it unsets `core.hooksPath`, restoring the default hook path
- **AND THEN** a `core.hooksPath` pointing anywhere other than `.githooks` is left untouched

### Requirement: Keel documents how to choose a Verify strategy

`tdd-or-test-first` MUST choose Verify by what could falsify resolved Acceptance. Size, apparent risk, executor model and red-check cost MUST NOT select it. Its guidance MUST include a row for every accepted strategy and worked right and wrong choices. The skill MUST name `Fails with:`, `Detects:`, `Measured:`, `(regression)` with `deferred to C<n>`, and `artifact` Evidence.

#### Scenario: Every accepted strategy has a selection row
- **WHEN** the task parser accepts a Verify strategy
- **THEN** the test-first skill's guidance names it in its selection table

#### Scenario: Every enforced evidence clause is named in the skill
- **WHEN** an executor loads `tdd-or-test-first`
- **THEN** its body names `Fails with:`, `Detects:`, `Measured:`, `(regression)`, `deferred to C`, and `artifact`
- **AND THEN** the plugin copy is identical to the canonical skill and guidance
