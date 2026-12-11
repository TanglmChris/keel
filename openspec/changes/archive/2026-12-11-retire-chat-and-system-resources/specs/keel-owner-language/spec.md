## MODIFIED Requirements

### Requirement: A declared owner language is restated where replies are written

`keel/config.yaml` MAY declare `owner_language:` with a language tag. When it does, `keel context` MUST carry the tag and the session-start projection MUST state that every message to the owner is in that language, with or without a worktree role, except in a host-run session. A malformed value MUST be reported and ignored. The protocol MUST make the declared language binding for every message to the owner, including the question and options of a structured-choice prompt.

#### Scenario: Every prompt restates the owner's language
- **WHEN** `keel/config.yaml` declares `owner_language: zh` and SessionStart runs in an unbound worktree
- **THEN** the session projection states the rule in `中文` and includes structured-choice options, and `keel context --json` carries `ownerLanguage` `zh`

#### Scenario: A malformed language is reported
- **WHEN** `keel/config.yaml` declares `owner_language: Chinese!`
- **THEN** `keel context` warns that it is not a language tag and carries no `ownerLanguage`, and the session projection adds no language line

## REMOVED Requirements

### Requirement: The owner's language is restated after runs of tool calls

**Reason**: The Claude PostToolUse mailbox hook is retired. SessionStart carries the language rule.
