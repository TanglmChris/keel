## ADDED Requirements

### Requirement: Report typed native model unavailability on the original attempt

When the exact acknowledged Codex turn reports a failed state with native `modelNotFound`, the portable result SHALL report failed execution for reason `model-unavailable` and an unavailable result. It SHALL preserve the original acknowledgement and leave untyped or unsupported failures to their existing observation paths.

#### Scenario: The original native model is unavailable

- **WHEN** the verified original Codex turn failed with native `modelNotFound`
- **THEN** the portable read reports `failed/model-unavailable`, keeps acknowledged delivery, and returns no result text
- **AND THEN** the query starts no model requests and changes no receipt

#### Scenario: A different native failure or a textual resemblance

- **WHEN** the turn contains another error type or only a text message about a model
- **THEN** the portable result retains the existing native failure or unknown observation
