# Instruction load before protocol changes

Reference revision `7dbf79cd0a265d71fe96315ac986ea73a4a9033c`, Codex skills, OpenSpec 1.14, Keel 6.0.0, 2026-12-13. Run from the project root.

```sh
python3 scripts/validation/instruction_load.py --baseline --expect 80f7ea2075dc8b7ab0d186ab5ae665ebb372bdcdc5e189dd586691b69218cec9
python3 scripts/validation/instruction_load.py --baseline --installed --tier high
python3 scripts/validation/instruction_load.py --consumer /path/to/initialized/project
python3 scripts/validation/test_instruction_load.py
```

## Cumulative UTF-8 bytes on one specified path

| Entry | Start | Lite | Full with TDD | Then diagnose | Then review |
|---|---:|---:|---:|---:|---:|
| Maintainer standard | 21,360 | 21,360 | 47,035 | 49,782 | 55,983 |
| Maintainer high | 21,360 | 21,360 | 41,971 | 44,718 | 50,919 |
| Consumer standard | 1,672 | 1,672 | 27,347 | 30,094 | 36,295 |
| Consumer high | 1,672 | 1,672 | 22,283 | 25,030 | 31,231 |

Lite ends after the start rules. The Full route uses apply and TDD, then one failure and one review. A successful run without diagnosis skips 2,747 bytes at this revision. Conditional review adds 1,629 bytes with `--conditional`. The 5,064-byte TDD guide applies to standard. The root contains 21,320 characters. Apply has 11,321 upstream characters and 2,421 in the overlay. A temporary empty project initialized by the local CLI with `--init --target codex` reproduced the consumer standard row using the repository plugin.

Use `--installed` for an empty consumer reconstructed from templates. Use `--consumer` for a real installation and `--root` for the checkout providing plugin files. Omit both for the maintainer. Use `--through lite` for a short path. Supply each additional required read, including repeats, via e.g. `--read full=docs/example.md`. Count each new mandatory reference before comparing routes. Never compare a shorter root in isolation. The report includes per-file SHA-256, unique file bytes, modeled reads and totals. Its digest includes route and revision. A missing Git object or required file invalidates that comparison.

These are static inputs. Actual host injection, caching, rereads and token use require a separate trace and remain unknown here. CLI output, change-specific artifacts, model instructions and repository code are outside these file totals. No model or runtime telemetry is involved.

## Decision map for the frozen AGENTS.md

Each range is inclusive at the reference revision. Check the negative case before accepting a relocation. Keep rules at their earliest decision point even when a plugin is unavailable.

| Lines | First decision and owner | Failure to reject |
|---|---|---|
| 4–10 | Resident startup, version, refresh and handoff | Assume a task, silently refresh, or ignore version skew |
| 11–15, 63–67 | Resident routing, hardware and Lite | Use Lite for timing changes or create a routine handoff |
| 16–20 | Full entry, authoring and native execution | Finalize a hidden choice or require a helper brief |
| 21–25 | Before external CLI use, model tier, contract and record updates | Treat a tier as a model or send a denied path |
| 26–31 | Before any write or report, mode, scope and evidence | Change a contract as a record edit or commit in implementation |
| 32–42 | Before authoring, slice start and coupled regeneration | Select an uncovered expectation or partial candidate |
| 43–47 | On retry or continuation, task and debug contract | Reset a failed checkout or change acceptance without authority |
| 48–55 | Before execution and closure, gates, invalidation and delivery | Omit an anchor, accept drift or trust an unprobed hook |
| 56–62 | Before unattended execution, triage and merge | Infer admission from a precedent or permit a merge |
| 68–77 | Before selecting checks or claiming proof, TDD and review | Count compilation alone or lose red evidence |
| 78–82 | Before communicating, resident language and choice rules | Ignore the declared language or skip the structured choice |
| 83–88 | Before findings and handoff, review | Hide open work in a handoff or omit invalidations |
| 89–96 | Before memory writes or guidance reads | Store transient facts or hide a criterion in optional guidance |
| 97–101 | Before installation or Full setup | Install automatically or substitute an unofficial schema |
| 103–end | Project conventions outside the managed block | Rewrite owner text or lose GitHub ownership |

Keep `session-start`, CLI guard and completion evidence separate from this inventory. A byte saving cannot establish that a model made the right decision.
