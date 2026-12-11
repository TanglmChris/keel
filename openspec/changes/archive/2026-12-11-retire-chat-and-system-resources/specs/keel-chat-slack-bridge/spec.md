## ADDED Requirements

### Requirement: The retired chat bridge opens no connections

Keel MUST refuse the old chat bridge commands before loading bridge configuration or contacting Slack.

#### Scenario: Legacy state remains inert
- **WHEN** an old chat bridge start command is invoked with saved project settings
- **THEN** the command reports retirement without starting a bridge or transferring records

## REMOVED Requirements

### Requirement: One bridge per machine relays opted-in projects

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Outbound posts carry the role and the exact record

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Secrets are redacted before anything leaves the machine

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Inbound messages are imported only from registered people and Keel posts

**Reason**: Keel chat and Slack transport are retired.

### Requirement: A role may post as its own Slack app

**Reason**: Keel chat and Slack transport are retired.

### Requirement: A role's app takes direct messages

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Formatting is translated between Markdown and Slack mrkdwn

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Missed traffic is caught up after downtime

**Reason**: Keel chat and Slack transport are retired.

### Requirement: Tokens never enter the repository or a record

**Reason**: Keel chat and Slack transport are retired.

### Requirement: The bridge runs unattended but stays visible and controllable

**Reason**: Keel chat and Slack transport are retired.

### Requirement: The chat store is archived to an orphan branch without exposing it publicly

**Reason**: Keel chat and Slack transport are retired.

### Requirement: A superseded record's Slack copy says so

**Reason**: Keel chat and Slack transport are retired.

### Requirement: The bridge logs a repeating failure once and names a missing scope

**Reason**: Keel chat and Slack transport are retired.
