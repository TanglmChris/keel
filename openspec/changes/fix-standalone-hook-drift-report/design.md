## Context

- F1 — The independent hook manifest is readable and has its own release version. The shared script returns no comparable plugin version for that manifest.
- F2 — The script currently treats that intentional omission as an undiscovered plugin when other versions disagree.
- F3 — docs/updating.md requires byte-identical shared scripts and an independent hook version bump when a hook changes.

## Decisions

- D1 — Keep the independent hook out of the version set and preserve comparisons between readable CLI and protocol versions. Keep the unknown state for an unreadable manifest. Treat pending installations of the independent hooks as outside this comparison.
- D2 — Keep existing alignment silence and the scoped protocol remedy. Test the loaded hook in isolated startup and compact events. Compare manifest evidence from the executing hook only.
