## Context

- F1 — OpenSpec 2.3.0 changed fresh setup to global by default. Its CLI documents `OPENSPEC_SKILLS_SCOPE=project` for repository skills and higher precedence for explicit `--scope`. See https://openspec.dev/docs/cli.
- F2 — Official OpenSpec 2.3.0 and the published Keel retirement preview reproduced absent repository overlays with the global default. The experiment-created home directory was identified by timestamps and contents, then restored by moving the entire newly created tree to a private temporary directory.
- F3 — In a read-only-home, network-disabled fixture, project scope made the official tool generate the repository's four managed overlays. Tool layouts and marker formats differ from 1.14.0.

## Decisions

- D1 — Set the project-scope environment at the existing skills-generation boundary. Retain both supported native input generations and leave explicit CLI flags to the native precedence. Basis: F1 through F3 and the existing repository overlay contract.
- D2 — Use the existing CLI validation entry to observe the external process settings before implementing. Check official standalone behavior in a disposable repository with home read-only. Keep package and machine settings out of Touch. Basis: F2 and current dependency lock.
