## Context

- F1 — #607 is merged at 201108828e7790e539638f46bdb25edd858089d3. OpenSpec 1.14.0 strictly accepts all 42 capabilities and the official 2.3.0 Linux binary accepts 31.
- F2 — #589 owns the released dependency upgrade. The local tests here use the pinned and previously verified standalone binaries.

## Decisions

- D1 — Rewrite only the 16 warning-producing requirements in the three selected capabilities. Retain each heading and every original scenario byte-for-byte. Carry necessary long-form refusal and diagnosis details into named scenarios. Basis: strict validator evidence and the existing behavior contract.
- D2 — Verify the entire spec corpus on both official versions. Leave package and runtime paths outside Touch. Basis: #589 and the published dependency boundary.
