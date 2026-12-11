## Context

- F1 — At 62293fa47649b6be3d4a58f57573018d6e7ba11e, pinned OpenSpec 1.14.0 accepts 42 of 42 capabilities in strict mode. The verified standalone 2.3.0 tool accepts 38.
- F2 — Keel #589 owns the published dependency change.

## Decisions

- D1 — Condense the 49 warning-producing requirements. Preserve their original identities, meaning and all original scenarios. Put detailed continuing obligations into focused scenarios as needed. Basis: the existing public behavior and strict validator evidence.
- D2 — Validate the full spec corpus with both official tools and retain the stricter expected acceptance for these capabilities. Keep product and dependency files outside the sync. Basis: the released contract and #589.
