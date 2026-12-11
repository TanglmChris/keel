## MODIFIED Requirements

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
