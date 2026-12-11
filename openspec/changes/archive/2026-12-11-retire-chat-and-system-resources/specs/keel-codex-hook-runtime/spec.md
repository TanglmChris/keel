## MODIFIED Requirements

### Requirement: Codex reports distinct Keel hook purposes

The Codex integration SHALL declare two distinct labels using a native supported field. Each label SHALL identify its Keel purpose and distinguish session context from the task write guard.

#### Scenario: Native hook discovery
- **WHEN** Codex loads the plugin
- **THEN** its hook metadata exposes all two labels with the original lifecycle events and commands
