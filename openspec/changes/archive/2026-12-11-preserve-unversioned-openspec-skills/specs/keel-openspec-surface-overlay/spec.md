## MODIFIED Requirements

### Requirement: Project init never downgrades OpenSpec surfaces

Before forcing generation, keel --init MUST compare the highest recorded generatedBy version with the selected OpenSpec and preserve newer surfaces. It MUST also preserve OpenSpec-authored unstamped skills in a configured shared project skill directory when the selected CLI predates the 2.1 shared format. Explain the reason in init and doctor, while refreshing protocol and overlays. Other equal, older or unstamped surfaces keep normal behavior.

#### Scenario: Newer surfaces are left alone
- **WHEN** the repository's OpenSpec skills carry a `generatedBy` newer than Keel's OpenSpec and `keel --init` runs
- **THEN** those files keep their content, and init reports that it skipped the OpenSpec rewrite and why

#### Scenario: Older surfaces are still refreshed
- **WHEN** the repository's OpenSpec skills carry an older `generatedBy`
- **THEN** `keel --init` rewrites them with Keel's OpenSpec as before

#### Scenario: An older CLI encounters the unversioned shared format
- **WHEN** an OpenSpec-authored skill in the configured shared project directory has no generator stamp and Keel selects a CLI older than 2.1
- **THEN** initialization skips forced OpenSpec init and update, refreshes the Keel protocol and overlays, and describes the unversioned layout
- **AND THEN** doctor reports the same incompatibility without assigning the files an exact OpenSpec version

#### Scenario: An unrelated unmarked skill still permits normal initialization
- **WHEN** a skill does not carry an OpenSpec stamp or the verified combination of OpenSpec authorship and a shared project target marker
- **THEN** its presence alone does not change generation behavior
