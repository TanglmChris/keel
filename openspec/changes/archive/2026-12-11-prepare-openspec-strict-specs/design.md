## Context

- F1 — OpenSpec 1.14.0 accepts the current 40 specs in strict mode. The official 2.3.0 validator refuses 29 of them for long requirement bodies. Basis: [Keel #589 comparison](https://github.com/TanglmChris/keel/issues/589#issuecomment-7618253303).
- F2 — Five capabilities have a single such finding. Each can retain its existing obligations with a single shorter requirement body and no scenario change. Basis: the numbered requirement in the official validator's JSON report for each capability.

## Goals / Non-Goals

Use the same requirement and scenario identifiers with a concise description that passes both validators. The dependency release and remaining compatibility work stay owned by [#589](https://github.com/TanglmChris/keel/issues/589).

## Decisions

- D1 — Preserve the existing one-to-one requirement and scenario structure. Shorten phrasing and remove explanatory repetition while preserving the conditions, effects, scope and prohibited actions. Basis: F1, F2 and the requested incremental upgrade.
- D2 — Compare authoritative spec text and retain strict validation in both versions. Basis: current Keel release validation and the upgrade compatibility requirement in #589.

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

Concise wording can erase a condition. Check each revised body against its original obligations and compare all scenario bytes through sync.

## Open Questions

None for the five equivalent rewrites.
