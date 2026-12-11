## MODIFIED Requirements

### Requirement: The routing rule reaches the agent that makes the decision

`keel --init` bootstrap MUST direct ordinary reversible locally verifiable work to Lite, with native tools and checks allowed without full OpenSpec. Size and spread alone cannot require Full. Full covers material permission/data boundaries, public contracts, architecture, protocol/state, migrations, irreversible effects, explicit requests and project rules. Selected tasks keep their contract. Bootstrap, protocol and guidance carry the rule. Keel MUST NOT claim to enforce it.

#### Scenario: A consuming repository receives the routing rule
- **WHEN** `keel --init` writes its block into a repository's `AGENTS.md`
- **THEN** the installed block states the Lite default, high-risk Full routing, the advisory role of size, and the project path exception
- **AND THEN** the rule fits on one line within the existing line and byte budgets

#### Scenario: Impact decides the mode for fresh work
- **WHEN** an ordinary, reversible change spans several files or modules and its effect is locally verifiable
- **THEN** the guidance permits Lite without an OpenSpec change
- **AND THEN** the same guidance routes a small permission or migration change to Full

#### Scenario: A selected task retains its contract
- **WHEN** work is already covered by a selected task with an active contract
- **THEN** the guidance requires following that contract and its gates

#### Scenario: Routing is carried and not gated
- **WHEN** work is routed to either mode
- **THEN** no Keel gate accepts or refuses that routing decision
- **AND THEN** no Keel surface reports the initial routing decision as verified

### Requirement: A project declares the paths the size heuristic gets wrong

Keel MUST read optional `full_mode_paths:` from `keel/config.yaml`. Listed paths require Full regardless of size. Each entry MUST contain its reason. An entry without one is invalid. Check the path shape without requiring existence. Keel MUST refuse a declaration that prevents escalation to Full.

#### Scenario: A declared path carries the reason it must route Full
- **WHEN** `keel/config.yaml` declares `full_mode_paths:` with an entry naming a path and a reason
- **THEN** Keel resolves that path as always routing Full, and carries the reason with it
- **AND THEN** the entry is resolved whether or not a file exists at that path

#### Scenario: An entry with no reason is refused by name
- **WHEN** an entry names a path and gives no reason after it
- **THEN** Keel reports the entry as unreadable, naming it and the form it requires
- **AND THEN** the entry does not silently become a bare path declaration

#### Scenario: There is no declaration for the opposite direction
- **WHEN** a repository declares a key intended to hold paths in the local flow however large
  their change
- **THEN** Keel reads no such key, and the paths it names route by the ordinary rule
- **AND THEN** no surface reports such a key as a declaration Keel honors

### Requirement: An unreadable routing declaration routes everything Full

When Keel cannot fully read `full_mode_paths:`, it MUST report the reason and route every change to Full until corrected.

#### Scenario: A malformed entry raises the floor rather than dropping it
- **WHEN** `full_mode_paths:` contains an entry Keel cannot read
- **THEN** every change routes Full while the declaration stands uncorrected
- **AND THEN** the report names the entry that could not be read, so the state is attributable
  rather than mysterious

#### Scenario: An absent declaration changes nothing
- **WHEN** `keel/config.yaml` is absent, declares no `full_mode_paths:` block, or declares an
  empty one
- **THEN** routing resolves exactly as it does without this capability
- **AND THEN** no surface reports a routing declaration
