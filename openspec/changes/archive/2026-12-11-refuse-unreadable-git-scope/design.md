## Decisions

- D1 — Carry Git's successful paths, non-applicability, or failure separately. A guarded task-start and explicit guard start must stop on a status failure before writing a manifest or recording a task anchor. Basis: #584 and F1.
- D2 — At task completion, a recorded dirty set or an explicit base requires a readable current Git status. An unavailable comparison fails with `git-status-unavailable`. With no Git comparison requested, expose the unavailable read and leave attribution to semantic Review. Basis: #584 and F2.
- D3 — Preserve guard operation in an ordinary directory with no Git metadata. Represent this case with an omitted dirty set so it does not claim a clean Git worktree. An existing baseline, an explicit base, or an explicit Git worktree setting still requires the requested Git evidence. Basis: F2 and F3.

## Facts

- F1 — The shared reader `gitPaths` returns an empty list on process startup errors and nonzero Git status. Guard creation hashes that list and persists it as the starting dirty set.
- F2 — Scope completion checks an explicit base or a guard's dirty set when available. In their absence, existing scope attribution remains semantic; the reader currently also emits a warning about visible dirty paths.
- F3 — The established touch-write-guard fixture supports guard enforcement in a normal non-Git directory. An unrecorded dirty set is compatible with existing manifests that predate the field.
