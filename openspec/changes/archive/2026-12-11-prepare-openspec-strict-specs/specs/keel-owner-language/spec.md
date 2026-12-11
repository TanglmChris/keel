## MODIFIED Requirements

### Requirement: A declared owner language is restated where replies are written

A valid `owner_language:` tag in `keel/config.yaml` MUST appear in `keel context`. SessionStart MUST say all owner messages use it. The chat UserPromptSubmit hook MUST restate it on every prompt in every worktree, with or without a chat role, except in host-run sessions. The protocol MUST bind all owner messages to it, including structured questions and options. A malformed value MUST be reported and ignored.

#### Scenario: Every prompt restates the owner's language
- **WHEN** `keel/config.yaml` declares `owner_language: zh` and a prompt is submitted in a worktree with no chat role
- **THEN** the hook's `additionalContext` names `中文` and the structured-choice options, `keel context --json` carries `ownerLanguage` `zh`, and the session-start note states the rule

#### Scenario: A malformed language is reported
- **WHEN** `keel/config.yaml` declares `owner_language: Chinese!`
- **THEN** `keel context` warns that it is not a language tag and carries no `ownerLanguage`, and the prompt hook adds no language line
