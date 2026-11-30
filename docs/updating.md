# Updating Keel

A Keel release reaches a machine in five places: the global `keel` CLI, the Claude Code plugin, the Codex plugin, any local Google Antigravity (AGY) plugin mount, and each project's protocol block and overlays. As of 5.89.0, one command updates the first three, and as of 5.232.0 it also prints a read-only notice when AGY mounts the Keel plugin. The project protocol catches up in each project's own next session.

## One command for the machine

```bash
keel --update
```

It updates the global CLI, then the Keel plugin of each host it finds installed, through that host's own commands:

| Component | Commands it runs | Takes effect |
| --- | --- | --- |
| CLI | `npm pack @christang/keel`, `npm install -g <tarball>` | the next command that runs `keel` |
| Claude plugin | `claude plugin marketplace update keel-marketplace`, `claude plugin update keel@keel-marketplace` | a running session's next hook call; its skills after `/reload-plugins` |
| Codex plugin | `codex plugin marketplace upgrade keel-marketplace`, `codex plugin add keel@keel-marketplace` | a running session's next hook call |
| AGY plugin | read-only notice only (never modifies `~/.gemini/config/`); update your Keel plugin checkout or reinstall via `agy plugin` | the next AGY session start |

Each component prints one line, `keel update: <component>: <status> - <detail>`, where the status is one of:
- `updated A -> B` or `current B`; from the default source, the CLI line also names the version the npm registry served as its latest, so `current B` right after a release says the registry you reach does not serve the new one yet (#421);
- `absent`: the host is not installed or has no Keel plugin — a `plugin list --json` query, allowed 30 s where the update commands get five minutes, that times out is retried once (#365), and one that times out twice, exits nonzero, or prints no JSON is reported `failed` instead, naming the command and why (#354);
- `manual`: a step only you can take;
- `pending`: the Claude plugin update asked for a version the npm registry you reach does not serve yet — `claude plugin update` failed with `E404 No match found for version X` and `npm view @christang/keel version` answers an older one. The line names both versions and asks you to rerun `keel --update` in a few minutes; it does not fail the command (#421);
- `failed`: the command that failed and why — its exit status and, when the host wrote any, its last line of error output (#359) — which also makes `keel --update` exit nonzero.

When `codex plugin list --json` times out twice, `keel --update` no longer stops there (#412, 5.174.0): it reads Codex's own state — the `[marketplaces.keel-marketplace]` source in `$CODEX_HOME/config.toml` and the version under `$CODEX_HOME/plugins/cache/keel-marketplace/keel/` — and, when they show Keel installed from a Git marketplace, runs the upgrade and `plugin add` as usual. The Codex line says the list query did not answer and names the cache it read.

Right after a release, the npm registry you reach can take a few minutes to serve the new version (#421). A release is created only once registry.npmjs.org serves its version, but a proxy or mirror may still lag behind it. The Claude plugin line then reads `pending` rather than `failed`; run `keel --update` again a few minutes later. An E404 for a version the registry already serves, or one `npm view` cannot check, is still `failed`.

The Claude marketplace refresh is retried once when it fails, as the Codex one is: on a proxied link it has failed once and passed on a direct rerun (#359). A refresh that fails twice reads `failed` and says so.

`keel --update --dry-run` prints the commands and runs none. No hook ever runs any of this. Only you do, by running the command.

Three cases need you:
- **A Codex marketplace that is a local path.** `codex plugin marketplace upgrade` refreshes Git marketplaces only, and a local one follows whatever branch its checkout is on. The Codex line then reads `manual` and names the commands that make it upgradable: `codex plugin marketplace remove keel-marketplace`, then `codex plugin marketplace add TanglmChris/keel --ref main --sparse .agents/plugins --sparse plugins/keel`. Keel does not re-point it.
- **A Codex marketplace refresh that keeps failing.** Codex clones a Git marketplace with a fixed 30-second limit, and a slow or proxied link may not clone the whole repository in time (#329). `keel --update` retries the refresh once; if it fails again, the Codex line reads `failed` and names the remedy: add `sparse_paths = [".agents/plugins", "plugins/keel"]` under `[marketplaces.keel-marketplace]` in the Codex `config.toml`, so the refresh fetches only the plugin. A marketplace added with `--sparse .agents/plugins --sparse plugins/keel` already has it.
- **Changed Codex hook definitions.** Codex trusts each hook by the hash of its definition. When a release changes `hooks/codex.json`, the Codex line says so, and those hooks do not run until you review them in `/hooks`.

## Review Keel hooks in Codex

In `/hooks`, select the event and inspect the hook's source and command. Find
`keel@keel-marketplace` as the plugin source and match the command suffix
below. Codex 0.171.0 displays these labels on the hook rows. The plugin may be
installed at a different path on each machine.

| Label | Event | Command suffix | Why it runs |
| --- | --- | --- | --- |
| Keel: Session context | `SessionStart` | `scripts/session-start.js` | Reports the Keel version and the active task or next action. |
| Keel: Mail at session start | `SessionStart` | `scripts/codex-mail-hook.js" session-start` | Shows unread Keel mailbox notices when a session starts. |
| Keel: Mail before prompt | `UserPromptSubmit` | `scripts/codex-mail-hook.js" user-prompt-submit` | Shows unread Keel mailbox notices at the next prompt. |
| Keel: Write guard | `PreToolUse` | `scripts/pretooluse-guard.js` | Checks the selected task's write boundary for the tools matched by the hook. |

Both mailbox hooks report notices without marking mail read. To approve a hook,
review its source and command for the current definition. Leave an unexpected
source or command untrusted. Adding these labels changes all four definition
hashes, so existing approvals for these definitions need review after upgrade,
including the write guard. Review the new definitions before relying on the guard.

If Codex reports a hook failure again, record the Codex and Keel versions, the
event and label or command, and the error or timeout shown. App Server clients
can extract those details from the `hook/completed` notification's `run`
metadata and selected error entries. Omit private paths, input payloads and
transcript contents when reporting. A permitted hook can return an explicit
write denial; record that decision separately from an execution failure.

The four plugin, event and command combinations were confirmed using the real
`hooks/list` response from Codex CLI 0.171.0 in an isolated plugin installation.
The installed user's hook trust was untouched. The release's [native hooks
review snapshot](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/bottom_pane/snapshots/codex_tui__bottom_pane__hooks_browser_view__tests__hooks_browser_review_needed_handler.snap)
shows where Codex displays source and command.

## Background sessions that are already running

A Claude background session keeps the skills of the plugin it loaded, and nobody should have to type `/reload-plugins` into each one (#424). Two things bring it the update:

- **A shift change.** A CLI hand-over stops the old session and starts a new process, which loads the installed plugin. Measured on 2026-10-21: kaiwu-lead `0e12b6cb`, started on 5.170.0, listed the retired `keel:keel-run-single-task-goal`; `ef20932c`, started by a hand-over after 5.175.0 was installed, did not.
- **`keel --update --adopt`.** After the update, it restarts each idle background session started before the installed plugin's `lastUpdated`. It runs `claude stop`, waits for the process to exit, then `claude --bg --resume <session id>` with no prompt. The session keeps its id, worktree, chat role, and conversation; no turn runs, and the next message reaches a process on the new plugin. It leaves alone, and names, a busy or waiting session, one whose worktree has an active write guard (`keel/guard.json`, #204), and the session running the command. A resumed session's Remote Control reconnects under a new address, which is why this is opt-in.

Without `--adopt`, `keel --update` prints one `claude sessions` line naming the background sessions started before the update, when there are any.

## Projects catch up on their own

`keel --update` writes into no repository. When a session starts in a project whose protocol block is older than the running CLI, `keel context` prints a `Protocol:` line naming the refresh. A project that standing-authorizes `protocol-refresh` in `keel/config.yaml` lets that session run it, and otherwise the session asks.

The refresh brings the overlays of every target the project carries forward, not only the target the session runs on. `keel --doctor` reports an overlay left at another version as `stale`.

## What a running session picks up

| Event | Claude Code | Codex |
| --- | --- | --- |
| New session | Loads the installed plugin. | Loads the installed plugin. |
| Resume | A resumed session is a new process and loads the installed plugin (not separately probed). | A resumed thread's next hook runs the installed plugin, as the next row shows. |
| Next hook call in a running session | From 5.89.0, each Keel hook hands the event to the newest installed copy of itself with the same major version. A session loaded before 5.89.0 keeps its loaded hooks. | Runs the installed plugin: Codex resolves the plugin root at every hook call [1]. |
| Compact, clear | Fires SessionStart, which hands off as in the row above. Before 5.89.0 it ran the loaded version (#172). | Same as the next hook call. |
| Skills | Stay at the loaded version until `/reload-plugins`, a new session, or a restart (see below). After a hand-off, SessionStart says so in one line, and only when they changed. | Not probed. |
| Write guard during a task | Keeps the loaded guard while `keel/guard.json` exists, and hands off on the first check after it is cleared. | Switches at the next call, which the host decides. The decision depends only on the `keel-write-guard/v1` manifest, and an unknown schema fails closed. |
| Old version directory | Kept, so a loaded session's scripts keep working. | Deleted on upgrade, which does not matter because hooks are resolved per call [1]. |

[1] Measured with codex-cli 0.159.3 on 2026-10-03 and recorded on [#204](https://github.com/TanglmChris/keel/issues/204):
- In one long-lived `codex app-server`, a thread's next hook after `codex plugin add` of a newer version ran that version from its new directory.
- The old directory had been deleted.
- Both hooks stayed trusted, because their definitions had not changed.

`node scripts/run_python.js scripts/validate_codex_receiving.py --native-upgrade` repeats this in an isolated `CODEX_HOME`, with no model run and no personal trust written.

The Claude rows are covered by `hook-hands-off-to-installed-update`, `guard-keeps-loaded-logic-under-manifest`, and `adopted-update-is-silent-unless-reload` (`scripts/validation/hosts.py` and `guard.py`, run through `scripts/validate_plugin.py`), and by #172 for the behavior before 5.89.0.

## Measured across two releases

On 2026-10-03, with 5.89.0 installed and loaded:
- A headless Claude Code 2.1.283 session (`claude -p --input-format stream-json --include-hook-events`) and a `codex app-server` (codex-cli 0.159.3, the owner's real Codex home, model requests captured locally) were started and kept running.
- 5.89.1 was published, carrying a skill-text change.
- One `keel --update` reported `cli`, `claude plugin`, and `codex plugin` each `updated 5.89.0 -> 5.89.1`.
- The project's protocol was then refreshed to 5.89.1.

Results:
- **Claude.** The session still reported keel loaded from `…/keel/5.89.0`. Its SessionStart after `/compact`, with no `/reload-plugins`, said: "Hooks now run the installed plugin 5.89.1 in place of the loaded 5.89.0; its skills changed, and `/reload-plugins` loads them — the only step left." It carried no drift line.
- **Codex.** The running app-server's four Keel hooks stayed `trusted`, and a new thread's SessionStart projection carried no drift line against CLI and protocol 5.89.1. A stale 5.89.0 plugin would have named itself in one.
