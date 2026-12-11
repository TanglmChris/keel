## MODIFIED Requirements

### Requirement: The published package is determined by the repository, not by the machine

The npm pack list MUST depend only on tracked files at the commit, yielding the same set on every machine. A check MUST verify every packed path against Git. The `package.json` `files` array names shipped directories. Keel MUST exclude build residue using rules the packer reads for every listed directory. Root ignore rules do not apply inside them.

#### Scenario: Build residue does not ship

- **WHEN** the repository's own tooling has been run, leaving generated files inside a directory named by `files`
- **THEN** the packed set is the same as it is on a clean checkout
- **AND THEN** no compiled or cached artifact appears in it
- **AND THEN** the exclusion is written where the packer reads it, rather than in a root ignore file it does not consult

#### Scenario: Every packed file is tracked

- **WHEN** the verification suite runs
- **THEN** it packs the repository and asserts that every file in the result is tracked by Git
- **AND THEN** it names any untracked file it found, so the fix is to the packaging rules rather than to the check
