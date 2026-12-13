# Updating Keel

The global CLI, Claude plugin and Codex skills follow the Keel product version.
Codex hooks have an independent release and approval cycle. If you have the
bundled Codex plugin, read [the migration steps](#codex-hook-migration) first.
AGY mounts receive a read-only notice. Project protocols refresh separately.

## Updating to a release that retires coordination

Identify launchers and jobs that call `keel chat`, `keel mail`, `keel shift`,
`keel patrol`, or named resource lease operations. Keep those consumers on
their existing fixed release until their replacements are verified.

Use `keel role` for worktree identity and `keel workflow deliver` and
`keel workflow result` for managed execution. Historical coordination files
stay in the Git common directory. Git branch locks continue through
`keel lock acquire --branch`.

## One command for the machine

```bash
keel --update
```

It updates the CLI and installed host components through their native commands. A bundled Codex install stays in place for manual migration.

| Component | Commands it runs | Takes effect |
| --- | --- | --- |
| CLI | `npm pack @christang/keel`, `npm install -g <tarball>` | the next command that runs `keel` |
| Claude plugin | `claude plugin marketplace update keel-marketplace`, `claude plugin update keel@keel-marketplace` | a running session's next hook call; its skills after `/reload-plugins` |
| Codex plugin | `codex plugin marketplace upgrade keel-marketplace`, `codex plugin add keel@keel-marketplace` | current skills via `keel codex skill` in the same session |
| AGY plugin | read-only notice only (never modifies `~/.gemini/config/`); update your Keel plugin checkout or reinstall via `agy plugin` | the next AGY session start |

Each component prints one line, `keel update: <component>: <status> - <detail>`, where the status is one of:
- `updated A -> B` or `current B`; from the default source, the CLI line also names the version the npm registry served as its latest, so `current B` right after a release says the registry you reach does not serve the new one yet (#421);
- `absent`: the host is not installed or has no Keel plugin — a `plugin list --json` query, allowed 30 s where the update commands get five minutes, that times out is retried once (#365), and one that times out twice, exits nonzero, or prints no JSON is reported `failed` instead, naming the command and why (#354);
- `manual`: a step only you can take;
- `pending`: the Claude plugin update asked for a version the npm registry you reach does not serve yet — `claude plugin update` failed with `E404 No match found for version X` and `npm view @christang/keel version` answers an older one. The line names both versions and asks you to rerun `keel --update` in a few minutes; it does not fail the command (#421);
- `failed`: the command that failed and why — its exit status and, when the host wrote any, its last line of error output (#359) — which also makes `keel --update` exit nonzero.

When `codex plugin list --json` times out twice, `keel --update` no longer stops there (#412, 5.174.0): it reads Codex's own state — the `[marketplaces.keel-marketplace]` source in `$CODEX_HOME/config.toml` and the version under `$CODEX_HOME/plugins/cache/keel-marketplace/keel/` — and, when they show Keel installed from a Git marketplace, runs the upgrade and `plugin add` only for a verified skills-only install. The Codex line says the list query did not answer and names the cache it read.

Right after a release, the npm registry you reach can take a few minutes to serve the new version (#421). A release is created only once registry.npmjs.org serves its version, but a proxy or mirror may still lag behind it. The Claude plugin line then reads `pending` rather than `failed`; run `keel --update` again a few minutes later. An E404 for a version the registry already serves, or one `npm view` cannot check, is still `failed`.

The Claude marketplace refresh is retried once when it fails, as the Codex one is: on a proxied link it has failed once and passed on a direct rerun (#359). A refresh that fails twice reads `failed` and says so.

`keel --update --dry-run` prints the commands and runs none. No hook ever runs any of this. Only you do, by running the command.

Three cases need you:
- **A Codex marketplace that is a local path.** `codex plugin marketplace upgrade` refreshes Git marketplaces only, and a local one follows whatever branch its checkout is on. The Codex line then reads `manual` and names the commands that make it upgradable: `codex plugin marketplace remove keel-marketplace`, then `codex plugin marketplace add TanglmChris/keel --ref main --sparse .agents/plugins --sparse plugins/keel`. Keel does not re-point it.
- **A Codex marketplace refresh that keeps failing.** Codex clones a Git marketplace with a fixed 30-second limit, and a slow or proxied link may not clone the whole repository in time (#329). `keel --update` retries the refresh once; if it fails again, the Codex line reads `failed` and names the remedy: add `sparse_paths = [".agents/plugins", "plugins/keel"]` under `[marketplaces.keel-marketplace]` in the Codex `config.toml`, so the refresh fetches only the plugin. A marketplace added with `--sparse .agents/plugins --sparse plugins/keel` already has it.
- **Codex hook review.** Codex 0.177.3 verifies plugin contents at execution. A version stamp in an integrated plugin can invalidate approval even when the command stays identical. The independent `keel-hooks` plugin has its own version and contains only its manifest, hook configuration and runtime scripts.

## Update inside an open Codex session

After [one-time migration](#codex-hook-migration), wait for the current command or turn to finish. Leave the original Codex session open. Run the update and ask Codex in that same thread to read the skill it needs, for example:

```sh
keel --update
keel --version
keel codex skill
keel codex skill context
```

The last two commands list the running CLI's portable skills and print a named skill with its source path, version and any adjacent guidance. They read directly from the CLI package, even when Codex remembers an older plugin path. They do not run the skill, alter the conversation or start a new turn. Follow the skill's invocation rules. Past instructions remain in history. Native menus and automatic discovery may still need a host refresh.

If a component reports failure or the version is unexpected, check `command -v keel` and the component versions before continuing. Unknown names fail without reading another release. Fix the installation and retry the read, without replaying the previous task. Treat hook review separately.

### When an open thread cannot see hooks

After a successful skills update with independent hooks installed, `keel --update` compares the invoking Codex thread with its working directory on the default local daemon. It uses `CODEX_THREAD_ID` from the session. A matching inventory needs no reload. To repeat just this check after migration, ask Codex to run the following in the affected thread.

```sh
keel codex refresh-hooks
```

If both independent hooks are present and enabled in the directory but the thread has stale definitions, Keel requests one native configuration reload with no edits. **All loaded threads on that daemon may pick up pending configuration changes.** Keel then verifies discovery on the original thread. It never grants trust, restarts a session or replays a turn. Dry runs skip the reload.

The standalone check returns zero only when both views agree and both hooks are trusted. A `manual` result during update leaves the installation result intact. Inspect `/hooks` for any pending review. If there is no reachable shared daemon or the host lacks this API, open a new session in the same worktree to inspect the hooks. Approval in another session alone does not prove discovery on the original thread.

## Codex hook migration

Use a release containing both marketplace entries. Before switching from a bundled release, install the matching new CLI directly. An older updater cannot enforce the migration pause. The new `keel --update` preserves a bundled or unverified installation for manual migration, including when listing falls back to the cache. The CLI and Claude updates proceed independently.

1. Pause writes and pushes. Save the old marketplace reference and plugin version. Keep the old installation if either new entry is unavailable.
2. Refresh the Git marketplace and verify both entries with `codex plugin list`. A local marketplace needs a checkout containing the split. Keep the original sparse paths.
3. Install the independent hooks first, then replace the bundled plugin with the skills release. Avoid running any tasks while both providers are present.

```sh
codex plugin marketplace upgrade keel-marketplace
codex plugin list
codex plugin add keel-hooks@keel-marketplace
codex plugin add keel@keel-marketplace
```

4. Run `keel codex refresh-hooks` inside the original thread when supported. With an older CLI or an unavailable daemon, start a new session. Use `/hooks` to inspect the source and approve the two hooks below. Verify one of each, with no duplicate from `keel`, before resuming work. If migration fails, keep writes paused. Restore the previous marketplace reference and bundled version, remove the separate plugin with `codex plugin remove keel-hooks@keel-marketplace` and recheck approval.

Routine updates now refresh only skills on Codex. To take a new hook release, review the bundle changes, explicitly run `codex plugin add keel-hooks@keel-marketplace` after marketplace refresh and review it in `/hooks`. Keel never grants trust. For maintainers, keep the standalone scripts byte-identical to their shared sources and bump the independent manifest version when the bundle changes.

## Review Keel hooks in Codex

In `/hooks`, select the event and inspect the hook's source and command. Find
`keel-hooks@keel-marketplace` as the plugin source and match the command suffix
below. Codex 0.171.0 displays these labels on the hook rows. The plugin may be
installed at a different path on each machine.

| Label | Event | Command suffix | Why it runs |
| --- | --- | --- | --- |
| Keel: Session context | `SessionStart` | `scripts/session-start.js` | Reports the Keel version and the active task or next action. |
| Keel: Write guard | `PreToolUse` | `scripts/pretooluse-guard.js` | Checks the selected task's write boundary for the tools matched by the hook. |

Review the installed context and guard commands in Codex before relying on them.

If Codex reports a hook failure again, record the Codex and Keel versions, the
event and label or command, and the error or timeout shown. App Server clients
can extract those details from the `hook/completed` notification's `run`
metadata and selected error entries. Omit private paths, input payloads and
transcript contents when reporting. A permitted hook can return an explicit
write denial; record that decision separately from an execution failure.

## Background sessions that are already running

A Claude background session keeps the skills of the plugin it loaded, and nobody should have to type `/reload-plugins` into each one (#424). Use the explicit adoption operation:

- **`keel --update --adopt`.** After the update, it restarts each idle background session started before the installed plugin's `lastUpdated`. It runs `claude stop`, waits for the process to exit, then `claude --bg --resume <session id>` with no prompt. The session keeps its id, worktree, worktree role, and conversation; no turn runs, and the next message reaches a process on the new plugin. It leaves alone, and names, a busy or waiting session, one whose worktree has an active write guard (`keel/guard.json`, #204), and the session running the command. A resumed session's Remote Control reconnects under a new address, which is why this is opt-in.

Without `--adopt`, `keel --update` prints one `claude sessions` line naming the background sessions started before the update, when there are any.

## Projects catch up on their own

`keel --update` writes into no repository. When a session starts in a project whose protocol block is older than the running CLI, `keel context` prints a `Protocol:` line naming the refresh. A project that standing-authorizes `protocol-refresh` in `keel/config.yaml` lets that session run it, and otherwise the session asks.

The refresh brings the overlays of every target the project carries forward, not only the target the session runs on. `keel --doctor` reports an overlay left at another version as `stale`.

### Share one reviewed upgrade across worktrees

In the maintenance checkout, generate the protocol update with the current CLI and review it as a dedicated Git commit. The commit must advance the managed stamp to the running CLI version. Include only Keel protocol carriers, OpenSpec config and templates, or the managed OpenSpec skill overlays. Keel checks that project prose outside managed blocks is unchanged. Keep unrelated code, permissions changes and host settings out of the reviewed commit.

```bash
keel protocol prepare --commit <reviewed-commit>
keel protocol status
keel protocol apply
```

This records one patch under the common Git directory. A clean compatible checkout can apply it without a merge or commit. The worktree keeps the resulting diff for review. To enable application from supported SessionStart events, the maintainer repeats prepare with `--auto`. `keel protocol disable` returns the shared plan to manual mode. A pinned checkout can use `keel protocol pin` and later `keel protocol unpin`.

Codex and Claude check on supported startup, resume and compact events. A host with no observable clear event checks on its next supported boundary. The hook updates the checkout it starts in and reports the disk version separately from session and plugin state. Open a new session to verify that the host has read the updated instructions. For a host without a supported hook, use `keel protocol status` and `keel protocol apply`.

Dirty, detached, locked, guarded and managed-role worktrees defer. A differing baseline stays on its current version until a maintenance checkout prepares a compatible reviewed diff. Retry a deferred checkout after clearing the reason shown by status. A finished patch can be recovered after an interrupted receipt write. If Git shows a partial edit, compare it with the reviewed commit before resolving it manually. `keel protocol rollback` reverses the verified applied image when those files still match and are unstaged. It pauses automatic reapplication in that worktree.

## What a running session picks up

| Event | Claude Code | Codex |
| --- | --- | --- |
| New session | Loads the installed plugin. | Loads the installed plugin. |
| Resume | A resumed session is a new process and loads the installed plugin (not separately probed). | A resumed thread's next hook runs the installed plugin, as the next row shows. |
| Next hook call in a running session | From 5.89.0, each Keel hook hands the event to the newest installed copy of itself with the same major version. A session loaded before 5.89.0 keeps its loaded hooks. | Skills updates leave the installed hook bundle in place. Verify hook upgrades in a fresh session. |
| Compact, clear | Fires SessionStart, which hands off as in the row above. Before 5.89.0 it ran the loaded version (#172). | Same as the next hook call. |
| Skills | Stay at the loaded version until `/reload-plugins`, a new session, or a restart (see below). After a hand-off, SessionStart says so in one line, and only when they changed. | Read current instructions with `keel codex skill <name>` in the same thread. |
| Write guard during a task | Keeps the loaded guard while `keel/guard.json` exists, and hands off on the first check after it is cleared. | Switches at the next call, which the host decides. The decision depends only on the `keel-write-guard/v1` manifest, and an unknown schema fails closed. |
| Old version directory | Kept, so a loaded session's scripts keep working. | The skills cache can be replaced independently of the hooks cache. |

Historical behavior before bundle fingerprinting, measured with codex-cli 0.159.3 on 2026-10-03 and recorded on [#204](https://github.com/TanglmChris/keel/issues/204):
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
