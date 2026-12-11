## Purpose

Define the per-machine Slack bridge that carries a repository's group chat to sessions on other machines and to the owner's phone: which projects it serves, how records go out and come in, the redaction and registration rules that keep secrets in and strangers out, where its tokens live, how it runs unattended yet stays visible and controllable, and the orphan-branch archive that keeps the history beyond Slack's retention.

## Requirements

### Requirement: The retired chat bridge opens no connections

Keel MUST refuse the old chat bridge commands before loading bridge configuration or contacting Slack.

#### Scenario: Legacy state remains inert
- **WHEN** an old chat bridge start command is invoked with saved project settings
- **THEN** the command reports retirement without starting a bridge or transferring records
