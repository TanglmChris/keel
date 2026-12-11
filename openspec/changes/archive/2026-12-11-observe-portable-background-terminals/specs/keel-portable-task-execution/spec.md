## ADDED Requirements

### Requirement: Query background terminal evidence through the portable result interface

`keel workflow result --observe` SHALL include `backgroundTerminals` separately from execution and result. Keel SHALL read at most one page on the verified original Codex thread without writing, resuming, or submitting work. Unknown or unowned evidence SHALL remain `unknown`. The query SHALL NOT grant new write authority.

#### Scenario: A completed turn still has a background terminal

- **WHEN** the original Codex result is available and its owned thread lists a background terminal
- **THEN** the opt-in query returns `backgroundTerminals: present` alongside the existing completed execution and result

#### Scenario: Missing or limited evidence preserves the rest of the result

- **WHEN** the verified list is empty and ends without a cursor
- **THEN** the query reports `none-observed`
- **WHEN** the observation is unsupported, incomplete, unreachable, or the ownership changed
- **THEN** the observation is `unknown` and any independently verified execution and result remain readable

#### Scenario: Ordinary result reads do not query background terminals

- **WHEN** an existing caller omits `--observe`
- **THEN** execution, result, CLI response, and native reads retain their existing behavior
