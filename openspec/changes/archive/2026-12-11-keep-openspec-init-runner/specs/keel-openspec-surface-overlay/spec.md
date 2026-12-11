## ADDED Requirements

### Requirement: Keep project initialization on the selected OpenSpec runner

The OpenSpec generation commands driven by `keel --init` SHALL use the selected runner with its native CLI update check disabled in those subprocesses. Explicit OpenSpec commands SHALL retain the caller's update-check environment. The private initialization setting SHALL leave global configuration intact.

#### Scenario: Keel initializes and refreshes its project surfaces

- **WHEN** `keel --init` generates and overlays project skills
- **THEN** the selected OpenSpec generates the skills without invoking its native CLI update check

#### Scenario: A caller explicitly invokes the native update

- **WHEN** a caller runs `keel openspec update`
- **THEN** the OpenSpec update uses the caller's native update-check preference
