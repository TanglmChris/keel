# keel-owner-language

## Purpose

Define how a repository declares the language every message to its owner is written in, and how Keel restates that
rule where replies are written, so an agent that works and reads in another language still addresses the owner in theirs.

## Requirements

### Requirement: A declared owner language is restated where replies are written

A valid `owner_language:` tag in `keel/config.yaml` MUST appear in `keel context`. The session-start projection MUST say every message to the owner uses it, with or without a worktree role, except in host-run sessions. The protocol MUST bind every owner message, including structured questions and options. A malformed value MUST be reported and ignored.

#### Scenario: Every prompt restates the owner's language
- **WHEN** `keel/config.yaml` declares `owner_language: zh` and SessionStart runs in an unbound worktree
- **THEN** the session projection states the rule in `中文` and includes structured-choice options, and `keel context --json` carries `ownerLanguage` `zh`

#### Scenario: A malformed language is reported
- **WHEN** `keel/config.yaml` declares `owner_language: Chinese!`
- **THEN** `keel context` warns that it is not a language tag and carries no `ownerLanguage`, and the session projection adds no language line
