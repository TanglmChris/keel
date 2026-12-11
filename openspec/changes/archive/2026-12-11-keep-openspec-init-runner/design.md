## Context

- F1 — OpenSpec 1.14.0's `update` checks the registry and offers self-upgrade when interactive and globally installed. It provides `OPENSPEC_NO_UPDATE_CHECK`. Keel's own upgrade command owns the release dependency installation.
- F2 — evidence/registry-before.json records one read-only registry request each from `keel --init` and from explicit `keel openspec update`. Both used the actual 1.14.0 runner against an isolated HTTPS server. The explicit run saw the offered version.

## Decisions

- D1 — Set the documented opt-out only inside the existing, private OpenSpec generation environment used by Keel-driven initialization. Preserve the selected runner, project skills, overlays, and existing newer-surface safeguards. Basis: F1, F2.
- D2 — Preserve explicit OpenSpec paths, including the caller's own version-check setting. Leave the release dependency remediation and Windows native entry outside this slice and owned by #589.

## Expectation alignment

This implements the existing dependency and project-ownership boundary. The direct native update remains available with no new product choice.
