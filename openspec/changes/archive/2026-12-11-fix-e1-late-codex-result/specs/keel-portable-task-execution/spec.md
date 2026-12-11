## ADDED Requirements

### Requirement: Observe the unique final answer of a qualified Codex workflow turn

A qualified E1 result read MUST inspect the original completed turn using bounded, read-only item pagination. Every row inspected MUST belong to the recorded turn. Exactly one native agent final answer MUST exist and match the recorded attempt ID with nonblank result text. A known missing, mismatched or ambiguous answer MUST yield an unavailable result with no text. Incomplete evidence MUST leave the result unknown. Legacy result behavior remains in force for older receipts.

#### Scenario: A late tool item follows the original final answer
- **WHEN** the original acknowledged E1 turn has one final answer for its own attempt and later gains a non-answer item
- **THEN** result returns the same original text and receipt, without starting a turn or asserting deployment stop

#### Scenario: Native evidence cannot prove a unique matching answer
- **WHEN** the item stream contains another turn, a wrong attempt, no final answer, multiple final answers, or cannot be fully read
- **THEN** result withholds text, preserves the receipt, and distinguishes explicit invalid evidence from incomplete observation
