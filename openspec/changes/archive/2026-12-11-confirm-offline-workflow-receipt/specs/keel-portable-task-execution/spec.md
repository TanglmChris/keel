## ADDED Requirements

### Requirement: A portable repeat can confirm a retained original acknowledgement offline

The portable submission interface SHALL return acknowledgement from a verified original
explicit Codex receipt without requiring a live endpoint. It SHALL verify current
ownership and original attempt identity and SHALL use the existing qualified delivery
admission for qualified attempts.

#### Scenario: The caller lost its response and the endpoint closed
- **WHEN** a portable caller repeats an explicitly enrolled delivered attempt whose local original owner and context are still verified
- **THEN** Keel acknowledges that original attempt without contacting the endpoint, altering its claim or starting another turn

#### Scenario: The local evidence does not establish a portable acknowledgement
- **WHEN** the original claim is uncertain, malformed, unqualified for result collection, belongs to another current owner, or requires an explicit stronger contract
- **THEN** the offline path yields no acknowledgement and the existing adapter checks still apply
