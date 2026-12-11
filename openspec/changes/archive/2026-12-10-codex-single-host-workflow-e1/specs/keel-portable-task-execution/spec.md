## ADDED Requirements

### Requirement: Qualify a Codex workflow attempt for single-host execution

A caller opting into the versioned single-host contract MUST select the supported contract and registered existing native thread, and provide an approved registration ID and request digest. Keel MUST verify the version it observes at actual first submission and pin the caller digest and exact text digest in the original delivery claim before native acceptance. A retained matching claim in the same role registration and Git common store MUST provide the original receipt or preserve explicit uncertainty. A conflicting request, unsupported version or old claim without a comparable contract MUST NOT start a native turn.

#### Scenario: A qualified attempt is accepted once
- **WHEN** a supported authenticated deployment submits a new request and repeats it exactly
- **THEN** Keel reports the original receipt for the repeat without starting another turn or requiring a live host

#### Scenario: A mixed version or request conflict is refused
- **WHEN** the requested protocol, actual host version, role registration, or request identity mismatches its verified boundary
- **THEN** qualified delivery refuses without starting a turn and a historical receipt remains readable

### Requirement: Open a qualified Codex turn with read-only native operations

Keel MUST read only the original acknowledged turn for a qualified attempt. It MUST verify role, thread, worktree and endpoint generation before returning native items. Its capability response and native observations MUST distinguish unavailable evidence from verified support, and MUST keep stop-write separate from terminal status and results. A missing host or insufficient evidence MUST remain unknown.

#### Scenario: Reading the original turn is not input
- **WHEN** the workflow opens a qualified acknowledged attempt, including after deployment freezes its write entrance
- **THEN** it receives only the matched turn using native reads, and no new input or turn is initiated

#### Scenario: A finished turn does not release a live child writer
- **WHEN** an old tool child continues writing, or the host becomes unreachable
- **THEN** Keel never asserts that writing stopped, and the deployment must keep its protected resource occupied until independent stop or revocation evidence is available
