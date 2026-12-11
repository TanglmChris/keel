## Context

- F1 — The OpenSpec v1.14.0 and v2.0.0 skill generators embed `generatedBy`. The v2.1.0 and v2.3.0 shared-skill emitters select a stable published rendering that deliberately removes that line. Source: https://github.com/Fission-AI/OpenSpec/blob/v2.1.0/src/core/shared/skill-generation.ts and https://github.com/Fission-AI/OpenSpec/blob/v2.3.0/src/core/skill-installer.ts.
- F2 — A read-only-home, network-disabled exercise of the official 2.3.0 executable generated unstamped local skills under `.agents/skills`. The directory contains its target marker and generated skills declare their OpenSpec author in frontmatter. Keel with 1.14.0 rewrote the generated skill in a separate disposable repository.
- F3 — The existing downgrade contract lets Keel update the protocol and overlays while protecting upstream skills. A project can still explicitly invoke its native OpenSpec update.

## Decisions

- D1 — Keep the existing stamped comparison. When the shared project directory has its target marker and an OpenSpec-authored skill lacks its generator stamp, the selected CLI must be at least 2.1.0 before Keel automatically forces that shared layout through generation. This is a format check, so diagnostics do not assign an exact version to the files. Other unmarked layouts do not use this check. Basis: F1 through F3.
- D2 — Reuse one compatibility outcome for init and doctor. Continue refreshing protocol and Keel overlays on a skipped rewrite. Do not block native pass-through requests. Basis: F3 and #589.
- D3 — Regress official and unrelated unmarked fixture behavior through init and doctor. Verify the official 2.3.0 surface on a disposable repository again before archive. Basis: F2.
