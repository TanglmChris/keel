## ADDED Requirements

### Requirement: Explicit managed AGY workflow attempts can report their original result

`keel agy deliver --role <role> --record <attempt-id> --expect-result --text <text>` MUST record its opt-in with the original delivery before the ACP prompt. The owned session's normally ended prompt can contribute one valid final JSON object containing the exact `attemptId` and a non-empty string `result`. Keel MUST preserve the delivery identity and deduplication. A missing or wrong-ID result, a permission denial, or unconfirmed delivery MUST NOT be treated as a result.

`keel agy result --role <role> --record <attempt-id> --json` MUST return the saved original receipt and a `resultObservation` without opening ACP, repeating the prompt or mutating the receipt. It MUST distinguish an available matching saved result, an unavailable result, and an unknown delivery or registration.

#### Scenario: A workflow attempt returns a result offline without a chat todo
- **WHEN** an owned managed AGY role receives an explicit result-enabled attempt and its session ends normally with a matching envelope
- **THEN** the stored claim binds the result to the original attempt and session, and the query returns it offline

#### Scenario: A duplicate or ambiguous claim starts no replacement attempt
- **WHEN** the same attempt is delivered again or an existing declaration is unreadable
- **THEN** Keel returns or preserves the prior claim without starting another prompt or backfilling an opt-in

#### Scenario: A mismatched final envelope provides no result
- **WHEN** the original session finishes with a different attempt ID, an invalid envelope, or an unapproved tool request
- **THEN** a later offline result query cannot report an available result
