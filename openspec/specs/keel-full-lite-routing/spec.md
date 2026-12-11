# keel-full-lite-routing

## Purpose

Define how the Full/Lite routing rule reaches the agent that makes the decision, how a project declares the paths the size heuristic gets wrong, what happens when that declaration cannot be read, and why Keel carries routing rather than gating it.

## Requirements

### Requirement: The routing rule reaches the agent that makes the decision

The bootstrap installed by `keel --init` MUST tell the agent to default to Lite for ordinary,
reversible work with locally verifiable impact. That work can use existing native tools and
behavior checks without a complete OpenSpec change. Diff size and module spread are reasons to
review impact. They MUST be insufficient on their own to require Full.

The rule MUST direct high-risk work to Full, including material permission or data boundaries,
public contracts, architecture, protocol or state changes, migrations and irreversible external
effects. It MUST preserve explicit requests for Full and the project rules that require it.
The rule MUST defer to the current contract when work already belongs to a selected task.

Keel MUST NOT claim to enforce the initial choice. The bootstrap, source protocol and user
guidance carry the rule to the agent that decides.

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

Keel MUST read an optional `full_mode_paths:` declaration from `keel/config.yaml`, naming paths
whose change always routes Full regardless of diff size. Each entry MUST carry a reason, and an
entry without one MUST NOT be read as a declaration: a bare path states that a file is special and
leaves a reader unable to recognise the sibling the list does not name, and the reason is the part
that transfers.

Keel MUST NOT accept a declaration in the opposite direction. There is no key by which a project
holds a path *out* of the complete flow however large its change, because every other declaration
in this file removes a confirmation and never a gate.

The path's shape MUST be checked and its existence MUST NOT be: an entry may name a file that does
not exist yet, which is the case the declaration most needs to cover.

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

When Keel cannot fully read `full_mode_paths:`, every change MUST route Full until the declaration
is corrected, and the reason MUST be reported. The other declarations in this file fail closed,
and closed for them means less proceeds without a human — `authorize:` authorizes nothing,
`triage:` admits nothing. The shared principle is to fail toward more scrutiny, and for a
declaration whose purpose is to add process, more scrutiny is more Full mode. Failing the other
way would lower the process floor on a typo, which is what the one-directional design exists to
prevent.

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

### Requirement: The declared exceptions are reported where the decision is made

`keel context` MUST report a repository's declared routing paths when it declares any, so the
exceptions arrive at the session's first decision rather than in a file the agent may not open. It
MUST stay silent when nothing is declared, because a line printed every session for the
repositories that declared nothing teaches a reader to skip the line.

#### Scenario: A declaring repository sees its exceptions at session start
- **WHEN** `keel context` runs in a repository declaring `full_mode_paths:`
- **THEN** the projection reports the declared paths with their reasons
- **AND THEN** the projection's status and next action are unchanged by the declaration

#### Scenario: A repository declaring nothing sees nothing
- **WHEN** `keel context` runs in a repository with no `full_mode_paths:` declaration
- **THEN** the projection reports no routing line at all
