# Keel Changelog

## 6.2.0 - Verified role adoption and repository coordination

- Inspect Codex roles with `doctor`, reset or retire verified self-owned roles, and explicitly adopt a named idle foreground successor. A registered restrictive policy must match exactly. The successor needs its own qualification for E1, and new deliveries require the current generation. Original results remain visible by attempt ID (#628, #634).
- Discover and share worktree roles without sharing execution authority, find project acceptance methods, and store local handoff notes (#621, #622, #625).
- Inventory branches offline and verify open GitHub reviews and unchanged tips before deleting authorized branches (#623).
- Track delivery goals across local worktrees with preserved deadlines, independent evidence and refreshable alerts for a polling host (#630).
- Reconcile delivery packages across GitHub repositories with exact candidates, original receipts, independent sign-off and preserved temporary refs. Scoped target authorization and explicit confirmation guard each issue close, with a durable request and readback (#636).
- Apply a maintainer-reviewed protocol patch in eligible worktrees only after opt-in. Independent Codex hooks preserve protocol diagnostics without reporting the separately versioned bundle as a missing plugin (#632, #633).
- Record a superseded change with its original unchecked tasks and evidence, and exclude that change from Keel's active task selection (#635).
- The independent Codex hooks are 1.2.0. Review and install that bundle separately. OpenSpec stays at 1.14.0 and the minimum Node version stays at 22.20.0.

## 6.1.0 - Lighter OpenSpec tasks and flexible test order

- Choose `Strategy: behavior` explicitly for ordinary features. Test in either order and record each public outcome once. Missing strategies still fail. Keep regression-first for defects and preserve specialist checks and review.
- Omit the entire Evidence block on a fresh compact task. `keel context` recommends `task-start --record` when the record can be generated safely. Existing contracts and fingerprints stay valid.
- Shorter OpenSpec instructions and focused skills leave planning and delegation to the agent within host and task limits. No model performance change is claimed.
- Upgrade all clients before adopting the new strategy. Run `keel --update` and refresh project templates with `keel --init --target <target>` when no task guard is active. OpenSpec stays at 1.14.0 and the independent Codex hook bundle is unchanged.

## 6.0.1 - Refresh Codex hooks in an open thread

- After a successful skills update, `keel --update` checks whether the invoking Codex thread sees the installed Keel hooks. Run `keel codex refresh-hooks` inside an affected thread to check separately.
- If the thread has stale hook definitions, Keel requests one configuration reload. All loaded threads on the same daemon may pick up pending settings. Matching definitions need no reload.
- The independent `keel-hooks` plugin stays at 1.0.0. Approval remains manual in `/hooks`. See the [upgrade and migration guide](https://github.com/TanglmChris/keel/blob/v6.0.1/docs/updating.md).

## 6.0.0 - Update Keel in an open Codex thread

- Use `keel codex skill` to list current skills or `keel codex skill <name>` to read instructions directly from the installed CLI between operations (#625).
- This release brings the 6.0 retirement changes to npm latest. Check [retired commands and migration](../docs/updating.md#updating-to-a-release-that-retires-coordination) before upgrading consumers.
- Separate Codex hook approval from routine skills releases. Bundled Codex installs require [manual migration](../docs/updating.md#codex-hook-migration). The independent `keel-hooks` plugin starts at 1.0.0.

### 6.0.0-rc.6 - Upgrade existing managed Codex roles in place

- Inspect and approve E1 registration on the original quiescent thread, including after a completed endpoint migration (#624).
- Preserve policy, history and receipts. Withdraw an unused upgrade with the original plan.
- This prerelease uses the opt-in `retirement` npm channel.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 6.0.0-rc.6; the OpenSpec dependency pin stays `1.14.0`.

### 6.0.0-rc.5 - Codex model availability and approval recovery

- Report typed Codex model unavailability independently from generic failures on the original acknowledged workflow attempt (#544).
- Document native approval recovery across listener loss and the interrupted outcome after App Server process loss (#544).
- This prerelease remains on the opt-in `retirement` npm alias.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 6.0.0-rc.5; the OpenSpec dependency pin stays `1.14.0`.

### 6.0.0-rc.4 - Durable AGY results and native terminal evidence

- Preserve a confirmed AGY result before native cleanup, so a controller exit at that point leaves the original result available (#544).
- Observe native AGY refusal and cancellation as terminal for an explicit workflow attempt, with the original acknowledgement and no partial result (#544).
- This prerelease is available through the opt-in `retirement` npm alias.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 6.0.0-rc.4; the OpenSpec dependency pin stays `1.14.0`.

### 6.0.0-rc.3 - Predictable initialization and native AGY dispatch recovery

- Use the initially selected OpenSpec for Keel-driven project generation. Native version checks remain available to explicit OpenSpec updates (#589).
- Preserve an unsubmitted AGY attempt when native session resume or configuration fails. Retrying an original attempt after recovery can submit its first prompt, while previously recorded uncertain prompts remain guarded (#544).
- The prerelease is available through the opt-in `retirement` npm alias.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 6.0.0-rc.3; the OpenSpec dependency pin stays `1.14.0`.

### 6.0.0-rc.2 - Native approval observation and OpenSpec compatibility

- The portable result query exposes read-only native Codex approval waits when callers opt in with `--observe` (#544).
- Keep OpenSpec skill generation project-local and preserve newer project skills when an older OpenSpec runner initializes the repository. The real release checks verify the installed dependency graph during clean install and upgrade (#589).
- This prerelease remains available through the `retirement` npm alias. Existing stable installations can keep their current version.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 6.0.0-rc.2; the OpenSpec dependency pin stays `1.14.0`.

### 6.0.0-rc.1 - Retire chat, shifts, and local resource coordination

- Remove Keel chat and mailbox commands, chat-driven dispatch, and session shift scheduling (#606).
- Remove advisory resource leases, disk checks, and weekly quota checks. Existing coordination records stay on disk, and branch locks remain available (#606).
- Keep explicit native workflow delivery and result lookup, registered role identity, and original attempt receipts (#544, #606).
- The npm package is opt-in through the `retirement` distribution tag. Select the exact version with `npm pack @christang/keel@6.0.0-rc.1`. Keep existing consumer pins until the consumer's cutover is ready.
- Require Node.js 22.20.0 or newer. OpenSpec remains pinned at 1.14.0 while the upgrade is tracked in #589.

## 5.235.0 - Bounded session startup and portable workflow execution

- Keep SessionStart focused on task continuity. Defer the repository-wide local-only inventory, reserve time within the host deadline, and distinguish timeout, nonzero exit and empty output (#600).
- Support portable managed Codex and AGY workflow delivery and result queries. Recover the original acknowledged Codex turn after a lost native reply on verified Codex 0.175.0 and 0.177.1, including offline confirmation after the receipt is saved (#544).
- Default ordinary work to a lightweight workflow and preserve stronger evidence and authority checks for changes that need them (#544).
- Require Node.js 22.20.0 or newer. The CLI reports the running and required versions if the runtime is too old. The repository runs its full gate at the stated floor.
- Archive an isolated Codex-to-AGY continuation acceptance case. The owner approved publication before production-host verification. Deployment verification follows the release (#544).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.235.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.234.2 - Codex single-host workflow operations and original results

- Add the opt-in `keel-codex-workflow/v1` contract for independently registered Codex 0.173.0 hosts. It exposes supported capabilities, preserves the original same-ID delivery receipt, and allows the original attempt to be inspected without Chat (#544, #585).
- Read a unique final answer for the original turn and record even when a tool item is appended later. Missing, mismatched, or ambiguous answers stay unavailable. The original receipt remains readable while the host is offline.
- The deployment owns write-admission, process containment, and stop evidence. Keel reports unknown when stop cannot be established from its host observations.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.234.2; the OpenSpec dependency pin stays `1.14.0`.

## 5.234.1 - Observe Codex workflow results by attempt ID

- Allow workflows to opt in at delivery with `keel codex deliver --expect-result` and read the original managed attempt with `keel codex result`. The command verifies the exact native turn, its final answer, and current ownership. A workflow can keep its own task and acceptance records without a chat todo (#544, #585).
- Codex and AGY share an exclusive role registration boundary and consistent receipt selection for legacy chat queries (#544, #582).
- Document local receipt lifetime and publish isolated replays for duplicate delivery, explicit refusal, uncertain submission and observation, exact final answers, and a background tool writing after the original turn exhausts usage.
- Version alignment keeps the npm package, Claude/Codex/AGY plugin manifests, protocol docs, and changelog at Keel 5.234.1. The OpenSpec dependency remains pinned to `1.14.0`.

## 5.234.0 - Daemonless managed AGY roles over on-demand ACP

- Add `src/core/agy-host.js` and `keel agy list|status|start|deliver|handover|drain` for daemonless managed Google Antigravity (AGY) roles over on-demand `agy acp --stdio --sandbox --disable-telemetry`, with atomic per-role lock acquisition, persistent role ownership (`<chat-root>/agy-roles/<role>.json`) and client-side `session/list` `cwd` enforcement.
- Enforce conservative permissions on managed AGY roles: default native mode `default` with `--sandbox`, explicit `--mode default|accept-edits|auto|plan` (and optional `--model`) persisted and reapplied on every `deliver`/`handover`, never passing `--dangerously-skip-permissions`, and cancelling non-interactive `session/request_permission` requests to durable `permission-blocked` delivery claims without auto-replay.
- Wire managed AGY roles into `keel tick` (`result.agy`, excluding AGY roles from Claude's `wakeEnded` CLI resume path), offline `keel chat show <todo-id> --json` / `--collect` receipt and structured `{ taskId, result }` inspection, and conservative `host.managedRoles` (`level: "manual"`) diagnostics in `keel capabilities --target agy --json` and `keel --doctor --target agy`.
- Update `AGENTS.md` (within AGY's 24,000-byte per-file rule cap), `docs/host-contract.md`, `docs/cli-team.md`, `docs/cli-team.zh-CN.md`, `README.md`, and `README.zh-CN.md`, and add high-fidelity stand-in ACP validation (`agy-managed-host`) alongside dated real-host `agy 1.5.20` end-to-end evidence in `openspec/changes/archive/2026-12-02-agy-managed-roles/`.
- Version alignment: the npm package, Claude/Codex/AGY native plugin manifests, protocol docs, and this changelog share Keel 5.234.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.233.0 - AGY mailbox notices, external agent catalog, workflow skills, and 24 KB rule fit

- Add non-consuming AGY mailbox notice hook (`plugins/keel/scripts/agy-mail-hook.js`) registered under `SessionStart` and `PreInvocation` in `plugins/keel/hooks.json`, with turn-start (`invocationNum === 0`) gating, per-conversation `os.tmpdir()` dedup (`0o700`), `workspacePaths[0]` fallback, and non-blocking manual fallback notices (#576).
- Bundle `agy` in `keel agents` (`src/core/agents.js`) with `-p="$(cat {prompt})"` prompt delivery, `2> {out}.stderr` stderr capture, honest terminal-only `--sandbox` boundary requiring a separate worktree, and dated headless pitfalls measured on `agy 1.5.20` (#576).
- Ship canonical portable workflow skills (`context`, `start`, `done`, `chat`, `shift`, `feedback`) under `src/skills/` and `plugins/keel/skills/` with host-additive `user-invocable: false` and `disable-model-invocation: true`, enabling explicit `/keel:<name>` invocation on AGY without duplicating Claude's `/` menu or allowing model auto-invocation (#576).
- Fit Keel's repository `AGENTS.md` under AGY's 24,000-byte per-file rule cap (`21,758` bytes, moving background anecdotes to `docs/project-conventions.md` with zero normative rule loss) and lock the cap against regression in validation (#576).
- Version alignment: the npm package, Claude/Codex/AGY native plugin manifests, protocol docs, and this changelog share Keel 5.233.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.232.1 - Polish AGY doctor diagnostics, SessionStart wording, and repo skills

- Keep `keel --doctor --target agy` strictly scoped to `.agents/skills` (never falling back to legacy `.codex/skills` or `$CODEX_HOME/prompts` and reporting AGY-accurate remediation wording) (#576).
- Remove Claude-only `/reload-plugins` drift wording from AGY `SessionStart` notices and fall back to `workspacePaths[0]` when `cwd` is absent (#576).
- Populate `.agents/skills/openspec-*` in Keel's repository and document AGY read-only `--update` and plugin `commands/` behavior in `docs/updating.md`, `docs/commands.md`, and `docs/commands.zh-CN.md` (#576).
- Version alignment: the npm package, Claude/Codex/AGY native plugin manifests, protocol docs, and this changelog share Keel 5.232.1; the OpenSpec dependency pin stays `1.14.0`.

## 5.232.0 - Google Antigravity (AGY) native single-session adapter

- Package AGY native plugin root manifest (`plugins/keel/plugin.json`) and root hooks (`plugins/keel/hooks.json`) alongside `.claude-plugin/` and `.codex-plugin/`, keeping `plugins/keel/plugin.json` version-aligned in `scripts/bump_version.js`, `scripts/validation/baseline.py`, and `scripts/validation/hosts.py`.
- Adapt `plugins/keel/scripts/session-start.js` (plain `injectSteps` envelope + root `plugin.json` version check) and `plugins/keel/scripts/pretooluse-guard.js` (`edit_file`, `write_file`, `run_command`; empty-stdout pass-through, `deny` on out-of-Touch edits and unauthorized pushes, `force_ask` on `push-protected` branches), and write `keel/guard.json` by default on passing `keel gate task-start --target agy`.
- Add `--target agy` across `bin/keel.js`, `src/core/capabilities.js`, `src/core/projection.js`, and `scripts/install_to_repo.py` sharing `AGENTS.md` and `.agents/skills/openspec-*`, with honest `manual`/`advisory` capabilities, read-only `~/.gemini/config/` & `.agents/plugins/` checks in `keel --doctor --target agy`, and a read-only AGY notice in `keel --update` without accepting `--target`.
- Version alignment: the npm package, Claude/Codex/AGY native plugin manifests, protocol docs, and this changelog share Keel 5.232.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.13 - Preserve damaged delivery claims on retry

- Managed receipt queries now distinguish a missing key from an existing unusable claim. Retrying an ambiguous record preserves its registration and starts no additional Codex turn (#574).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.13; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.12 - List local managed Codex registrations offline

- `keel codex list --repo <path> --json` shows registered roles, worktrees, threads, sockets, effective park status and registration errors. It preserves unread messages and receipts and works when the host is offline (#572).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.12; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.11 - Receive owned review results and bound managed resume responses

- The caller can collect a read-only reviewer’s designated final answer by todo ID with `keel chat show <todo-id> --collect --json`. Keel verifies the current assignment and original execution before saving it (#544).
- Managed Codex delivery and recovery request metadata on resume, allowing the original thread to continue when its full history exceeds the client response limit (#570).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.11; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.10 - Wake independent Claude roles during managed Codex delivery

- An eligible ended Claude session can resume during the same tick while a separate Codex role awaits its turn acknowledgement. The tick records that wake immediately so a subsequent tick can see it (#544).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.10; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.9 - Deliver independent Codex roles without waiting on each other

- `keel tick` and `keel codex drain` let an independent managed role receive work while another awaits its own native acknowledgement. Per-role order and uncertain claims remain protected (#544).
- Add opt-in `keel codex status --observe` for an owned delivery receipt. Read the original native turn and its background-terminal inventory separately, with lightweight pagination and explicit unknown observations (#544).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.9; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.8 - Discover standalone DSH and clarify task delivery

- The DSH catalog and brief find standalone PATH installs while preserving executable macOS bundles and explicit machine overrides (#565).
- The English and Chinese homepages explain the released task query, native mailbox hints and idle delivery, and link to the cross-harness and risk-based workflow work in progress (#564).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.8; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.7 - Read durable delivery evidence from the task query

- Read the original native turn and thread for a managed Codex delivery, even after the role changes threads. Pending and legacy receipts preserve unknown and missing fields (#544).
- `keel chat show <todo-id> --json` reads the local delivery acknowledgement through the shared task query. Keel keeps chat closure and verification independent of delivery (#544).
- Branch pruning reuses the existing checked-out worktree scanner. Its observed Git behavior is unchanged (#527).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.7; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.6 - Name Codex hooks and preserve complete responses

- Codex review identifies each Keel hook by purpose. Existing users should review the four updated hook definitions before relying on them, including the write guard (#543).
- SessionStart and PreToolUse now finish writing their JSON responses before exiting, including under pipe backpressure (#559).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.6; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.5 - Read durable task closure from chat JSON

- Existing `keel chat show <todo-id> --json` calls now include the stable task ID, its chat state and the original closure receipt when present. This provides the first shared task view for #544. Independent task verification still uses its own evidence.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.5; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.4 - Create project-local Codex worktrees

- Create a native linked worktree on an explicit fresh branch with `keel worktrees add`. The CLI reports the realized path to open in Codex, and the existing worktree overview and role binding recognize it (#548).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.4; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.3 - Verify Codex migration before switching writers

- Check the target’s original thread and complete history before recording migration intent. After source unsubscribe, wait for the original thread to unload before requesting the target writer. Native refusals and uncertain outcomes remain inspectable without automatic replay (#550).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.3; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.2 - Include direct chat participants in JSON reads

- JSON chat reads now expose canonical direct-message participants even when a repository has no role renames (#552). DM wake eligibility, ordinary group messages, stored records, and read cursors retain their existing behavior.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.2; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.1 - Restore native recovery for legacy Codex roles

- Codex recover now negotiates the native capability needed to restore runtime workspace roots for legacy managed roles, including roles without an explicit reviewer or saved policy (#550). Original identity and delivery claims stay intact.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.1; the OpenSpec dependency pin stays `1.14.0`.

## 5.231.0 - Explicit owned Codex thread registration and endpoint migration

- Register an explicitly authorized existing Codex frontend without creating a replacement. Migrate an owned role to another native endpoint while preserving thread identity, history, delivery claims, and permissions (#546, #547). Inspect uncertain outcomes before reconciling.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.231.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.230.0 - Native shared Codex foreground and owned recovery

- `keel codex start --approvals-reviewer user|auto_review` explicitly persists native thread review policy without model warm-up, retaining on-request/workspace-write through cold delivery and handover. Failed/unknown creation retains its original pending identity and declared reviewer.
- `keel codex recover` restores an owned thread's recorded worktree on its existing endpoint, checks original id and native policy, leaves claims/history untouched, and refuses active/unknown/foreign-writer recovery without replacement.
- Document a measured, opt-in Linux native shared App connection: actual foreground/backend busy behavior, native Guide with an in-flight tool, backend execution while the App is closed, and original-id/history/policy/claim reopen. Defaults, existing App connections, Goals and production roles are not automatically changed.
- Bilingual setup/recovery/rollback notes explain build limits, native Guide semantics and backend-owned project trust. The isolated test's sole trust entry was explicitly approved and exactly removed; hook/compaction capabilities stay manual.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.230.0; the OpenSpec dependency pin stays `1.14.0`.

## 5.229.3 - Keep installed OpenSpec on the tested release

- Fix #534: pin the already-tested OpenSpec 1.14.0 explicitly in the package manifest and root lock metadata. npm 11 local-tarball installs no longer float to 1.17.0 while registry installs use 1.14.0; all resolved dependency entries, including patched Zod, remain unchanged.
- Full-gate CI now packs and installs the candidate into clean and upgrade prefixes, exercising the actual installed CLI version and strict validation. Real npm 11.19.0 acceptance passes all 37 published specs through both paths.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.229.3; the OpenSpec dependency pin stays `1.14.0`.

## 5.229.2 - Persist blank Codex roles before first delivery

- Fix #537: native role naming materializes newly created managed threads before start or successor hand-over succeeds, preserving the same id across connection closure and delayed first use. Initialization failures retain the created identity and pending outcome; missing old rollouts are never silently replaced.
- Real Codex 0.167.2 acceptance waited190 seconds disconnected, observed notLoaded with zero turns, and completed exactly one first turn on the original identity; duplicate delivery added no work. No model warm-up or permission override is used.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.229.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.229.1 - Resume owned Codex roles after unload

- Fix #531: recover an identity-verified owned notLoaded thread on the same connection for new work, and revalidate before delivery. Delivered claims return without loading; unknown claims refuse; active work waits. No replacement thread or permission override is introduced.
- Cold resume has a bounded 15-second default, explicit deadlines remain authoritative, and drain allows 40 seconds for its RPC sequence. Real two-role acceptance completed PM result receipt on the original thread after unload with no repeated execution.
- Fix #528: update only transitive Zod 4.4.3 to compatible 4.6.7 within OpenSpec 1.14.0; clean installation audits with zero vulnerabilities.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.229.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.229.0 - Work and hand-over across devices

- Managed Codex teams: explicit WebSocket endpoint inspection, role/thread/worktree ownership, addressed mailbox delivery through drain/tick, durable deduplication and idle hand-over with retained context. Existing desktop chats are not adopted.
- Codex hook source covers native patch paths and shell push policy. Runtime trust and compaction remain manual; actual two-role 0.167.2 acceptance is recorded separately from stand-in suite evidence.


Issue #526 (2026-11-16): unpushed work, stale tracking refs and machine-local hand-over notes made switching between Linux, Mac and VPS leave finished work behind.

- **`keel sync status [--verify] [--json]`** lists local-only branches, worktrees and stashes, shows locks, and prints the fix and its authorization. The offline view says when refs were fetched; verification compares the remote’s actual sha and never treats an unreachable remote as pushed.
- **`keel lock acquire|release --branch`** keeps an exclusive lease in `refs/keel/lock/*`, advanced without force. The holder renews, expired leases can be taken over with a warning, and a live lease needs a reason to break. Lock pushes require `device-sync`; work branch pushes retain `push` scopes and hooks.
- **`sync: lock: true` enforces the sync points.** Task-start and change-close verify the lock and remote branch; context names the acquisition or takeover command; the push guard refuses a branch held elsewhere; queued hand-overs wait.
- **Hand-over notes travel in the chat archive.** Shift ready writes an immutable note and releases only after confirming the branch is pushed. Shift resume fast-forwards the branch, acquires its lease and retrieves the note. Uncommitted files are not carried between devices.
- **Renewal and visibility:** the tick renews this device’s live leases and pushes only authorized work branches, including when started from `/`; the prompt hook renews when due and fails silently. Patrol reports old local-only work once; doctor names the device, locks and renewal state.
- Git 2.34 worktree listing falls back to newline porcelain when `-z` is unavailable.
- Release marker updates and validation leave nested Git checkouts alone. On Linux, an orphan keep-awake adopted by the host subreaper is still a shift loose end when its original process-group leader has exited.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.229.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.228.0 - The tick job runs from the filesystem root

Issue #524 (Keel 5.227.0): the launchd job `keel tick task` prints set `WorkingDirectory` to the repository's main checkout although it already passes `--repo`, so every tick, every 300 s, sat inside the checkout and any tool that refuses to touch a checkout while a process has its cwd there counted it as a holder. In one repository an hourly "fast-forward the main checkout when idle" job deferred a full hour each time the two overlapped.

- **The printed plist has `WorkingDirectory` `/`,** and `--repo` still names the main checkout (or the bound worktree where the checkout cannot stand in, as in #503 and #509). The printed text says the job runs from the root.
- **Nothing the tick runs depends on its cwd:** each child it starts names its directory, and the host's `claude agents --json --all` answers the same from `/` as from the checkout.
- **An installed job does not change by itself.** Keel registers nothing: to move a running job off the checkout, re-run `keel tick task` and its two install commands (bootout the old one first). `keel --doctor` accepts both the old and the new plist.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.228.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.227.0 - A chat record wakes a session once

Issue #516, reported from kaiwu-ip on 2026-11-08 (plugin 5.217.0, Keel 5.222.0). Every message that woke a role woke its Claude session twice, because a record touches both `signal/<role>` and the signal of each worktree bound to the role and a bound session watches both; and each wake listed every unread record again, so a session parked on a question piled up long, identical notices.

- **A waking record is announced to a session once.** The FileChanged hook keeps, per session id, an empty file named by each record id it announced, created with the exclusive flag, so the second change event for the same record, and any hook started at the same moment, exits 0 with nothing written.
- **A wake lists what is new:** the notice names the waking records not yet announced to this session and says how many are unread in all.
- **What SessionStart and a prompt show counts as announced.** SessionStart first forgets what the same session id was told (a resume has been told nothing), SessionEnd forgets it too, and `keel chat notice` / `check` record nothing.
- **Unchanged:** which records wake, the signal files, and a hook payload with no session id (every unread waking record, every time).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.227.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.226.0 - change-close honors `skip_specs`

Issue #517, reported from a business repository on 2026-11-08 (Keel 5.222.0). A change whose `.openspec.yaml` declares `skip_specs: true` and has no `specs/` directory is `specs: skipped` for OpenSpec, yet `keel gate change-close` failed it with `missing-delta-spec`, so a tidy-up change that adds or modifies no capability could never be archived without bypassing the gate.

- **A marked change passes the delta-spec check,** for `--action archive` and `--action sync`. The marker is the line `skip_specs: true` in `.openspec.yaml`; an absent file, an unreadable one, `skip_specs: false` or any other value counts as undeclared and keeps requiring a delta spec.
- **A marker beside a spec file fails by name:** `skip-specs-with-specs` names the first file under `specs/`, as OpenSpec's own validate rejects the combination.
- The gate does not ask OpenSpec whether it honors the marker; `keel openspec archive` stays the authority.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.226.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.225.0 - DSH is a target

Issue #504, reported on 2026-11-07 (Keel 5.216.0, DSH 0.2.0-rc.2) and taken up on 2026-11-08 (DSH 0.2.2-rc.1) after the owner approved stage S1 of the design on the issue and chose that DSH share Codex's files. `keel capabilities --target dsh`, `keel project --target dsh` and `keel --init --target dsh` answered `invalid target: dsh`.

- **`--target dsh` is accepted** by `--init`, `--install`, `--check`, `--doctor`, `--clear`, `--uninstall`, `keel capabilities` and `keel project`.
- **It uses Codex's files, none of its own.** DSH reads the repository `AGENTS.md` and `.agents/skills`, which is what `--target codex` writes, so `--target dsh` writes, checks and removes exactly those. Uninstalling one therefore removes them for the other, and `--uninstall --target dsh` says so; Keel cannot tell from the files which host a repository was set up for, so a repository is never auto-detected as DSH.
- **Capabilities say what was probed.** `keel capabilities --target dsh` and `keel project --target dsh` report target `dsh` with all six behaviors `manual`: DSH's factory profiles carry no session-start, resume or compaction hook (probed with DSH 0.2.2-rc.1), so the `AGENTS.md` bootstrap is the entry, at OpenCode's level.
- **`keel --doctor --target dsh` adds three lines:** `DSH CLI` (the version of a `dsh` on PATH, or `not found`, which never fails doctor), `DSH hooks: manual` and `DSH surface: ok`.
- **Not done, on purpose:** a DSH bundle installed with `dsh plugin add` (Keel would only print the command), a command surface and hooks. They wait for the spike on #504.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.225.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.224.0 - A replaced session is told, and cannot begin new work

Issue #506, expectation 1, reported from a Windows project on 2026-11-08 (Keel 5.216.0, Claude Code 2.1.319). When the old session's worktree is the new shift's, `claude rm` would delete the worktree, so the old session stays in `claude agents`; a message from the user woke it and two live sessions shared one worktree, with nothing telling the old one it had been replaced and nothing stopping it from starting a task or handing over again. Expectation 2 shipped in 5.218.0. The owner scoped this one on 2026-11-08 to a notice and a refusal of the commands that begin new work, not a write block.

- **The replaced session is told first.** The chat hook puts a line at the front of the context it injects on `SessionStart` and `UserPromptSubmit`: the session was handed over for the role at that time to the new session, no longer owns the role, and must tell the user before doing anything there.
- **`keel gate task-start` and `keel shift ready` refuse it,** with the same words. `task-start` returns `fail` with a `session-replaced` problem and writes no guard or anchor; `ready` exits non-zero and queues nothing. `task-complete`, reading, chatting, `keel shift status` and file writes are not blocked.
- **Judged by the hand-over record alone:** the role's latest hand-over is `delivered` and names the session as the old one. Keel does not probe whether the new session is still alive, and a kept session two hand-overs back is not recognized, because the queue keeps one entry per role.
- **No escape hatch** (the shift feature is frozen): to use the old session again, end the new shift first.
- **Expectation 3** (marking a handed-over session in the host list; `claude rm` that keeps the worktree) needs Claude Code and is not done here; a feature request is drafted for the owner to approve.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.224.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.223.0 - File Keel feedback from any project

Issue #505, filed 2026-11-08 at the owner's request. A session in another project that met a Keel problem had to find the version, assemble a reproduction, find the repository and compose a `gh issue create` by hand, each differently, and some problems stayed in a chat record and were never filed.

- **`keel feedback "<one sentence>"`** drafts an issue for `TanglmChris/keel`: title, 现象, 期望, 复现, 证据, 影响 and 环境 (Keel version, Node, platform, host, the `keel context` state). `--command` and `--output-file` carry the failing command and its output; `--expected`, `--repro`, `--impact` fill the rest; `--doctor` attaches the doctor output on request. The draft is printed and saved to a file; nothing is created.
- **Redacted before anything is shown:** tokens and keys, `key=value` secrets, credentials in URLs, Slack IDs and e-mail addresses are replaced, the home directory prints as `~` and the project root as `<project>`, and the draft says how many values it redacted and never which. No project name, remote, role or chat text is collected.
- **Near-duplicates first:** up to five similar issues are listed from `gh issue list`. Supplementing one is the user's own `gh issue comment`, which Keel prints and never runs; Keel comments on, edits, labels and closes nothing.
- **`--create`** runs `gh issue create` with no label, assignee or milestone, only when the project's `authorize:` declares `issue:TanglmChris/keel` or the caller passes `--confirmed` (the user approved this draft); otherwise it exits 3. A missing or logged-out `gh` exits 4 with the draft saved and the command to run printed.
- **`/keel:feedback <one sentence>`** orders the steps for a Claude Code session: draft, show, ask (new issue / add to #n myself / cancel), create only on the first answer. Codex and OpenCode run the CLI.
- New published spec `keel-feedback`; the commands docs say six commands.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.223.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.222.0 - A repository can grant a tag push

Issue #499, reported from kaiwu-ip on 2026-11-02 (Keel 5.215.0) and taken up at the owner's request on 2026-11-08. The Claude write guard refused every explicit tag refspec as `is not a branch`, a push carrying tags could only be asked about on a `push-protected:` branch, and the owner's in-session approval could not help because the deny fires before any ask; the owner had to type `! git push …` for two tags that preserved parked work.

- **`push-tag:<tag glob>[@<role>]`** joins the `authorize:` vocabulary (the fifteenth name). A session of a matching role, or any session without `@role`, may run `git push origin refs/tags/<name>`, `<src>:refs/tags/<name>` or `git push origin tag <name>` for a tag the glob matches. `*` matches within one `/` segment. The grant never asks.
- **A tag outside the grants is denied by name:** the message names `push-tag:` with the declared globs, or, when only another role's grant matches, that role (`kaiwu-pm-cbb` in the issue's case).
- **Nothing else moves.** `--tags`, `--mirror`, `--follow-tags`, `push.followTags` and tag deletion (`--delete`, `:refs/tags/x`) keep their verdicts, no branch grant carries tags, and a repository with no `push-tag:` entry still reads `is not a branch`. A repository that declares only `push-tag:` limits tags and leaves branch pushes alone; a bare `push` beside it is allowed because it widens no branch.
- **`keel --doctor` lists it** beside `push:` (`push-tag: authorized … scoped to …`, with the role-limited entries among those for other roles) and prints a `tag push: enforced` line; a bare `push-tag`, a malformed glob or a malformed role voids the declaration like any other typo.
- **Specs and docs:** `keel-touch-write-guard` gains the tag-grant requirement, `keel-standing-authorization` gains `push-tag` in its closed set and a requirement of its own, and the READMEs and the `keel/config.yaml` comment say fifteen names.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.222.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.221.0 - A sender can post without waking

Issue #502, filed 2026-11-04 from the kaiwu token review and taken up at the owner's request on 2026-11-08. A chat record wakes the addressed role's idle session through `signal/<role>`, and the woken session's cache is mostly cold, so each wake rewrites its whole context: in the issue's data (a multi-role project, 2026-10-21 to 11-04, Keel 5.216.0) turns started by a chat notice were 70.4% of usage, 764 of them read and ended, and 258 cache rewrites were about 18%. The sender had no way to say a record is only information.

- **`keel chat post` and `keel chat dm` take `--no-wake`** (also the `keel chat <group> <text>` form). The record is delivered, listed by `keel chat unread` and counted at the next prompt, and carries `no_wake: yes`; it touches no `signal/<role>` or `signal/worktree/<id>`, is not reported by `keel chat notice --check`, and `keel tick` does not resume an ended session for it, because `wakes()` returns false for it and every waker asks that function.
- **`--no-wake` with `--ack` is refused:** asking for an acknowledgement and not waking the addressee contradict each other.
- **The default is unchanged,** by the owner's answer to the issue's open question: `keel lock` release and expiry notices and shift notices still wake.
- Not proved by the issue, and not claimed: how many of the 764 read-and-end wakes were necessary; the option leaves that judgement to the sender.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.221.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.220.0 - A tick job does not need a patrol

Issue #509, opened 2026-11-08 and chosen by the owner the same day. `keel tick task` failed when `keel/config.yaml` declared no `patrol:`, though `keel tick` resumes a role's ended session and carries a hand-over out before it looks at any patrol; a repository that wanted only that had to declare a patrol it did not use to get a job, as Keel's own repository did.

- **`keel tick task` prints a job for a repository with no `patrol:`**, naming the main checkout as `--repo` and `WorkingDirectory`, and saying that each run resumes ended sessions and carries hand-overs out and runs no patrol.
- **A `patrol:` Keel cannot read is still refused** with its message, not taken for none; a declared patrol behaves as in 5.217.0.
- Not changed: `keel tick`, which already ran in such a repository; nothing is installed. Keel's own `patrol:` stays, since it still raises the disk, remote-tip and dirty-checkout alerts for keel-maint; whether to keep it is the owner's configuration choice.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.220.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.219.0 - A silent tick is reported from its own state

Issue #510, from the owner's choice of candidate 5 in #508 on 2026-11-08. After the macOS upgrade the two `dev.keel.tick.*` launchd jobs were not loaded and `keel tick` did not run for about 23 hours; `keel --doctor` said ok throughout, because it checks a job's node and directories, not whether it runs. A tick that does not run cannot report it, so the report comes from the trace it leaves, in the repository's own state; the owner's rule that Keel registers nothing on the host and does not call `launchctl` holds.

- **`keel tick` records `last_tick` in `tick/state.json` on every run**, including a run whose patrol is not due. The patrol's own `last_run` moves once per patrol, hourly with `cadence: adaptive`, and was the only time in the file.
- **`keel --doctor` prints a `tick` line:** ok with the time of the last run; a problem when it is more than 15 minutes old (three of the rendered job's intervals), when `last_tick` is not a date, or when the repository declares `runner: tick` and no run was recorded. A repository that declares no tick and has no `last_tick` gets no line.
- **The patrolling role's session start says it in one line**, only when the tick is stale or never ran; `keel context --json` carries `patrol.tick`.
- **The limit is stated in the docs:** the report says since when, not why. A laptop that slept shows the same line as a job that was never loaded. The 15 minutes is a constant, since Keel does not read the installed job's interval.
- Not changed: tick's wake, hand-over and patrol behavior; nothing reads `~/Library/LaunchAgents` for this or calls `launchctl`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.219.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.218.0 - `keel shift ready` says when the old session will stay

Issue #506, filed 2026-11-08 (a shift bug, within the freeze) and ordered by keel-maint at the owner's request the same day. `keel shift ready --wake` in a CLI session whose own worktree is the new shift's printed that the old session is removed from the session list. The hand-over does not remove it: `claude rm` would delete the worktree (#492), so the session stays in `claude agents`, and opening it later puts two live sessions in one worktree. `keel shift status` said so only afterwards.

- **`ready` applies the hand-over's own test.** `worktreeInUse` is the check `removeOldSessions` used before `claude rm`, now one function both call. When the session's host-recorded worktree exists and is the new shift's or bound to a role, the hint and the `--json` `clear` field say the session stays in `claude agents`, name the worktree and `claude attach <id>`; otherwise the promise of removal stands. With `keep_old_sessions` above 0 the hint also names the shared worktree.
- **The limit is stated:** a session kept only because another listed session runs in its worktree is still described as removed by `ready`, which makes no `claude agents` call; `keel shift status` names it afterwards.
- Not changed: the hand-over, `keel shift status`, `keep_old_sessions`. Open in #506: telling a woken old session that it was replaced and refusing its gates (expectation 1), and a way to mark or remove a handed-over session without deleting its worktree (expectation 3, partly the host's).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.218.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.217.0 - The tick job names a path that outlives a worktree

Issue #503, filed by the owner on 2026-11-07 and worked at their request on 2026-11-08. `keel tick task` wrote the worktree the patrol role was bound to when it ran as both `--repo` and `WorkingDirectory`, but a worktree under `.claude/worktrees/` is a checkout Keel creates and prunes. When the role was bound elsewhere or the worktree pruned, launchd kept firing every 300 s, the tick could not read `keel/config.yaml`, hand-offs and wakes stopped with only a line in `tick/tick.err`, and `keel --doctor` printed `launchd: ok` because it read only the job's node. Measured on the owner's machine on 2026-11-08: the installed `dev.keel.tick.keel` and `dev.keel.tick.kaiwu-ip` named worktrees, and `keel-maint` was already bound to another one.

- **`keel tick task` names the repository's main checkout** as `--repo` and `WorkingDirectory`. `keel tick` already finds each role's bound worktree from `roles.json` on every run, so binding a role elsewhere needs no new job, and the text printed before and after is identical. When the repository has no main checkout, or its `keel/config.yaml` declares no `patrol:` (the file `--repo` decides which `patrol:` is read), the job names the bound worktree as before and the printed text says why.
- **`keel tick` skips a bound worktree whose directory is gone.** It used the first bound one and started the patrol in a missing directory, reporting `ran the patrol (exit null)`; it now uses the first that exists, and when none does it says the bound worktree no longer exists and names `keel chat role --prune`. The tick result also records the `worktree` the patrol ran in.
- **`keel --doctor` checks the directories a `dev.keel.*` job runs in**, `WorkingDirectory` and the argument after `--repo`: a directory that does not exist, or lies under `.claude/worktrees/`, is a `launchd` problem naming the file, the path and the command that re-creates the job. `launchd: ok` is printed only when there is none; the exit status is unchanged, as for the node check.
- **The docs state the rule once:** a launchd job must not name a path under `.claude/worktrees/` or inside a `.venv`, because both are regenerated.
- Not changed: installed plists are not rewritten, since Keel creates nothing; re-run `keel tick task` and its install commands to move an installed job to the main checkout. There is no `keel tick install` / `uninstall`: the owner's rule of 2026-11-08 is that the tick works only inside the repository and registers nothing on the host (no LaunchAgents write, no `launchctl`, no permissions).
- **Checks.** The new `tick-task-names-main-checkout`, `tick-skips-missing-bound-worktree` and `launchd-doctor-names-job-directories`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.217.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.216.0 - A shift change does not change the default model

Issue #500, approved by the owner on 2026-11-03 after the owner stated the expectation: apart from a model specified on purpose, a shift change must not change the default. A shift bug fix within the freeze. The CLI hand-over started the new session with `claude --bg -n <name> --permission-mode <mode> <prompt>` and named no model, so the host chose one: the shifts started on 2026-11-01 ran sonnet although the owner's `settings.json` says `model: opus`, while the shift that handed over, and every earlier keel-maint session, had run opus.

- **The start call names the model.** `--model <model>` follows `--permission-mode`, taken from the first source that names one, in the host's own order: `shift: model:`, the `ANTHROPIC_MODEL` environment variable, the worktree's `.claude/settings.local.json`, its `.claude/settings.json`, then `settings.json` in `CLAUDE_CONFIG_DIR` or `~/.claude`. A missing file, invalid JSON, or a `model` that is not a string names nothing and the next source is tried; managed policy settings are not read. With no source the call names none, as before.
- **`shift: model:` and `shift: effort:`** start a role's shifts on something else on purpose. `--effort` (`low`, `medium`, `high`, `xhigh`, `max`) is passed only when declared, so the host's per-model `effortLevel` still applies; a value Keel cannot read is named in `keel shift status` and ignored.
- **The delivered hand-off records the model and its source,** and `keel shift status` shows them.
- **Checks.** The new `shift-cli-handover-passes-default-model`, `shift-cli-declared-model-wins` and `shift-cli-handover-names-no-model-when-none`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.216.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.215.0 - An archived guard manifest blocks no hand-over, defers no refresh, and keeps no session from adoption

Issue #496, approved by the owner on 2026-10-28; a shift bug fix within the freeze. Since 5.212.0 (#491) a guard manifest whose task is checked and whose change is archived enforces nothing, and `keel guard status` reads it as `archived`. Three other places still asked only whether `keel/guard.json` exists: `keel shift check` reported it as `task-in-progress` and exited 1, so a shift that ended with an archive could not hand over until someone ran `keel guard clear`; `keel context` deferred a standing-authorized protocol refresh; and `keel --update --adopt` left the session alone as "under a task's write guard".

- **One test of whether a guard holds,** taken from `keel guard status`: `absent` and `archived` hold nothing; `active`, `completed`, `drifted`, and `invalid` still hold, because the hook still denies writes under each of them.
- **`keel shift check`** names an archived manifest as a note with `keel guard clear`, not as an item.
- **`keel context`** no longer defers the protocol refresh for it, and **`keel --update --adopt`** restarts the idle session it would have left alone.
- **Checks.** The new `shift-check-archived-guard-is-not-in-progress` and `context-archived-guard-does-not-defer-refresh`; `update-adopts-idle-sessions` adds a session whose worktree holds only an archived manifest.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.215.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.214.0 - A hand-over never removes a worktree in use, and says why an old session stayed

Issue #492, approved by the owner on 2026-10-28; a shift bug fix within the freeze. In ChipSTRIDE two Keel-delivered CLI hand-overs left the old session in `claude agents` with `removed: []`, and `keel shift status` called it "old session kept, reopen it with `claude attach …`", the sentence for `shift: keep_old_sessions`, which ChipSTRIDE does not declare. The old session was opened later and came back beside the new shift. Both old sessions had created the worktree the new shift then ran in, and `claude rm` deletes "a background session and its worktree" (Claude Code 2.1.311), so a removal that worked would have deleted the new shift's worktree. The first hand-over's old session, removed later, did take its worktree and branch with it.

- **The session the hand-off names is always a candidate,** wherever `claude agents` says it ran; its transcript is also looked for under the worktree the host records for it.
- **A session whose own worktree is in use is not removed.** Before `claude rm`, Keel reads the worktree the host records for the session (`<config>/jobs/<id>/state.json` `worktreePath`); when it is the new shift's worktree, a worktree bound to a role, or another listed session's, the session stays.
- **Every old session left listed records why:** kept by `keep_old_sessions`, its process still running, its transcript not copied, its worktree in use, or `claude rm` failing with its exit status and message.
- **`keel shift status` names that reason** and that opening the session brings it back beside the new shift; it says "kept" only when `keep_old_sessions` kept it.
- **Not available:** removing a listed session while keeping its worktree; no host command for it was found.
- **Checks.** The new `shift-cli-keeps-worktree-in-use` and `shift-cli-names-failed-removal`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.214.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.213.0 - A session that bound another role is no twin of its first

Issue #490, approved by the owner on 2026-10-27, who chose to judge by each session's record. In ChipSTRIDE three Claude Code sessions started in the main checkout, bound to `chipstride`, and two of them then entered their own worktrees and ran `keel chat role --set chipstride-be` and `--set chipstride-fe`. Their bindings and session records were right, but `presence/chipstride.sessions.json` still listed all three, so `keel context` and every `keel chat post/unread/read` warned of three live `chipstride` sessions when there was one.

- **A session whose record names another role is not counted.** The twin warning counts a live listed session only when its `sessions/<id>.json` names this role, or when it has no record, since such a session cannot be told from a real twin.
- **Two sessions that are both the role's are still reported,** as before.
- **The session list is not edited:** a moved session's entry ages out when its process ends.
- **Checks.** The new `moved-session-is-not-a-twin`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.213.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.212.0 - A manifest over an archived, finished task enforces nothing

Issue #491, approved by the owner on 2026-10-27, who chose to let the guard stand down once its task has finished and been archived. In ChipSTRIDE under Claude Code's auto mode, a change went from `task-start` to archive under the standing `archive` authorization, and the next write, the new change's proposal, was refused as a stale manifest. `keel guard clear` was the only way out, and the auto-mode permission classifier refused it, so every change after the first in a session needed a person to run `! keel guard clear`.

- **An archived, checked task no longer guards.** When the guarded change's directory is gone, the write guard looks for its archived copy, the lexically last `openspec/changes/archive/<YYYY-MM-DD>-<change>/`. If that copy's `tasks.md` shows the guarded task checked, the write passes as it would with no manifest.
- **`keel guard status` reads `archived`** in that case, with the problem code `task-archived` naming the archived directory and `keel guard clear`, and exits 0.
- **Everything else still fails closed** (#56): a change gone with no archived copy, or archived with the guarded task unchecked, is refused as a stale manifest, as before.
- **Not taken:** clearing the manifest from `keel gate change-close --action archive`, because no gate but `task-start` writes project state; and allowing `openspec/changes/` writes under any stale manifest.
- **Checks.** The new `guard-archived-complete-task`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.212.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.211.0 - A push after `cd` is refused whatever its refspec, naming `git -C`

Issue #486, approved by the owner on 2026-10-27 with the conservative fix. The push guard reads `push:` and `push-protected:` from the session's repository, or the one `git -C` names. A `cd` earlier in the call counted only when the push needed the current branch, so an explicit refspec was judged by the session repository's rules even when the push ran elsewhere. kaiwu-layout hit it on 2026-10-27: `cd <export dir> && git push <url> main:main` was denied as kaiwu-ip's `push-protected:main@kaiwu-chief`, although the export directory is a separate repository with no Keel config.

- **A `cd` or `pushd` before a push leaves its repository unknown,** whatever the refspec, in a repository that declares a push scope. The call is denied with a reason that says so and names `git -C <directory> push <remote> <branch>`; other undetermined pushes still name `git push origin <branch>`.
- **`git -C <directory> push …` is judged by that directory's repository,** as before, so it is the way to push another repository.
- **Not covered:** a session in a repository without a push scope that `cd`s into a governed one stays unguarded; resolving `cd` targets was not taken, because `CDPATH`, `~`, `cd -`, chained `cd`s, and subshells make them unreliable.
- **Checks.** The new `push-guard-cd-before-push`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.211.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.210.0 - The handoff skill is retired; `keel --help` and the README carry the HANDOFF format

Issue #485. On 2026-10-27 the owner chose to retire the `handoff` skill entirely, reversing the 2026-10-25 choice in #464 that kept `/keel:handoff` in the slash menu. Nobody ran it: `keel/HANDOFF.md` has never been committed in keel, kaiwu-ip, or my-yizhan, and ChipSTRIDE's last of three commits, on 2026-08-17, cleared it. A person picks a task with `/keel:start` and clears the pointer with `keel context --clear-handoff`.

- **The skill is gone.** The plugin ships four skills: `align-expectations`, `debug-failure`, `review-checklist`, and `tdd-or-test-first`. `/keel:handoff` leaves the slash menu at the next plugin update, and `docs/commands.md` (+ zh-CN) no longer lists it. The CLI never installed the skill into a project, so there is nothing to clean up there.
- **The HANDOFF override stays.** `keel context` still reads, validates, and clears `keel/HANDOFF.md`, and the protocol text about it is unchanged.
- **The format is documented where a reader looks.** `keel --help` and both READMEs now state it: YAML front matter with `schema: keel-handoff/v1`, `owner` (a pointer into `openspec/changes/<change>/`), `action` (`discuss`, `author`, `task-start`, `task-complete`, or `change-close`), and `reason`, and no other field.
- **Checks.** The new `handoff-format-in-help`; `slash-menu-ships` expects four skills and refuses a command list naming a `/keel:<name>` a person cannot invoke; `review-checklist-conditional-checks` reads the shift-note/HANDOFF distinction from `docs/shift-change.md`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.210.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.209.0 - An unset that would strand merged branches is refused unless `--leave-branches`

Issue #483, approved by the owner on 2026-10-27, who chose to guard the unbind and to refuse rather than warn. `keel branches` finds a role's task branches only through the HEAD reflog of a worktree bound to that role. So unbinding the only worktree that checked a branch out left that branch where no `keel branches prune` could reach it. On 2026-10-26 the role keel-maint-2 was unbound that way, and five local and four remote merged branches had to be deleted by hand.

- **`keel chat role --unset` refuses to strand merged branches.** Before removing the binding, it lists the role's merged task branches with and without this worktree's binding, judged exactly as `keel branches` judges them and against refs as last fetched. When some would no longer be listed, it exits 2, leaves the binding, and names each branch (`origin/` on the remote side), `keel branches prune`, and `--leave-branches`. A branch another worktree bound to the role also checked out stays reachable and does not count.
- **`--leave-branches`** unbinds anyway and names the branches `keel branches` no longer lists; `--json` carries them as `left`. Without `--unset` it is refused.
- **Not covered:** `--prune`, whose worktrees are already removed along with their reflogs, and a hand edit of `roles.json`.
- **Checks.** The new `chat-role-unset-keeps-branches-reachable`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.209.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.208.0 - Declared literals match Evidence with whitespace runs as one space

Issue #479, approved by the owner on 2026-10-26, who chose to collapse whitespace on both sides. A `Fails with:` literal holding a run of spaces could never match its red. The check text is whitespace-collapsed before the literal is taken, so `` `FAIL  name` `` was stored as `FAIL name`, while the `.red` Evidence was searched raw. Tool output aligns with runs of spaces (`FAIL  <name>`, pytest's `E       assert …`). kaiwu-ip hit this on 2026-10-26 and passed only by pasting a second, single-spaced copy into its Evidence.

- **Whitespace runs compare as one space.** `keel gate task-complete` collapses every run of whitespace on both sides before it looks for a declared `Fails with:` literal in `.red`, a `Detects:` failure in `.detects`, or a `Measured:` literal in the bare `M<n>` Evidence. Nothing else is folded: case, punctuation, and quoting still count, and different characters are still refused.
- **The refusal rules spacing out.** `red-missing-declared-failure`, `injection-missing-declared-failure`, and `measurement-missing-from-evidence` now end with `Runs of whitespace are compared as one space, so spacing is not the cause.`
- **The literal still comes from the normalized check text,** so a check wrapped across lines in tasks.md keeps working. Keeping the raw backtick text was considered and not taken for that reason.
- **Checks.** The new `declared-literal-whitespace`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.208.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.207.0 - A commit wait names the branch it waits for

Issue #477, approved by the owner on 2026-10-26, who also chose declared trunks as the default. `keel chat wait --commit <sha>` was met once any remote branch held the commit. So "until my commit reaches main" was met as soon as the author pushed their feature branch, and the waiting session woke early. kaiwu-ip hit this on 2026-10-26 (kaiwu-ip#429).

- **`--branch <name>`.** `keel chat wait <group> --commit <sha> --branch main` records `commit <sha> on origin/main`, and the patrol holds it only when `refs/remotes/origin/main` contains the commit (`git merge-base --is-ancestor`). `--branch` with `--issue`, or a name with spaces or `..`, is refused.
- **Declared trunks are the default.** When `keel/config.yaml` declares `branches:` with a `trunk:`, a commit wait without `--branch` is recorded against the remote's default branch and each declared trunk, such as `commit <sha> on origin/main or origin/integ`. It holds when any of them contains the commit. The list is resolved when the wait is registered.
- **Otherwise it says any branch.** With no trunk declared, the condition stays `commit <sha> on origin` and means any branch, as before. The echo, `keel chat waits`, and the patrol's `Condition met:` notice now read `on any branch of origin`, and `waits --json` keeps the raw condition.
- **Mixed versions.** An older Keel reading the new conditions never meets them early: `on origin/main` matches no ref under its any-branch check, and an `or` list does not parse.
- **Checks.** The new `chat-wait-commit-branch` and `chat-wait-commit-trunks`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.207.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.206.0 - A standing patrol risk reaches the coordinator once; parked roles stay quiet; `keel chat role --unset`

Issue #476, approved by the owner on 2026-10-26. From 00:15 to 07:15 that night, keel-maint's tick patrol sent its coordinator the same risk every 30 minutes, 15 times. The risk was keel-maint-2's CLI session in a directory the 10-25 workspace rename removed. Nothing changed between runs, and every message woke the coordinator.

- **A standing risk is sent once.** A failed or stuck CLI hand-off and an ended session whose directory is gone are standing risks. Under `keel patrol --since-last`, the snapshot keeps their texts as `standing`, and a risk counts, and is sent by `--notify`, only when its text was not there on the previous run. That is when it first appears (on a first run too), when it changes, or when it returns after clearing. While it lasts it is printed as `risk (sent before): …`, and it does not make the run exit 2. Nothing reminds the coordinator later, as with the disk and checkout risks. A run without `--since-last` reports every risk, as before.
- **A parked role's gone session is not reported.** `keel patrol` and `keel shift status` skip a role whose park is in effect, as `keel chat role` already said they would. Hand-off risks still report a parked role.
- **`keel chat role --unset`** removes the binding of the worktree it runs in, or of the one `--repo` names, while that worktree still exists. It prints `Unbound <role> from <worktree>.`. The role's other state stays. `--prune` still drops only bindings to removed worktrees.
- **Checks.** The new `patrol-standing-risk-once` and `chat-role-park-and-unset`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.206.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.205.0 - keel tick fetches issue state for the patrol

Issue #473, approved by the owner on 2026-10-26, who chose to have the tick run `gh` itself. `keel tick` ran the patrol without `--issues`, so under it no `issue_roles:` update was routed and every `keel chat wait --issue <n> --closed` stayed unchecked. In kaiwu-ip this went unseen from 2026-10-22, when its patrol moved to the tick, until 2026-10-25.

- **The tick fetches issue state when something needs it.** That is when `issue_roles:` declares a readable route, or a chat group holds an open `issue #<n> closed` wait. Then, once per step and before the first due patrol, it runs `gh issue list --state all --search "sort:updated-desc" --limit 100 --json number,title,state,labels,updatedAt`. For each waited issue that list left out, it runs `gh issue view <n>` with the same fields. It writes `tick/issues.json` in the chat store and passes it to every patrol it runs as `--issues`. When nothing needs it, no `gh` runs. Unlike quota (#456), this is a command Keel runs.
- **A failed fetch is said, once.** When `gh` is missing, not logged in, or fails, the tick prints `issue checks are not run: …` with the reason, and says it again only when the state changes. Whatever was read is still passed. The tick keeps the state in `tick/state.json`, and `keel --doctor` prints an `issue checks` line from it.
- **Docs.** Both READMEs, `docs/cli-team.md` and its Chinese twin, and the `issue_roles` comment in `keel/config.yaml` now say the tick supplies `--issues`. `gh` must be on the launchd job's `PATH`.
- **Checks.** The new `tick-checks-issues` and `tick-reports-issue-checks`, both run through the real `keel tick` with a stub `gh`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.205.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.204.0 - keel branches: a role's merged task branches, listed and pruned under authorization

Issue #469, approved by the owner on 2026-10-25, who also settled its design. Task branches piled up after their work was merged: kaiwu-ip had 110 remote branches on 2026-10-19, and a coordinating session cleaned up by hand afterwards and still missed some.

- **`keel branches`** lists the role's task branches that are safe to delete, local and remote, each with its sha and the trunk that contains it. It fetches and deletes nothing. A branch qualifies only when all of these hold:
  - its tip is contained in a remote trunk, which is the default branch plus any that `branches: trunk:` declares;
  - no worktree has it checked out;
  - a worktree bound to the role has checked it out, as that worktree's HEAD reflog shows;
  - it is neither a trunk nor in `branches: keep:`.
- **`keel branches prune`** deletes them, local and remote, only under the new standing authorization `delete-branch:merged`. Before each deletion it records `{at, role, side, branch, sha}` in the chat store's `branches/deleted.jsonl`, and it prints the command that restores the branch. Without the authorization it lists the branches, names `delete-branch:merged`, and exits 3.
- **Pointers, not deletions.** `keel shift check` adds a note naming the count, `keel shift resume`'s merged-branch line points at the command, and `keel --doctor` prints a `branches` line per role. None of them deletes, the check's readiness is unchanged, and no gate lists or deletes branches.
- **`branches:`** joins `keel/config.yaml`, which now documents fourteen declarations. The authorization vocabulary is fourteen names long, in `keel-standing-authorization` and in both READMEs.
- **Checks.** The new `branches-lists-merged`, `branches-prune-under-authorization` (which runs the printed restore command), and `branches-pointed-out`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.204.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.203.0 - A reply reaches the role it answers

Issue #468, approved by the owner on 2026-10-25. In kaiwu-ip, verify answered PM's request with `--reply-to` and without `@kaiwu-pm-iecc`. The record carried `reply_to` and no mentions, so PM's idle session was never woken, and PM learned of the answer only when the owner asked.

- **A reply mentions the author it answers.** `keel chat post … --reply-to <id>` adds the answered record's author to the reply's `mentions` when that author is another member of the group, as if the text had written `@role`. The notice, the hooks, `notice --check`, the waker, the patrol, and acknowledgements all treat the reply as addressed. A reply to one's own record adds nothing. The mention is written into the record, so an older Keel reading the store honors it too.
- **Checks.** The new `chat-reply-addresses-author`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.203.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.202.0 - Slash commands: skills named once, model-only ones hidden, four new commands, export retired

Issue #464, scoped by the owner on 2026-10-25.

- **Markdown-to-Word export is retired** ("这不是keel该做的"). This removes the `keel-md-docx` skill, `keel docx setup|convert`, `src/core/docx.js`, and the converter scripts. `keel docx` now prints `keel docx was retired in 5.202.0 …` and exits 2. A `~/.keel/docx` environment can be deleted. **Breaking** for anyone calling `keel docx`.
- **Skills drop the repeated prefix.** They are now `align-expectations`, `debug-failure`, `handoff`, `review-checklist`, and `tdd-or-test-first`, so each reads `/keel:<name>` on Claude and `keel:<name>` on Codex. A downstream repository's protocol block names the old skills until its next `keel --init`, which `keel context` asks for. `keel-handoff/v1`, the HANDOFF file format, keeps its name.
- **The slash menu shows what a person runs.** `debug-failure`, `review-checklist`, and `tdd-or-test-first` declare `user-invocable: false`, so only the model invokes them. `align-expectations` and `handoff` declare an `argument-hint`.
  - These two fields are Claude Code's, so only the plugin copy carries them, on the owner's decision. The portable source in `src/skills/` keeps standard fields only, and the copy checks drop exactly those two lines before they compare.
  - Codex CLI 0.164.0 loads a skill carrying them (measured).
- **Four new commands**: `/keel:context`, `/keel:start [change] [task]`, `/keel:done [change] [task]`, and `/keel:chat`. They order `keel context`, `keel gate task-start`, `keel gate task-complete` with the review checklist, and `keel chat unread`. They are Claude-only, because Codex plugins carry no commands.
- **A command list**, `docs/commands.md` (and `.zh-CN`), linked from both READMEs.
- **Checks.** The new `slash-menu-ships` and `docx-retired` replace the four `docx-*` scenarios. `portable_projection_bytes` is the one place the Claude-only exception lives.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.202.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.201.0 - Wake now explains a session whose directory is gone

Issue #465, decided by the owner on 2026-10-25. After the workspace was renamed from `~/my_github` to `~/my-github`, no role's ended CLI session could be woken. Presence and `claude agents` still recorded the old path, and Claude Code resumes a session only in the directory it ran in. `keel chat wake now` reported `claude was not found`, because the missing working directory made the spawn fail. Resumed by hand from the new path, the host answered `Workspace not trusted … could not be resolved on disk`. All 16 kaiwu-ip roles with a recorded session were recovered by hand, with a fork.

- **`keel chat wake now` names the cause and the command.** When the directory a recorded session ran in no longer exists, it resumes nothing and exits nonzero. It prints the command that continues the conversation as a new session in the role's worktree: `cd <worktree> && claude --bg --fork-session --resume <id> -n "<role> · <time>" --permission-mode <mode> "<prompt>"`. Keel does not run it, because `wake now` stays a resume of the recorded session (owner, 2026-10-25).
- **`keel tick` does not retry such a session** for the same record.
- **`keel patrol` and `keel shift status` list such roles.** The patrol reports a risk naming `keel chat wake now <role>`. Status adds a `Sessions that cannot be resumed:` section, also returned as `unresumable` in `--json`.
- **Checks.** The new `chat-wake-moved-worktree`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.201.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.200.0 - The bridge logs a repeating failure once and names a missing scope

Issue #460, scheduled by the owner on 2026-10-25. On this Mac `~/.keel/chat/bridge/bridge.log` had 4431 lines, mostly copies of two. A project with no remote logged `this repository has no remote` at every 10-minute archive sync, 2944 times. Every reconnect logged `catch-up failed: … missing_scope`, 278 times, and none of those lines said which scope was missing.

- **A repeating failure is logged once.** An archive sync's refusal or error, and a connection's catch-up failure, are logged when they first occur, again only when the line changes, and once more as `… works again` when the failure clears.
- **A missing scope is named.** A Slack error keeps the response's `needed` and `provided` scopes, and its message reads `missing_scope: needs <scopes>`.
- **Checks.** The new `chat-bridge-logs-once` runs a real bridge against the fake Slack. The fake server can now answer a method with a chosen error, and `KEEL_CHAT_ARCHIVE_EVERY_MS` shortens the archive interval for the test.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.200.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.199.0 - Resume removes the old shift's sessions too

Issue #462, approved by the owner on 2026-10-25. Since 5.178.0 (#418) a hand-over removes the old shift's session by default, yet `claude agents` still listed old shifts. Only a delivered hand-over removed them, and it matched each session by a working directory. After the workspace rename (`my_github` → `my-github`), the owner opened a session by hand, and it resumed the note, so `keel-maint · 10-21 22:06` stayed listed. kaiwu-ip's roles still listed pairs of sessions left from before 5.178.0. And every pre-rename session named a directory no binding names any more.

- **`keel shift resume` removes the role's old sessions.** It does this when it resumes a note that a CLI session wrote, from a Claude Code session. It removes them as a hand-over does: under `shift: keep_old_sessions:`, only stopped sessions, each once Keel holds its transcript, and never the current session or one whose process still runs. It names what it removed and `keel shift history <role> --show <id>`. Outside a Claude Code host, and in the session a delivered hand-over started, it asks the host nothing.
- **A session Keel keeps under the role is the role's wherever it ran.** A stopped session counts when it ran in one of the role's worktrees, or when Keel's store keeps its transcript under the role. A renamed or moved worktree no longer strands its old sessions.
- **Checks.** The new `shift-resume-removes-old-sessions`; `shift-cli-keeps-old-sessions` adds a session from a missing worktree kept under the role, which is removed, and one kept under no role, which stays.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.199.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.198.0 - keel --update reports the CLI the global prefix actually holds

Issue #459, approved by the owner on 2026-10-25. Right after 5.197.1 was released, `keel --update` printed `cli: updated 5.196.1 -> 5.197.1`, while `keel --version` and `npm ls -g` both read 5.197.0. The line took its "from" version from the copy of keel that was running, and its "to" version from the packed tarball's name whenever `npm install -g` exited 0. Nothing read what was installed.

- **The versions on the CLI line now come from the global prefix.** Both the before and after versions are read from `<npm root -g>/@christang/keel/package.json`, before packing and after installing.
- **An install that did not take reads `failed`.** When `npm install -g` exits 0 but the prefix holds a version other than the packed one, the CLI line names the file and the version it holds, and the command exits nonzero.
- **An unreadable prefix is reported as unverified.** When the prefix cannot be read, the line keeps its wording and adds `not verified: <why>`.
- **The cause of the original occurrence is still unknown.** npm's debug logs had rotated out. If it happens again, it now reads `failed`.
- **Checks.** The new `update-verifies-installed-cli`; `update-pack-install` and `update-covers-installed-hosts` now assert the two `npm root -g` reads.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.198.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.197.1 - The validation runner neither passes what it did not run nor flakes on load

Issues #452 and #444, approved by the owner on 2026-10-25. These are Lite fixes to the shipped validation scripts.

- **#444: several `--scenario` pairs run each scenario.** `validate_plugin.py --scenario a --scenario b` runs both and fails when either fails. Before, any argument list it did not recognize fell through to the baseline and exited 0, having run nothing that was asked for. Anything unrecognized, such as `--scenarios x`, `--scenario x --jobs 2`, or an unknown name, now exits 2 with a usage line. Only no arguments at all runs the baseline. New check: `runner-refuses-what-it-would-not-run`.
- **#452: the `keel --update` scenarios no longer time out under the suite's own load.**
  - `update-host-query-timeout`, `update-codex-from-disk`, and `update-host-query-retry` set a host-query limit of 2–4 s. Every stand-in host is a node program that must start inside that limit, and under the full suite's parallel load one sometimes did not. That happened on the 5.195.0, 5.196.1, and 5.197.0 candidates, even at load 1.5.
  - The limit is now 12 s, and the hung stand-in sleeps 40 s.
  - The three scenarios take about 50–80 s each instead of 15–20 s.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.197.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.197.0 - keel tick passes the patrol free disk and a declared quota

Issue #456, approved by the owner on 2026-10-25. `keel patrol` reports low disk and weekly quota steps only when its caller passes the numbers, and `keel tick` passed neither. kaiwu-ip moved its patrol from a desktop host task to `keel tick` on 2026-10-22, because background CLI coordinators cannot create host tasks, and lost both risks. That machine has filled its disk before.

- **Free disk.** The tick measures each patrol worktree's filesystem (`fs.statfsSync`, in GiB as `df -g` reports) and passes `--disk-free-gb`. It also passes `--disk-min-gb`, from `disk_min_gb:` on any `patrol:` item, or 20 by default.
- **Weekly quota, from a file** (owner, 2026-10-25). Only status-line scripts receive `rate_limits`, so the tick reads the first number in the file named by `quota_file:` and passes it as `--quota` while the file is under 6 hours old. Keel runs no command for it, and the README shows the one-line status-line addition.
- **When quota isn't passed.** A stale or unreadable file, or no `quota_file:` at all, is said once in the tick output, and again only when that state changes.
- **Who reports.** These risks still go only to the coordinator that owns repository-wide risks (#434).
- **Checks.** `tick-passes-free-disk` raises the floor above the machine's real free space, so nothing is faked. `tick-reads-quota-file` covers 91 then 96.4, a stale file, and no declaration.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.197.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.196.1 - A hand-off note leaves out what the next session gets anyway

Issue #448, approved by the owner on 2026-10-21 under the shift freeze. This is guidance only. In the 19 keel-maint notes, 14 restate the owner language and 7 restate memory items, such as the shift freeze and the load rule. Restated facts go stale in the note while their source moves on.

- **`/keel:shift` step 2 says what to leave out.** Leave out what `keel context` prints, what `keel/config.yaml` declares (such as the owner's language), and what memory already holds.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.196.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.196.0 - The host's own keep-awake no longer blocks a shift

Issue #447, approved by the owner on 2026-10-21 under the shift freeze. Claude Code runs `caffeinate -i -t 300` as a child of the session's host process. `keel shift check` listed it as work left running in the worktree, so every CLI shift needed `--force-reason`, and every CLI note carried a "Left as is" block for it. When forcing becomes routine, a real process left running is easier to force past.

- **`keel shift check` leaves out the host's keep-awake.** That is a `caffeinate` whose parent is an ancestor of the checking process, other than init. A `caffeinate` with any other parent is still listed. So is an orphaned one, and so is anything else. Measured on this Mac: 5.195.0 listed `PID 37350 … caffeinate -i -t 300`, and this release does not.
- **`/keel:shift`, its spec, and `docs/shift-change` (en/zh) stop prescribing `--force-reason` for it.** `--force-reason` is now for a process the owner lets stay.
- **Check.** `shift-check-skips-host-keep-awake` uses `exec -a caffeinate sleep` stand-ins: one under the scenario process, one orphaned in its own process group, and a plain `sleep`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.196.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.195.0 - A new shift is told when it starts on a merged branch

Issue #446, approved by the owner on 2026-10-21 under the shift freeze. A new shift's session starts on the branch the last shift left, and `land` has usually merged it already. Each of the last 7 keel-maint shifts started that way. On 2026-10-21 the session started 7 commits behind `origin/main` and spent a tool call learning why `AGENTS.md` read an older protocol. In Keel's own repository the startup hook named `keel --install --target claude` and a Protocol: line that `keel context` does not print there.

- **`keel shift resume` names a merged branch.** When HEAD is behind `origin/<default>` and contained in it, resume prints the branch, that it is already merged, how many commits behind it is, and to start new work from the default branch. With `--json` it carries `merged_branch`. Resume fetches nothing. A branch with commits of its own gets no such line.
- **In Keel's source repository the hook names the lagging branch, not a refresh.** There the protocol block is the checked-out branch's own version, so the hook names neither `keel --install` nor a Protocol: line. User repositories still get the refresh command.
- **Checks.** `shift-resume-names-merged-branch` and `session-start-source-repo-protocol`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.195.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.194.0 - A shift note's session ids are not read as commits

Issue #445, approved by the owner on 2026-10-21 as a bug fix under the shift freeze. `keel shift resume` checks the commits a note names (#347), and it was reading session ids as commits. That includes the `CLI session: <uuid>.` header Keel writes itself, so every CLI-era resume printed a false `not found`. A read-only survey found this in 5 of the 6 notes written since the check exists.

- **A session id is not listed.** The first segment of a UUID is skipped. So is a token that begins a session id Keel records under `sessions/` or keeps a transcript of under `shift/transcripts/`. A landed commit is still marked, and so is an unknown hex token such as `deadbee1`.
- **The note header has no blank lines for empty slots**, such as the desktop-session fields in a CLI note.
- **Check.** `shift-resume-skips-session-ids` runs `keel shift ready` and `resume` with a CLI session's environment and a second recorded session quoted in the note.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.194.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.193.0 - Several coordinators may patrol, each over its own team

Issue #434, approved by the owner on 2026-10-21, with two decisions made that day: what happens to a role in two teams, and who receives repository-wide risks. `patrol:` declared one role. In kaiwu-ip, with one coordinator per IP team, the second coordinator got no reminder and no host task, and the first nudged the other team's roles and received their risks.

- **`patrol:` may be a list.** Each item is opened by `- role:` and carries the keys a single mapping does, plus `scope: group:<name>`. A single mapping behaves exactly as before. An item that does not read, or that repeats a role, is reported and patrols nothing while the others apply.
- **Each coordinator covers its own roles.** A scoped coordinator covers the members of its chat group, and an unscoped one covers the roles in no group. Nudges, escalations, presence rows, snapshot entries, hand-off risks, and issue routing all follow that coverage. A role in two groups is covered by both and nudged at most once per window. An issue update reaches it once, whichever coordinator sends it first.
- **Repository-wide risks go to one coordinator.** These are the remote tip, the shared checkout, binding drift, disk, and quota. They go to the unscoped coordinator, or to the first listed when every coordinator is scoped.
- **Each coordinator has its own reminder, host task, and cadence.** `keel context`, the projection, and `keel shift resume` remind the bound role of its own item. `keel patrol task` renders the calling worktree's role's task. A new `--role <role>` picks one explicitly. Between several declarations with neither, it refuses rather than guess.
- **`keel tick` runs each declared patrol when it is due.** A list keeps each role's due time under `tick/state.json` `patrols`.
- **Checks.** `patrol-scopes-declared`, `patrol-scopes-cover`, `patrol-scopes-repository-wide`, and `tick-runs-each-patrol` drive the real `keel context`, `keel shift resume`, `keel patrol`, and `keel tick` against a two-team fixture shaped like kaiwu-ip's groups.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.193.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.192.0 - An issue route may name a set of labels

Issue #433, approved by the owner on 2026-10-21. `issue_roles:` mapped one label to one role, so a repository running several teams of the same shape could not route the labels they share. In kaiwu-ip, the second IP team's issues carry `design` + `dmc_rmw`, and every update went to `kaiwu-design-iecc`, the first team's role.

- **A key may join labels with ` + `.** `design + dmc_rmw: kaiwu-design-rmw` matches an issue that carries both labels. The separator needs whitespace on both sides, so `c++` stays one label. A quoted key is one label and is not split. Single-label lines work unchanged.
- **The most specific route wins.** When one matching route's labels are a strict subset of another matching route's, only the larger set's role is sent the update. With `design: kaiwu-design-iecc` beside `design + dmc_rmw: kaiwu-design-rmw`, an RMW issue reaches only `kaiwu-design-rmw`. Routes that are not nested both still send, as `flow` beside `design` does.
- **A set with an empty or repeated label is reported and routes nothing**, like any other unreadable line. The warning names both shapes.
- **Checks.** `patrol-issue-label-sets` and `patrol-issue-label-set-unreadable` drive the real `keel patrol --issues`.
- **Follow-up #444.** `validate_plugin.py` runs only the baseline, and exits 0, when given more than one `--scenario`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.192.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.191.0 - Markdown with SVG exports to Word, on request

Issue #405, with the owner's constraints from its comments of 2026-10-20 and 2026-10-21. The prototype attached to #405 becomes an on-demand skill and a `keel docx` command. Nothing is added to SessionStart or to any OpenSpec task.

- **New skill `keel-md-docx`** ships in the keel plugin with the prototype's converter, byte for byte: `md2word.py`, `runtime.mjs`, `fonts-macos.conf`, `requirements.txt`, and `package.json`. It loads only when asked to export Markdown with SVG to Word. Its `SKILL.md` lists the third-party packages with their licences and sizes. Provenance and the trigger evaluation are in `keel/archive/skill-evidence/keel-md-docx-v1.md`.
- **`keel docx setup` lists before it installs.** Without `--yes` it prints the packages (python-docx, lxml, Pillow, marked, sharp), their licences and sizes, and the target directory, then installs nothing. With `--yes` it installs them only into `~/.keel/docx/`: a Python virtual environment and an npm prefix, never the system Python or Node. It downloads no font or runtime. `ready.json` is written last, so a failed step leaves the environment not ready. The skill asks the user before running it with `--yes`.
- **`keel docx convert <input.md> [-o <output.docx>] [--template <template.docx>] [--replace]` refuses rather than overwrites.** It refuses, and writes nothing, in these cases: the input is missing; the output is the input; the template is missing; the environment is not set up (it names `keel docx setup`); or the output already exists and `--replace` was not given. Otherwise it runs the shipped converter in the managed environment and returns its exit status. The converter writes to a temporary file and renames it, so a failed conversion leaves the previous output untouched. The skill states the output path first and asks before replacing.
- **Checks.** `docx-skill-ships`, `docx-setup-asks-first`, and `docx-convert-refuses-first` run with stand-in executables and need no third-party package. `docx-converts-markdown-with-svg` carries the prototype's conversion checks. It runs only when `KEEL_DOCX_TEST_ENV` names a ready environment, and otherwise reports itself skipped.
- **Unverified.** Per the owner's decision not to install test dependencies, these have not been run through this release: real conversion, the failure cases against the real converter, and a Chinese mixed-text example rendered page by page. Linux, Windows, Codex, and Microsoft Word itself are unverified as well.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.191.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.190.0 - A resumed -w session is bound to its own worktree, as measured

Issue #441, approved by the owner on 2026-10-21. #415 (5.181.0) did not hold on the real host. A session started with `claude --bg -w` from the main checkout was resumed on 5.188.0 and was still bound to the main checkout's role. keel-maint-2's SessionStart printed `watchPaths: [".../signal/codex-issues", ...]`, so direct messages to keel-maint-2 never woke it.

What the host sends on resume, measured on Claude Code 2.1.304 with a throwaway probe started by `-w` from the main checkout and given a payload-capturing SessionStart hook:

- `cwd` and `transcript_path` both name the launch directory.
- That `transcript_path` names a file that does not exist. The session keeps writing `<id>.jsonl` in its worktree's project directory.

#415 trusted `transcript_path`, and its scenario fed an assumed payload, so the measurement had never been made.

Fixes:

- **The chat hook uses the transcript that exists.** When the reported `transcript_path` does not exist, it finds `<CLAUDE_CONFIG_DIR or ~/.claude>/projects/*/<session_id>.jsonl` and takes the worktree from that file's project directory. The role's shift segment records the same file.
- **`chat-hook-follows-session-worktree` replays the measured payload shape.**
- **The `docs/host-contract.md` row records the measurement.**
- **A session already resumed with the wrong watch list picks the fix up at its next resume.**
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.190.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.189.0 - The review checklist reads its conditional checks only when they apply

Issue #411, rows 7 and 8 of the disposition table the owner approved on 2026-10-21.

- **The review checklist keeps its base list in `SKILL.md`, now 79 lines instead of 96.** Four checks apply only under a condition:
  - a `Coupling: required` task;
  - a matching domain lens;
  - a new or materially expanded skill;
  - an accepted plan-mode artifact.

  They moved verbatim to `conditional-checks.md` beside it. `SKILL.md` names the four conditions and says to read the file only when one holds. They are criteria, so they do not go in a `guidance.md`, which states none.
- **The handoff skill tells its override apart from the shift note.** The shift note that `keel shift ready` stores hands working context to the role's next session and selects no task. HANDOFF overrides which task `keel context` selects. Neither holds task state; OpenSpec does.
- **`native-plugin-manifests` compares every file of each skill directory with its plugin copy.** It checks the file set and then the bytes. Before, it compared only `SKILL.md` and `guidance.md`, so a file split out of a skill could drift unseen.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.189.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.188.0 - Evidence counts a stand-in only where a scenario sets one

This corrects 5.186.0 (#408). That release counted a scenario as run against a stand-in host wherever its reachable code mentioned a host marker. `chat_environment` names the host's `CLAUDE_*` variables in order to remove them (#415), so every scenario built on it counted as stand-in host. On 5.187.0, `--group shift` reported `2 deterministic, 45 against a stand-in host`.

- **A marker counts only where the code sets it.** The forms that count are a dict key, an item assignment, `NAME=`, or an attribute assignment. This applies to derived variables and to a hook payload's `hook_event_name`. Reading or removing a variable no longer counts. A file named for a host program still counts wherever it is written.
- **The full registry now classifies as 218 deterministic and 100 stand-in host.** It was 181 and 137. 37 scenarios moved, among them `chat-core`, `shift-self` and the patrol scenarios. Every scenario that sets `KEEL_CLAUDE`, `CLAUDE_CONFIG_DIR`, a hook payload or a fake program stays stand-in host.
- **`release-evidence-classes` now also asserts that `chat-core` is deterministic.**
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.188.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.187.0 - The protocol says what memory may hold and when to recheck it

Issue #416. On 2026-10-20 the owner said "感觉啥都会进 mem". On 2026-10-21 the owner put memory hygiene into the Keel protocol for every repository that uses Keel. This is an explicit exception to the #414 stance that Keel leaves native capabilities alone: it governs what memory holds, not whether memory is used. Keel still reads and writes no memory. A `keel memory audit` tool was not chosen.

What changes:

- **The bootstrap block gains one bullet.** It reads: "Memory: write only what the next session would get wrong without it and the repository cannot answer, never a one-off slip; one fact per entry. Recheck it after a fix, at a release, and at a shift change." Consuming repositories receive it when they refresh their managed block, and `keel context` names that refresh.
- **The bootstrap byte budget rises from 1400 to 1700.** The reason is recorded beside the constant: like routing, memory is never inert, and the bootstrap is the only text that reaches a consuming repository. The resident-block check now requires the memory topics.
- **This repository's full protocol gains a `## memory` section.** It covers:
  - what to write and what not to;
  - one fact per entry, and stamping a behavioural claim with its version and issue;
  - rechecking after a fix (grep by the symptom), at a release, and at a shift change.
- **`keel shift check` always adds a `memory:` note.** The note reminds the session to recheck what it wrote to memory before the hand-off note. It is a note, not an item, so it never changes readiness. `/keel:shift` tells the session to act on it.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.187.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.186.0 - The suite and each release say what kind of evidence ran

Issue #408 asks that release records separate deterministic tests, stub-adapter tests, real-host measurements, and skipped or unverified items, rather than letting one green summary stand for capability evidence. On 2026-10-21 the owner chose to have the test summary count these classes automatically.

What changes:

- **Every registered scenario is classified as deterministic or stand-in host.** A stand-in host is a fake host program, the host's environment, a host data directory, or a hook payload.
  - The markers are derived from Keel's own sources: the ten `process.env.KEEL_X || "<program>"` overrides, the `CLAUDE_*`/`CODEX_*` variables Keel reads, `hook_event_name`, and a file named for a host program.
  - A scenario counts as stand-in host when the markers appear in its own code, in a validation helper it reaches, or in a validation script it runs.
  - The classification over-approximates, so it errs toward claiming less real evidence.
- **A passing `npm test` or `--group` run ends with an `evidence:` line.** For example: `evidence: 181 deterministic, 136 against a stand-in host, none on a real host (host measurements: docs/host-contract.md)`. Its counts add up to the verified count.
- **`validate_plugin.py --evidence` lists which scenario is which, without running any.** With `--markdown` it prints an `## Evidence` section, and the publish workflow appends that section to every GitHub release's notes. The section gives:
  - both counts;
  - the number of conditions `docs/host-contract.md` records as measured on a real host;
  - the scenarios that can skip.
- **`docs/host-contract.md` settles two former "unverified" items.**
  - The desktop app path is not maintained for this team: the owner moved it to CLI sessions on 2026-10-19.
  - Codex has no automated hand-over or wake to verify.

  What stays unverified is whether a timed-out `claude --bg` had started its session.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.186.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.185.0 - A CLI hand-off starts one session and retries a failed start

Issue #408, second loop. The owner chose the remaining CLI items on 2026-10-21.

5.183.0 left two gaps on the CLI hand-over path:
- **A runner that died while starting the new session left the entry `pending`.** This could be the waiter or a tick. Once its lock read as stale, the next tick started a second session.
- **A failed start was never tried again.** The role had no running session until someone acted on the patrol risk.

The hand-over lock also covered every host call, so a runner stuck on hung calls could hold it past the two minutes after which another runner takes it over.

Fixes:

- **A runner claims the hand-off before any host call.** Under the role's lock, it marks the entry `starting` with its process and the time, then releases the lock. Other runners act only on an entry nobody has claimed, so runners that start at the same moment start one session.
- **A claim whose runner is gone is settled without a second start.** This applies when the runner's process has exited, or after ten minutes. The next runner looks for a listed session named `<role> · …` in the role's worktree that started since the claim. If it finds one, it adopts it as the delivered session, marked `adopted`. If not, the hand-off becomes `failed`.
- **The tick retries a failed start.** It makes up to three attempts per hand-off, and looks for an already-started session before each one.
  - After the last attempt, `keel shift status` and the patrol risk name `keel chat wake now <role>`, which resumes the stopped old session.
  - There is no retry when the old session is running again.
  - There is no retry for a hand-off recorded by an older Keel, which carries no attempt count.
- **`docs/host-contract.md` and `docs/cli-team.md` (both languages)** describe this.
  - The contract page cites `shift-cli-handover-claims-once` and `shift-cli-retries-failed-handover` for the race and the retry.
  - The page still lists three things as unverified: the desktop app path, Codex, and whether a timed-out `claude --bg` had started its session.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.185.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.184.0 - The validation runner is split into modules, and one module's scenarios run alone

Issue #409. `scripts/validate_plugin.py` had grown to about 43,000 lines holding 312 scenarios with their fixtures, helpers, registry, runner, and summary. Every session that added a scenario edited that one file, which is where parallel Keel sessions collided. On 2026-10-21 the owner chose genuinely separate modules with explicit imports, and a `--group` entry in the same change.

- The scenarios moved, unchanged, into modules under `scripts/validation/` grouped by responsibility: `contract`, `install`, `hosts`, `guard`, `chat`, `shift`, `docs`, and `selfcheck`. The helpers they share and the constants live in `common.py`, the baseline checks in `baseline.py`, and the one ordered registry in `registry.py`. Each module imports what it uses from `validation.common` by name.
- `scripts/validate_plugin.py` stays the entry point and keeps the runner. `--scenario`, `--all`, and `--jobs` behave as before, measured: `npm test` printed the same summary before and after (311 scenarios, 1 skipped). The registry lists the same names in the same order, and every top-level definition is AST-identical except the eight edited on purpose and the four helpers added to read the runner's source across modules.
- New `--group <module>` runs one module's registered scenarios in registry order, with the same isolation, skip accounting, and summary as `--all` and without the baseline. An unknown group names the groups and exits 2.
- The checks that read the runner's own source read every module: the unregistered-scenario check, the assertion-shape count (still 74 sites, now named as file:line), the scan for mutating commands and retired paths, and the standard-library import check. The standard-library check now accepts the local `validation` package and nothing else outside the standard library.
- `scripts/bump_version.js` writes `PACKAGE_VERSION` and `PROTOCOL_VERSION` in `scripts/validation/common.py`.
- A new scenario goes in its module and gets one line in `scripts/validation/registry.py`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.184.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.183.0 - The CLI hand-over and wake keep to the measured host contract

Issue #408, approved by the owner on 2026-10-21. A CLI shift change and a wake rely on what `claude agents --json`, `claude stop`, `claude rm`, and `claude --bg --resume` report and do. This release re-measures those calls on Claude Code 2.1.304 with throwaway probe sessions and closes the gaps the measurement and an inventory of the code found.

Measured on 2026-10-21:

- A session blocked on a question to the owner reads `status: waiting`, `state: blocked`, `waitingFor: input needed`.
- A session blocked on a tool-permission prompt reads `status: waiting`, `state: blocked`, `waitingFor: permission prompt`.
- `claude stop` on 2.1.304: the row loses `status` and `pid` at 0.32 s, stop returns at 0.98 s, and the process exits at about 3.2 s.

Fixes:

- **A hand-over never removes a running session.** `claude rm` of the session just handed over waits up to 15 s (`KEEL_SHIFT_EXIT_WAIT_MS`) for the process its note recorded to exit. An older session whose process still runs is left for the next hand-over.
- **A host Keel cannot ask is named.** The hand-off stays pending, and `keel shift status` and the patrol risk say why: `claude` not found, the listing timed out, or it printed no session list. Every host call in the hand-over is bounded (`KEEL_SHIFT_HOST_TIMEOUT_MS`, default 60 s). `keel chat wake now` names a missing `claude` the same way.
- **The tick retries a failed wake.** It makes up to three resume attempts per addressed record. A newer record starts the count again. A removed session is not retried.
- **`docs/host-contract.md`** records the CLI path's host contract. Each condition is listed with what the host reports, what Keel does, and the evidence: a scenario name, a real-host measurement, or "unverified". Still unverified, and still with #408: the desktop app path, Codex, a real waiter/tick race, and re-queueing a `failed` hand-off.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.183.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.182.0 - Each OpenSpec workflow is installed once, as a skill

Issue #406. In a Keel-managed repository the Claude surface carried every OpenSpec workflow twice: a skill under `.claude/skills/openspec-*` and a command under `.claude/commands/opsx/*`. Both appeared in the model's listing every session, and every protocol bump refreshed the overlay on both. OpenSpec reads its `delivery` setting only from the user's global configuration, where the default is `both`. On 2026-10-21 the owner chose to have Keel guarantee skills only, without touching that file.

- Every OpenSpec `init` and `update` Keel runs — `keel --init`, and `keel openspec init` or `update` — uses the user's global OpenSpec configuration with `delivery` set to `skills`, written to a temporary `XDG_CONFIG_HOME` that is removed after the run. The global file is not written, and every other field, the workflow selection among them, still applies. OpenSpec then generates skills only and removes the command files an earlier `both` delivery left. This applies to Claude and, because the setting covers a whole run, to OpenCode; Codex already had skills only.
- `keel --doctor` no longer expects command files on Claude and OpenCode. A skills-only repository reads `OpenSpec commands: ok` and an overlay of `4/4`. Command files still present read `duplicate`, with the count and `keel --init --target <target>` as the remedy. Until then they keep their overlay.
- Guidance names the workflows by skill (`openspec-apply-change`, `openspec-sync-specs`, …) instead of `/opsx:*`: the archive overlay, both READMEs, `keel-review-checklist`, `keel-debug-failure`, `keel-align-expectations`, the Keel schema, and this repository's protocol text.
- This repository drops its own `.claude/commands/opsx/` and rewrites its Claude skills' `/opsx:*` references as OpenSpec's skills delivery does.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.182.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.181.0 - A role records its own session and wakes only one that still exists

Issue #415, approved by the owner on 2026-10-21. A role's recorded CLI session — the one `keel chat dm` names and `keel chat wake now` resumes — could end up on the wrong session:

- On 2026-10-20 `kaiwu-lead` recorded a visiting `kaiwu-chief` session and a removed one.
- On 2026-10-21 keel-maint-2, started with `claude --bg -w` from the main checkout, was recorded as `codex-issues` when it was resumed. It then watched codex-issues' signal and was not woken by its own messages. Its resumed SessionStart had reported the launch directory as `cwd`.

Fixes:

- **The chat hook follows the session's real worktree.** When the transcript's host project directory names another worktree of the repository than the hook's `cwd`, the hook uses that worktree.
- **A `keel chat` command records the calling session only if it started as the role.** Otherwise the command marks the role active and leaves its recorded session and session list as they were. This also covers a caller with no Claude session, which used to clear them.
- **`keel chat role --set <role>` records the session that ran it.** This applies when run inside a Claude Code session whose transcript is in that worktree. Keel writes the session's record, records its presence, and starts the role's transcript segment with it, so `keel chat wake now <role>` resumes it. A session binding the role from another worktree on someone's behalf is not recorded.
- **`keel chat wake now` and `keel tick` skip a removed session.** They first read `claude agents --json --all`. When it lists sessions but not the recorded one, they resume nothing and say so. An unreadable list resumes as before.
- **The validation suite no longer inherits the running session's `CLAUDE_CODE_SESSION_ID` or `CLAUDE_PID`.** CI never had them.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.181.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.180.0 - keel --update --adopt restarts the idle sessions still on an older plugin

Issue #424. A running Claude background session keeps the skills of the plugin it loaded. On 2026-10-20 the owner did not want to type `/reload-plugins` into each one: "我每个去跑 reload 太麻烦了"; "或换班更新".

Measured on 2026-10-21:

- **A CLI shift change already adopts the update.** Its hand-over starts a new process. kaiwu-lead `0e12b6cb`, started on 5.170.0, listed the retired `keel:keel-run-single-task-goal`. `ef20932c`, started by a hand-over after 5.175.0 was installed, did not.
- **A session that does not change shift stays on the old plugin.** On a probe started before 5.178.0 was installed, `claude stop` then `claude --bg --resume <id>` ran the new plugin's hooks. With no prompt, the resume ran no turn.

What changes:

- **`keel --update --adopt`** finds each idle background session that started before the installed plugin's `lastUpdated`. For each one, it runs `claude stop`, waits for the process to exit, then runs `claude --bg --resume <session id>` with no prompt. The session keeps its id, worktree, chat role, and conversation.
- **What it leaves alone, and names:** a busy or waiting session, one under a task's write guard, and the session running the command.
- **Why it is opt-in:** a restarted session's Remote Control reconnects under a new address.
- **`keel --update` without `--adopt`** prints one `claude sessions` line naming the background sessions that started before the update, when there are any.
- **Where it is documented:** `docs/updating.md` describes both paths. Both READMEs and `keel --help` list `--adopt`.
- **Desktop and Codex sessions are unchanged.**
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.180.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.179.0 - A version the registry does not serve yet reads pending, and a release waits for the registry

Issue #421. Right after every release from 5.171.0 to 5.177.0, `keel --update` reported the Claude plugin `failed` with `E404 No match found for version`, and a rerun a few minutes later succeeded. The registry the owner reaches through a proxy did not serve the new version yet, while the Claude marketplace, read from Git, already named it. On 2026-10-21 the owner chose to fix both ends.

- `keel --update`: when `claude plugin update` fails with `E404 No match found for version X` and `npm view @christang/keel version` answers an older version, the Claude line reads `pending`, names both versions, and says to rerun `keel --update` in a few minutes. It does not fail the command. An E404 for a version the registry already serves, or an `npm view` that fails, still reads `failed`.
- `keel --update`: from the default source, the CLI line names the version the npm registry served as its latest, so `current` right after a release says what the registry served.
- `publish.yml`: after `npm publish`, the job runs the new `scripts/await_registry.js` and creates the tag and release only once registry.npmjs.org serves the version. It polls every 15 s for at most 15 minutes. A timeout fails the job before the tag, so a re-run waits again. A proxy or mirror can still lag, which the `pending` line covers.
- `docs/updating.md` lists `pending` and no longer calls a `failed` line after a release expected.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.179.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.178.0 - An old CLI shift leaves the session list after its hand-over

Issue #418, at the owner's request; the shift feature is frozen otherwise. Since 5.168.0 a hand-over stopped the old shift's session but left it listed, named like the current one but for the time, and the owner kept mistaking it for a live one. On 2026-10-21 the owner compared three probes in the claude.ai, desktop, and phone lists. A stopped session and one disconnected from Remote Control before stopping both still read as sessions. Only one removed with `claude rm` was gone, and the owner chose that.

- `shift: keep_old_sessions:` now defaults to 0 instead of 3. An unreadable value also falls back to 0.
- After a delivered hand-over, every stopped session of the role that has a transcript is removed with `claude rm`, including the shift just handed over. Each one is removed only after Keel's store holds its transcript. `keel shift history <role> --show <id>` still prints it in full. Removing a session started in an existing worktree leaves the worktree in place, which was measured.
- A repository that wants old shifts listed declares a number.
- `keel shift ready --wake` in a CLI session now says the old session will be removed and how to read it. When a number is declared, it still says `claude attach` reopens the session.
- `shift:` is now a documented declaration:
  - it is listed in `CONFIG_DECLARATIONS`;
  - `keel/config.yaml` has a block for it, and its header names thirteen declarations;
  - `docs/cli-team.md` and its Chinese page state the new default.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.178.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.177.0 - The configuration file and the docs follow their sources

Issue #413, third and last part. 5.175.0 and 5.176.0 corrected the protocol surfaces and the two READMEs. This release corrects the rest of what a reader relies on.

- **`keel/config.yaml`** now documents each declaration once, in the order `CONFIG_DECLARATIONS` gives:
  - The two `patrol` blocks are merged.
  - An `executor_tier` block is added.
  - The scoped-name sentence names `push-protected`.
  - The `continuation` paragraph says the name changes nothing since #414.

  No declared value changed.
- **`docs/updating.md`**:
  - Claude reloads skills only, since 5.173.0 removed the agents.
  - It documents the 5.174.0 fallback when `codex plugin list --json` hangs (#412).
  - It documents the `E404` the npm registry can return right after a release, which a later rerun clears (#421).
- **Both READMEs**:
  - They say the authorization ordinals count names, and that `push` and `push:<branch glob>` are one name.
  - "A clear there keeps no title" and "noticed expiry" are rewritten.
  - The Commands block points to each command group's own help.
- **Chinese docs**:
  - `docs/shift-change.zh-CN.md` now has the English page's eight sections, including finding a previous shift's conversation, when to change shift, and the coordinator's own shift.
  - `docs/chat-slack-setup.zh-CN.md` says edits and deletions carry over.
- **Scenarios**: `config-documents-in-declaration-order` reads the order from the code. `docs-zh-match-english` checks every `docs/*.zh-CN.md` against its English page, so a Chinese page added later is held from the start.
- With this release #413 is complete. The 5.175.0 and 5.176.0 sections that said "follows in the next part" record what was true at their release.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.177.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.176.0 - The English and Chinese READMEs state the CLI, section for section

Issue #413, second part. On 2026-10-20 the owner asked that the two READMEs be revised together. The English README contradicted the CLI in several places, and the Chinese one ran 355 lines against 1000 with thirteen sections missing, while the English README called it the full reference.

- **`README.md`** now states what the CLI does:
  - Claude reloads skills only, since 5.173.0 removed the agents.
  - The authorization vocabulary has thirteen names, and `push-protected` is listed among the scoped ones.
  - A lens skill is not limited to one lens.
  - The loop works through `tasks.md` in order.
  - A repository behind its install is fixed with `keel --install`.
  - `--init` also declares the plugin's auto-update.
  - The Commands block lists every command and flag in `keel --help`: `capabilities`, `project`, `mail`, `shift`, `lock`, `worktrees`, `openspec`, `--clear`, the gate, guard, install and update flags, and each install command's own flags. `--check` and `--doctor` no longer appear with a `--dry-run` they refuse.
  - The exit codes include `2`, a usage error.
- **`README.zh-CN.md`** is rewritten as the English one's counterpart:
  - the same 22 `##` and 7 `###` sections in the same order;
  - the same commands, flags, names, and exit codes;
  - links to the Chinese docs where they exist.

  Content only the old Chinese version carried is dropped where it had gone stale, such as a write-guard section without the push check and the single-lens rule. Where it was still true, it is now in both READMEs:
  - the `keel/guard.json` manifest and what the guard checks;
  - manual reprojection after a compaction;
  - the plan-mode rule;
  - the dedicated-skill policy;
  - the parallel test runner.

  The scenarios that pinned it read both READMEs.
- **Two scenarios** hold this:
  - `readme-states-the-cli` reads its lists from `keel --help` and `src/core/config.js`, so a command, flag, or authorization name added later without its README line fails.
  - `readme-zh-matches-english` applies the same checks to the Chinese README and compares the heading counts.
- The `docs/` pages, their Chinese counterparts, and the `keel/config.yaml` comments follow in the third part of #413.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.176.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.175.0 - The capsule and protocol surfaces say what the code does

Issue #413, first part. On 2026-10-20 three read-only audits compared what the model reads with each other and with the code. #414 had removed the old stance from the protocol, but the compiled capsule, printed by every `task-start` and `keel agents brief`, still said "must not continue to another task". Other sentences contradicted the code they describe.

- **Capsule**: the prohibitions "must not continue to another task", "must not mark tasks complete", and "must not transfer Keel ownership" are gone. The kept four are: must not change Acceptance, commit, push, or sync or archive. `owner` now appears only when a task authors `Owner:`, and the `keel-agent` default is gone.
- **One-time re-record.** The fingerprint of every task recorded before 5.175.0 moves once. The drift message names it a compiler change. Re-record with `keel gate task-start --record`; the evidence stands and no `--keep-evidence` is needed.
- **Surfaces corrected to match the code**:
  - The protocol says diagnose-only takes `Touch: none`, and calls `Verify` checks by that name instead of "Commands".
  - The protocol, schema, and bootstrap let a standing authorization in `keel/config.yaml` cover commit and push, as the code always did. The bootstrap stays within its 1400-byte budget by shortening its projection sentence.
  - The schema and tasks template list `equivalence` and the `Resolved here:` disposition, and no longer default the owner.
  - The schema drops "retry counting" and the claim that a Claude hook gates completion. No hook does.
  - The apply, archive, and sync surfaces state the `keel openspec` instruction once instead of twice.
  - The `keel-debug-failure` skill no longer speaks of failed attempts, which 5.172.0 stopped counting.
  - `keel --update` no longer tells Claude to reload "skills and agents", since 5.173.0 removed the agents.
  - `keel --help` lists `keel patrol` and `keel tick`, and `keel chat help` lists the `post-tool-use` hook.
  - The `self-shift` comment no longer says Remote Control is turned off (#324).
- **Specs**:
  - `keel-standing-authorization` lists all 13 names the code accepts, `push-protected`, `shift-restore`, and `self-shift` among them.
  - `keel-domain-lenses` no longer limits reading to one lens.
  - `keel-task-capsule` no longer names current-agent ownership.
- The `surfaces-agree-with-code` scenario holds all of this. It reads the authorization names from `src/core/config.js`.
- README and docs follow in the next part of #413.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.175.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.174.0 - A hung Codex plugin query no longer stops the Codex update

Issue #412. On 2026-10-20 `codex plugin list --json` hung for more than 90 seconds and `keel --update` reported the Codex plugin `failed` twice, while `codex plugin marketplace upgrade keel-marketplace` succeeded by hand in 35 seconds. Only the query was stuck, and Keel gave up the update with it.

- When the query fails, `keel --update` reads Codex's own state: the `[marketplaces.keel-marketplace]` source in `$CODEX_HOME/config.toml` and the installed version under `$CODEX_HOME/plugins/cache/keel-marketplace/keel/`. If they show Keel installed from a Git marketplace, the upgrade and `plugin add` run as usual. The Codex line reports the versions read from the cache and says the list query did not answer.
- A local marketplace on disk reads `manual`, as a listed one does. With no install on disk the line still reads `failed`, never `absent` (#354).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.174.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.173.0 - Keel no longer projects goals, helpers, task views, or subagent briefs

Issue #414, second half. 5.172.0 removed the wording that suppressed or steered native capabilities; this release removes the tooling built for that stance. The owner chose to remove all of it: the host's native `/goal`, task list, and subagents need no Keel projection, and the gates, fingerprints, and the `Touch` write guard bind whoever runs a step.

- **Removed**:
  - the `keel-run-single-task-goal` skill and its two agents (`plugins/keel/agents/`, and the manifests' `agents` entries);
  - `keel project goal`, `keel project helper` (including `--verify` and `--capture-baseline`), and `keel project tasks`;
  - the `goal`, `task-view`, `subagent-start`, and `subagent-stop` events;
  - `--authorize`, `--subagent-mode`, `--native-complete`, and `--expected-fingerprint`;
  - the `delegation:` declaration and the task `Delegation:` field;
  - the doctor's `execution.goal`, `execution.task-view`, `delegation.*`, and `helper` lines.

  `keel project` now takes `--event startup|resume|compaction|worktree` only, and refuses any subcommand by name.
- **Kept**: `keel agents brief` for external model CLIs. It compiles its brief from the selected task's capsule, keeps its refusals, and still refuses an implementation brief unless the write guard is active for that exact task. The host's guard never sees an external process, so this refusal is the only check its writes get.
- **No fingerprint moves.** The capsule keeps its fixed `helperAuthority` field only for fingerprint stability; nothing reads it. No repository on this machine declared `delegation:`.
- **Specs**: `keel-single-task-goal-execution` and `keel-authorized-delegation` are retired. Their goal, helper, task-view, and subagent requirements leave the projection, core-gate, diagnostics, continuity, capsule, guard, external-agent, and package specs. The coverage report `keel-surface-evolution-policy` asks for before retiring a projection surface is in the archived design.
- The tasks template no longer says cross-task continuation needs authorization, which 5.172.0 had made false.
- The `native-projections-removed` scenario refuses each removed form from the outside. 20 scenarios that exercised the removed tooling are gone.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.173.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.172.0 - Keel leaves the agent's native capabilities alone

Issue #414: on 2026-10-20 the owner noticed bare Claude Code reaches for subagents and the todo list far more often than a Keel session does. Measured that day over the owner's transcripts, subagent calls per 1000 tool calls were 0.00 in keel, 0.12 in kaiwu-ip, and 0.85 elsewhere. Keel mechanically blocks only Edit/Write outside `Touch` (with a guard manifest) and `git push` (with push grants). Everything else was wording the model reads. The owner reviewed each sentence and set the stance: Keel neither suppresses nor steers native capabilities.

- **Subagents** are the model's choice and are treated as the main agent is: the gates, the `Touch` write guard, and the evidence rules apply to whoever runs a step. The protocol, the consumer bootstrap, the schema, and the generated apply/archive/sync surfaces no longer:
  - assign ownership to one agent;
  - split helpers from delegates;
  - require a brief or a guard manifest before a subagent acts;
  - make another agent rerun its checks;
  - limit archive or sync helpers to assessment.

  External model CLIs keep their allowlist, egress, and worktree refusals.
- **Continuing**: by default the agent works through the unchecked tasks of an approved `tasks.md` in order. Each task still passes its own `keel gate task-start` and `keel gate task-complete`, and every stop trigger still halts. A declared `continuation` is accepted and changes nothing.
- **Memory, transcripts, and Git state** may inform the agent; `keel context` decides the current task.
- **Retrying**: `keel-debug-failure` has no attempt cap. A stop still reports the original error and what changed in each attempt (#410).
- **Reading**: "Read only the documents needed", "load only that one", and the other reading limits are gone. `keel context`'s read list is where to start, not a limit.
- The todo-list wording ("goal/task-view projection requires explicit authorization") is removed with nothing added in its place.
- The archive overlay now names `keel gate change-close --action archive` and `keel-review-checklist`.
- The `native-capabilities-unrestricted` scenario keeps the removed phrases out of every model-facing surface.
- The `/goal` customization is removed in a separate release.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.172.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.171.0 - The test-first skill says how to choose a Verify strategy

Issue #389 asked whether red-then-green is still worth it with stronger models. Keel never required every task to go red first, but `keel-tdd-or-test-first` listed its seven strategies without saying how to pick one and did not mention `Detects:` or `Measured:`. Across the 561 archived tasks, `equivalence` was never chosen, `Detects:` was declared on 10 and `Measured:` on 3.

- The skill states the selection criterion: a strategy is chosen by what would make the Acceptance false, and the task's size, its apparent risk, the model running it, and the cost of a red do not choose it. Its body now states the `Detects:`, `Measured:`, and `(regression)` with `deferred to C<n>` contracts beside `Fails with:` and `artifact`.
- A new `guidance.md` beside it holds a selection table for every strategy the parser accepts, right and wrong choices, when a red adds information, when each evidence form pays, and an abstract FIFO example. It is read unless `executor_tier: high`, and carries no criterion.
- The `tdd-strategy-guide` scenario reads the strategy list from the parser, so a strategy added without a selection row fails the suite. No gate, CLI, configuration key, or strategy changes.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.171.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.170.0 - Long role names share direct groups, and a lease is freed even when its notice fails

Issue #403 (kaiwu-ip, 2026-10-20): `kaiwu-design-iecc` could not release `cpu-heavy` while `kaiwu-pm-iecc` waited. The release notice went to `dm-kaiwu-design-iecc--kaiwu-pm-iecc`, which is 35 characters, and group names stopped at 32. The release, the expiry sweep, and `keel lock list` all failed, and the lease blocked everyone until it was cleared by hand.

- A direct group name is valid whenever it is `dm-<a>--<b>` of two different valid role names in sorted order, up to 69 characters. `keel chat dm`, posting, reading, listing, `keel chat wait`, `summary --group`, and `chat-reply:<group>` authorizations all accept it. Every other group name still follows the role-name pattern.
- `keel lock release` and the expiry sweep free the lease before telling anyone. A message that cannot be posted is printed to stderr as `keel lock: warning: …`, naming the role, and the command still succeeds.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.170.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.169.0 - CLI retention counts only sessions with a conversation

Issue #401: keel-maint's 5.168.0 hand-over removed a shift that `keep_old_sessions` 3 should have kept. The third slot went to a background session that was never given a prompt and has no transcript. It was counted as a shift, and because it has no transcript it could never be removed, so it would have held that slot for as long as it was listed.

- Only a session with a transcript, the host's or Keel's copy, counts toward `keep_old_sessions`. A session with neither takes no slot and stays listed.
- A counted session whose host transcript is already gone but whose copy Keel holds can be removed. Before this release it stayed listed.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.169.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.168.0 - The CLI hand-over names the new session for its start

Issue #399: after 5.167.0 the owner still saw several sessions named `keel-maint`. Every shift session runs with Remote Control, and when the hand-over woke the old session for its `/rename`, the bridge reconnected and wrote the claude.ai title back over the rename (measured on the real old session and on a probe).

- The new session starts as `<role> · <MM-DD HH:MM>`, its local start time, so no two shifts share a name in `claude agents` or on claude.ai; `keel shift status` shows the name.
- The old session is stopped and no longer woken for a rename, which makes the hand-over faster and keeps it from processing queued notifications on that wake. Sessions started before this release keep the bare role name until `keep_old_sessions` removes them.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.168.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.167.0 - CLI shifts keep a bounded number of old sessions, and any past shift can be read in full

Issue #397, after the owner saw several `keel-maint` rows in `claude agents` on 2026-10-20.

- The hand-over waits for the old session's process to exit before resuming it for the rename. 5.166.0 (#395) waited for its row to lose `status`, which happens about 1.8 s before the process exits (measured: 0.83 s against 2.68 s), and a resume in that gap still started a running copy.
- After a delivered hand-over, the newest `shift: keep_old_sessions:` stopped background sessions of the role (default 3) stay in `claude agents`; each older one is removed with `claude rm` once Keel's store holds a copy of its transcript, and one whose transcript is nowhere stays. `keel shift status` names the removed sessions. `claude rm` leaves the host's transcript.
- `keel shift history <role> --show <session id>` prints one shift's whole conversation — prompts, replies, tool calls and results, uncut — from the host's transcript or Keel's kept copy, listed in `claude agents` or not.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.167.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.166.0 - The CLI hand-over renames the old session only once it has stopped

Issue #395, the owner's end-to-end test of 5.165.0: the hand-over was delivered in 40 s, but the old session kept its name and a running copy of it was left under the role's name — `keel context` in the new shift warned of two live sessions bound to keel-maint. `claude stop` returns before the process exits, and the `/rename` resume that followed at once found the session still running and started a copy (reproduced on a throwaway session: `session … is already running in the background, so this started a copy as …`).

- After `claude stop`, the hand-over waits until `claude agents` shows the old session stopped or gone, for at most 30 s (`KEEL_SHIFT_STOP_WAIT_MS`), before resuming it for the rename. A session that never shows as stopped is not resumed; its rename is recorded as not shown and the new session still starts.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.166.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.165.0 - The CLI hand-over waits on the session's status, not its job state

Issue #393, the owner's end-to-end test of 5.164.0: keel-maint ended its turn after `keel shift ready --wake` and its hand-off stayed `pending` for over eight minutes. 5.162.0 waited for the job `state` to be `done`, but `state` labels the session's last message — a reply describing pending work stays `working` — and the premise it rested on was never measured.

- The hand-over now reads `claude agents`' `status` only: a session gone, stopped, or `idle` is handed over; `busy`, `waiting` (measured: a session blocked on a question reads `status: waiting`, `state: blocked`) and anything else wait.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.165.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.164.0 - /keel:shift changes a session's own shift in one command

Issue #386: a session changing its own shift had to remember the order — `keel shift check`, the note, `keel shift ready --wake` — and what each outcome of the check means. On 2026-10-19 the check's only item was the host's own `caffeinate -i -t 300`, and nothing said that is not a loose end.

- The Claude plugin ships `/keel:shift` (`plugins/keel/commands/shift.md`, declared under `commands` in the root `.claude-plugin/plugin.json`). It has the session run `keel shift check`, settle each item or ask the owner, write the hand-off note, and run `keel shift ready --wake --file -` with the note on stdin through a quoted heredoc, then do what `ready` prints for the host.
- It says how to tell a keep-awake process the host started under the session (`caffeinate`) from a process the session started, and, on the CLI, to end the turn at once: the waiter added in 5.162.0 replaces a session only when it has finished.
- The shift mechanism does not change. Codex has no plugin commands, so its manifest is unchanged.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.164.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.163.0 - Keel's launchd jobs name a node that outlives an upgrade

Issue #387: `keel tick task` printed `process.execPath`, which for Homebrew's node is the versioned `Cellar` path. After `brew upgrade node` that path is gone and launchd fails silently every interval, so hand-offs and wakes stop.

- The LaunchAgents that `keel tick task`, `keel chat wake add` and the chat bridge print or write name the `node` on `PATH` that is the same binary as the running one (`/opt/homebrew/bin/node`, not its `Cellar` target), and `process.execPath` only when none is.
- Their `PATH` leaves out Claude plugin cache directories, which belong to one release.
- `keel --doctor` prints a `launchd` line for each `dev.keel.*` LaunchAgent and names any whose node no longer exists, with the command that re-creates it. It does not change doctor's exit status.
- An already-installed job keeps its old path until `keel tick task` is run again and the job re-bootstrapped; Keel installs nothing.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.163.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.162.0 - A CLI shift change is prompt, waits for a finished session, and renames the old one

Issue #388, from the owner's 2026-10-19 runs: keel-maint's hand-off took 3 m 41 s, kaiwu-ip's sat `pending` because no tick is installed there, the old session was stopped while it waited on a question to the owner, and both old sessions kept the role's name until the owner renamed them by hand.

- `keel shift ready --wake` in a CLI session leaves a detached `keel shift handover-wait` waiter (working directory `/`, none of the old session's `CLAUDE*` variables) that carries the hand-over out every 3 seconds, so no tick is needed. `keel tick` still carries it out as the fallback, and a per-role lock keeps the two from starting two sessions.
- A session that is busy, or idle with job state `working` (blocked on a question), is left alone; the hand-over waits for `done`. A `claude agents` listing that fails is treated as unknown rather than as a gone session.
- The old session is retired: `claude stop`, then `claude --bg --resume <id> "/rename <role> · shifted <date time>"` (measured to keep the session id and to show in `claude agents`), then `claude stop` again, then the new session starts. A rename that does not show within 30 seconds is noted in `keel shift status` and does not hold the hand-over up.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.162.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.161.0 - a scoped grant may name the roles it applies to

Issue #378 (kaiwu-ip, 2026-10-19): the team runs one session per capability, and the owner split standing authorization by capability. Only `push-protected` took a role, so the split could be written only as comments, and Keel could not tell that a review session should not push a design branch.

- Every scoped `authorize:` entry — `push:`, `issue:`, `issue-close:`, `cleanup:`, `chat-reply:` and `push-protected:` — may end in `@<role>`, or a pattern such as `@kaiwu-design-*`. Only a session whose chat role matches gets that grant; an entry without one applies as before. A malformed pattern voids the declaration, naming the entry.
- A session reads only its own role's grants in the capsule, `keel context`, its chat-reply groups and `keel --doctor`. `push-protected` stays listed with its role, as before, since the guard already refuses other roles by name. `keel --doctor` adds a `roles` line per bound role, listing the scoped entries that reach it.
- The Claude write guard allows a branch only through a `push:` entry for the session's role, and refuses a branch another role's entry covers by naming that role. The check stays on while any push entry is declared, so a role no entry names is limited, not unlimited.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.161.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.160.0 - a rename keeps a membership the new name already had

A dry run of 5.159.0's `keel chat role --rename iecc-pm kaiwu-pm-iecc`, on a copy of kaiwu-ip's chat store, dropped `kaiwu-pm-iecc` from group `iecc` together with the record it had unread. kaiwu-ip had added the new name to the group and then removed the old one (#376's workaround), and 5.159.0 read that `leave iecc-pm` as the new role leaving.

- Group membership is now computed under the names the `join` and `leave` records were written for, and only then read through the renames. A leave of the old name removes only the old name's membership.
- A role merged from several names is listen-only in a group only when every one of those names was.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.160.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.159.0 - a chat role can be renamed

Issue #376 (kaiwu-ip, 2026-10-19): nine roles were renamed with the project, and `keel chat role --set <new>` moved only the worktree binding. The old name stayed a member of every direct group and kept the cursors, the shift note and the patrol state, and it could not become an alias, because it was still a member.

- `keel chat role --rename <old> <new>`, from a worktree bound to either name or as `owner`, records the rename in the chat store (`renames.json`). The log is not rewritten: every role field read from it — sender, member added or removed, assignee, mentions, and a direct group's members — reads `<old>` as `<new>`. So `<new>` is a member of `<old>`'s groups, its direct groups included, holds its open todos, and is mentioned and woken by `@<old>`.
- The worktree bindings and per-role state move to `<new>`: read cursors (the later one wins), presence and session records, the parked flag, the shift note, history, segments, transcripts and hand-off queue, and the patrol snapshot, log and nudge state. Where `<new>` already has its own copy, that copy is kept and the rename says so.
- `<old>` cannot be bound again, and `KEEL_CHAT_ROLE=<old>` acts as `<new>`. Lines of `keel/config.yaml` and `keel/chat.json` that still name `<old>` are listed for you to edit. Refused: an unknown role, a rename onto itself, a cycle, and a rename when both names are bound to worktrees.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.159.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.158.0 - two live sessions on one role are reported

- Each session that writes a role's presence now also records itself under the role (`presence/<role>.sessions.json`: session id, Claude process, worktree, last activity), and entries whose process has ended are dropped.
- With two or more live sessions bound to one role — the 2026-10-18 incident where a `claude --resume` of a desktop session left both copies posting as one role and sharing one read cursor — `keel context` warns, and `keel chat post`, `dm`, `todo`, `unread` and `read` warn on stderr, naming the role, the sessions and what they share (#369).
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.158.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.157.0 - A CLI session hands over its shift through `keel tick`

Issue #357, after the team moved to background CLI sessions on 2026-10-19: a CLI session cannot clear itself, so the owner chose that a self-shift stops the old session and starts a new one — a clean context — keeping the old one findable, run by the one CLI waker. #357 also asked for one runner with a visible queue instead of a host task per role.

- In a Claude Code CLI session, `keel shift ready --wake` records `CLI session:` and `CLI process:` in the note and queues the hand-off in `<chat store>/shift/queue/<role>.json` instead of arming the desktop clear waiter, and says to end the turn.
- `keel tick` hands each over once `claude agents --json` shows the old session idle or gone: `claude stop <job id>` (the conversation is kept; `claude attach <job id>` reopens it), then `claude --bg -n <role> --permission-mode <mode> "<run keel context, then keel shift resume>"` in the role's worktree, recording `delivered` with the new session or `failed` with the reason. `stop` and `attach` take the 8-character job id; the full session id gives `No job matching`.
- `keel shift status` lists the hand-offs; the patrol reports a failed one, or one pending over 15 minutes, as a risk. `shift: permission_mode:` sets the new session's mode (default `auto`).
- The desktop clear path is unchanged for desktop sessions; #346, a race in that path, is closed as not applicable to the CLI team.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.157.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.156.0 - A role's ended CLI session is resumed in one step

Issue #348 (rtl_ppa_prj coordinator, 2026-10-18): waking a role whose session had ended was three host calls done by hand, six times in a day. After the team moved to background CLI sessions on 2026-10-19 the owner folded it into the CLI waker. Measured that day: an idle background session is already woken by the chat FileChanged hook; an ended one comes back with `claude --bg --resume <id> "<prompt>"`, and keeps its id only when no other flag is passed.

- A Claude Code CLI session's hooks record its session id, process id and worktree in the role's presence (`cli_session`, `cli_pid`, `cli_worktree`).
- `keel chat wake now <role>` resumes that session with exactly `claude --bg --resume <id> "<pointer to keel chat unread>"` in its worktree when the process has exited, and runs nothing while it runs. `KEEL_CLAUDE` names another executable.
- `keel tick` does the same once per new addressed record for every role that is not parked. A post, dm or todo to such a role, and a patrol nudge escalation about it, name `keel chat wake now <role>` instead of the desktop step.
- The protocol rule that Keel starts no session except through an owner-installed waker now also admits `keel tick` run by the owner's launchd job and an explicit `keel chat wake now`, both only resuming a session the role recorded.
- `update-host-query-timeout` keeps a 30 s query limit except in its hung case, so parallel load no longer fails it.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.156.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.155.0 - `keel tick` runs the patrol when it is due

On 2026-10-19 the agent team moved from the desktop app to background CLI sessions, where the desktop host tasks that ran the patrol no longer reach the coordinator and the project keeps no session-level cron. The owner chose one model-free CLI waker, `keel tick`, running the patrol on the recommendation 5.153.0 added (#356).

- `keel tick [--repo <path>]` is one model-free step for a host scheduler: when `patrol:` names a role bound to a worktree and the recorded `next_at` has passed or is absent, it fetches `origin` there and runs `keel patrol --since-last --notify` as that role, then records the new `next_at` in `<chat store>/tick/state.json`; otherwise it says the patrol is not due.
- `keel tick task` prints a launchd job that calls `keel tick` every 300 s — absolute `node` and `bin/keel.js`, the caller's `PATH`, logs under the chat store — and the two commands that install it. It creates nothing; the recurrence stays the host's (`Keel ships no scheduler`).
- `patrol: runner: tick` makes the coordinator's context, `keel shift resume` and the SessionStart projection name `keel tick` instead of asking for a session schedule.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.155.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.154.0 - An all-digit sha a note names is still a commit

5.152.0 (#347) read a commit id in a shift note as 7–40 hex digits with a letter and a digit, so a date would not count; about 2% of short shas are all digits and were skipped, even after `@`. CI hit it at random on 2026-10-19 (`'feat @ 02607471' is not marked …`).

- After `@` in `<branch> @ <sha>`, any 7–40 hex digits are a commit id. A bare all-digit token is listed when it resolves to a commit, so a date still is not.
- `shift-resume-checks-commits` now exercises an all-digit sha on every run instead of 2% of them.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.154.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.153.0 - A patrol recommends its next run

Issue #356 (rtl_ppa_prj coordinator, 2026-10-18): the patrol ran at a fixed `every:` cadence — hourly all day, though most runs during waits and overnight only recorded presence flips, and an hour is too slow once a risk appears — and the project wrote its own adaptive rules into its host task. On 2026-10-19 the owner chose one model-free CLI waker (`keel tick`) to run the patrol on this recommendation.

- `keel patrol` prints `next: <duration> (<rule>)`; `--json` adds `next_after_s`, `next_rule` and `next_at`, and the run log records `next=`.
- With `cadence: adaptive` under `patrol:`, the first matching rule picks it: `risk` 30m, `quota` (`--quota` ≥ 90) 4h, `night` (inside `quiet: HH:MM-HH:MM`, no risk) until the window ends, `busy` (another role active, or an open wait or todo whose role is active) 60m, `idle` 3h. `risk:`, `quota:`, `busy:`, `idle:`, `quiet:` override them and `min:`/`max:` clamp. Without it the recommendation is `every:`, rule `fixed`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.153.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.152.0 - A resumed note's commits are checked against the remote

Issue #347 (rtl_ppa_prj): shift notes go stale between `ready` and `resume`, and the next shift acted on one that called a commit "waiting to be merged" after it had reached `origin/main`.

- `keel shift resume` lists, after the note, each commit id and `<branch> @ <sha>` the note names — a commit id being 7–40 hex digits with a letter and a digit, so a date is not one — marked `already in origin/<default>`, `branch moved: now <sha>`, `branch gone` or `not found`; `--json` carries it as `commits`.
- It reads the remote-tracking refs as they are, fetches nothing, and says when they were last fetched; fetch first for a current answer.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.152.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.151.0 - Chat posts carry Keel's time by default

Issue #349 (rtl_ppa_prj coordinator, 2026-10-18): `--stamp` (#298) was opt-in, so replies written without it carried hand-typed times — one said "12:0x" at 12:50 — in a project that expects every message to carry a time.

- `keel chat post` and `keel chat dm`, `--reply-to` included, stamp `[MM-DD HH:MM]` from Keel's clock unless `--no-stamp` is given; `--stamp` is still accepted, and both together are refused. A text that already opens with a stamp is left as it is.
- A stamp does not change what a text means: a reply opening with a stamp and then `done` or ✅ still closes its todo — which a `--stamp`ed one never did before — and a text whose first line opens a Markdown block gets the stamp on its own line above it, so the block still renders.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.151.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.150.0 - A patrol's exit status says who must act

Issue #350 (rtl_ppa_prj coordinator, 2026-10-18): `keel patrol` exited 2 whenever it sent a notice, marked a wait met, nudged, or reported a change, and a coordinator's schedule wakes its model on 2, so a moved remote tip or a notice already delivered to another role cost a large-context turn for nothing — 101 of 140 runs that day exited 2.

- Exit 2 now means the coordinator has something to act on: a risk this run, or a wait of its own now met. New exit 3: patrol recorded or delivered something only other roles need — a met wait, a routed issue, a nudge, a reported change. 0 and 1 are unchanged.
- `keel patrol --help`, the rendered host task and the README name 3. A host task installed before this release does not; re-render it with `keel patrol task`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.150.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.149.0 - A commit id or quoted @word is not a mention

Issue #345 (rtl_ppa_prj, keel 5.138.0): `keel chat post` refused a whole message over any `@<token>` that named no member or alias, so `<branch> @638059e4` — the commonest `@` in that project — and an `@verify` quoted in backticks both refused the post, and roles rewrote and resent (TanglmChris/rtl_ppa_prj#311).

- Text inside inline code or a fenced block is not read for mentions, in `post`, `dm` and `todo` and in the Slack bridge alike.
- An `@` token of 7–40 hex digits that names no member or alias is left as text. A bare `@typo` is still refused by name.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.149.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.148.0 - An archive keeps the evidence a change tracked

Issue #352 (rtl_ppa_prj, keel 5.139.0, 2026-10-18): archiving `iecc-coupled-fifo-loop-fix` dropped 34 tracked evidence files from version control. The change's own `.gitignore` (`evidence/**`) matched them; they had been force-added, and the archive's filesystem move put them at a path where the rule left them untracked, so the archive commit deleted them while they sat on disk.

- `keel openspec archive <change>` records the files Git tracks under the change before the move and re-adds, with `git add -f`, those the archived path leaves ignored, saying how many.
- `keel gate change-close --action archive` warns, before any move, about tracked files under the change that an ignore rule matches, naming them and `keel openspec archive`; after any other move, `git add -f` their archived paths.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.148.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.147.0 - A host query that timed out is retried once

Issue #365: on 2026-10-18, after the 5.145.0 release, `keel --update` twice reported `codex plugin list --json` `timed out after 30 s` on the owner's proxied link; run directly the query took 58.2 s, and 15 minutes later about 1 s. The 30 s limit (#354) made each slow spell a missed Codex update.

- A `plugin list --json` that times out is retried once with the same limit; two timeouts read `failed`, `timed out twice, after 30 s each`. A nonzero exit or missing JSON is still reported on the first attempt. docs/updating.md follows.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.147.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.146.0 - A disposition written as a sub-list item is read as one

Issue #362 (rtl_ppa_prj, 2026-10-18): `keel gate task-complete` refused a Review `Findings` written as a sub-list — `- Findings:` then `  - Resolved here: M1`, or a repo path that exists — as `finding-owner`, while the same text on the label's own line passed, and the refusal asked for exactly what had been written. The opening rule (#144) allowed indentation after a line break but not a list bullet.

- A `-`, `*` or `+` bullet at the head of a line now opens a marker's clause, so a listed disposition is judged exactly as one on the label's line; `- Not resolved here:` is still prose. The refusal that explains the rule names the bullet among the openings.
- Consequence for live changes: a listed `Resolved here:` was previously never read, so one followed only by prose passed. It is now held to the same evidence rule as the single-line form — an `M<n>` check the task declares or a repo path that exists — and is refused at `task-complete` and `change-close` otherwise. Measured on rtl_ppa_prj's live `regen-sim-fail-and-root-waivers`: tasks 1.1 and 1.2 each carry one; editing the Findings text is a record-layer change and moves no fingerprint.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.146.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.145.0 - A shift's earlier conversations are kept too

Issue #361: 5.143.0 (#343) kept a role's ended transcripts only when a hook had recorded them, so the transcripts `keel shift history` finds as `(found)` — those from before segments were recorded (#304), the oldest and the first Claude deletes — were never copied, and a copy of one was not read. On 2026-10-18 keel-maint had 2 such transcripts (22 MB) unkept.

- At a segment change the hook also copies each transcript `history` finds for the role without a record, leaving out scheduled runs, and records it, still marked `(found)`, so it is listed and searched from the copy once the host's file is gone. A copy already at least as new as the transcript is left as it is. Each is read once, at the first segment change after this release.
- `history` also reads a copy at the kept path for a segment whose record names none. docs/shift-change.md follows.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.145.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.144.0 - The Claude marketplace refresh is retried once

Issue #359: on 2026-10-18, after both the 5.139.0 and 5.143.0 releases, `keel --update` on the owner's proxied link reported `claude plugin marketplace update keel-marketplace` `exited 1`, and the same command run directly right after passed. The Codex refresh already retried once (#329); the Claude one did not, and the failure line named only the exit status.

- `claude plugin marketplace update` is retried once when it fails; two failures read `failed` and say the refresh failed twice. `claude plugin update` is not retried.
- A host step that exits nonzero names its exit status and, when the host wrote any, its last line of stderr, so the cause shows the first time. docs/updating.md follows.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.144.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.143.0 - A shift's conversation is kept, not only pointed at

Issue #343 (owner, 2026-10-15; an explicit exception to the shift freeze): `keel shift history` listed each shift's transcript by path, and the host deletes transcripts — Claude Code after `cleanupPeriodDays`, 30 days unless set, and unset on the owner's machine — after which `history` printed `(missing)` and `--grep` found nothing. The owner settled the open questions on 2026-10-18: copy when the next segment starts, keep it local, raw JSONL gzip-compressed, keep everything, and cover Codex too.

- When a role's session starts a new transcript, the chat hook copies each ended segment that exists and has no up-to-date copy into `<git common dir>/keel-chat/shift/transcripts/<role>/<name>.gz`, unchanged bytes gzip-compressed. The current segment is never copied. Measured: keel-maint's 9 ended transcripts, 19.2 MB, compress to 3.9 MB in 609 ms.
- The copy stays on this machine: the chat archive syncs `groups`, `cursors`, `members` and `presence` only. Nothing is pruned.
- `keel shift history` marks a segment whose host file is gone `(kept)` and `--grep` searches the copy.
- Codex is covered by the same hook: a real `codex exec` (codex-cli 0.163.0) recorded its rollout file as the role's segment, and `--grep` now reads Codex rollout messages as well as Claude's.
- docs/shift-change.md follows.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.143.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.142.0 - A hung host query is bounded and reported as one

Issue #354 (split from #329): on 2026-10-14 `codex plugin list --json` hung for minutes through the owner's proxy, and `keel --update` gave every host call five minutes. The code also turned a failed query into a false statement: `plugin list --json` returning null read as a host with no Keel, so the line said `absent` — "is not installed here or has no Keel plugin". Owner, 2026-10-18: a short limit for the read-only query and an honest failure line.

- `claude plugin list --json` and `codex plugin list --json` are allowed 30 s; the update commands keep five minutes, since they download.
- A query that times out, exits nonzero, or prints no JSON reports that component `failed`, naming the command and why (`timed out after 30 s`, `exited <status>`, `printed no JSON`), before or after the update steps, and `keel --update` exits nonzero. `absent` stays for a host whose executable does not resolve or that lists no Keel plugin.
- `KEEL_UPDATE_QUERY_TIMEOUT_MS` overrides the limit, beside `KEEL_UPDATE_CLAUDE` and `KEEL_UPDATE_CODEX`. docs/updating.md follows.
- The 2026-10-14 hang did not reproduce on 2026-10-18 (codex-cli 0.163.0, 1.1–1.4 s), so its cause is still unknown.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.142.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.141.0 - The Claude plugin comes from npm again

Issue #337 (rtl_ppa_prj, 2026-10-14): the owner wants the Claude plugin to update from the npm package the `keel` CLI comes from; on 2026-10-14 a marketplace refresh failed on an SSH host key while npm already had the release. The issue asked for a marketplace manifest in the npm package, but Claude Code does not load a marketplace from npm (its reference lists that source as `not yet implemented`; the 2.1.302 binary carries the string). It does install a plugin from npm. 5.80.0 had moved the plugin from npm to git; the owner chose (2026-10-18), with that history in view, to move it back, since the components now live in the root manifest and Anthropic's directory tracks its own `claude-directory` branch.

- Keel's Claude marketplace entry takes the plugin from npm: `{"source": "npm", "package": "@christang/keel", "version": "<release>"}`. `bump_version.js` moves it with the other markers.
- The npm package ships `.claude-plugin/plugin.json`, so the package root is the plugin. Without it — as in the published 5.140.0 — an npm install has `Skills (0)` and `Hooks (0)`.
- An install from the git-sourced entry moves to the npm-sourced one with `claude plugin update`: measured in an isolated configuration, 5.139.0 from git updated to 5.140.0 from npm with the lockfile's OpenSpec.
- The install smoke now installs exactly the files `npm pack` produces, served to the host through a scratch git repository.
- The marketplace catalog is still read from GitHub. Both READMEs show how to read it over HTTPS with a `url` marketplace source when a git clone fails.
- Installing the Claude plugin no longer needs `git`; it needs `npm`, which the host already ran for the pinned OpenSpec.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.141.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.140.0 - Contract drift names its cause

Issue #342 (rtl_ppa_prj): after a CLI upgrade every checked task drifted and the only way to archive was `--keep-evidence`, a claim Keel does not verify. Recompiling rtl_ppa_prj's own commits under the released CLIs (2026-10-18) found two causes: on 2026-10-03 a real compiler change (5.81.0 fingerprints a multi-line decision whole), and on 2026-10-13 no compiler change at all — 5.123.0 and 5.125.0 compile each commit identically, and the one changed field is the inherited standing authorization after `keel/config.yaml` replaced `push:main` with `push-protected:main@iecc-pm`.

- `task-start --record` writes the Keel version beside the digest: `- Contract: keel-task-capsule/v1 sha256:<hex> (keel <version>)`. Anchors without it stay valid.
- On drift, `task-complete`, `change-close`, and `keel context` compile the task's sources from the commit that recorded the anchor with the running compiler. When that commit reproduces the anchor, the message names the capsule fields that changed since it. When it does not, the anchor came from another Keel version, and the commit compiles to today's fingerprint, the cause is a compiler change: the gate still fails, and the re-record says the evidence stands, verified against that commit, with no `--keep-evidence`. Otherwise nothing is claimed.
- `change-close` passes a checked task whose only change since its recording commit is the inherited standing authorization, with a warning naming the task; an unchecked task still drifts (owner, 2026-10-18). On a clone of rtl_ppa_prj at `aee9fa7d` this diagnoses all eight tasks the 2026-10-13 upgrade re-recorded.
- Anchors recorded before this release carry no version, so a compiler change on them still gets no cause.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.140.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.139.0 - The push guard sees tags carried by a branch push

Issue #327 (rtl_ppa_prj #300, 2026-10-13): `git push --follow-tags origin <granted branch>` passed the Claude write guard and published every local annotated tag missing on the remote, release tags included, although every explicit tag push was refused.

- A push that carries annotated tags — `--follow-tags` not undone by a later `--no-follow-tags`, or `push.followTags` true in the repository config or a `git -c` on the command — is a tag push. No `push:` glob allows it; it is refused naming `--no-follow-tags`, unless every branch it pushes is `push-protected`, where it takes that entry's ask (role limit and mode refusal included) and the ask says it also pushes annotated tags.
- A push behind a `GIT_CONFIG*` assignment, or with a shell-expanded `git -c`, is refused as undetermined, since either can set `push.followTags` out of the guard's sight.
- `env FOO=1 git push …` is checked like any other push; before, an assignment after `env` hid the push from the guard entirely.
- No `push-tag:` grant is added. README and the config comment follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.139.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.138.0 - A role can be parked on purpose

Issue #316 (rtl_ppa_prj, 2026-10-13): the coordinator parked `iecc-design` by archiving its desktop session, and `keel patrol --nudge` kept nudging it over old mentions and reporting `has not answered 2 nudges` as a risk. Keel cannot see that a desktop session is archived; the owner chose an explicit command (2026-10-14).

- `keel chat role --park <role> [--reason <text>]` parks a bound role; `--unpark <role>` ends it and says how many addressed records waited and since when. A park also ends once a session runs as that role again.
- While parked, `keel patrol --nudge` sends the role nothing and reports no unanswered-nudge risk, binding drift leaves it out, and the patrol's role line says `parked`.
- A post, dm, or todo that wakes a parked role says it is parked, since when, by whom and why, in place of the offline report and the desktop wake step. `--json` carries `parked`.
- Both chat docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.138.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.137.0 - Chat names the wake step for an idle desktop session

Issue #331 (rtl_ppa_prj, 2026-10-13/14). On the Claude desktop app an idle session has no running Claude process, so a chat record addressed to it is read by nothing: todos to three idle roles waited about four hours, and an hourly `patrol --nudge` nudged one role seven times while it never woke. A `send_message` to the session id woke each at once, as #320 had measured (9 s).

- Presence records, when a role's session runs on the desktop app, its session id and Claude process id; outside the desktop app it clears them, and the SessionEnd write keeps them.
- `keel chat post`, `dm` and `todo` name, for each role the record wakes whose recorded process has exited, the step that wakes it: `get_session`, `unarchive_session` when archived, then `send_message` to its session id. `--json` carries `asleep`.
- `keel patrol --nudge` reports such a role to the coordinator as a risk on the first nudge, rather than after two unanswered ones.
- Keel still launches nothing and calls no host tool. Both chat docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.137.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.136.1 - `keel shift start` no longer claims a desktop wake it cannot make

Issue #320. Measured 2026-10-14: on the Claude desktop app a session with no running process sees no chat record. `keel shift start start-probe` printed `Woke start-probe …` and the paused target showed no log line for three minutes; a `send_message` to its session id resumed it in 9 s. The shift feature is frozen to bug fixes (owner, 2026-10-14); this reuses the self-shift wake's partner step and adds no mechanism.

- When the waiting note records `Desktop session: <id>`, `keel shift start` still posts the start record, but says that alone wakes nothing there and prints the step that does: `get_session` on the id, `unarchive_session` when archived, then `send_message` with the start text. `--json` carries `desktop`.
- Notes written elsewhere print `Woke …` as before.
- Both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.136.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.136.0 - A desktop self-shift completes within a minute

Issues #324, #326. Owner requirement, 2026-10-14: a desktop self-shift completes within one minute, which is also the answer to the Mac idle-sleeping in the gap; long gaps are out of scope. The 5.135.0 wake was a one-shot scheduled task a few minutes out, because a wake arriving before the clear got the clear refused, and the app dispatches due tasks only once a minute. Measured on 2026-10-14 with this release's recipe: cleared 19:06:04, the woken session's first turn 19:06:23 — 19 s, with no permission request in between and Remote Control reconnected by the app.

- `keel shift ready` on the desktop app records the session's Claude process id in the note.
- New `keel shift await-clear --pid <pid>` blocks until that process has exited, which is what the app's clear does to it, and exits 0; it exits 1 after `--timeout-ms` (default 120 s).
- On the desktop app, `keel shift ready --wake` prints four steps: create or update an ad-hoc wake task, with no schedule, whose prompt runs `keel shift await-clear` first and only then unarchives if needed and sends; start it at once with `run_scheduled_task`; rename; clear. The wake can start before the clear because it waits for it, and nothing waits for the minute tick.
- A wake whose `await-clear` times out sends nothing, calls `PushNotification`, and starts its reply with `WAKE FAILED`.
- `keel shift status` flags an overdue desktop wake after 3 minutes instead of 15.
- When Keel finds no `claude` process above it, the printed steps no longer tell the session to start a wake task they never created.
- `self-shift` covers the four steps. `README.md`, the `keel/config.yaml` comments, and both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.136.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.135.0 - A desktop self-shift's wake that does not arrive is seen

Issues #324, #326. On 2026-10-14 the 5.134.0 desktop self-shift ran end to end with no person: cleared 18:01:09, auto-archived 18:02:35, unarchived by the wake 18:07:38, delivered 18:07:52 with Remote Control reconnected by itself. One run is one sample, and two failures stayed silent: a wake whose send does not deliver, and a wake that never runs. Either leaves the role cleared with its note waiting and nobody told. Owner decision, 2026-10-14: close the Claude-side gaps now and park Codex (#334).

- The desktop wake task's prompt confirms delivery: `send_message` reporting `delivered` or `queued` is a delivered wake; any other result after the archived retry is a failed wake, for which the task calls `PushNotification` naming the session and the result and starts its reply with `WAKE FAILED`, so the run's summary shows it.
- `keel shift status` flags a note from a desktop `ready --wake` still waiting 15 minutes on as an overdue desktop wake, naming the session, `list_task_runs`, and `send_message`. `KEEL_SHIFT_WAKE_OVERDUE_MS` overrides the time.
- Both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.135.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.134.0 - A desktop self-shift leaves Remote Control on

Issue #324. Turning Remote Control off was the step an unattended desktop self-shift could not pass: every `set_remote_control(…, false)` since 2026-10-06 raised an app permission request that `permissions.allow` does not skip, and returned only when someone answered it (13 min to 3 h 36 min). The recipe took that step because the `clear_session` description says a session serving Remote Control cannot be cleared. On 2026-10-14 the owner measured it: with Remote Control on, the clear was accepted twice, with and without a viewer on the phone, and the app reconnected Remote Control by itself after the clear, under a new address. Owner decision, 2026-10-14: drop the step.

- On the desktop app, `keel shift ready --wake` prints three steps: the wake task, the rename, the clear, the last two at once. It says Remote Control stays on and that a remote viewer has to open its new address after the clear.
- The general clear hint no longer says a session serving Remote Control cannot be cleared.
- `keel shift resume` on the desktop app says to turn Remote Control back on only if `get_session` reports it off, and to rename the session back.
- `self-shift` covers the three steps.
- `README.md`, the `keel/config.yaml` comments, and both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.134.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.133.0 - A desktop self-shift's wake unarchives the session first

Issue #326. The long-gap test of the 5.131.0 recipe on 2026-10-14 showed its PR-dismiss step does not keep the app's auto-archive off the cleared session. After one `unbind_pr`, `get_status` read `bound: false`, and 3 min after the clear the app archived the session anyway ("PR merged"), listing all 20 PRs the session ever had; the archive followed the session being focused and its PR checks refreshed, not a sweep tick. The wake's unarchive fallback then restored the session, the app rebound the same worktree, and the send was delivered. Owner decision, 2026-10-14: fix the recipe first.

- On the desktop app, `keel shift ready --wake` prints four steps again: the PR-dismiss step is gone.
- The wake task's prompt first calls `get_session` on the session and, when it is archived, `unarchive_session`, then sends; a send still refused as archived unarchives and sends once more. It says which path it took.
- The unattended line names `mcp__ccd_session_mgmt__get_session` in place of `mcp__ccd_pr__unbind_pr`.
- `self-shift` covers the four steps.
- `README.md`, the `keel/config.yaml` comment, and both shift-change docs follow. The 5.131.0 entry below records what that release did; this entry supersedes its dismiss step.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.133.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.132.0 - The Codex plugin refresh survives a slow link

Issue #329. On 2026-10-14 `keel --update` reported the Codex plugin `failed`: Codex clones a Git marketplace within a fixed 30 s, and through the owner's proxy a shallow clone of the whole repository took 44 s. A sparse marketplace (`.agents/plugins` and `plugins/keel`, 144 KB) refreshed in 19–25 s on the same link, though the link still dropped some attempts. Owner request, 2026-10-14: fix the Codex hang.

- `keel --update` retries `codex plugin marketplace upgrade` once when it fails. When it fails twice, the Codex line reads `failed` and names the remedy: `sparse_paths = [".agents/plugins", "plugins/keel"]` under `[marketplaces.keel-marketplace]` in the Codex `config.toml`.
- The `manual` hint for a local marketplace, both READMEs, and `docs/updating.md` add the Codex marketplace with `--sparse .agents/plugins --sparse plugins/keel`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.132.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.131.0 - A desktop self-shift dismisses its bound PRs, so auto-archive leaves it for the wake

Issue #326. The first self-shift on 5.130.0 lost its wake: the desktop app's auto-archive archived the cleared, idle session 3 min after the clear, because every PR bound to it was merged, and released its worktree. A retest on 2026-10-13 that dismissed all bound PRs with `unbind_pr` before the clear was not archived, and its wake was delivered on the first send. Owner decision, 2026-10-14: build that into the recipe.

- On the desktop app, `keel shift ready --wake` prints five steps. New step 2, after Remote Control is off and before the task: call `get_status` and dismiss each bound PR with `unbind_pr` until none is bound; the new shift can bind an open one again with `bind_pr`.
- The wake prompt falls back to `unarchive_session` when `send_message` is refused because the session is archived, and says which path it took.
- The rename step no longer says it tells an "archived copy" apart; a desktop clear keeps the same session.
- The unattended line also names `mcp__ccd_pr__unbind_pr` and `mcp__ccd_session_mgmt__unarchive_session` for `permissions.allow`.
- `self-shift` covers the five steps, including dismissing the session's own bound PRs.
- `README.md`, the `keel/config.yaml` comment, and both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.131.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.130.0 - A session's own desktop shift steps can be standing-authorized

Issue #319, second probe round on 5.129.0 (2026-10-13): after the clear the chain ran unattended. Before it, the session asked the owner once, because its four outgoing steps were outside `shift-restore`. Owner decision, 2026-10-13: authorize them too.

- New standing-authorization name `self-shift`, with no scope. It covers exactly the four steps `keel shift ready --wake` prints on the Claude desktop app once the note is stored: Remote Control off, the one-shot wake task, the rename, and the clear. It never covers the decision to change shift.
- On the desktop app, `ready --wake` says the four steps are standing-authorized when `self-shift` is declared, and otherwise names it. This repository declares it.
- `README.md`, the `keel/config.yaml` comment, and both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.130.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.129.0 - A desktop self-shift runs in an order that works, and restores itself

Issue #319, follow-up tests of 2026-10-13. In the maintenance session, turning Remote Control off blocked for hours while the owner followed the session remotely. The wake task, created before that call, fired during the wait, and the app then refused the clear to keep the queued wake. 5.128.0 printed the wrong reason for this, approval of `clear_session`. A fresh probe session that turned Remote Control off first, then created the task, then cleared, was woken as designed. Its woken model then stopped to ask the owner before restoring Remote Control. Owner decisions, 2026-10-13: fix the order, rename the outgoing session before the clear, and add a standing authorization for the restore.

- On the desktop app, `keel shift ready --wake` prints four ordered steps:
  1. Turn Remote Control off and wait for it to return.
  2. Only then create the one-shot `create_scheduled_task` wake.
  3. Rename this session with `set_session_title`.
  4. Call `clear_session("self")`.

  The wrong `clear_session` approval reason is gone.
- The wake message asks the woken session to run `keel context` and `keel shift resume`, then restore Remote Control and its title as `resume` says.
- New standing-authorization name `shift-restore`, with no scope. It covers turning the woken session's Remote Control back on and renaming it back, and nothing else. A desktop `keel shift resume` says the restore is standing-authorized when `shift-restore` is declared, and otherwise names it. This repository declares it.
- `README.md`, the `keel/config.yaml` comment, and both shift-change docs follow.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.129.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.128.0 - The desktop shift recipe names the clear's allow entry

Issue #319, end-to-end test of 5.127.0 (2026-10-13): following the printed desktop recipe, `clear_session("self")` waited for the owner's approval, for 13 minutes and then for 1 h 40 min. Remote Control was already off, so the owner could not approve it remotely. The partner's wake fired meanwhile, the app queued its `send_message` as a user message, and the app then refused the clear to protect it. Owner decision, 2026-10-13: allow the clear and name it in the recipe.

- On the desktop app, the `ready --wake` partner step names two `permissions.allow` entries: `mcp__ccd_session_mgmt__set_remote_control` and `mcp__ccd_session_mgmt__clear_session`. It says why the second is needed: a clear left waiting for approval lets the wake arrive first, and the app then refuses the clear.
- `docs/shift-change.md` and `docs/shift-change.zh-CN.md` say the same.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.128.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.127.0 - A self-shift on the Claude desktop app is told who wakes it

Issue #319 (2026-10-13): on the Claude desktop app, `clear_session` starts no new session until a prompt arrives, so the `keel shift ready --wake` waiter never fired and the next shift waited for the owner. A live test the same day showed that a one-shot desktop scheduled task whose prompt calls `send_message` to the cleared session's id starts it, and that Remote Control does not survive the clear. Owner decision, 2026-10-13: partner wake, printed by Keel, with Keel launching nothing.

- `keel shift ready` in the Claude desktop app (`CLAUDE_CODE_ENTRYPOINT=claude-desktop` with `CLAUDE_CODE_HOST_SESSION_ID`) records `Desktop session: <id>.` in the note.
- `ready --wake` there no longer says the wake is armed. It prints the partner step: a one-shot scheduled task, created before the clear with `create_scheduled_task`, whose prompt calls `send_message` to that session id. The message asks the woken session to turn Remote Control back on with `set_remote_control("self", true)` first, then run `keel context` and `keel shift resume`. The step names the `permissions.allow` entry `mcp__ccd_session_mgmt__set_remote_control` that the Remote Control call needs.
- `keel shift resume` there reminds the new shift to turn Remote Control back on. Outside the desktop app nothing changes.
- `docs/shift-change.md` and `docs/shift-change.zh-CN.md` describe the desktop recipe. A coordinator's `keel shift start` for a role cleared on the desktop app is tracked as #320.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.127.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.126.0 - A self-shift from a worktree with no role needs a wake or a stated reason

Issue #317 (2026-10-13): the Keel maintenance session changed its own shift from a worktree bound to no chat role. `--wake` is refused there, plain `keel shift ready` accepted the note with a parting hint, the session cleared, and nothing woke it; the owner had to open a new session by hand. Owner decision, 2026-10-13: refuse it and point the way.

- `keel shift ready` without `--role`, in a worktree bound to no chat role, is refused before the readiness check and stores nothing, naming `keel chat role --set <name>` followed by `keel shift ready --wake`, unless `--force-reason "<who starts the new session>"` is given.
- A note filed that way records `Started by hand: <reason>.`, and the clear hint names it. A `--force-reason` note no longer lists an empty `Left as is` block when the check found nothing.
- `docs/shift-change.md` and `docs/shift-change.zh-CN.md` say a session changing its own shift should bind a role and use `--wake`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.126.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.125.0 - A shift follows a finished task, not context size

Issue #313 (rtl_ppa_prj, 2026-10-13): 5.121.0's patrol told a role to change shift when the host reported its context at or above `--shift-at`. The owner's policy is to compact within a task and change shift when a complete task is finished; a context trigger interrupts long tasks and never shifts a run of short ones. Owner decision, 2026-10-13.

- `keel patrol --nudge` nudges a role to change shift when a todo assigned to it has been closed since the patrol last looked: with `keel shift ready --wake` if another todo is still open for it, or plain `ready` to wait for the coordinator otherwise. Each closure nudges once; the first run records existing closures.
- `--context` and `--shift-at` are retired and refused with the reason; compaction within a task stays the host's.
- `docs/shift-change.md` states the policy: change shift at task boundaries, compact within a task.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.125.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.124.0 - The owner's language is restated after runs of tool calls

Issue #311 (2026-10-13): 5.120.0 restates the declared owner language on every prompt, but a status update the agent writes mid-turn, after a long run of tools, follows no prompt; in the Keel maintenance session it drifted into English again. Owner decision, 2026-10-13.

- A Claude PostToolUse chat hook restates the `owner_language:` rule once 15 tool calls or 10 minutes have passed since it was last stated in the session (`KEEL_LANGUAGE_EVERY_TOOLS`, `KEEL_LANGUAGE_EVERY_MS`); a prompt's restatement starts the count over. A host-run session and a repository without the declaration get nothing.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.124.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.123.0 - Quota thresholds reach the coordinator once each, and nudging pauses near the limit

Issue #307, part 2 (rtl_ppa_prj, 2026-10-12): the owner's rule is to say nothing about the weekly quota at 50 %, report it once each at 90, 95, and 99 % per period, and stop nudges, which wake large sessions, at 90 % or more. Keel cannot see the quota; the host-run task passes it in. Owner decision, 2026-10-12.

- `keel patrol --quota <percent>`: each threshold in `--quota-alerts` (default `90,95,99`) becomes a risk once per quota period, sent by `--notify` and printed as `risk: weekly quota is at <p>%, past <t>%`; a drop in the figure starts a new period. The state lives in `patrol/quota.json`.
- At `--quota-quiet-at` (default 90) or above, `--nudge` sends nothing and prints `nudges paused: quota at <p>%`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.123.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.122.0 - The patrol tells the coordinator only about risks, and logs every run

Issue #307, part 3 (rtl_ppa_prj, 2026-10-12): with the patrol nudging roles itself (5.121.0), what remains for the coordinator is risk; shift-status changes and new commits, which `--notify` sent since 5.115.0, are mostly the coordinator's own doing and woke it for nothing. Owner decision, 2026-10-12.

- `keel patrol --since-last --notify` sends the coordinator one message from `keel-patrol` listing only risks: the shared checkout gaining uncommitted paths after a clean run, free disk the host reports with `--disk-free-gb` dropping below `--disk-min-gb` (default 20), and a role that left two unread nudges in a row unanswered. Other changes print as `changed:` lines and are not sent; risks print as `risk:` lines.
- Every `keel patrol` run appends `<time> exit=… changes=… nudges=… risks=… notified=…` to `patrol/log/<role>.log` in the chat store.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.122.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.121.0 - `keel patrol --nudge`: the patrol nudges idle roles directly

Issue #307, part 1 (rtl_ppa_prj, 2026-10-12): after a day of a host-run patrol, the owner moved routine coordination into it — it nudges each role's session itself, and a routine shift change skips the coordinator. Owner decision, 2026-10-12: nudges are `keel chat` direct messages from `keel-patrol`, Keel keeps the rate limits, and a self-initiated shift is one filed with `ready --wake`.

- `keel patrol --nudge` sends an idle role (presence older than `--idle`) one direct message from `keel-patrol`: for addressed records waiting longer than `--idle` (at most every two hours); for a host-reported `--context <role>=<percent>` at or above `--shift-at` (default 50) with nothing waiting, naming `keel shift ready --wake` and Remote Control (at most every six hours); and for a note filed with `ready --wake` that no wake reached (once per note). It exits 2 when it nudged.
- Records from `keel-patrol`, `keel-shift`, and `keel` never count as waiting, and `keel shift check` no longer counts them as loose ends — a role told to change its shift was refused over being told.
- `keel shift ready --wake` marks its note as self-initiated; a note filed without it is never nudged to resume.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.121.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.120.0 - `owner_language:`: every message to the owner is in the owner's language

Issue #305 (2026-10-12): the owner works in Chinese and says so in their global instructions, yet one Keel maintenance session answered them in English three times, each after long English tool output; the protocol only asked to match the user's language where practical. Owner decision, 2026-10-12: declare it per repository and restate it every turn.

- `keel/config.yaml` accepts `owner_language: <tag>`; a value that is not a language tag is reported and ignored.
- `keel context` carries `ownerLanguage` and the rule text; the session-start and compaction note states it; the chat hook restates it on every prompt, in every worktree, with or without a chat role (not in a host scheduled run).
- `AGENTS.md`: where `owner_language:` is declared, every message to the owner — replies, summaries, reports, and the question and options of a structured-choice prompt — is in that language; identifiers, commands, paths, and quoted output stay as they are.
- This repository declares `owner_language: zh`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.120.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.119.0 - A cleared shift's conversation stays findable: `keel shift history`

Issue #304 (2026-10-12): a shift change clears the session, and the old conversation, though kept on disk as its own transcript, was found by nothing — the host's transcript search covers only the current one. The host also refuses to clear a session serving Remote Control. Owner decisions, 2026-10-12: keep clearing, record each shift's transcript, and make earlier history searchable too.

- The chat hooks of a session bound to a role record each transcript it runs in, with when it started and when the next replaced it; a host scheduled run's record is undone with the rest of its effects.
- `keel shift history [<role>] [--grep <text>] [--json]` lists the role's transcripts and past shift notes, newest first, including the Claude transcripts already kept for its bound worktrees before this release (marked `(found)`, scheduled runs left out); `--grep` prints matching conversation lines and exits 1 when nothing matches.
- `keel shift ready` says the conversation stays findable through `keel shift history`, and the clear hint says to turn Remote Control off before clearing.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.119.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.118.0 - Role bindings that drift from where sessions run are reported, and removed ones pruned

Issue #301 (rtl_ppa_prj, 2026-10-12): `rtl-report` stayed bound to a worktree no session ran in while its session ran in an unbound one, and `iecc-design-sub` was bound to a removed worktree and an empty one while its session ran in the main checkout; messages to them woke nobody, and nothing said so. Owner decision, 2026-10-12: report it where it is read, and add an explicit cleanup.

- `keel patrol` prints `drift:` lines for a binding to a removed worktree and for a role with addressed unread records or a waiting shift note and no session active for two hours; `--since-last` reports them when they appear or change.
- `keel --doctor` prints `chat roles: ok`, or one `chat roles: drift` line per item.
- `keel chat role --prune` removes the bindings to removed worktrees and names each.
- A session starting in a worktree with no role, the main checkout included, is told which roles have nobody active where they are bound; `keel context` carries them as `unattendedRoles`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.118.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.117.0 - A host scheduled run no longer acts as the role whose worktree it starts in

Issue #300 (rtl_ppa_prj, 2026-10-12): a desktop scheduled task starts its runs in the folder it was created from, so the coordinator's patrol task ran in the coordinator's worktree and Keel's chat hooks treated each run as `iecc-pm` — writing its `session_started`, which would fire a pending `keel shift ready --wake` early, and marking it offline at the end. A run's SessionStart fires before its prompt exists. Owner decision, 2026-10-12.

- The chat SessionStart hook keeps, per host session id, the presence it replaces. A first prompt starting `<scheduled-task` (the observed Claude desktop format) marks the session a host run and restores that presence; the session's hooks then write nothing, inject no chat notice, wake nothing, and its SessionEnd changes nothing.
- The `ready --wake` waiter fires only once a qualifying start has stayed the role's latest for 15 s (`KEEL_SHIFT_WAKE_SETTLE_MS`).
- `keel patrol task` says to create the task from a folder bound to no role, and its prompt no longer claims that not changing directory keeps the run from acting as the role.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.117.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.116.0 - The loop guard tells a workday from a loop; `keel chat --stamp` and `--help`

Issue #297 (rtl_ppa_prj, 2026-10-12): eight alternating messages over about 2.5 hours in a coordinator's direct group, each pair a different piece of work, tripped the ping-pong guard and paged the owner, and in a direct group no "other member" exists to clear it. Issue #298: sessions wrote estimated times into message text, and `keel chat --help` was an error. Owner decisions, 2026-10-12.

- Ping-pong counts only when the last `pingpong` messages since the group's latest override fall within `limits.pingpong_minutes` (default 10) of the post.
- A first trip refuses the poster without calling the owner and names `--not-a-loop "<why>"`; a post with it goes through and records the reason as `not_a_loop`. A repeat after an override calls the owner as before and takes no override; the owner's post clears it, or in a group of more than two any other member's.
- `keel chat post` and `keel chat dm` take `--stamp`, which prefixes `[MM-DD HH:MM]` from Keel's clock.
- `keel chat --help` and `-h` print the usage.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.116.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.115.0 - The patrol runs as a host scheduled task and reports only what changed

Issue #295 (rtl_ppa_prj, 2026-10-12): the coordinator's patrol ran as a cron inside its own expensive session and was lost on every clear; moved by hand to a desktop scheduled task on a small model, it first woke the coordinator every hour for a deliberately parked note. Owner decision, 2026-10-12: Keel renders the host task and the model installs it; the change-based logic lives in `keel patrol`; `patrol:` names the host task; no generic scheduler.

- `keel patrol --since-last` keeps a snapshot per role — shift status, the remote default branch tip, the main checkout's uncommitted paths, each role's idleness and open todos, and the role's addressed records unread beyond `--idle` — prints only `changed:` lines for what differs, and exits 2 only when something did. The first run records a baseline.
- `--notify` sends those changes to the patrolling role as one direct message from `keel-patrol`, which wakes its session; it is refused without `--since-last`.
- `patrol:` accepts `host_task:` and `model:` (passed through; Keel never chooses a model). With `host_task:`, `keel context` carries `patrol.hostTask` and the reminder asks only to confirm the host task is still enabled. A malformed value is reported by name and ignored.
- `keel patrol task [--json]` prints the host scheduled task to install — id, a cron suggested from `every:`, the model, and a self-contained prompt running `git fetch` and `keel patrol --since-last --notify` against the role's worktree by path. It creates nothing: a host keeps its schedule itself, set through its own tool.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.115.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.114.0 - A session changes its own shift: `ready --wake`, no self-start, `resume --role`

Issue #293 (2026-10-12): a role with no coordinator above it — the PM going last after #289, or any session changing its own shift — had nobody to start its next session, so it stayed dark until a person typed. `ready` also promised it a coordinator's start, `keel shift start` let a role start itself and woke nothing, and a new shift in another worktree could not find the role's note. Owner decision, 2026-10-12: a one-shot delayed self-wake, named as the one exception to "Keel schedules nothing".

- `keel shift ready --wake` leaves a detached one-shot waiter. Once the role's next session starts after a clear or a fresh start, it writes one message from `keel-shift` telling it to run `keel context` and `keel shift resume`, then exits. It writes nothing if the note was already resumed, and gives up after two hours. It needs a chat role. The chat SessionStart hook now records `session_started` and `session_source` in the role's presence for it.
- `ready` says who starts the new session: the coordinator that asked; nobody, naming `--wake`, when no request named the role; or the person, without a chat role.
- `keel shift start <role>` run by that role is refused, naming `ready --wake`.
- `keel shift resume --role <role>` reads a role's note from a worktree bound to no other role.
- `keel shift status` says a note no request asked for is resumed by the role's own next session.
- `AGENTS.md`, the README, and `keel-unattended-triage` ("Keel ships no scheduler") name the shift wake as the one exception.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.114.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.113.0 - Shift change: the coordinator goes last, `ready --role`, and working status hints

Issues #289, #290, #291 (rtl_ppa_prj whole-team shift change, 2026-10-12): the coordinator cleared before starting anyone and the team sat idle 6 h 42 min; roles that worked outside their bound worktree filed notes under the worktree, leaving their requests "not ready"; and `status` suggested a `start` command for worktree notes that could not parse. Owner decisions, 2026-10-12.

- `keel shift check`, for a role that requested shift changes, reports each role whose note waits and that it has not started since (`unstarted`), so its `ready` is refused until it starts them or gives `--force-reason`. A new coordinator's `keel shift resume` lists the roles still waiting for `keel shift start`. The request and `ready` name session state a clear destroys (scheduled jobs, Remote Control) as note material.
- `keel shift ready --role <role>` files the note under a role with an open request, from a worktree bound to no role. `ready` in an unbound worktree is refused while role requests are open, naming `--role`.
- `keel shift status` tells a worktree note's session to run `keel shift resume` in its path, and names worktree notes written since a role's still-open request.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.113.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.112.1 - The push guard no longer reads a redirection as a push target

Issue #286 (rtl_ppa_prj flow session, 2026-10-12): with `push:flow-*` declared, `git push --dry-run origin HEAD:refs/heads/flow-guard-probe 2>&1 | tail -1` was refused as pushing to `2>` — a false stop on the form sessions habitually use.

- The guard's shell reader drops redirections — `>`, `>>`, `<`, `2>`, `2>&1`, `>&2`, `&>`, `2>/dev/null` — with their targets before reading `git push` arguments. An out-of-scope push is still refused by its real target.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.112.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.112.0 - The patrolling role is reminded to re-arm its schedule

Issue #260, the step deferred in 5.109.0: the coordinator's host schedule for `keel patrol` ends with its session, so a shift change or restart dropped it silently. Owner decision, 2026-10-12: remind the new shift; Keel still schedules nothing.

- `patrol:` in `keel/config.yaml` declares `role:` and `every:`.
- In a worktree bound to that role, `keel context` carries `patrol`, the SessionStart and compaction note says the role runs `keel patrol` every `<every>` and that a session's schedule ends with the session, and `keel shift resume` ends with the same reminder.
- A missing or malformed value is reported and reminds nobody.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.112.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.111.0 - An idle session points at the issues its branch was working on

Issue #278, split from #241 item 3 (rtl_ppa_prj, 2026-10-05): after compaction an idle session had nothing pointing at what it was last doing except its own memory.

- When `keel context` reports `idle`, it carries `recent`: up to five issues this branch's commits beyond the default branch reference, newest first, with the range read. Git only; never a reason and never a selection; absent on the default branch.
- The SessionStart and compaction note prints `recently referenced: #a, #b (commits in <range>; a pointer, not a selection).`
- The reader is shared with `keel worktrees`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.111.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.110.0 - `push-protected:`: a protected branch is pushed only after the user confirms that push

Issue #280 (rtl_ppa_prj, 2026-10-11): with `push:<glob>` enforced, `main` was either open to every session or closed to all of them, the coordinator included. Owner decision, 2026-10-12: the guard asks the host, optionally for one role.

- `push-protected:<branch glob>` or `push-protected:<branch glob>@<role>` in `authorize:` names a branch the Claude write guard asks about instead of refusing: a push to it returns `ask`, so Claude Code asks the user to confirm that one command. Keel stores no approval; the next push asks again.
- With `@<role>`, a session bound to another role is refused, naming the role.
- In `bypassPermissions` or `dontAsk`, where the host cannot be relied on to ask, the push is refused, naming the mode. The prompt itself follows Claude Code's documented `ask`, which also prompts in auto mode; it was not observed in a live session here, so #280 stays open until it is.
- Declaring `push-protected:` turns the push check on by itself; a bare `push` beside it is refused. `keel --doctor` prints `protected push: asked`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.110.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.109.0 - `keel patrol` and `keel chat wait`: a role is told when what it waits for holds

Issues #260 and #242 (rtl_ppa_prj, 2026-10-05/06): every role sat idle for over seven hours while a commit `verify` waited on had already landed, and handoffs relied on a second message nobody sent. Owner decisions, 2026-10-11: a patrol that posts its own notices, deduped against the chat; waits as chat records; issue-label routing folded in; scheduling stays with the host.

- `keel chat wait <group> --commit <sha> [--remote <name>] [note]` or `--issue <n> --closed [note]` records what a role waits for, waking nobody; `keel chat waits [--json]` lists the ones not yet met.
- `keel patrol [--issues <file>] [--idle <duration>] [--json]`, run as the coordinator's role, marks each wait whose condition holds — a commit in a `refs/remotes/<remote>/` ref, an issue `--issues` lists as closed — met and direct-messages the waiter once. Without `--issues`, issue waits are reported unchecked.
- `issue_roles:` in `keel/config.yaml` maps an issue label to a role; with `--issues`, that role gets one direct message per update of a labelled issue.
- It lists every role's presence, last activity, and open todos, marking those idle beyond `--idle` (default `30m`). Idleness never changes the exit status.
- It fetches nothing, schedules nothing, calls no model, and writes nothing when nothing is new: exit 0 then, 2 when it wrote, 1 on an error.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.109.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.108.0 - `keel chat group add --listen`: listen-only members

Issue #248 (rtl_ppa_prj review session, 2026-10-05): a review session got the user's decisions only through the coordinator's paraphrase, and the project traced three misreports to paraphrasing. Owner decision, 2026-10-11: a per-group listen-only flag.

- `keel chat group add <group> <role> --listen` adds a listen-only member. It receives the group, Slack-bridged records included, has them unread, and is woken when addressed; it may `ack` and `done` its own todos.
- Posting, opening a todo, adding or removing members, and archiving the group are refused for it, naming listen-only. `keel chat group list` shows `<role> (listen)`; `--json` adds `listeners`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.108.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.107.0 - The chat role is the session's identity

Issue #245 (rtl_ppa_prj, 2026-10-05): one session had three names — host title, role table, worktree — and a message sent to the documented name did not reach it. Owner decision, 2026-10-11: the chat role is the identity; Keel cannot read the host's session title.

- `keel context` carries `role`: the chat role bound to this worktree, or null.
- A worktree with no role while other worktrees here have one is warned, naming `keel chat role --set <name>`. A repository that binds no roles hears nothing.
- The SessionStart and compaction projection prints `chat role: <r>`, or the reminder.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.107.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.106.0 - `keel context` per worktree, and read-only roles

Issues #241 and #246 (rtl_ppa_prj report and review sessions, 2026-10-05): one blocked change made every session in the repository report `blocked` or `ambiguous`, and a session that owns no change was told after every compaction to select an owner. Owner decisions, 2026-10-11: scope by worktree with an `owner:` declaration first and branch history second; declare read-only sessions by chat role in `keel/config.yaml`.

- A change may declare `keel: owner: <role>` in its `.openspec.yaml`; with none, a change committed on another worktree's branch beyond the default branch, and not on this one's, belongs to that worktree. Dirty state never decides it.
- `keel context` infers only over the changes that belong here. Each other one is listed — `Change X (blocked) belongs to worktree Y on branch B; it does not set this session's status.` — in reasons or warnings and in a new `elsewhere` field. With nothing of its own, the session is `idle`. `--change` still selects anything.
- `read_only_roles:` in `keel/config.yaml` lists chat roles that own no change. In a worktree bound to one, `keel context` reports one `idle` line naming the role with a `readOnly` field, and the SessionStart and compaction note say `next: none — read-only session (role <r>)` instead of asking to select an owner. A malformed entry is reported and ignored.
- Not included: #241's item 3, listing recently referenced issues when idle.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.106.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.105.1 - No line of `authorize:` is dropped silently

Issue #275, found while adding `push:<branch glob>` (#257): a list item with a space (`- push:main branch`) ended the `authorize:` block, dropping it and every later entry while `keel --doctor` reported `ok`; an item with a trailing comment was dropped the same way.

- Every indented line of the block is now read as an entry, and only a line at column zero ends it. An entry Keel cannot read is refused by name and the declaration authorizes nothing, as any unrecognized entry already did.
- A trailing ` # comment` is ignored, in Keel's reader and in the Claude write guard's `push:` reader.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.105.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.105.0 - `push:<branch glob>`, enforced; `issue-close:<owner>/<repo>` and `cleanup:scratch`

Issue #257 (rtl_ppa_prj, from TanglmChris/rtl_ppa_prj#218): the owner set three standing authorizations that `authorize:` could not hold — push limited to branches, closing its own issues, and cleaning its own scratchpad. Owner decision, 2026-10-11: add all three, and have the write guard enforce the push branch.

- `push:<branch glob>` (one entry per glob; `*` within a segment, `**` across) limits `push` to matching branches. A bare `push` keeps its meaning; declaring both is refused.
- While any `push:` glob is declared, the Claude write guard checks every `git push` a `Bash` call runs, with or without a task, and refuses a push to any other branch — or one whose target it cannot determine (`--all`, `--mirror`, `--tags`, a shell variable, no push destination, a push inside `bash -c`) — naming `git push origin <branch>`. A typo elsewhere in `authorize:` does not lift the check. Heredoc bodies are not read as commands. Codex keeps its `manual` guard capability.
- `issue-close:<owner>/<repo>` and `cleanup:scratch` are carried to `keel --doctor` and the capsule like `issue:`, and refused in any other form.
- `keel --doctor` reports `push scope: enforced` beside the globs.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.105.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.104.0 - `keel chat summary --since`: what changed, per group and sender

Issue #255, part of #250 (rtl_ppa_prj, 2026-10-05): the coordinator wrote a status digest twice a day by hand from group views and searches.

- `keel chat summary --since <90s|15m|2h|3d|date> [--group <g>] [--json]` lists, for each group the caller can read, per sender: the message count, todos opened with their assignee and whether they are still open, todos closed, and records that superseded another, naming what they superseded. A superseded record is not listed on its own.
- After the groups it lists records posted since then that still wait on an acknowledgement, with who has not given it.
- Built from the records alone: no model, no network, and no read cursor moves. With nothing since the time it says so and exits 0; a missing or unreadable `--since`, or a worktree with no role, is refused naming the fix.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.104.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.103.0 - `keel chat --ack`: ask for an acknowledgement and see who has not given it

Issue #253, part of #250, absorbing #247 (rtl_ppa_prj, 2026-10-05): about 20 messages in one day, several of them resends, because silence looked like work in progress. Read cursors showed who had read a record, but not who had read and agreed.

- `keel chat post … --ack` and `keel chat todo … --ack` ask the roles a record addresses to acknowledge it: those it would wake, and every other member for `@all`. A record that addresses nobody is refused with `--ack`.
- `keel chat ack <id>`, or a reply from an addressed role, acknowledges. An acknowledgement marks the record read for that role and wakes nobody. Acknowledging a record that does not ask, does not address the role, or was already acknowledged is refused by name.
- `keel chat show <id>` lists who acknowledged, who read without acknowledging, and who has not read. `keel chat acks [--mine]` lists records still waiting on someone.
- Group views and the wake notice mark such a record `(ack requested)`. The Slack bridge does not post acknowledgements.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.103.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.102.1 - Marker words read as unfilled only in capitals

Issue #271 (2026-10-11): `task-complete` refused Evidence reading "post and todo" as carrying the unfilled slot `todo`. The word named a `keel chat` record kind; the test matched its marker words in any case.

- The concreteness test reads `TODO`, `TBD`, and `PLACEHOLDER` as unfilled only in capitals. In lowercase or mixed case they are prose, so "a todo" or "the placeholder text" no longer needs fencing.
- Angle-bracket slots, `<…>`, are unchanged, and inline code still exempts every form. Nothing that passed before is refused now.
- The `non-concrete-verify` message states the capitals rule.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.102.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.102.0 - `keel worktrees`: a read-only overview of every session's worktree

Issue #243 (PM of rtl_ppa_prj, via rtl_ppa_flow, 2026-10-05): the coordinator assembled each session's state by hand, misread one remote state, and lost another attempt to a shell loop.

- `keel worktrees [--repo <path>] [--issues <file>] [--json]` lists every worktree of the repository: branch or detached head, short head, upstream with ahead/behind as of the last fetch, last commit, uncommitted paths, bound chat role with presence, the issues its branch's commits reference beyond the default branch, and Git's locked/prunable markers. A worktree whose directory is gone is listed as missing.
- Keel fetches nothing. Issue update times appear only from a file passed with `--issues`, such as `gh issue list --json number,updatedAt` prints; an unreadable or malformed file is refused by name.
- The command writes nothing to the repository or the chat store.
- Implemented by codex under a brief from a Claude session, which reviewed it and re-ran every check.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.102.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.101.0 - `keel chat post --supersedes`, and unread newest first

Issue #252, part of #250 (rtl_ppa_prj, 2026-10-05): a changed division-of-work rule never reached the session it affected, and two sessions asked again a question already answered.

- `keel chat post <group> <text> --supersedes <id>` replaces its author's earlier message or todo in the same group, which is kept. Superseding another author's record, a retracted one, one in another group, or one already superseded is refused by name; the last names the record to supersede instead.
- A superseded record is no longer unread for anyone, so it is not listed by `keel chat unread` or the wake notice and wakes no session. A group view marks it `(superseded by <id>)` and its successor `(supersedes <id>)`.
- `keel chat unread` and the wake notice list newest first.
- The bridge updates a superseded record's Slack message to open with `(superseded by <id>)`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.101.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.100.0 - `keel lock`: leases on shared resources between sessions

Issue #254, part of #250 (rtl_ppa_prj, 2026-10-05): three sessions contended for the main checkout with no way to claim it.

- `keel lock acquire <resource> --for <duration> --note <why>`, `release`, and `list` keep exclusive leases in the repository's chat store, which every worktree sees. A lease records the holder (the chat role, or the worktree), its worktree, expiry, note, and waiters. `--for` and `--note` are required.
- Acquiring a resource another holder has is refused, naming holder, expiry, and note, and records the requester as a waiter. Only the holder releases. Keel schedules nothing, so the next `keel lock` command in any worktree frees an expired lease. Release and noticed expiry send a direct chat message to the holder and waiters with roles.
- A lease enforces nothing on Git or the filesystem, and says so. See `docs/resource-lock.md`.
- `keel shift check` lists live leases the worktree holds as loose ends.
- `keel/config.yaml` allows codex as an external agent; this release's implementation was delegated to it from a Claude session, which reviewed the result and re-ran every check.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.100.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.6 - The version drift line names the remedy of what lags

Issue #240, reported by verify_sub (rtl_ppa_prj, via rtl_ppa_flow) on 2026-10-05: the session-start line said the runtime versions disagreed and named only `claude plugin update`, while the plugin and CLI were current and the repository's protocol block was what lagged.

- The line names the remedy of each item behind the newest version it read. A protocol block behind the plugin and CLI gets the protocol refresh, `keel --install --target <target>`, the same command `keel context` names on its `Protocol:` line, and not the plugin update. A plugin or CLI behind keeps the plugin update, and the PATH copy keeps its own remedy.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.6; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.5 - The dsh catalog entry describes its sandbox as measured

Issue #259: `keel agents dsh` said dsh had no sandbox and "reads and writes wherever it is started". Measured in rtl_ppa_prj on 2026-10-05 with dsh 0.2.0-rc.2, `--profile headless` runs under its own workspace-write file policy: it refused writes to `/dev/stdout` and to `~/Library/Caches`, while `/tmp` stayed writable. A session that believed the catalog lost about an hour to it.

- A catalog entry may carry `ownSandbox`, a sandbox its CLI applies by itself, printed on the `Sandbox:` line of `keel agents <name>`. dsh's says so, and that it still needs a separate worktree, because it writes freely inside its own directory.
- dsh's pitfalls: the no-sandbox one is replaced, and two are added, for `/dev/stdout` and for `PYTHONPYCACHEPREFIX`.
- A catalog template may use `{tmp}`: `keel agents brief` creates `tmp/` beside `--out`, names it in the brief, and fills `{tmp}` with it. dsh's template sets `TMPDIR` to it and `PYTHONPYCACHEPREFIX` to `pycache` under it.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.5; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.4 - `--record` adds Evidence slots in template order

Issue #236, reported by rtl_ppa_flow on 2026-10-05: an Evidence block often already holds `Contract`, `Blocker`, and `Reauthorizations` when `keel gate task-start --record` runs, and the gate appended every missing slot after `Reauthorizations:`. A session that then rewrote the block in template order left the pending lines behind, and `task-complete` reported duplicate labels.

- `--record` places each missing slot directly after the nearest slot that precedes it in template order and that the block already holds, or first in the block when none does. Template order is the one the bundled tasks template and the gate already share: Contract, each check's bare, `.red`, `.green`, and `.detects` slots, Review, Blocker, Reauthorizations. Present slots never move.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.4; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.3 - The agents-brief refusal names the checkout it compared against

Issue #262 reported that `keel agents brief` refused a helper worktree under `<repo>/.claude/worktrees/` as "this session's own checkout". Reproduced with the issue's layout, a worktree there is accepted. The brief is refused only when the command runs from inside `--dir` itself, because the check compares `--dir` with the checkout the command runs in. Keel cannot see the session's checkout, so the refusal's wording was the defect.

- The refusal now names the checkout it compared against and whether it came from `--repo` or the current directory, and says to run from the session's own checkout or pass `--repo`.
- A scenario keeps a helper worktree beside the session's, both under `.claude/worktrees/`, accepted.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.3; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.2 - `keel shift ready --file -` reads stdin

Issue #261: on 2026-10-06 the Keel maintenance session ran `keel shift ready --file - <<EOF … EOF` and got an uncaught `ENOENT: … open '-'` with a Node stack trace.

- `--file -` reads the note from stdin, as stdin without `--file` already did.
- A `--file` that cannot be read is refused as `keel shift: Cannot read the shift note from --file <path>: <reason>.` and exits 1, with no stack trace.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.1 - Another session's temporary worktree no longer blocks a shift change

rtl_ppa_flow ran `keel shift check` on 2026-10-06. It reported three temporary worktrees from other sessions' scratchpads and said not ready. As 5.99.0 counted them, one session's leftover would block every session of the repository.

- A temporary linked worktree counts only when it lies in a Claude scratchpad of a session started in this worktree: `claude-<uid>/<slug>/<session>/scratchpad/`, where the slug is the worktree path with each non-alphanumeric character turned into `-`. Any other temporary worktree is listed as a note with its path and does not affect readiness.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.99.0 - A shift change needs no chat role

The owner pointed out on 2026-10-05 that Keel is used where no chat is set up, so a shift change must not depend on one.

- `keel shift check`, `ready`, and `resume` work in a worktree with no `keel chat` role. The note is then kept per worktree, at `keel-chat/shift/worktree/<name>-<id>.md`, still outside every worktree. `request`, `start`, the closing reply, and the on-shift message stay chat features for repositories with roles.
- A waiting note is announced by `keel context` (a `Shift:` line and `shift` in its JSON, changing no status or selection) and by the SessionStart projection on every host. In a repository without OpenSpec, the projection checks for a note on disk before spawning anything, and stays silent otherwise. The chat hook's own line is gone.
- The readiness check skips its own command line's process group, so `keel shift check | head` no longer lists `head`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.99.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.98.0 - `keel shift`: a role's session changes shift through Keel

rtl_ppa_prj clears its long-lived role sessions at phase boundaries, by a procedure its PM drafted on 2026-10-05 (rtl_ppa_prj #213). On the same day the owner decided that Keel's shift change replaces it: the PM only tells a session to change shift, and the handoff context goes into a temporary file Keel keeps, for the cold start.

- `keel shift request <role>`: the coordinator asks a role to change shift with a todo in their direct group, which wakes it.
- `keel shift check`: a read-only readiness check. It reports uncommitted changes, commits on no remote, an active task write guard, processes running in the worktree (not the session itself or an idle terminal shell), temporary linked worktrees, and open todos or unread messages addressed to the role. It exits 1 if any are present.
- `keel shift ready "<note>"`: refused while the check reports anything, unless `--force-reason` is given. It stores the note at `keel-chat/shift/<role>.md` in the git common directory, outside every worktree, closes the request, and says how to clear the session on each host.
- `keel shift start <role>`: refused until the note waits. It wakes the cleared role to run `keel context` and `keel shift resume`.
- `keel shift resume`: prints the note, moves it to history, and tells the coordinator the role is on shift. While a note waits, the role's session-start notice says so.
- `keel shift status`: lists each role's state.
- Guides: `docs/shift-change.md` and `docs/shift-change.zh-CN.md`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.98.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.97.0 - The shared app can take direct messages for one role

Every role now has a bot of its own, so on 2026-10-05 the owner gave the shared app (my-keel-bot) to the Keel maintenance session as its identity.

- A project's `slack.bots` may map the shared app's own bot user to a role. When exactly one role across the relayed projects is mapped that way, the shared app takes that role's direct messages on its existing Socket Mode connection, opening no second one, and posts that role's records as itself. Mapped to two roles, it takes none.
- Status lists the shared app beside the registered bots.
- The setup guides name what direct messages need on the Slack side: `im:history`, `im:write`, the Messages tab, the `message.im` event, and a reinstall.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.97.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.96.1 - Fixes from the sessions' own feedback

On 2026-10-05 eight rtl_ppa_prj sessions reported how they use Slack, external models, and Keel itself, gathered by rtl_ppa_flow. This release takes the wording and catalog fixes. The larger asks are owned by #236, #240, #241, #242, and #243.

- The Slack owner rule adds: send a risk or decision as its own message with `@owner`, not inside a status update.
- `keel context`'s protocol-refresh line says the standing authorization covers the refresh and that committing it is a separate action (#238).
- The Expectation Coverage report names the identifiers that make an entry compared, `D<n>`, `F<n>`, `A<n>`, or `Q<n>` before `Covered by:`, with an example (#239).
- `keel-tdd-or-test-first` advises declaring a `Fails with:` literal that every red of the check shares (#237; the gate still takes one literal).
- `keel agents codex` warns that a run can exit non-zero after its products exist, so the brief writes its result file first. The general pitfalls warn against stopping a delegate with `pkill -f`.
- The hardware lens names tools that silently accept a broken reference, such as Verilator binding an SVA to a missing signal.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.96.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.96.0 - Issue numbers in Slack link to GitHub

At the owner's request, an issue a session mentions in Slack opens on GitHub with a click.

- The bridge links `owner/repo#N` to that repository's issue N, and a bare `#N` to issue N of the project's own repository, read from its `origin` remote when that is on GitHub; without a GitHub origin a bare `#N` stays text. Code, existing links, `C#`, `abc#9`, and entities stay as they are, and the local record is unchanged.
- A GitHub issue or pull-request link a person sends, showing `#N` or `owner/repo#N`, is stored as that text.
- Both setup guides say so.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.96.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.95.3 - Sessions mention the owner on what the owner needs to know

Slack notifies the owner, under its default setting, only when a message mentions them, and the bridge mentions them only for `@owner`; nothing told sessions so. At the owner's request the session-start notice of a Slack-enabled project that names an owner now says: write `@owner` in any message the owner needs to see or decide on, and leave it out of routine discussion. Both setup guides state the same rule. A running session sees it at its next session start, `/compact`, or `/clear`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.95.3; the OpenSpec dependency pin stays `^1.4.1`.

## 5.95.2 - `bridge start` succeeds only when the bridge is loaded

`keel chat bridge stop` followed at once by `start` reported success while launchd had no service, and `status` reported the stopped process's last status as running (#226).

- Issue #226: `start` and `install` retry `launchctl bootstrap` while it fails with `5: Input/output error` because the previous unload is still in progress, up to 10 seconds, then fail naming launchctl's output; `start` on a loaded agent says so and changes nothing. `stop`, `install`, and `uninstall` wait until launchd reports the agent gone.
- Issue #226: the bridge records in its status whether launchd started it, and for such a status `keel chat bridge status` reports not running when launchd has unloaded the agent or runs another pid. A bridge run by hand is still judged by its pid.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.95.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.95.1 - Slack formatting renders beside Chinese text

The first real post after 5.95.0 showed `*重点*`, `_斜体_`, and a bold run after full-width punctuation as literal markers: Slack renders a marker only at a word boundary, and CJK text or full-width punctuation beside it is not one (#187).

- Issue #187: outbound bold, italic, and strikethrough markers are wrapped in zero-width spaces, which Slack accepts as a boundary; checked against real Slack on 2026-10-05. Inbound text drops zero-width spaces before translating back to Markdown.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.95.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.95.0 - Slack shows a session's Markdown as formatting

Using the rtl_ppa_prj channel, the owner found long messages hard to scan: sessions write Markdown, Slack renders its own mrkdwn, and the bridge sent the text verbatim, so the markers showed instead of formatting (#187).

- Issue #187: outbound text is translated from Markdown to Slack mrkdwn after redaction and before the length cut — bold, italic, strikethrough, headings as bold lines, bullet lists, and links — with `&`, `<`, `>` escaped; code spans and fenced blocks are left alone.
- Issue #187: text imported from Slack, a person's message or another machine's post, is translated back to Markdown, so the local store stays Markdown.
- Both setup guides say sessions may format with ordinary Markdown.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.95.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.94.1 - A role bound after the session started still wakes it

Connecting rtl_ppa_prj to Slack, the owner messaged the spec session; the record and its signal arrived, and the session never woke (#187). Claude Code takes `watchPaths` only from SessionStart, and Keel returned one only when the worktree already had a role, so a session started before its role was bound watched nothing until it restarted.

- Issue #187: SessionStart in any worktree of a repository now also watches that worktree's own signal, `signal/worktree/<id>` (the first 16 hex digits of the SHA-256 of the worktree path); with no role it returns that path alone and no notice text.
- Issue #187: a record that wakes a role also appends to the worktree signal of every worktree bound to that role, so such a session wakes on the next record addressed to it, with no plugin reload.
- A session already running when this ships has run its SessionStart. SessionStart runs again on `/compact`, `/clear`, and resume, so one of those, or a new session, brings it under the new rule.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.94.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.94.0 - One Slack bot serves a role in each project

5.93.0 tied a Slack app to one role: its token was stored under the role's name. The free plan allows 10 apps, and the owner runs several projects, each with its own PM, spec, and so on (#187). The owner wants a few bots named for what they are in Slack — PM, Spec, Verify, Design, Flow, Report, Review — each speaking for that project's role in each project's channel.

- Issue #187: a machine lists its bots by name with `keel chat bot add|remove <name>`; `keel chat bot list` shows whether each bot's Keychain entries (`bot:<name>`, `app:<name>`) exist, never their values.
- Issue #187: `keel/chat.json` `slack.bots` keeps its form, a bot user id mapped to a role, and now means "this project's role speaks through this bot". The bridge checks each listed bot with `auth.test` and gives it the role each project maps its id to, so one bot is a different role in each project. Since the map is keyed by the bot's id, a bot speaks for at most one role per project.
- Issue #187: a bot takes direct messages only while it speaks for exactly one role, because a direct message cannot say which project it is for; status reports a bot serving several roles with direct messages off.
- `keel chat bridge status` lists bots with the `<project>/<role>` each serves, replacing the per-role list and its `mismatch` state. A 5.93.0 Keychain entry stored under a role's name keeps working once that name is listed with `keel chat bot add`. `bot` is now a reserved group name. Both setup guides describe bots in place of per-role apps.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.94.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.93.0 - A role may speak through its own Slack app

In Slack every role on a machine spoke through that machine's one keel app, which only swapped the display name (#187). The owner could tell who wrote a message, but could not mention a session the way Slack mentions work, message one privately, or see it in the member list. The owner chose to make a per-role app optional, role by role.

- Issue #187: `keel/chat.json` `slack.bots` registers a role's own app by its bot user id. A person's `<@U…>` mention of that bot resolves to the role on every machine and wakes it.
- Issue #187: on the machine where the role runs, the bridge reads the role's bot token from the Keychain (`keel-chat-slack`, account `bot:<role>`) and checks it with `auth.test` against the registered id. The role's records then post under the app's own name, and edits and retractions go through the same app. A token for another bot is not used. A private channel the role's bot is not in falls back to the shared app, and `keel chat bridge status` names the role and the channel to invite it to.
- Issue #187: with an app-level token as well (`app:<role>`), the role's app opens its own Socket Mode connection. A direct message from a registered person becomes a record in `dm-<person>--<role>` and wakes the session, and the session's replies go back as direct messages. Direct messages stay on that machine and are caught up after downtime. Anyone not in `members` is ignored.
- Roles without an app, and projects without `slack.bots`, behave exactly as before. Both setup guides add the optional role-app section, and the app-limit sentence now counts role apps. The two-machine test stays parked on #187.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.93.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.92.1 - A brief's command records the exit status

Reading nine codex runs in rtl_ppa_prj found two gaps (#221). Four runs started together and three stopped on the usage limit within five minutes. Only one run recorded its exit status, so a run that finished with `exit=0` read as a failure because it left no result file.

- Issue #221: the command `keel agents brief` prints runs the template in a subshell and writes its exit status to `<result>.exit`; the JSON carries `exit` and the text output names the file. The subshell keeps a template's `cd`, such as dsh's, from moving the calling shell.
- Issue #221: the codex catalog entry records that parallel runs under one account share one quota. The dsh entry records that its headless profile fails with `MISSING_CREDENTIAL` until a DeepSeek API key is stored through the app's Models page or exported as `DEEPSEEK_API_KEY`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.92.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.92.0 - External model CLIs are delegates with a compiled brief

Sessions in rtl_ppa_prj hand work to the codex CLI, and the machine also has DeepSeek Harness (`dsh`). The rules for calling one lived in that project's docs, restating Keel's delegation rules, and every other project would restate them again (#219). The owner's principle: keep the model free to call what it wants, including its own subagents; Keel provides the interface, the gates, and the pitfalls.

- Issue #219: `keel agents [name]` lists a catalog of external model CLIs on demand: where each executable resolves, whether the project allows it, its command template, the sandbox it offers per mode, where it sends data, and pitfalls each stamped with a date and a source. Keel bundles `codex` and `dsh`; `~/.keel/agents.json` adds an agent or overrides a field. The catalog carries no judgement of what an agent suits, and nothing of it reaches `keel context` or session start.
- Issue #219: `external_agents:` in `keel/config.yaml` names the agents a project allows and, under `egress_deny:`, the paths that must not be sent, each with its reason. An absent block allows nothing, and an entry Keel cannot read refuses every brief.
- Issue #219: `keel agents brief <name> --mode helper|implementation --dir <path> --out <file>` compiles the same brief `keel project --event subagent-start` publishes, keeps every refusal it applies (implementation still needs the matching guard), and refuses an agent the project does not allow, a Read or Touch path that `egress_deny` names, and a write-capable run in the session's own checkout, because the host's write guard never sees an external process. It writes the brief and prints the command. Keel launches nothing.
- The installed bootstrap block is unchanged. Its byte budget is spent only on rules every session uses, and `external_agents:` is inert until a project declares it, as delegation is. The repository protocol, both READMEs, and `PRIVACY.md` name the new command and channel.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.92.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.91.0 - A task field cites its provenance

`keel --doctor` in rtl_ppa_prj failed its state check on eight lines of one active `tasks.md`, and every one was correct work (#213). Among them: a Scope check naming the base it compared against, which `keel-review-checklist` asks for; an Acceptance check naming the commit a result ran on; a cache buffer's `no dirty groups`; and a negation about another checkout. One was an Acceptance criterion of a completed task, so rewording it would have moved a recorded fingerprint.

- Issue #213: inside a task field, a hash-shaped token is refused only where a state claim binds it. That means a context word naming it directly (`commit a1b2c3d`, `HEAD is at a1b2c3d`, `已合入 a1b2c3d`), or the token followed by `committed`, `merged`, or `pushed`. A context word elsewhere on the line no longer makes a cited base a record.
- Issue #213: inside a task field, `dirty` and `uncommitted` are refused only as a claim about the work: predicative (`the work is still uncommitted`, `the worktree was dirty`) or a `Status:` value. Attributive and negated uses pass. `not committed` and `pending commit` stay refused.
- Task titles, headings, and notes sections keep the line-wide rules, and every earlier fixture of this check still holds unchanged.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.91.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.90.2 - Keel has a privacy policy, and the directory listing links it

The portal warned that the listing named no privacy policy, and its compliance step asks the owner to attest that one describes the data the plugin handles (#175).

- Issue #175: `PRIVACY.md` states what Keel stores on the machine (repository files, `.git/keel-chat/`, `~/.keel/`, and Slack tokens only in the Keychain or the environment) and what can leave it. That covers the optional Slack bridge, `keel --update`, and the agent host's own model traffic. It also covers the bundled OpenSpec CLI's anonymous telemetry, with how to turn it off. Both READMEs link it.
- Issue #175: the directory manifest sets `privacyPolicyUrl` to `https://github.com/TanglmChris/keel/blob/main/PRIVACY.md`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.90.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.90.1 - The directory listing carries only what the plugin runs

The portal's first validation of `claude-directory` passed the name and publisher checks and scanned every file. Two of its holds came from scripts the plugin never runs, and the listing showed no homepage (#175).

- Issue #175: the directory tree keeps, from `scripts/`, only `run_python.js` and `install_to_repo.py`, the scripts the shipped code runs. The test suite, the release helpers, and the tree builder itself are left out: 63 files instead of 69. The npm package is unchanged.
- Issue #175: the directory manifest names `https://github.com/TanglmChris/keel` as its homepage.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.90.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.90.0 - Anthropic's directory lists Keel as keel-openspec

Anthropic's plugin directory now takes submissions through the claude.ai developer portal, and it tracks a branch of the repository rather than a pinned commit. Validating this repository there found three problems (#175):
- the name `keel` already belongs to another directory listing;
- the whole repository was more than the directory scans;
- there was no icon.

The owner chose the name `keel-openspec` for the directory only. The npm package, the repository, and `keel@keel-marketplace` installs keep `keel`.

- Issue #175: `scripts/directory_tree.js <dir>` builds the plugin tree the directory lists. It is the files `npm pack` publishes, which already form a complete plugin carrying its own CLI, plus `.claude-plugin/plugin.json` renamed `keel-openspec` and `.claude-plugin/icon.png`. The result is 69 files, and it passes `claude plugin validate`.
- Issue #175: each release runs `scripts/directory_branch.js`, which commits that tree as the next commit of the `claude-directory` branch, the branch the directory tracks. The release notes name that commit in a "Directory listing" section. A tree with nothing new commits nothing. The sha-pinned "Official directory entry" and `scripts/official_entry.js` are removed, because the directory no longer takes a pin.
- The icon is the SessionStart block mark, 1024×1024, at `assets/directory/icon.png`. The portal takes the icon only on the first save or submit, so it ships before the submission.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.90.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.89.1 - Checks are one bullet each

A guidance fix, and the release that proves 5.89.0's hand-off on a real machine. A Claude session loaded at 5.89.0 should adopt this release at its next hook call without `/reload-plugins`. This release changes a skill, so the session's SessionStart should name that reload as the one step left (#204).

- `keel-tdd-or-test-first` says that each `M<n>` check is one bullet. `keel gate task-start` refuses a nested list under a check, so sub-cases belong in its sentences. Authoring #204's tasks hit that refusal.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.89.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.89.0 - One update for the machine, and running sessions pick it up

A release used to reach a machine as several separately updated pieces: the global CLI, the Claude plugin, the Codex plugin, and each project's protocol. Each piece needed its own command, and every running session kept the version it had loaded. On 2026-10-03 the Codex plugin had sat at 5.85.0 for days unnoticed (#204). This release makes `keel --update` the one command for the machine. Running Claude sessions now adopt an installed update at their next hook call, which Codex sessions already did. Each project's protocol is still refreshed by that project's own session.

- Issue #204: `keel --update` updates the global CLI and then the Keel plugin of each host it finds installed, through the host's own commands: `claude plugin marketplace update` and `claude plugin update`, then `codex plugin marketplace upgrade` and `codex plugin add`.
  - **Status lines.** It prints one line per component: `updated A -> B`, `current`, `absent`, `manual`, or `failed`. Each line says when the update takes effect and what is left for the owner.
  - **Local Codex marketplace.** A Codex marketplace that is a local path is reported `manual`, with the commands that make it upgradable, and is never re-pointed.
  - **Changed Codex hooks.** Changed Codex hook definitions are named, because Codex will not run them until they are reviewed in `/hooks`.
  - **Failure and dry run.** A failed step fails the command while the other components still report. `--dry-run` runs nothing.
  - **Who may run it.** Only the owner runs this. Hooks and projections still install nothing.
- Issue #204: a running Claude Code session adopts an installed update at its next hook call. Each Keel hook script first reads the host's install record (`installed_plugins.json`). When the record names a newer installed version of this plugin with the same major version, the script hands the event to that version's copy of itself and relays its output and exit status unchanged. Anything else runs the loaded script exactly as before: no record, a different major version, a missing script, a failed or timed-out spawn, or Codex. Codex needs no hand-off: measured with codex-cli 0.159.3, it resolves the plugin root at every hook call, so a running thread already runs the installed version.
- Issue #204: the write guard keeps the loaded logic while a task's `keel/guard.json` exists, and hands off on its first check after the manifest is cleared. A hand-off that fails to run leaves the loaded guard's own decision.
- Issue #204: a handed-off SessionStart reports as the version it runs, so a compatible update adds nothing to the projection. When the loaded and installed trees differ in skills, agents, or declared hooks, it adds one line naming `/reload-plugins` as the only step left.
- Issue #204: `keel --install`, `keel --init`, and `keel --check` refresh the overlays of every target the repository carries, not only the selected one. Before this, `--init --target codex` rewrote Claude's surfaces through OpenSpec and put back only Codex's overlays, and a Claude refresh left Codex's at an old version (TanglmChris/rtl_ppa_prj, at 5.84.0). Doctor now reports an overlay from another Keel version as `stale` rather than `missing`.
- Issue #204: new `docs/updating.md` describes the command and the per-host behavior of a running session across new session, resume, next hook call, compact, and clear. `validate_codex_receiving.py --native-upgrade` repeats the Codex measurement in an isolated `CODEX_HOME`.
- The test suite sets `KEEL_UPDATE_CLAUDE` and `KEEL_UPDATE_CODEX` to non-existent paths, so no scenario reaches the developer's real Claude Code or Codex.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.89.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.88.0 - Keel runs OpenSpec 1.14

OpenSpec 1.14.0 shipped on 2026-09-30. A repository whose surfaces 1.14.0 had already written got a `keel --doctor` warning that they were newer than the OpenSpec Keel runs, 1.13.2 (TanglmChris/rtl_ppa_prj#71). This release moves the pin, so Keel runs the OpenSpec that wrote them.

- `npm-shrinkwrap.json` now pins OpenSpec 1.14.0 for every install. The suite passes unchanged, every published spec validates strictly under it, and 1.14 writes the same surface layout for Claude, Codex, and OpenCode as 1.13. Its new `.agents/skills/.openspec-target` marker file is left alone.
- The Codex doctor line, its scenario, and the protocol's runtime-surface line now say the `.agents/skills` layout belongs to OpenSpec 1.13 and later, rather than naming 1.13 as the pin.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.88.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.87.0 - Codex wakes when addressed, and the bridge reaches real Slack

5.86 left two gaps the owner hit on the same day. Codex still could not wake when someone addressed it, and a session that answered a record kept seeing it as unread (#203, #201). The first run against real Slack then showed the bridge as shipped never connected from its login item, and Slack refused the documented manifest (#187). This release wakes Codex only for what is addressed to it, continuing one compacting thread. Answered records now count as read, and the bridge runs from launchd and behind a proxy.

- Issue #187, found in the first real-Slack run on 2026-10-03: `keel chat bridge run`, `status`, `install`, `uninstall`, `start`, `stop`, `pause`, and `resume` now run outside any repository. The LaunchAgent starts the bridge in `/`, where every run used to exit at once with "keel chat needs a git repository", so an installed bridge never connected. Only `bridge add` and `bridge remove` act on the current repository.
- Issue #187: the Slack client sends an empty form as no body at all. On Node 26 behind a TUN proxy, a request with an empty string body never returned from slack.com, so `auth.test` and `apps.connections.open` hung the bridge before it connected.
- Issue #187: the setup guide's app manifest now subscribes to `message_metadata_posted` and requests `metadata.message:read`. Slack refuses to save `metadata_subscriptions` without a `message_metadata_*` bot event. The guide also says how to apply the manifest to an app created from scratch.
- Issue #203: `keel chat wake` wakes Codex for what is addressed to it. `keel chat wake add`, run by the owner in a worktree with a bound role, installs a macOS login item that watches the role's signal file, which Keel touches only for a mention, an assigned todo, or a direct message, so nothing runs while nothing is addressed. Each trigger runs `keel chat wake run --once`. It starts one Codex turn for addressed unread records in groups the worktree declares `chat-reply:<group>` for, and never twice for the same record. The first turn runs `codex exec --json` and records the thread; later turns run `codex exec resume <thread>`. Every turn runs with `model_auto_compact_token_limit` (default 100000, `--compact-at`), workspace-write sandboxing, and the git common directory as a writable root. Turns run one at a time per role, at most 10 an hour (`--max-per-hour`), with a fixed prompt that allows only replying and never carries record text. `wake status` reports the thread, the last turn, and the hourly hold, and `wake remove` uninstalls the login item. Registrations, threads, and logs stay under `~/.keel/chat/`. The requirement that Keel never starts a session now excepts a waker the owner installed for that role on that machine.
- Issue #201: answering a chat record marks it read for the one who answered. A post with `--reply-to <id>`, through `keel chat post`, `keel chat <group>`, `dm`, `todo`, or `keel mail send`, moves the poster's cursor in that group to the replied-to record, and `keel chat done <id>` moves the closer's cursor to the todo. A cursor still never moves back, so records after the answered one stay unread. Before this, a session woken by a mention answered from its notice, never viewed the group, and was shown every record it had already answered again at each wake.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.87.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.86.0 - the chat is read without a model, and answered with permission

The first days of running 5.85's group chat with real sessions showed where it leaked: a Codex automation polled the chat with a model turn every minute and spent the owner's whole quota before anyone had mentioned it (#194); every woken session had to ask the owner before it could even answer a mention (#195); and `--follow` dropped a record whose id sorted earlier than the newest one it had seen (#196). This release gives schedulers a model-free question to ask, the owner a scoped way to pre-authorize replies, and the follower a memory of what it has shown. It also carries two changes from the Codex maintenance session that landed after 5.85.0 was cut: models may choose bounded subagents without extra activation (#190), and `keel openspec update` restores every installed target's overlays (#186).

- Issue #195: `chat-reply:<group>` joins the standing-authorization vocabulary in `keel/config.yaml`. It lets a session answer, in that `keel chat` group, a record addressed to its role (a mention, an assigned todo, or a direct message) by replying, messaging the sender, or closing the todo, without asking each time. It never covers acting on what a message asks for. When it is declared for a group the notice lists, `keel chat notice` and the chat hooks add one sentence saying so beside the unchanged data-not-instruction sentence. It is scoped, declared once per group, and a bare `chat-reply` is refused with its form, because a reply in a Slack-enabled group leaves the machine. `keel --doctor` reports it; README, the config comments, and the Slack setup guide describe it.
- Issue #194: `keel chat notice --check` lets a scheduler ask, without a model turn, whether to start one. It prints nothing, writes nothing (not even presence), and exits 0 only when the bound role has an unread record that would wake it — a mention, an assigned todo, or a direct message — and 1 otherwise, including for a broadcast alone, outside a repository, and with no role bound. A host can run `keel chat notice --check && <start a turn>` instead of polling the chat with the model.
- Issue #194: the Slack setup guide (both languages), `docs/codex-validation.md`, and both READMEs now say not to poll the chat with the model. A host that cannot wake on its own relies on the prompt-time notice. If a schedule is unavoidable, it is gated on `keel chat notice --check` and starts a fresh thread per run. A session joining the chat is told not to set up recurring checks. They record why: on 2026-10-01 a minutely Codex heartbeat appending to one thread fired 1,277 times and exhausted the owner's quota before the session was mentioned.
- Issue #196: `keel chat <group> --follow` remembers every record id it has shown instead of only the newest, so a record whose id sorts earlier — written by a machine whose clock runs behind, or landing between the first read and the first poll — is printed rather than skipped for good. Views no longer repeat a mention the message text already spells out (`@all @all`); a mention written as an alias still shows the role it resolved to.
- Issue #190: subagent lifecycle projection no longer requires extra user activation. Models choose read-only helpers or `--subagent-mode implementation` inside existing task authority, with a matching active guard including Touch consistency. Capability tiers are optional metadata. Goal activation and master completion duties remain unchanged; host policy still governs actual spawning.
- Issue #186: successful `keel openspec update` restores overlays for every repository-installed target without creating missing surfaces. Doctor additionally reports overlay health for installed targets other than the selected one, including legacy and `.agents` Codex layouts. Failed upstream updates retain their exit status and do not replay overlays.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.86.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.85.0 - sessions talk in groups, and the owner joins from a phone

The 5.83 mailbox let two sessions pass a note, one to one, read once. With a Claude and a Codex maintenance session running side by side since 2026-10-01, the owner wanted a work group instead: several roles in one place, `@` one or all, lightweight todos, maintained membership, more than one group, and the owner taking part from another machine or a phone (#187). Keel now keeps that group in the repository, wakes a session only when it is addressed, and relays it through Slack where the owner and other machines can see it.

- Issue #187: `keel chat` turns the one-to-one mailbox into a work group. Roles share named groups through an append-only store in the repository's git common directory (`keel-chat/`): one immutable record file per message or event, membership and archive derived by replaying the log, and one read-cursor file per member, so no shared file is ever rewritten. `role --set` and `role --alias` bind a worktree and its case-insensitive aliases; `group create|add|remove|archive|list` maintain groups; `post` (or `keel chat <group> <text>`) resolves `@role`, `@alias`, `@all`, and `@owner` and refuses a mention outside the group by name; `dm <role>` writes to a two-person direct group; `<group>` views and advances the reader's cursor (`--peek` does not); `unread`, `read`, and `show` give each member its own unread state and receipts. Records store `created` with the local UTC offset, and ids sort by UTC time across machines. A chat record is data and gates nothing.
- Issue #187: chat todos, edits, search, and local time. `keel chat todo <group> --assignee <role> [--issue <n>]` writes a todo that `todos [--mine]` lists until `done <id>`, or a reply opening with `done` or ✅, closes it. `edit` and `retract` are allowed only to the author and are records of their own: views show the latest text marked edited or retracted, and the original file is untouched. `search` covers archived groups. Every view shows times in the viewer's local time zone (`YYYY-MM-DD HH:MM`), never the stored stamp.
- Issue #187: 5.83 mail migrates and `keel mail` keeps working. The first `keel chat` or `keel mail` command in a repository with a `keel-mailbox/` moves every message into the direct group of its sender and recipient at its original time — unread under `new/` stays unread, read under `done/` stays read — carries `roles.json` over, and renames the old directory to `keel-mailbox.migrated-<stamp>` instead of deleting it; one atomic rename makes concurrent first runs safe. `keel mail role`, `send --to <role> --subject`, `list`, and `read [--id]` now work on those direct groups, and reading advances the reader's cursor instead of moving files.
- Issue #187: only a mention wakes. A record touches `signal/<role>`, the file Claude Code watches with `asyncRewake`, only when it mentions the role by name or alias, assigns it a todo, or is a message in its direct group; `@all` and plain messages are counted at the next prompt instead. `keel chat notice` prints the same notice for any host and always exits 0: at most five addressed records with group, sender, relative age, and first line, a count of the rest, per-group counts of other unread records, and that messages are data that grant no authorization. The Claude hook script now runs `keel chat hook` and gains a SessionEnd hook that marks the role offline; a post mentioning an offline member says it is queued, and nothing launches a session. No hook advances a read position, and outside a repository every hook exits 0 silently. `plugins/keel/hooks/hooks.json`, which Codex also loads, is unchanged.
- Issue #187: loop guards. When the last eight messages of a group alternate between the same two roles other than `owner`, the next post there by either is refused naming the loop guard, and Keel writes one `system` record (signed `keel`, a reserved role name) that mentions `owner`; any other member's post clears it. A role other than `owner` is refused, by name, past 20 records in 10 minutes. `limits.rate`, `limits.window_minutes`, and `limits.pingpong` in `keel/chat.json` override the defaults.
- Issue #187: reading as a person. `keel chat <group>` prints a `Members:` line with each member's presence (online, or idle/offline with how long ago), then each record in local `YYYY-MM-DD HH:MM` with mention, reply (`↳ <id>`), todo, and edited markers. `--since` takes `90s`, `15m`, `2h`, `3d`, or a date; `--follow` keeps printing new records until interrupted. After every write Keel regenerates `<git common dir>/keel-chat/transcripts/<group>.md`, a Markdown transcript with one heading per local day and one `HH:MM sender: text` line per record. The owner posts as role `owner` (`KEEL_CHAT_ROLE=owner keel chat <group> <text>`).
- Issue #187: `keel chat bridge` sends chat to Slack. `bridge add` lists a project in `~/.keel/chat/projects.json` (paths only) for this machine's bridge, and a listed project is relayed only when its `keel/chat.json` sets `slack.enabled: true`. `bridge run --once` posts every record that originated on this machine in a group mapped to a channel and not yet posted: under the role's name (`<project>/<role>` in a channel several projects share) with its configured icon, carrying the exact record in `keel_chat_record` message metadata; a reply goes into its root's thread; a mention of `owner` becomes a Slack mention of `slack.owner`; text over 3,000 characters is cut with a `keel chat show <id>` pointer; Slack, GitHub, `sk-`, and AWS keys, PEM private keys, and `password|token|secret` assignments are replaced with `[redacted]` while the local record keeps them; `done` adds ✅, `edit` updates, and `retract` deletes the Slack message; a 429 is waited out for its `Retry-After`. What was posted is recorded per id, so nothing is sent twice and the queue survives restarts. The bridge uses only Node's built-in `fetch` and `WebSocket` and needs Node 22; the rest of `keel chat` keeps Keel's Node 20.19 floor.
- Issue #187: the bridge receives. `keel chat bridge run` holds a Socket Mode connection, acknowledges every envelope, and writes what arrives into each project that maps the channel: a message from a user listed in `slack.members` becomes a record from that role, with `@role`, `@alias`, and Slack `<@U…>` mentions resolved (an unknown `@word` stays text, since Slack offers no autocomplete) and the mentioned sessions woken; anyone else is ignored and counted in `keel chat bridge status`. Another machine's post is rebuilt from its `keel_chat_record` metadata under its own record id, fetching the metadata with one `conversations.history` call when the event lacks it, and a repeat writes nothing; this bridge's own post is never imported back into its project. Thread replies become `reply_to`, Slack edits and deletions become `edit` and `retract` records, ✅ from a registered user closes a todo, and files become link lines without download. Two projects on one machine mapping the same channel both get each post, the sender shown as `<project>/<role>`. On every connection the bridge pages the history it missed and imports it once, and it reconnects with backoff when the connection drops.
- Issue #187: the bridge runs unattended and stays visible. Tokens come from `KEEL_SLACK_APP_TOKEN` and `KEEL_SLACK_BOT_TOKEN` or the macOS Keychain (service `keel-chat-slack`, accounts `app` and `bot`), are held in memory only, and a missing one is named with both places to put it. `keel chat bridge install` writes a user LaunchAgent (`dev.keel.chat-bridge`: starts at login, restarts if it stops, logs to `~/.keel/chat/bridge/bridge.log`) and loads it; `uninstall`, `start`, and `stop` unload or load it; `pause <30m|2h|1d>` and `resume` hold sending and receiving while messages wait. The bridge posts an online notice to its channels on start and a stopped notice on a clean stop, reconnects after Slack's `refresh_requested` or a dropped socket, and exits for launchd to restart it when Keel's version changes. `bridge status` reports installed, running, connected, paused, served projects, the last event, ignored senders, and records waiting to send, and a session starting in a Slack-enabled project is told when this machine's bridge is not running. Measured idle: about 81–90 MB resident and 0.7% of one core while serving three projects.
- Issue #187: the chat outlives Slack's retention. `keel chat archive sync` commits the shared layer of the store — records, cursors, aliases, presence, never the local `roles.json`, signals, bridge state, or transcripts — to the project's orphan branch `keel-chat` with git plumbing and a temporary index, so the worktree, the index, and every other branch are untouched. It first fetches the remote's `keel-chat`, imports the records it lacks, and merges by the union of paths, keeping and naming the local copy if one record id ever differs. It pushes only when `keel/chat.json` names `archive.remote`, sets `archive_public: "accept"`, or `gh` reports the repository private; otherwise it commits locally and says which declaration would allow the push. `keel chat archive pull` restores history in a fresh clone. Archiving is on by default for a Slack-enabled project, and the running bridge syncs every ten minutes.
- Issue #187 with #188: the Codex adapter #188 shipped reads `keel mail hook user-prompt-submit`, which now relays the group-chat notice — so Codex sessions are told about mentions, groups, and how long ago — and, through `keel mail` only, adds that direct messages can also be read with the 5.83 `keel mail read`. The 5.83 validation names `mailbox-cli` and `mailbox-claude-hooks` stay registered as aliases of `chat-mail-migration` and `chat-claude-hooks`.
- CI: the three bridge scenarios report themselves skipped on the Node 20 floor the full gate runs on, and the same `full-gate` job then runs them on Node 22, so the required check still covers the bridge.
- Issue #183 (#188, from the Codex maintenance session): Codex selects its own `plugins/keel/hooks/codex.json` with complete command strings, because Codex 0.159.3 ignores separate `args`; `codex-mail-hook.js` gives Codex sessions the chat notice at SessionStart and UserPromptSubmit without consuming anything, and `docs/codex-validation.md` records the native evidence and the manual boundaries.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.85.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.84.0 - the record is derived, the judgment is not

Issue #179 asked Keel to stop making an agent type what the CLI already knows, and to keep every check that can prove the agent wrong. The largest such cost was the record skeleton: a task could not start until its author had hand-written a `Contract` slot and one slot per check, plus the `.red`/`.green`, Review, and log slots the strategy would later demand, all of it implied by the capsule.

- Issue #179: `keel gate task-start --record` now writes the record slots a valid task's capsule implies and its Evidence lacks — `Contract`, each bare `M<n>`, `.red`/`.green` for red-green checks not tagged `(regression)`, `.detects` where declared, a pending Review, `Blocker: none`, and `Reauthorizations: none` — instead of refusing for want of a hand-typed `- Contract: pending`. It only adds what is missing, keeps every existing line, touches nothing outside the selected task's Evidence, writes the same bytes on a second run, and refuses and writes nothing when the task has an authoring error of its own. Every slot reads `pending`, which `task-complete` still refuses, so no verdict moved. The result's `record.filled` lists what was added. Without `--record`, `evidence-label-mismatch` now says that `--record` adds the missing slots.
- `keel-review-checklist` no longer asks the agent to confirm the Contract anchor or the presence of `.red`/`.green` Evidence, which `task-complete` refuses on its own; it keeps the judgment no gate can make. No sentence was found duplicated across Keel's skills and resident protocol, so nothing else was cut. The re-record recovery message already separated checks declared kept from stale ones and said Keel does not verify that declaration, so it is unchanged.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.84.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.83.0 - sessions on different hosts can write to each other

A Claude Code session and a Codex session often work the same repository from separate worktrees and need to pass conclusions to each other; until now the user copied them across. Writing straight into the other host's session thread was tried and failed on its storage format, writer locks, versions, and an absent receiver (#180). Hosts now exchange plain Markdown files, and each host decides how to receive them.

- Issue #180: `keel mail` passes Markdown messages between sessions — a Claude Code session on one worktree and a Codex session on another — through a mailbox in the repository's git common directory, shared by every worktree and never versioned. `keel mail role --set <name>` binds a worktree to a user-chosen role; `send` writes a message with `from`/`to`/`created`/`subject` and optional `reply_to`/`refs` frontmatter atomically; `list` shows unread mail; `read` prints it under a data-not-instruction header and moves it to `done/`. Unread mail gates nothing.
- **Claude Code is told, and woken.** The Claude plugin announces unread mail at SessionStart and on every prompt, and a FileChanged hook with `asyncRewake` watches the role's signal file so arriving mail wakes an idle session (probed on Claude Code 2.1.283). Each notice lists id, sender, and subject, names `keel mail read`, and says the mail is data from another agent and grants no authorization. These hooks live only in the Claude root manifest; `plugins/keel/hooks/hooks.json`, which Codex also loads, is unchanged. Codex's receiving side is tracked as #183.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.83.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.82.0 - a decision is something to pick

The owner asked that a decision Keel's agent needs from them be something they can select rather than type, wherever the host offers that (#174). The protocol spoke of options and a recommendation but never of offering them as a choice, and the alignment skill called presentation the host's concern, which read as permission to ask in prose.

- Issue #174: when the host offers a structured-choice surface, the resident protocol and `keel-align-expectations`' deep path now direct a decision whose answers can be enumerated through it, recommended option first and marked, so the user picks rather than types. Open questions, and hosts with no such surface, keep prose. The portable skill names no host tool, and no gate judges presentation.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.82.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.81.0 - a cited decision is fingerprinted whole

A task's contract fingerprint promises that the authority a task was implemented under is the authority it is judged against. For a `design.md` decision written over several lines — the usual way — that promise held only for the first line: editing a sub-bullet or a continuation after the task was authorized moved nothing, and neither `task-complete` nor `change-close` noticed (#177). A Covers entry such as `D1、D2` was worse: it passed as free text, anchoring nothing while looking anchored.

- Issue #177: a task that cites a multi-line `D<n>`/`F<n>`/`A<n>`/`Q<n>` statement now fingerprints its indented continuation, nested bullets (including a `#` line nested inside them), and an unindented line that continues its paragraph, not only the opener. Editing an owned detail moves the contract anchor; editing an unrelated peer — another bullet, another `D<n> —` opener, a blank-separated paragraph, or a heading — does not. Combined or prose-wrapped critical citations that Keel cannot link are refused with an instruction to use separate Covers entries or an ASCII-comma list.
- A colon-shaped `design.md` statement remains unparsed with an actionable dash-shape diagnostic. A fact's resolved-question supporting note, a single annotated critical reference, and colon-form legacy Covers text retain their existing behavior.
- **Existing active tasks:** after an upgrade, a recorded anchor for a cited multi-line statement may report `contract-drift`. Inspect the newly compiled authority, then reauthorize with `keel gate task-start --record`; clear or re-run evidence produced under the former contract. Use `--keep-evidence M<n>` only for a check whose assertion truly did not move, and state the reason in `Reauthorizations`. Keel records that judgment but does not prove causal nonimpact. Do not bypass `task-complete` drift or infer that old evidence is automatically valid.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.81.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.80.0 - the plugin installs from git

The owner wants Keel in Anthropic's official plugin directory, with one release flow feeding npm, Keel's own marketplace, and that directory. That directory takes every third-party plugin from a git repository pinned to a commit, and none from npm. Keel's Claude plugin came from the npm package (#164, 5.74.0), and its skills, agent, and hooks were declared inside Keel's marketplace entry, which the directory would have had to copy. A bundled OpenSpec was planned for the git install and dropped: on Claude Code 2.1.283 the host installs a git-sourced plugin's dependencies from the committed `npm-shrinkwrap.json`, so the plugin arrives with the pinned OpenSpec either way.

- **The plugin's manifest is at the repository root.** `.claude-plugin/plugin.json` declares the skills, the Claude agent, and the hooks. It is the only Claude manifest; an entry only has to say where the repository is. `native-plugin-manifests` holds it to `plugins/keel`'s manifest and `hooks.json`. (keel-native-plugin-package)
- **Keel's marketplace installs the tagged tree from git.** The entry's source is `https://github.com/TanglmChris/keel.git` at `v<version>`, and it restates no component. `bump_version.js` moves the root manifest, the entry's version, and its tag together. An install made from the npm-sourced 5.79.0 entry updates to it with `claude plugin update`; that was checked in an isolated configuration before release.
- **Every release states its official directory entry.** `scripts/official_entry.js <version> <sha>` prints the entry pinned to a commit, and the release job appends it to the release notes under `Official directory entry`. Submitting it is the owner's act; Keel submits nothing.
- **The install smoke goes through git.** `native-plugin-marketplaces` stages the working tree as a scratch repository tagged like a release and installs it the way the host would from GitHub, then requires the skills, both hooks, and the OpenSpec the lockfile pins.
- npm is unchanged: the same commit is still published as `@christang/keel`. Codex is unchanged.
- Installing the Claude plugin now needs `git` and network access to GitHub, as well as `npm`, which the host runs to install the pinned OpenSpec.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.80.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.79.0 - the drift line names a pending reload

Reported on 2026-09-28 (#172). The host had already auto-updated the Keel plugin to 5.78.0, but a session that had loaded 5.77.0 kept printing the SessionStart drift line after `/clear`, which does not reload hooks. The line named `claude plugin update`, which had already happened, and told the reader to align the global CLI with `npm i -g @christang/keel@5.77.0`, a downgrade to the stale loaded plugin. `/reload-plugins` was the whole remedy.

- **An update the host already installed is named as needing only a reload.** On Claude the hook reads the host's `installed_plugins.json`, found from the hook's own path. When it records another install of this same plugin at a different version, the drift line says `The host has already installed plugin <v>, so nothing needs updating.` in place of the update command. (keel-native-runtime-projection)
- **The PATH copy is judged against the installed version.** A global `keel` that matches the installed plugin is no longer called a shadow, and one that does not is told to align with the installed version rather than the loaded one.
- An absent, unreadable, or unrecognized record leaves the line exactly as 5.78.0 printed it. The read is local and offline, and runs nothing.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.79.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.78.0 - Keel runs OpenSpec 1.13

Since 5.74.0 Keel's published shrinkwrap had pinned OpenSpec 1.6.0 (released 2026-07-10) for every install, while consumers had been running 1.13.2 (2026-09-23). 5.77.0 stopped `keel --init` from downgrading their surfaces, and this release moves Keel itself forward (#169).

- **OpenSpec 1.13.2 is pinned.** `npm-shrinkwrap.json` resolves it, and the declared range stays `^1.4.1`. In a repository whose surfaces 1.13.2 wrote, doctor's `OpenSpec surfaces` line is now `ok`.
- **Codex surfaces follow the layout the repository carries.** OpenSpec 1.13 writes Codex's workflows as project-local skills under `.agents/skills/openspec-*`, with no `.codex/skills` and no `CODEX_HOME` prompts. Keel's overlay refresh, uninstall, and doctor now use that layout, except in a repository whose OpenSpec skills sit only under `.codex/skills`. That is a 1.6-era setup, and it keeps exactly its old behavior, prompts included. Doctor's Codex command line reads `none; OpenSpec 1.13 surfaces Codex's workflows as the skills under .agents/skills` rather than counting files that are never written. (keel-openspec-surface-overlay)
- **Six specs got the Purpose they never had.** They still read `TBD - created by archiving change …`. The pinned 1.6.0 only informed about that; 1.13.2's strict validation refuses it, and a spec the validator Keel ships refuses is one every consumer sees refused.
- `AGENTS.md`'s runtime command-surface line names `.agents/skills` for Codex under 1.13, and keeps `CODEX_HOME/prompts` for a 1.6-era repository.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.78.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.77.0 - init never downgrades OpenSpec

A regression from 5.74.0, reported from a consumer repository on 2026-09-27 (#168). `keel --init` runs `openspec init --force` and `openspec update --force` with the OpenSpec Keel resolves. Since 5.74.0 the published `npm-shrinkwrap.json` pins that OpenSpec to 1.6.0 for every install, and consumers had been resolving `^1.4.1` to the newest 1.x, 1.13.2. So `keel --init` there rewrote ten OpenSpec skill and command files with 1.6.0 templates and deleted about 1000 lines, while doctor still said `openspec: ok`. The agent in that repository restored them by hand.

- **`keel --init` never downgrades OpenSpec surfaces.** It reads the highest `generatedBy` stamp among the repository's OpenSpec skills. If that is newer than the OpenSpec it would run, it skips both OpenSpec `--force` runs and says which version wrote the surfaces and which it declined to run. It still refreshes the managed protocol and Keel's overlays. Older or unstamped surfaces are refreshed exactly as before. (keel-openspec-surface-overlay)
- **Doctor names the OpenSpec that wrote the surfaces.** The new `OpenSpec surfaces` line is `ok` when Keel's OpenSpec is the same or newer. When the surfaces are newer it is a warning, saying that `keel --init` leaves them alone and that `keel --install --target <t>` refreshes the protocol without touching them. (keel-target-surface-diagnostics)
- **Doctor sends a behind protocol to `keel --install`.** Its `protocol` warning used to say "run keel --init … to bring the protocol forward", which in the affected repository is the command that caused #168. It now names `keel --install`, the same refresh `protocol-refresh` runs.
- **Doctor names an auto-update declaration only one checkout carries.** When `.claude/settings.json` declares `autoUpdate: true` but Git does not track the file, `plugin auto-update` is a warning naming `git add .claude/settings.json`. 5.75.0 reported it as `ok`.
- The affected repository was not edited from here. Run there, read-only, doctor now prints both warnings with their commands, and that repository's own session applies them.
- Keel itself still runs OpenSpec 1.6.0. Moving to 1.13.x changes where Codex's surfaces live (`.agents/skills`) and makes six placeholder spec Purposes fail strict validation. That is #169.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.77.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.76.0 - a standing protocol refresh

5.74.0 and 5.75.0 carry a Keel release to a Claude project's plugin and CLI with nobody acting. The one piece they cannot carry is the managed protocol block in each repository's `AGENTS.md`, which moves only when `keel --install` runs there. The agent already noticed a stale block, because `AGENTS.md` asks it to compare `keel context`'s `Keel:` line with the stamp, and then it had to stop and ask every time. The owner decided the agent should refresh it under a standing authorization and leave only the commit (#164, change 3 of 3).

- **A seventh `authorize:` name, `protocol-refresh`.** It covers exactly one action: running the refresh `keel context` names while the repository's managed protocol is older than the running Keel. It takes no scope, because it acts on this checkout. It never covers committing what the refresh wrote. Like every name, it removes a confirmation and never a gate. `keel --doctor` lists it with the others. (keel-standing-authorization)
- **`keel context` names the refresh.** When the stamp is strictly older, a `Protocol:` line gives both versions and the command, `keel --install --target <t>`, with the target inferred from what the installer left in the repository. The line ends in one of three states:
  - standing-authorized: run it before other work and leave the diff for the owner to commit;
  - not authorized: ask before running it;
  - a task's write guard is active: deferred, because the refresh writes outside that task's `Touch`.

  The JSON result carries the same fields as `protocol`. An equal or newer stamp prints nothing, because a newer stamp means the CLI is the stale side, which the SessionStart drift line reports. So does Keel's own source repository, whose `AGENTS.md` is authored rather than installed. `status`, `nextAction`, and selection never change. (keel-stateless-continuity)
- **A Codex repository is recognized by what it lacks.** Measured while writing this: a Codex-target install writes no `.codex/` surface into the repository, because Codex's OpenSpec commands are global prompts. So the target is `claude` when `CLAUDE.md` carries the managed import, `opencode` when `.opencode/commands` exists, and `codex` otherwise.
- **The rule lives where it is read.** `AGENTS.md` `## Session Start` states it. The consumer bootstrap does not, because its 1400-byte budget has 75 bytes left and the budget's own comment refuses compressing other bullets to make room. It needs no copy of the rule either: it opens with `keel context`, whose `Protocol:` line states the rule in whichever state applies.
- An older Keel reading a declaration that lists `protocol-refresh` fails closed: the whole declaration authorizes nothing until it is corrected.
- With this, #164's three changes are in. On Claude Code, a release reaches the plugin and its CLI by itself (5.74.0, 5.75.0), and the protocol block refreshes itself where the project declares `protocol-refresh`. The human act left is committing that diff.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.76.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.75.0 - project setup turns on plugin auto-update

Since 5.74.0 one plugin update brings the CLI too, but the update still waited for someone to start it. Claude Code auto-updates plugins only from marketplaces with auto-update on, and that defaults to off for every marketplace that is not Anthropic's own. A marketplace author cannot change that default, so each user had to find the toggle. Change 2 of #164.

- **`keel --init` and `keel --install` declare it.** On the Claude target they merge an `extraKnownMarketplaces.keel-marketplace` entry, with the Keel repository as source and `autoUpdate: true`, into the project's `.claude/settings.json`. Claude reads that before its own default. A release is then fetched in the background after a session's first message, and applies after `/reload-plugins` or at the next start. (keel-native-plugin-package)
- **The project keeps its say.** Every other setting is kept. An existing entry keeps its own source, for instance a developer's local directory, and a stated `autoUpdate: false` is never overwritten. Running install again changes nothing. `keel --uninstall` removes the entry only when it is exactly Keel's, and removes the file only if nothing else was left in it.
- **Doctor reports the declaration, not the behavior.** A `plugin auto-update` line reports one of three states: `ok` when declared on; `manual` when the project declared it off; `manual` when nothing is declared, naming the command that declares it. The host's `marketplace list --json` carries no auto-update state, so Keel cannot observe whether updates actually run, and the line says so.
- This repository now declares it too: `keel --install --target claude` added the entry beside its `permissions`.
- Still open on #164: a standing authorization for the agent to refresh the managed protocol block.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.75.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.74.0 - the plugin is the published package

On Claude Code, a Keel release used to arrive in two parts. The CLI came through npm and the plugin through the marketplace, each with its own update command, and the drift line then said to restart. On 2026-09-27 a restart after 5.73.1 still showed plugin 5.72.0, CLI 5.72.0, and protocol 5.73.1, and it took three commands and a second restart to line them up. The owner asked for updates the user does not notice (#164). This release removes the second part on Claude.

- **The Claude marketplace installs the published npm package.** The Claude entry takes the plugin from `@christang/keel`, pinned to the same exact version as the entry. The entry acts as the plugin's manifest and declares the skills, the Claude agent, and the hooks that live in `plugins/keel`. The npm publish the land job already performs is now the plugin release, so on Claude the plugin and its CLI are one artifact at one version. The pin matters for the few minutes between a release merging and its publish: a marketplace refresh then fails to fetch and succeeds on retry, where an unpinned source would have cached the previous package under the new label. (keel-native-plugin-package)
- **The package runs as a plugin.** An extensionless `bin/keel` gives the agent a bare `keel` from the plugin's `bin/`, which the host puts on PATH. `package-lock.json` is now `npm-shrinkwrap.json`, listed in `files`: npm never publishes the former, and npm 11 packs the latter only when named. That is what lets the host install the pinned OpenSpec beside the plugin. Doctor reads the shrinkwrap before `package-lock.json`, the precedence npm applies.
- **The hook runs the CLI it shipped with, and names the one that shadows it.** Inside the package, the SessionStart hook runs its own `bin/keel.js`; `KEEL_CLI` still overrides it. It also asks the `keel` on PATH for its version, because the host puts the user's PATH ahead of plugin directories, so a global install is what the agent's commands actually run. When the two disagree, the drift line names the PATH version and both remedies: `npm rm -g @christang/keel`, or `npm i -g @christang/keel@<version>`. It runs neither. A PATH with no `keel` is the plugin-only install and says nothing. (keel-native-runtime-projection)
- **The drift line names the reload.** It no longer says an update applies only after restarting. The host's `/reload-plugins` swaps hooks in a running session, so the line now says an update applies after `/reload-plugins` or at the next session start.
- **What an existing Claude user sees.** The next marketplace refresh and plugin update install the npm-sourced plugin. Anyone who also keeps a global `keel` will see it named whenever its version differs from the plugin's; that copy was already the one the agent ran. Codex is unchanged: `plugins/keel` keeps its manifest and hooks, and still needs the CLI installed separately.
- **The install smokes test the tree, not the registry.** With an npm entry committed, `native-plugin-marketplaces` and `native-plugin-install-matrix` would install whatever the registry held at that version. At a published version they passed without testing this tree; at the version being released they failed, because nothing is published yet. Both now install the packed tree behind a copy of the entry, and require a sentinel planted only in that tree to be at the recorded install path.
- `bump_version.js` moves the entry's two versions and the shrinkwrap. Its header no longer says to tag by hand, a line #162 missed.
- Still open on #164: declaring auto-update for the marketplace from `keel --init`, and a standing authorization for the agent to refresh the managed protocol block.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.74.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.73.1 - the bump prints the flow in use

`scripts/bump_version.js` still ended by telling the maintainer to tag and release by hand, which stopped being how a version ships in 5.72.0. It was worse than stale: the land job skips a version whose tag already exists, so pushing the tag without the release left the version published by nothing. Reported as #162.

- **The closing hint now describes landing.** Write the changelog stub, `npm test`, commit on a branch, push, and open a pull request into `main`; the land job merges, publishes, tags, and releases. It says not to tag by hand, and why. The commit step says `git add -A`, because the old `commit -am` missed the archived change directory every Full-mode release adds. (closes #162)
- The new text was exercised by producing this release: `node scripts/bump_version.js patch` printed it.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.73.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.73.0 - a heading is not indented

A tasks file has two readers of "where does this end", and until now they disagreed about one line. `parseTasks()` ended a task body at `/^\s*##\s/`, so an indented `  ## …` line inside a task ended the task and every field declared after it was dropped. `sectionBody()` ended a change-level section at `/^##\s+/`, so the same line inside `## Invalidates` was text and the entries after it were still judged. Reported as #160, found while verifying the abandoned first attempt at #71 before deleting its branch.

- **One heading test, column zero only, for both readers.** `isHeadingLine()` in `task-contract.js` is the only definition of a heading, and `parseTasks()` and `sectionBody()` both call it. An indented `##` line is now text in both places: in a task it joins the field that is open, and in a section it is not an entry and does not end the section. (keel-task-capsule, closes #160)
- **This reverses the 5.26.0 decision to keep two patterns, in the direction 5.26.0 argued for.** 5.26.0 refused to unify the patterns because unifying on the *tolerant* one drops section entries silently, and it was right about that. What it left was the task side still tolerant. That side is quieter than it looked: a dropped required field surfaces as a refusal, but a dropped field with a documented default is replaced by that default. Measured before the fix: a task whose `Acceptance` carried an indented `##` line before its `Stop Rules` passed `keel gate task-start`, and its capsule had `"stop": []`, so the declared stop rule was simply gone. The owner decided on unifying in the strict direction, the one that drops nothing.
- **The section half is now asserted, not only argued.** 5.26.0 recorded its reasoning in prose, and no fixture put an indented `##` inside a section, so the tidy-up it warned against would have passed the suite. `section-boundary` now plants that line in a tail-position `## Invalidates` and `## Expectation Coverage`, each followed by an unclosed entry, and requires the entry to be refused. Changing the shared test to the tolerant spelling makes it fail. `task-body-ends-at-heading` gains the task-side case.
- **What it costs downstream.** A task in a live change whose body contains an indented `##` line compiles to a different capsule after upgrading, so its recorded fingerprint no longer matches, and the next gate stops for reauthorization. No `tasks.md` in this repository, archived or live, contains such a line, and both fingerprints pinned in the suite are unchanged.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.73.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.72.0 - the repository lands what passed

**A correction to 5.70.0 first (#157).** Its changelog said `cancel-in-progress: false` was "the
load-bearing half" and that releases would now publish "one at a time". Only half of that was true.
`cancel-in-progress: false` protects the *running* publish; GitHub's default `queue: single` keeps one
*pending* run per group and cancels it when a newer one arrives. A burst of three releases would have
published the first and the last and dropped the middle one — worse than the read-side confusion 5.70.0
set out to fix, where nothing had been lost. Nothing caught it because the only burst since had exactly
two releases, one running and one pending, the one shape `queue: single` handles without loss. The group
now declares `queue: max` (up to 100 pending runs, FIFO), and the scenario refuses a copy without it.

**Then the change itself (#155).** The owner wants merge through publish with no human step. The first
sketch chained three workflows — auto-merge, a push-to-`main` workflow, a release-triggered publish —
and needed a stored personal token, because events made with `GITHUB_TOKEN` start no new workflow run,
so every hand-off breaks. The chain was the problem, not the token.

`publish.yml` now carries it in one run. When `Full gate` completes on a branch, or a pull request opens,
the `land` job looks for an open pull request into `main` authored by the repository owner from this
repository, reads the `full-gate` check-run on its exact head commit, and merges it with
`--match-head-commit` so a later push cannot land untested. It checks out nothing: `workflow_run` and
`pull_request_target` run with write permission in the base repository's context, and running
pull-request code there would hand that code the token. The `publish` job then checks out the merge
commit, and if the version has no tag it publishes to npm and only then creates the tag and release — a
failed publish leaves no tag, so a re-run retries it. A refusal to publish over an existing version is
treated as already published, because that is the write side's answer. The release this run creates
does not re-trigger the workflow, for the same `GITHUB_TOKEN` reason that made the chain impossible —
here it is what prevents a double publish. Hand-made releases publish exactly as before.

Branch protection on `main` requiring `full-gate` is the second lock: if the `land` job's logic is ever
wrong, GitHub refuses the merge. `keel/config.yaml` declares `merge: repository:full-gate`, so every
session's `keel context` now says no human reviews before merge.

This cannot be exercised before it lands: the workflow runs only on GitHub, from the default branch. What
was established beforehand is everything that can be — the YAML parses to the intended structure, every
script passes `bash -n`, both API filters were run against live data, and the changelog extraction
produces the right section and title. The first pull request after this one is the first real run.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.72.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.71.0 - a merge names who makes it

The owner wants this repository to run fully automatically, merge included (#155). Two guards refuse
the merge when the *agent* takes it: Claude Code's auto-mode classifier (`[Merge Without Review]`, and
`[Auto-Mode Bypass]` when the agent tried to reconfigure permissions around it), and Keel's own
`## Unattended runs` — "It may not merge one." Both are right about the agent. The shape that satisfies
everyone moves the merge into the repository: GitHub auto-merge behind a required check, so the agent
opens a pull request and never merges.

That leaves Keel's sentence literally true and misleading. A reader concludes a person looked at every
change reaching the default branch, while the check is the only reviewer. Keel had nowhere to record who
merges, so it could not say so.

`merge:` in `keel/config.yaml` now does: `human`, or `repository:<check>` naming the required check.
`keel context` reports a declared value with its plain consequence — for `repository:`, that **no human
reviews before merge and the check is the last gate** — and `keel --doctor` reports it or its absence. A
bare `repository` is refused the way a bare `issue` is: the claim that nobody reviews is only honest
beside what replaced them. The first red for that rule printed "merges when null passes", which is that
claim exactly. An undeclared repository gets no line, because Keel cannot know how it merges and a
default `human` would be the same unfounded assertion this change stops the protocol making.

**It is not an `authorize:` entry, on purpose.** That list says what the agent may do without asking;
`authorize: merge` stays an unrecognized action, and both guards should keep refusing an agent merge.
`merge:` describes the repository. Keel reads the claim and never GitHub — it stays local and offline —
so it cannot verify auto-merge or branch protection is on; it reports what the owner declared. This
repository declares nothing yet: turning auto-merge on is the owner's one-time act, because an agent
configuring a repository to merge without review is the refused outcome with a different executor.

**The 5.66.0 header rule never read the header.** Adding `merge` to the exported declaration list should
have turned the header check red and did not. Both callers passed the whole of `keel/config.yaml`, and
the triage section's comment "It also never authorizes a merge" already contained the word — so the
check that exists to catch an undocumented declaration was satisfied by an unrelated sentence, and would
have been for any future declaration named with an ordinary word. It now reads only the opening
paragraph that lists the declarations, and a planted name mentioned only in the body is refused.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.71.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.70.0 - a publish waits for the one before it

`.github/workflows/publish.yml` fires on `release: [published]` and declared no `concurrency` group.
Landing the eleven-PR stack created eleven releases inside ~20 seconds, so eleven `npm publish` jobs ran
against the same package at once (#153).

**Nothing was lost.** Every job logged its own `+ @christang/keel@<version>`, and the write side proved
it afterwards by refusing a re-run with `You cannot publish over the previously published versions`.
What broke was the **read** side: for several minutes the registry's packument reported published
versions as missing, and the set of missing ones changed between reads.

The damage was a wrong diagnosis acted on. Reading the registry listing is the obvious way to confirm a
publish, and it lied for long enough to justify two re-runs — which now sit in the Actions history as
red failures against a release that had succeeded, a permanently misleading record. **Confirm a publish
from the job log, not from the registry listing**; the `+ @christang/keel@<version>` line comes from the
write path and is available immediately.

The workflow now declares one group for the whole workflow. `cancel-in-progress: false` is the
load-bearing half: GitHub's default is `true`, which would cancel a publish still queued when the next
release fires — losing that version outright rather than appearing to. A group keyed per release, such
as `publish-${{ github.ref }}`, would serialize nothing while looking exactly like a fix, because every
release has its own ref. The thing being protected is the package, and there is one of those.

All three shapes are asserted, on planted copies of the file. That matters more here than usual:
`publish.yml` runs only on GitHub, only on a `release` event, so the repository's own copy is the one
input guaranteed to be correct, and a check that only ever saw it would pass forever without anyone
learning whether it fires. The two failing shapes that are *not* absence — present-but-cancelling, and
present-and-per-run — both read as "concurrency is handled" to anyone skimming the file, which is why
each is refused by name rather than folded into a presence check.

Not adopted: having the workflow read the registry back to confirm its own publish. That is the read
side this change exists because of, and polling it would reintroduce the same lag behind a longer
feedback loop.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.70.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.69.0 - a release describes itself

`node scripts/bump_version.js minor` writes a stub section for the new release, and the convention is to
fill it in. Writing the entry *above* it instead leaves an orphan — and nothing caught it (#151). The
stub carries the `Version alignment:` line `version-alignment` reads, so **the section describing nothing
was the section that passed**. `npm test` was green with the file in that state.

It happened in 5.67.0 and 5.68.0, the two releases immediately before this one, and was found by eye
while grepping the changelog for something unrelated — three commits after the first one shipped. Both
orphans are removed, and the published changelog no longer carries two headings per version, one of them
saying the release was never described.

`version-alignment` now refuses a changelog in which the version being released is not described, in the
three shapes the stub survives in: a `TODO` in that version's heading, a `- TODO:` bullet inside its
section, and two `## <version>` headings for it. The duplicate-heading rule is checked first because it
is the shape the real defect had; each of the other two would have been satisfied by a half-edit, and
renaming the stub's title alone would otherwise have been enough to ship an undescribed release. Every
refusal names the offending line verbatim, because "the changelog is incomplete" sends an author to read
700 lines.

Two scoping decisions. The rule judges only the version being released: an older section is history a
current author cannot act on, and a rule that swept the whole file would fail on the archive, which is
how a check gets disabled rather than fixed. And this file legitimately quotes `TODO` when describing the
rules that refuse it — the 5.29.0 entry does — so a whole-file rule would fire on its own documentation.

`bump_version.js` keeps writing the stub. Removing it would let an author who wrote no entry at all pass
with no section, and the check would then have to tell absent from unfilled: the same defect with less on
screen.

The rule takes the changelog text and a version rather than reading the file, which is what made all four
planted fixtures possible. A rule of this kind that could only ever see the repository's own changelog —
the one input guaranteed to be correct — would pass forever without anyone learning whether it fires.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.69.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.68.0 - an equivalence claim names its base

One class of task's correct evidence is zero difference: a refactor, a move, a flow upgrade claiming the
measurements do not change (#142). Red-green has no shape for it, and the tell is in the reporting
repository's own `tasks.md`: `move-keep-hierarchy-from-rtl-into-the-synthesis-flow` says "this one has no
honest red" several times and **re-recorded its contract twice** to get past the shape — tagging checks
`(regression)`, editing `Fails with:`. Neither re-record was because a criterion was wrong. The criterion
was right and had nowhere to live.

`Strategy: equivalence` is now that place. It declares `Base:` (a resolvable git ref) and `Fields:` (the
compared field set) beside `Strategy:`, and owes no red. Its criterion is **stronger** than red-green,
not weaker: an A/B against a base also catches the change that incidentally moved a result, which no red
can. `task-start` refuses each way the shape can look complete and compare nothing — a missing `Base:`
or `Fields:`, a `Fields:` that resolves to an empty set, a ref that resolves to nothing, and a `Base:`
that resolves to HEAD. The last is the one worth having: nothing about that task looks wrong, and an A/B
against itself always agrees.

`Command:` was declined. #142 proposes it as a third field; `Verify` already has exactly one place
commands live, and a second would put half of them outside the labelled evidence `task-complete`
enforces. The A/B command is an ordinary `M<n>` check, and `Base:`/`Fields:` are what the check cannot
say by itself.

**It is not an escape from red-green.** `equivalence` owes no red, which makes it the first strategy
reached for by a task that should have one. A task covering a scenario its own change adds under
`## ADDED Requirements` is refused unless a sibling task of the change covers that same entry under a
red-green strategy. Satisfied by coverage of the entry it objected to, never by a red-green task merely
existing — a condition every change with more than one task meets.

**Evidence may point at the output instead of retelling it.** `artifact <path> sha256:<digest>`:
`task-complete` requires the file to exist and the digest to match, and refuses a path outside the
change's own directory. That last rule is the inverse of the `Durable owner:` rule and for the opposite
reason — a follow-up pointer has to outlive the change, an evidence artifact has to travel with it, and
archiving moves only the change directory. Keel hashes the bytes and reads nothing inside them: it does
not parse the artifact and compares nothing in it, so the claim stays the author's, recorded before
Review exactly as `Fails with:` and `Detects:` are. What the digest buys is that the file Review opens is
the file the author meant, which a 244-line `tasks.md` of transcribed test output cannot offer.

Two defects were found by taking the reds rather than by reading the code. The negative control for the
escape-hatch guard — a red-green sibling covering a *different* scenario — passed for the wrong reason:
the sibling covered an invented scenario, so the fixture was refused because that sibling's `Covers`
resolved to nothing, and the assertion was green while testing nothing. Fixing it exposed the more
serious one: the guard read a sibling's strategy by compiling it, and `compileTaskContract` returns no
capsule when a task has any diagnostic — so a sibling with an unrelated contract error read as having no
strategy and silently stopped satisfying the guard, refusing a correctly authored change and pointing at
the wrong task. The guard now reads the sibling's own `Verify` text in both the compact and expanded
forms.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.68.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.67.0 - guidance loads by declaration

Issue #135 asked for guidance to be tiered by executor capability: how-to prose loses value as the
executor gets stronger, while the machinery that makes work falsifiable gains it. Two measurements
changed what got built.

**The mechanism the issue assumed does not exist.** Skills ship inside the plugin and the host reads
`plugins/keel/skills/*/SKILL.md` directly; `scripts/install_to_repo.py` writes no skill, and the plugin
copy is required to be byte-identical to `src/skills/`. Nothing Keel runs sits between a declaration
and that read, so no declaration can make the host load less of a body than the body contains. The only
way the resident cost falls is for the body to be smaller — so the stepwise half moves into a
`guidance.md` beside it, and the body names the file and the condition under which it is read.

**Most of the A-class prose in an agent's context is not Keel's to move.** Measured before designing:
Keel's six skill bodies are 28,939 bytes and its overlay blocks 10,907, while the generic stepwise prose
in the `opsx` command and skill files is 32,518 bytes authored by OpenSpec — the remediation Keel's own
doctor prints for those files is `openspec update --force`, which reverts anything Keel edited there.
The one concrete example the issue cites sits in that text. The overlay Keel does own is almost entirely
the falsifiability half the issue says to keep.

**And Keel's own bodies are criteria-dense.** Only `keel-run-single-task-goal` had how-to prose worth
moving. Its body went from 6,265 to 5,554 bytes — 11%, with 1,708 bytes in the referenced file. That is
a modest number and it is the honest one; the other five skills are lists of criteria, and splitting
them would move the half that has to stay. One skill is split, and the measurement is the reason rather
than an unfinished sweep.

`executor_tier:` in `keel/config.yaml` takes `standard` or `high`. Absent means `standard`, and an
unreadable value fails closed to `standard` naming both what it rejected and what is accepted — the same
rule `authorize:` and `delegation:` follow, except that closed here means *reading* the guidance, because
a misspelling must not silently buy the reduction it asked for. It is a separate key from `delegation:`'s
tier: that one names who runs a *delegated* task, and a repository may hand routine work to a weak
delegate while its own session is strong. `keel context` and `keel --doctor` report the tier, and both
state that it reaches guidance only.

**The tier cannot remove a criterion, and that is checked rather than promised.** A guidance file is
asserted to contain none of the words Keel states criteria in, so `executor_tier: high` can only skip a
file that decides nothing. Without that check the declaration would be a relaxation of the gates wearing
a capability label. The rule takes the file's text rather than its path so it can be run on a planted
copy — a rule that only ever reads files already known to be clean passes forever without anyone
learning whether it fires.

**The split's real hazard showed up immediately.** Three scenarios pinned content of that skill — the
four official doc links, `advisory`, `disabled hooks` — and all three failed, because a requirement
asserted against `SKILL.md` can be satisfied-away by moving its sentence. Every such assertion now reads
the body plus its guidance through one helper that returns `""` for an unsplit skill, so no scenario has
to know which skills were split; `native-plugin-manifests` compares `guidance.md` byte-for-byte the way
it already compared the body, so a statement cannot be kept only in a file the host never receives. Two
of those three failures were a rewrite-for-length dropping an exact phrase, caught in one run by the
checks that pinned it.

One repair came along the way. `a-count-is-derived-from-what-it-counts`, shipped in 5.66.0 to stop the
config header's declaration count being a hand-bumped literal, still pinned the numeral in its own
mutation: adding a seventh declaration moved the header to "Seven" and the mutation stopped finding
anything to vary. The fix removed the assertion and left a literal one level down, and the first
declaration added afterward hit it. It now locates the numeral by shape.

- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.67.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.66.0 - a count is derived from what it counts

- **The check on `keel/config.yaml`'s header restated the declaration set as an English numeral, and
  had been hand-bumped twice** (issue #143) — `Four` to `Five` when `delegation` arrived, `Five` to
  `Six` in 5.63.0 when `full_mode_paths` did. The intent was right: the header is where a new project
  reads the declaration set from, so a count that drifts is a real defect. The assertion was not
  derived from the thing it described, so adding a declaration *and* updating the header still failed
  — in `delegation-resident-text`, a scenario whose name has nothing to do with what was changed. In
  5.63.0 that cost one red suite run and a second `## Invalidates` entry the first pass missed,
  because the entry named the file the wording lives in and not the check holding it.
  (keel-validation-runner)
- **`src/core/config.js` now exports `CONFIG_DECLARATIONS`**, the one list both the readers and the
  check consult. The check asks the module by running it, not by regexing its source — a regex over
  the source would be a second copy of the same literal one level down.
- **The failure names the declaration missing from the header** rather than a count. A count tells an
  author that two numbers differ; the name tells them which line to write.
- **The prose numeral is deliberately no longer asserted.** It stays in the header for a reader.
  Checking it would reintroduce the literal, and a header that names every declaration while
  miscounting them misleads nobody about what they may declare — while one that omits a declaration
  is a defect the membership rule catches.
- Adding a declaration now costs a header line and an entry in the exported list. It never again costs
  a surprise red in an unrelated scenario.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.66.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.65.0 - a negation is not a marker

- **A Review `Findings` entry recording an unresolved finding, with a valid tracker owner, was
  refused** (issue #144). The text:

  > … **Not resolved here:** it is a different module and would be scope expansion … Durable owner:
  > https://github.com/TanglmChris/keel/issues/143

  The scan was `/\bresolved here\s*:[ \t]*(\S*)/gi`, and `\b` sits happily at the space inside
  `Not resolved here:`. So the negation was read as the marker and the next word, `it`, as its
  resolution evidence: **a dismissal read as a repair, then refused for lacking repair evidence.**
  `## Follow-up Ownership` warns against picking the marker that passes over the one that is true;
  this ran that inversion the other way. (keel-expectation-slice-evidence-gates)
- **A marker now counts only where it opens its clause** — preceded by the start of the value, a line
  break, or sentence-ending punctuation. A word before it makes it part of that sentence. Written as
  a lookbehind, because every rule reading this text is positional and a rule that shortened the text
  would move what they read.
- **Both scans narrowed together.** Narrowing only the capture would have left a negated marker
  counted as a disposition being *present* while supplying no evidence — a finding accepted as
  disposed with nothing behind it, worse than either half of the defect.
- **Blanking and recognition are now two patterns**, which is a regression this change introduced and
  its own suite caught. Marker text inside a quoted span is blanked so a quotation cannot become a
  disposition (5.42.0); inside a span the character before the marker is a backtick, so an opening
  rule stopped the blanking and the quotation survived. Blanking asks whether text is marker
  vocabulary; recognition asks whether a marker opens a clause.
- **The narrowing cannot pass silently**, which is what makes it safe. A real `Resolved here:` that
  no longer parses does not become unchecked: the finding then carries no disposition, which was
  already refused. That refusal now names the opening requirement **only where a marker is visibly
  present and was not counted** — the one case where "carry a disposition" contradicts what the
  author can see they wrote.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.65.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.64.0 - a claim names what would falsify it

- **A red can be entirely honest and the check still immune to the defect it exists to catch**
  (issue #132). The reporting repository's consistency check asserted that synthesis and STA report
  the same fmax: the red was real (the function did not exist), the `Fails with:` signature predicted
  it correctly, the green was real, and `rel=1e-9` reads as strict. Changing `set_load` from `0.0005`
  to `0.5` — a **1000× unit error, 5e-16 against 5e-13** — left the check **green**, because
  `pytest.approx` carries a default `abs=1e-12`. `.red` proves the check failed before the
  implementation existed; a signature predicts the red of an **absent** feature; neither says
  anything about the red of a **broken** one, and the two reds can be unrelated.
  (keel-task-capsule)
- **`Detects:` declares the injection.** A check may close with
  `Detects: \`<mutation>\` -> \`<failure it must produce>\``, and `task-complete` requires that
  second literal in a `.detects` Evidence entry for the same check. Same shape as `Fails with:`:
  inside the check text, therefore inside the fingerprint, so an injection edited after the run
  reports as drift rather than passing as a transcription.
- **A `(regression)` check may declare one, and is the best place for it.** The report proposed
  refusing the clause on "shapes other than `(regression)`"; this inverts that. A regression check has
  no honest red by construction and is already exempt from `.red`/`.green`, so an injection is the
  only mechanism that can show it is not vacuous — refusing it there would remove the clause from
  where it is worth most. The refusal was implemented on purpose to take that check's red, and
  watched doing exactly this, before being reverted.
- **`Measured:` binds a number to the output behind it.** A check may close with
  `Measured: \`<literal>\``, required in that check's own `M<n>` Evidence — the entry holding the
  command and its output. One session produced six numbers that were estimates or recollection
  presented as measurement, three of which reached durable artifacts; the one that was caught sat in
  a `Fails with:` clause and the gate held it against the recorded red. Same error class, same
  session: the one instance with a criterion was stopped and the five without were not.
- **The universal numeric rule was declined on measurement.** The report's own "lightest version" —
  every inline-code number in Evidence must appear in a named command's output — was measured against
  this repository's archive: 87 changes, **6811 inline-code spans inside Evidence, 847 containing a
  digit**, of which 541 are other text containing a number, 170 version-like, 57 sha256, 56 bare
  numbers, 14 git shas. Of 256 sha256 literals **247 are on `Contract:` lines the gate writes itself**
  and only 9 are author-supplied, none of them measurement claims. A majority of the 847 legitimately
  appear in no command output, and each would be a false stop. `Measured:` is opt-in instead, and the
  weakness is stated rather than hidden: an author who invents a number will not volunteer to bind it.
  What answers that is the measured history — `Fails with:` is opt-in too and still caused **8 of 24
  non-`none` `Reauthorizations` (33%)** in the reporting repository, because the cost lands after the
  author has declared and is then held to it.
- **Clauses chain.** A check is one line, so the clauses are parsed as a trailing sequence and any may
  follow another; one check may carry both. `Fails with:` keeps its exact meaning standing alone or
  last, which is every task in the archive, and the scenario that pins its behavior is green
  unchanged. A malformed clause of either kind is refused by name rather than ignored, because a
  declaration that parsed as nothing reads to its author as a check being enforced.
- **Keel runs no mutation and judges no declaration**, and both surfaces say so. A `.detects` entry
  has the same standing as every other `M<n>` result: the author's claim, placed where Review can see
  it. Building verification for it would mean Keel running a mutation against the worktree, which is
  a far larger claim than this change makes and one nothing else in the capsule does.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.64.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.63.0 - the routing rule reaches the decision

- **Routing was the first decision of every session and the only durable rule Keel neither
  installed, declared, nor gated** (issue #131). Measured at 5.62.0: the block `keel --init` writes
  into a consuming repository was **9 lines and 5 bullets** — session start, the capsule and its
  gates, write ownership, projections, plugin provenance — and **not one word about routing**; and
  `grep -rn "Full mode\|Lite mode\|full_mode\|routing" src/ bin/` returned two unrelated hits,
  so there was **no routing machinery at all**. The rule was four lines of prose in Keel's own
  README. (keel-full-lite-routing)
- **The rule is now in the installed block**, in one line naming both modes, the size heuristic,
  and that a project may correct it. A lens could not have carried it: a lens loads when a
  *change's* artifacts or Touch match, and routing decides whether that change is created, so it
  fires strictly too late.
- **`full_mode_paths:` in `keel/config.yaml` names the paths whose change always routes Full**,
  whatever the diff size says, and **each entry carries its reason**:

  ```yaml
  full_mode_paths:
    - results/experiments.jsonl: append-only; a one-field diff is not revertible
  ```

  The reason is required, not decoration — an entry without one is reported rather than read. A bare
  path says a file is special without saying what makes it so, and the agent reading it cannot then
  recognise the sibling the list does not name. The size bar is a proxy for risk rather than risk
  itself, and it inverts: the reporting project's append-only record takes a one-field diff and is
  its highest-risk change, while a mechanical rename across twenty files clears any bar carrying no
  design risk.
- **One direction only. There is deliberately no `lite_mode_paths`.** The symmetric case is real and
  is not the test: a floor-raising entry's worst misuse costs time, while a floor-lowering one
  becomes durable policy exempting every future change touching that path, including the ones nobody
  had in mind. Every other declaration in that file removes a confirmation and never a gate.
- **An unreadable declaration routes every change Full**, and names the entry. This is the opposite
  of `authorize:`'s fail-closed and the same principle: those fail toward *more* human involvement —
  authorizing nothing, admitting nothing — and for a declaration whose purpose is to add process,
  more involvement is more Full mode. Reporting only the entries it could read would let a typo
  silently lower the floor.
- **`keel context` reports the declared paths with their reasons, and `keel --doctor` reports the
  declaration's health.** The projection stays silent where nothing is declared: a line printed every
  session for the repositories that declared nothing is a line a reader learns to skip.
- **Keel carries the rule and gates no routing decision**, and the block says so. Routing decides
  whether a change exists, so there is no change for a gate to bind to. What this buys is that the
  rule and the project's exceptions are in front of the agent when it decides, instead of in a README
  it may never open — and design.md A1 states plainly that whether the agent then routes by them is
  not something any check here observes.
- **The installed block's byte budget moved from 1024 to 1400, deliberately and with its reason at
  the constant.** The block was **1014 bytes with 10 bytes of headroom**, so no addition of any length
  fit and shortening the line was not a fix. The two checks holding that cap say what they defend —
  that the budget is *not quietly spent later* — and the adjective is the specification: a raise in a
  diff with its argument beside the number is the path that phrasing forces. The rejected alternative
  was compressing the existing bullets to fit under 1024, which would have gone **green on the worse
  outcome**: routing paid for out of gate-discipline prose already earning its place. Both assertions
  now read one constant, and a check refuses a larger number whose rationale is missing. Routing
  earned the bytes where delegation did not, because delegation is inert until declared and routing
  never is. 1400 rather than a round 1536, so the next addition argues for itself the same way.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.63.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.62.0 - an authorization names its repository

- **The gate asks for a tracker reference and the vocabulary had no way to say the agent may
  create one** (issue #136). `change-close` routes an unresolved follow-up to a durable owner and
  accepts an absolute `https://…` reference, which in practice is an issue; `authorize:` answered
  `unrecognized action: issue; accepted names are commit, push, release, archive, continuation.`
  So the loop could not be closed from inside: stop and ask mid-archive, or point the durable
  owner at a pre-existing file that is *related* to the follow-up and does not own it. The second
  is what happened, and it degrades the exact property the gate exists to protect.
  (keel-standing-authorization)
- **`issue` joins the vocabulary, and it must name the repository it reaches**:
  `issue:<owner>/<repo>`. A bare `issue` is refused, and the refusal carries the form. This is the
  first entry whose credential reaches further than the action does — every other name acts on the
  checkout the declaration sits in, so the declaration and the thing it permits are the same size,
  while `gh` is account-wide and a bare `issue` would silently be the widest entry in the file,
  wider than `push`. Accepting the bare form as a convenience would make the narrow one optional
  and the wide one the default, which is the decision inverted.
- **Keel carries the scope and does not enforce it**, and every surface says so rather than
  implying otherwise. Keel invokes no tracker client and cannot observe one an agent runs, exactly
  as it never commits. `keel --doctor` prints the scope on the action's own line and states the
  limit once beneath it; the README paragraph states it too, for the reader who learns the form
  there and never runs the diagnostic. A scope taken for a sandbox would be a boundary nothing
  holds, which is worse than no entry at all.
- **The shape is checked and the existence is not.** `<owner>/<repo>` is two non-empty segments
  and nothing more; Keel performs no network call to confirm the repository, for the reason
  `triage:` never fetches an issue — a check that reaches the network trades the local, offline,
  deterministic evaluation its verdict rests on. A malformed scope is an unrecognized entry and
  voids the whole declaration, exactly as any other does.
- **The doctor no longer contradicts itself.** Its per-action loop tested membership against the
  bare name, so a declared `issue:acme/widgets` was listed as declared on one line and reported
  `issue: not authorized` six lines below. The loop is now keyed on the action.
- **Closing an issue is deliberately not in the vocabulary**, and needs no name there: a pull
  request body carrying `Closes #<n>` closes the issue when it lands, which is how #133, #134, and
  #137 are already owned. Commenting, labelling, and anything cross-repository are out of scope
  too.
- This repository declares `issue:TanglmChris/keel`, so the repository that ships the form is the
  one that demonstrates it — as `triage:`'s bare-list form already records.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.62.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.61.0 - a filter drops only what it named

- **Two scenarios built "no `openspec` on PATH" by dropping whole directories, and on the
  ordinary Homebrew plus `npm install -g` layout one directory holds `openspec` and `node`**
  (issue #137). So the filter took the interpreter the openspec shim needs. Measured on the
  reporting host: **1 of 17 PATH entries was dropped, and it was the one holding `node`**;
  `npm test` then failed `a-declared-dependency-is-resolved` and
  `the-dependency-resolves-where-npm-put-it` on an unmodified checkout, with every other
  scenario green. (keel-validation-runner)
- **The diagnostic named the wrong subject.** The failure printed was `the resolved openspec
  did not report a version. exit=127` — 127 being `#!/usr/bin/env node` finding no
  interpreter — so it pointed at a tool that was installed, resolvable, and working, and a
  reader who trusted it would reinstall the thing that was never broken. The scenario
  carrying the real cause (`FileNotFoundError: … 'node'`) emitted it as an unhandled
  traceback, and its name was not the one printed first. The scenario's own comment shows
  the hazard was anticipated and guarded only in its global form — "Emptying PATH outright
  would also remove `node`" — and directory granularity reintroduced it. "Nothing else
  removed" was true of the intent and false of the filter.
- **The sanitized PATH is now built by file.** A directory holding an `openspec` is replaced
  in place, at the same index, by a mirror symlinking every one of its entries except the
  `openspec` ones; a directory that does not hold it is passed through as the identical
  string. Exclusion is by stem, so `openspec.cmd` and its siblings cannot survive a filter
  whose whole purpose is that the name does not resolve — a property directory-dropping had
  for free and a mirror has to state. Cost on the affected directory: 131 symlinks, 6 ms.
- **A scenario now asserts its own precondition before asserting the behavior.** If `node`
  does not resolve on the PATH it just built, that is a broken fixture and it reports the
  skip contract naming `node`. **This is a net, not the fix** — after the change the expected
  outcome on an affected host is a pass, and a skip there would mean the mirror failed and
  the net hid it. It exists because the consequence has to be attributable when the mirror
  cannot be built, which is the one case this change leaves: Windows can refuse a symlink
  without the privilege, and the fallback there is the directory drop this replaces.
- **`npm test` is a completion check again on an affected host.** It reports `validation --all
  passed: baseline plus 173 scenarios, 1 skipped` — the first state in this repository where
  a release can say that without a differential against `origin/main`. Every task since
  5.59.0 whose `M<n>` was "`npm test` passes" had to record an exception instead, which is
  how a known-red suite stops being read at all.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.61.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.60.0 - a coverage claim is compared

- **`## Expectation Coverage` carries the protocol's one global assertion — every expectation
  has an owner — and 80% of its closures had nothing behind them** (issue #133). Of the three
  forms, `Durable owner:` has checked existence since 5.51.0 and `Discard reason:` requires a
  reason; `Covered by:` was checked only for whether the task it named was checked, never for
  whether that task claimed the same thing back. Run by hand over 24 archived changes: 146 E
  entries, 117 of them `Covered by:`, 42 citing identifiers, and **6 of those 42 wrong** — three
  naming a task of the change other than the one whose `Covers:` holds the identifier, two
  claiming an identifier as covered while another entry deferred the same one to a tracker, one
  naming an identifier no task covered. All six were archived, past this gate and a semantic
  Review. (keel-expectation-slice-evidence-gates)
- **`change-close` now compares the two lists.** When an entry cites `F<n>`/`D<n>`/`A<n>`/`Q<n>`
  and closes with `Covered by:`, the identifiers are checked against the `Covers:` of each task
  named. The refusal carries the entry, the identifier, and **where that identifier actually is**
  — the task whose `Covers:` holds it, or that no task of the change does. That is what tells the
  three measured shapes apart, and the information was already in the same parse.
- **Citing stays optional.** An entry naming no identifier is not refused and not nudged; 58% of
  the reporting repository's entries and 99% of this one's are prose, and some expectations
  genuinely are. What changed is that an entry which *does* cite is held to it.
- **The close says how much of the section it compared**, whatever the numbers are. A line that
  appeared only when something was skipped would teach a reader that its absence means full
  coverage — and in the repository that filed this, the uncompared share is 58%.
- **One of the report's two suggestions was declined, on measurement.** The second — that one
  identifier may not appear on both a `Covered by:` entry and a `Durable owner:`/`Discard reason:`
  entry — fires once across 83 archived changes here, and that once is a false positive: an entry
  citing an identifier precisely to say which half of it *was* covered. The rule cannot tell a
  claim from a contrast, because both are a mention. The comparison above already refuses the
  report's own contradiction case, without having to know why an identifier was mentioned.
- **This rule is a no-op on this repository's own archive**, and that is recorded rather than
  hidden: 347 of 351 `Covered by:` entries here cite nothing, and the four that do arrived hours
  earlier in 5.59.0. The archive cannot confirm this rule; the scenario carries the whole proof.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.60.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.59.0 - a staleness report names its exception

- **5.55.0 built the way out of a blanket "all of it is stale" and signed it nowhere a reader
  would look** (issue #134). `--keep-evidence` is the one way an author can say a contract change
  did not touch a check. Grepped in the installed package, it appeared in exactly three places —
  its parse site and its two refusals — so the only people ever told it exists were the people
  already using it. The reporting repository measured the consequence: **one use in 67 task
  capsules**, against a median re-verification of **256 s**, and two full re-runs in one session,
  one of them for a contract change that was a single literal inside a `Fails with:` clause with
  no causal path to the check that got re-run. (keel-core-gates, keel-stateless-continuity)
- **Three exits tell an author their evidence is stale, and none of them named the flag.** All
  three now do: the blanket `task-start --record` warning, `task-complete`'s `contract-drift`
  refusal, and the context drift hard-stop. The middle one was the sharpest case — it already
  printed `keel gate task-start --record`, the exact command the flag belongs to, and stopped
  there. The comment directly above the first had already described the defect: an author acting
  on "all of it is stale" in good faith re-runs everything.
- **The sentence carries the flag's contract, not just its name.** It states the condition — the
  check's assertion did not move — and sends the reason to `Reauthorizations`, because a bare flag
  offered inside a refusal reads as a way to make the refusal go away. Keel records the claim and
  does not verify it, and the message says so, for the same reason `README.md` puts that limit in
  the same paragraph as the feature.
- **No exit names which checks are unaffected**, at any of the three, asserted by a negative
  control at each. The gate retains only the previous fingerprint and not the capsule behind it,
  so it cannot know — that limit is why the flag is a declaration at all, and a message that
  guessed would claim exactly the knowledge the flag exists to supply. The already-narrowed report
  does not repeat the suggestion either: its reader has just used it.
- **Nothing about the flag itself changed.** What it accepts, what it refuses, what it narrows,
  and what completion still requires are all as 5.55.0 proved them; the regression check for that
  is the 5.55.0 scenario, run unchanged. This release is what the surfaces say, not what the gate
  does.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.59.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.58.0 - the dependency resolves where npm put it

- **`keel openspec` did not resolve on a plain `npm install`** (issue #129). Keel carries the
  OpenSpec CLI as a dependency, and `openspecCandidates()` looked for its bin in exactly one place:
  `PACKAGE_ROOT/node_modules/.bin`. **npm hoists.** Installed as a dependency, the bin lands in the
  *consumer project's* `node_modules/.bin`, and Keel's own package root has no `node_modules` at
  all. Measured against the published 5.57.0 tarball in an empty project: `keel openspec --version`
  failed with `openspec is not resolvable` while `node_modules/.bin/openspec --version` printed
  `1.12.0` two directories away. (keel-target-surface-diagnostics)
- **This landed hardest on what 5.57.0's predecessor had just shipped.** `keel openspec` is the
  invocation 5.56.0 wrote into twelve installed OpenSpec surfaces as the one that resolves, and
  `keel --doctor` is the diagnostic those surfaces point at for which case an installation is. Both
  were wrong on the common install, and doctor's remedy — reinstall so npm installs the dependency —
  was the one action that could not help, because npm already had.
- **Resolution now walks outward the way Node resolves a module**, from the package root through
  each ancestor's `node_modules/.bin`, nearest first, then PATH. That is the only rule true of the
  hoisted, nested, and workspace layouts at once, and nearest-wins means a project pinning its own
  OpenSpec is honored over one further up. Resolving through the dependency's internal bin path was
  rejected: that path belongs to the dependency, while the `.bin` entry is npm's published contract
  with a consumer.
- **Doctor separates "not installed" from "installed and unreachable"** and names the directory in
  the second case. A diagnostic that sends the reader to a remedy that cannot work is worse than one
  that says less.
- **Why 170 green scenarios and eleven releases missed it.** Every scenario runs inside a checkout
  of this repository — which is a direct consumer of `@fission-ai/openspec`, so its
  `node_modules/.bin/openspec` happens to sit under `PACKAGE_ROOT`. **That is the single layout
  where the old lookup worked.** The defect's cause was a layout, not a behavior, so no amount of
  additional coverage inside that layout could have found it. The new scenario builds the other
  layout instead: Keel's published `files` set unpacked at `node_modules/@christang/keel` with no
  `node_modules` of its own, a stub at the hoisted location, and every `openspec`-carrying entry
  stripped from `PATH` so that what resolves came from the layout and not from the machine. Offline
  and by construction, because what is under test is where a file sits.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.58.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.57.0 - a red declares what it proves

- **Red-green enforced the expensive half and never checked the half its value rests on** (issue
  #116). `task-complete` refuses a task whose `M<n>.red` is missing or a placeholder — but it cannot
  read the failure that Evidence describes, so a red that failed for an unrelated reason satisfies
  it exactly as well as one that failed for the right reason. Two measured in a single session,
  both caught by eye: `a-declared-dependency-is-resolved` (5.47.0), where the first red **passed**
  because the fixture had not cleared `PATH` and found the author's own `openspec`; and
  `a-quoted-span-is-not-a-claim` (5.43.0), where the first two fixtures contained no wording the
  checker would refuse and failed, honestly recorded, for something else entirely. (keel-core-gates,
  keel-task-capsule)
- **A check may now close by declaring the failure its red must show**: `Fails with:` and one
  inline-code literal. Completion requires that string in the check's `.red` Evidence and names both
  the check and the string it did not find. `task-start` reports which checks owing a red declared a
  signature and which did not — at the moment the author is about to write the failing check, which
  is the only moment the declaration is worth anything.
- **The clause lives in the check text, so it is in the fingerprint for free.** That is the whole
  mechanism. A signature written after the failure was observed is a transcription; one written
  before it is a prediction, and only a prediction can be wrong. Keel cannot observe that ordering —
  what it does is make a post-hoc edit visible rather than impossible.
- **What this does not verify, and does not pretend to**: whether the declared signature is a good
  one. An author can name a string that any failure prints. This is the contract `Discard reason:`
  and `--keep-evidence` already have — Keel records the claim and puts it where review sees it.
- **Optional, and the undeclared case is untouched.** Making it mandatory would refuse every
  existing task and, worse, would be satisfied by whatever string the author picked after seeing the
  failure — the exact condition this exists to remove, reintroduced as a formality. Asserted against
  the same fixture and the same weak red the declared check was refused for, with only the clause
  removed.
- **A declaration that can produce no red is refused by name**, on a `(regression)` check or under a
  strategy outside the red-green set, as is a `Fails with:` marker naming no literal. A declaration
  silently doing nothing reads to its author as a check being enforced. Writing about the marker
  inside inline code declares nothing, the meaning inline code has carried here since 5.42.0.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.57.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.56.0 - the next action is a command

The fifth and last group of findings from issue #112, the RTL PPA usage report. Both reproduced
unchanged on 5.55.0.

- **`Next action: task-start` named a stage, not something you could run** (issue #112). The reporter
  read that line every session and assembled the invocation by hand from the change and task printed
  above it — the two arguments the command needs were already in the result, one line up. `keel
  context` now prints `Run: keel gate task-start --change X --task Y` beneath the kind, and `--json`
  carries the identical string. The strongest case is `change-close`, which **requires** `--action`:
  the reported command includes it, and the scenario proves this by running exactly the string
  printed and asserting it does not hit `requires --action`. An action with no command reports none
  rather than an empty one. Keel prints the command and does not run it. (keel-stateless-continuity)
- **The usage line was the reason the argument went missing.** One line covered three gates, so the
  argument only `change-close` requires was rendered optional for all three; it is now split so the
  requirement is visible where it applies.
- **The OpenSpec surfaces told an agent to run `openspec`, which in that repository did not resolve**
  (issue #112). Keel carries the OpenSpec CLI as a dependency, so a project that installed Keel alone
  has no bare `openspec` on its path. All three Keel overlay bodies now state that the CLI is invoked
  as `keel openspec` throughout the file and point at `keel --doctor` for which case a given
  installation is. (keel-openspec-surface-overlay)
- **The note lives in Keel's block, and the boundary is asserted rather than remembered.** The
  obvious fix — rewriting `openspec` to `keel openspec` in those files — would work and would collide
  with the next upstream change, because the bodies belong to OpenSpec. The scenario fails if Keel
  invocation text appears anywhere outside the overlay markers.
- **Not fixed, deliberately: `keel openspec validate --change X`.** `status` accepts `--change`,
  `validate` takes the name positionally, and the reporter hit it. The proxy passes its arguments
  through unaltered; translating them there would make `keel openspec` behave differently from the
  tool it proxies, which the user discovers the moment the same command fails run directly. The
  inconsistency is OpenSpec's CLI surface and belongs upstream.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.56.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.55.0 - evidence survives what did not change

- **A re-record told the author every check's evidence was stale, and an author acting on that in good faith re-ran everything** (issue #112). Four such re-verifications in one session, from contract changes that could not have affected any evidence — the clearest being `M2:` to `M2 (regression):`, a classification tag with the assertion unchanged by a character. In that project one check is a real experiment: 30–60 seconds end to end, three minutes for a nine-combination sweep, and one of the four meant **breaking a testbench, re-running, and restoring it** to re-observe a failure mode the tag had nothing to do with. (keel-core-gates)
- **`keel gate task-start --record --keep-evidence M1,M3`** lets the author declare which checks the contract change did not affect. The report then names only what is still stale, names what was declared, and says the narrowing came from a declaration Keel records and does not verify. A label the contract does not declare is refused by name rather than ignored — the likeliest cause is a typo or a renamed check, and ignoring it would leave the author believing evidence was kept that was not. The flag without `--record` is refused: there would be no re-record for it to qualify.
- **The fingerprint stays whole, and the reporter's own example is why.** `(regression)` is exactly the tag that changes an evidence obligation — it exempts a check from red-green — so excluding tags from the fingerprint would let a check be tagged after the fact to escape the requirement, which is the escape hatch 5.50.0 closed from the other side. Nothing was removed from what the fingerprint covers; what changed is what the gate says when it moves.
- **What this does not verify, stated in the message itself**: whether the declaration is true. Keel retains only the previous fingerprint, not the capsule behind it, so it cannot compare a check's former text to its current one — the same limit issue #115 owns. The claim belongs to the `Reauthorizations` note the protocol already requires, and is reviewed there. This is the contract `Discard reason:` already has.
- Completion is untouched and asserted so: every `M<n>` still needs its own Evidence, red-green still applies, and the semantic Review still runs, proven by completing a task that declared all its checks kept and watching it refuse.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.55.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.54.0 - a paused change is not the next action

- **A change its owner had deliberately stopped kept being recommended, and Keel had nowhere to say so** (issue #112's own most-valuable finding). The reporter stopped a change because external conditions were not ready; from then on `keel context` proposed `add-fmax-and-scoring#2.1` every session. Their workaround was a paragraph in the project's `CLAUDE.md` telling future sessions to ignore it — **the tool's primary output needed a document to cancel it**. (keel-stateless-continuity)
- **A change may now declare itself paused where it lives**, in its own `.openspec.yaml` under a `keel:` key: `status: paused`, a `reason:`, and an optional `since:`. Inference passes over it and names it with its reason; it is never skipped silently, because an invisible skip replaces a wrong recommendation with a hidden one.
- **An all-paused repository reports each reason rather than reporting nothing.** "Nothing to do" and "everything here is deliberately on hold" are different states, and the second is the one that tells a returning session whether to un-pause something or start something new.
- **Pausing says what to recommend, never what is allowed.** No gate, the write guard, or completion reads the declaration, and `keel context --change <paused>` still selects it — reporting the pause rather than hiding it. A declaration that could not be overridden would be the next thing to work around.
- **A declaration Keel cannot read pauses nothing** and is reported by name. The opposite failure — a change silently dropped from inference because its config had a typo — is this defect pointed the other way.
- The key is namespaced under `keel:` rather than written at the top level as the report suggested. `.openspec.yaml` is OpenSpec's file, and extra keys were verified not to disturb `openspec validate`; that establishes tolerance, not that OpenSpec will never define `status` itself. Keel does not pause a change on its own: every automatic criterion available — no recent commits, an old date, an unchecked task — describes work that has stalled, which is the state a person most needs reminding of.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.54.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.53.0 - a diagnostic names its own cause

Three findings from issue #112 — a usage report from an RTL PPA project that ran two Full-mode changes, 14 gated tasks, 149 keel invocations, and measured what the discipline cost. All three reproduced unchanged on 5.52.0.

- **A derived problem was reported first, and as somebody else's fault.** An unfilled slot in an `M<n>` declaration stopped the contract compiling, so the completion path fell back to `commandLabels(task)` — which reads the expanded v3 `Commands` field a compact v4 task never declares. The declared-check set came back empty and `Resolved here: M2` was reported as naming a check the task does not declare, ahead of the real problem. The reporter calls it "the only diagnostic in 149 invocations that made me edit the wrong file". The hazard was already documented one branch away, in the comment guarding `missing-commands`; the guard had not been extended to the references. Labels are now parsed from the task's own verification form, which answers exactly when the compiler cannot. A reference to a check that was never written is still refused by name. (keel-core-gates)
- **The cheapest rule was learned at the most expensive moment.** A red-green strategy's `.red`/`.green` requirement was checked only at `task-complete` — after the capsule was written, the task implemented, the checks run, and the Evidence recorded. It is a static function of the strategy and the tags, and the `Verify` block is complete at `task-start` while the Evidence is all `pending`. `task-start` now warns which checks will owe red and green and which are exempt. A warning, never a refusal: a task whose author has not yet decided which check is a regression is unfinished, not malformed. The reporter hit this three times; this repository hit it twice more while the issue was open.
- **A rule explanation was printed once per violating item.** Measured: a two-check task produced four problems in 827 characters, of which the same 84-character sentence was four copies, scaling with the number of checks. A problem may now carry its rule as a separate `note`; the text renderer prints each distinct note once and the JSON result carries it on every problem it belongs to, because a consumer reading problems one at a time must not get a payload whose content depends on position. Re-measured on the reporter's own fixture: **827 → 578 characters**, matching their estimate of a third.
- **Not done: ordering problems by causality.** The report offered it as an alternative to fixing the derived report. With the derived report gone there is nothing to order, and a gate that ranked its own diagnostics would need a causality model whose every wrong ranking would be a new instance of the defect being fixed.
- No verdict moved. Nothing that passed fails, nothing that failed passes; the unfilled-slot problem is still reported and still refuses.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.53.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.52.0 - drift names where to look

- **A contract fingerprint hard-stop said only that the value moved** (part of issue #115): two sha-256 values and a full stop, handed to an author holding a `tasks.md` they have been writing Evidence into all session and a change directory of several files. It now names the authority sources the capsule resolved its text from, and states that Evidence, Review, and the task checkbox are not covered. (keel-stateless-continuity)
- **The old message produced a wrong record in this repository.** The 5.42.0 archive states its anchor moved because of "an edit inside the Review, which the compiled capsule covers". A controlled experiment against the real gates measures the opposite: editing Review `Findings` leaves the fingerprint unchanged; editing the text of a `design.md` statement the task's `Covers` cites changes it. That correction is appended to the archived record rather than rewritten over it, so the wrong sentence stays visible beside what replaced it.
- **The search set was already free and was not being reported.** Every compiled authority entry carries the `source` its text was resolved from, so the files whose content can move this fingerprint are known at the moment the drift is reported. `proposal.md` is read for context and contributes no authority text, so it is not listed — the message is an authority set, not a directory listing.
- **It names where to look and never what changed.** Only the previous fingerprint is retained, not the capsule behind it, so the field that moved cannot be computed. Reconstructing one from Git would answer for the last commit rather than for the moment of `task-start`, and a message naming the wrong field is worse than one naming a search set. The published spec already said which inputs drift a contract; the diagnostic simply did not carry it.
- Nothing about what the fingerprint covers, when drift is detected, or that drift blocks was changed, and the scenario asserts the hard stop from both sides.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.52.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.51.0 - a quoted marker is not a disposition

- **One quoted mention of a disposition marker eclipsed every real disposition in the block** (part of issue #114). `Review Findings` is free prose by design, and in a repository whose subject is the protocol that prose names the markers themselves. A finding recording `Durable owner: https://…` while discussing the resolution marker in backticks was refused with `finding-resolution-evidence` — a diagnostic about a disposition the block does not have. The resolution scan matches globally and the caller stops at the first claim it cannot resolve, so the quotation is reached before the real disposition and the real one is never read. (keel-core-gates)
- **The rule already existed here and had not reached this scan.** 5.42.0 established that an inline-code span holds quoted material rather than an assertion, and applied it to the `keel --check` tasks.md rules and the unfilled-slot scan. Marker vocabulary inside a span is now blanked before Findings is read, for all four markers rather than only the one that fired.
- **Blanking removes the marker, not the span.** A disposition may wrap its value in backticks — 5.47.0 added that on purpose — so removing the span would destroy the path the rule exists to read. The first draft did exactly that: `` Durable owner: `keel/archive/note.md` `` and `` Resolved here: `src/example.js` `` both went from passing to failing, and **all 158 scenarios still passed**. It was caught by asking whether the blunt version could destroy a path, not by any check; both forms are now asserted.
- **A refused resolution names what it read.** The message said the evidence "names neither a check nor a path", which is what the author believes they did name; it now shows the token — `it read \`thoroughly\`, which names neither a check nor a path`.
- **The narrow capture stays narrow, against measurement.** The original report also claimed that `Resolved here:` reading only the token after the marker was itself the defect. Probed against the real gate across 388 dispositions in six repositories, the form authors write already passes: `one thing, fixed in this task. Resolved here: M1` and `Resolved here: M1, which asserts it.` both succeed, with or without prose on either side. What fails is the marker used as an ordinary sentence clause, which the named token now explains. Widening the capture would reintroduce what 5.36.0 recorded: a block holding one fix and one tracker-owned follow-up refused because the follow-up's URL was read as the fix's evidence.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.51.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.50.0 - evidence-first is a choice

- **The verification strategy was a silent default, and the value it defaulted to was the weakest one.** `verification()` resolved an absent `Strategy:` to `evidence-first`, and the compiled capsule recorded it as though the author had written it — no problem, no warning, at either gate. Measured against the real gates: a task with no strategy passes `task-start` and `task-complete` with no red-green evidence, while the identical task declaring `vertical-tdd` fails naming the missing `M1.red` and `M1.green`. **Omitting a line was how a task opted out of red-green.** (keel-task-capsule, keel-core-gates)
- **No spec ever authorized that default.** The capsule's inherited-defaults list names mode, ownership, base Read context, autonomy, coupling, helper authority, delegation, prohibitions, and derived Acceptance — not the strategy. And the requirement scenario governing it is called *Evidence-first is explicit*, scoping the strategy to work that "cannot use a meaningful red-green loop". `task-start` now refuses a task that declares checks and names no strategy, listing the six.
- **`evidence-first` now states why.** A `Reason:` entry beside `Strategy:` says what makes the task non-behavioral. The gate checks it is present and concrete and never whether it is true — the contract `Discard reason:` already has — and no mode exempts it, `diagnose-only` included, because an exemption keyed on a field the same author writes is a second escape hatch. The reason compiles into the capsule as a verification field, not as a check, and is emitted only when there is one: a task that states no reason keeps the identical capsule and the identical fingerprint it had before this release, measured both ways.
- **Why it needed closing, measured across six repositories.** 1,127 tasks declare a verification form; 961 declare a strategy and 166 do not. Of the 961, `evidence-first` is chosen 299 times — 17% of tasks in `chip_sec_flow_v2` and 38% in Keel itself, against 89% in `dasauto` and 92% in `my_xhs`. A repository where nine tasks in ten cannot use a red-green loop is not what that scenario describes.
- **Keel's own suite is the sharpest evidence for how invisible the default was.** Twenty-five fixtures declared no strategy and silently compiled to `evidence-first`; requiring the reason then broke sixty scenarios at once. The repository that wrote the rule omitted the field twenty-five times in its own tests. Every fixture now declares a strategy and, where it is `evidence-first`, says why a gate fixture has no behavior that can fail first.
- The shipped task template's `evidence-first` example — a `diagnose-only` task — gained its `Reason:`, and the verification-discipline comment now states that Strategy is required and that nothing supplies it by default. Both copies stay byte-identical and the filled template is gated through `task-start`, so the example cannot drift from the rule it illustrates.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.50.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.49.0 - output survives the pipe

- **Keel's machine-readable output was being discarded at process exit, silently.** `bin/keel.js` ended with `process.exit(main())`, and Node's stdout to a pipe is asynchronous: exiting throws away whatever the operating system has not yet accepted. Nothing is lost while the payload fits the pipe buffer, so at the 64KB default this never showed. (keel-cli-output-contract)
- **It fires under load, which is the worst possible time.** Linux shrinks pipe buffers under memory pressure — a parallel `npm test` running 150 node processes is exactly that — and the first sighting was a payload cut to 8,192 bytes, two pages. Forced deterministically by shrinking a pipe to 4096 bytes and reading only after the child exits: `keel project goal --json` delivered **4,096 of 11,915 bytes**, and 11,915 of 11,915 after the fix. Real payloads clear the threshold easily; a real task capsule from this repository is 18,364 bytes of `gate task-start --json`.
- **The consumer had no way to know.** No error, no exit-code change, no diagnostic — a valid prefix of an incomplete document. `plugins/keel/scripts/session-start.js` runs `keel context --json` and calls `JSON.parse` on the result; a throw there routes to `fallback()`, so the user sees a degraded projection and never learns the cause.
- **A load-dependent defect in shared infrastructure gets blamed on whatever was being edited.** This one surfaced as an intermittent failure of the `native-goal-projection` scenario during an unrelated change, and was recorded as a regression from that change before being isolated. A scenario that fails under `--all` and passes alone reads as flakiness rather than as a diagnosis. Recorded in issue #119 together with the measurements that could not be reproduced on demand and the correction to the first report.
- The fix is one statement — `process.exitCode = main()` — which removes the race by construction rather than narrowing it: there is no payload size at which the fixed form truncates, because a pending write keeps the event loop alive. `fail()` keeps its `process.exit`, deliberately: it runs only for usage errors, before any command output, and writes two short lines. Exit codes are unchanged and asserted — 0, 1, and 2 each from a real command — along with the fact that the process still terminates, which is how the alternative failure (a hang) would surface loudly.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.49.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.48.0 - the marker version is read

- **`keel --doctor` reports the repository's declared protocol version beside the running CLI's, on every run.** The `version=` attribute of the managed `keel:start` marker is written by every install and, until this release, read back by nothing that runs locally: `bin/keel.js` and `scripts/install_to_repo.py` both match `keel:start(?:\s+[^>]*)?` and discard the attributes, so `--check` and `--doctor` confirmed the block was present and never looked at what it claimed. (keel-target-surface-diagnostics)
- **The one reader was a plugin hook whose activation doctor itself reports as unverified.** `plugins/keel/scripts/session-start.js` compares plugin, CLI, and marker — and `native plugin runtime: manual` is what doctor says about whether that hook is installed, enabled, trusted, or active, on every target. So the check might simply not have been running, with nothing on screen to distinguish that from agreement. `AGENTS.md` had already conceded the hole and worked around it by asking the agent to compare the two numbers by hand each session. Doctor needs no plugin: the declaration comes from the working tree and the running version from the process.
- **Measured: four repositories drifted undetected.** `chip_sec_flow_v2` at 5.14.0, `my_xhs` at 5.20.0, `rtl_ppa_prj` and `dasauto` at 5.39.0, against a 5.47.0 CLI. In `chip_sec_flow_v2` the drift was not cosmetic — 176 durable-owner references had become dead self-pointers under a rule its installed protocol predates.
- **The line names the direction, because the two directions have different repairs.** A repository behind its install is repaired by `keel --init`; an install behind its repository is repaired by updating the package, and running `--init` there is a no-op that reads as a failure. A marker that is absent, or carries no `version=`, reports `not comparable` and names the missing term rather than reporting agreement — the same distinction the hook already drew.
- **Drift is a warning and reaches no exit code, and the line prints whether or not it passes.** An out-of-date install is not a broken one, and a doctor that goes red on release day is a doctor people switch off. A check that is silent when it passes cannot be told apart from one that did not run, which is the failure this release exists to remove, so agreement is printed too.
- What stays uncovered is recorded rather than hidden: doctor compares two terms where the hook compares three. In a consuming repository the plugin lives outside the tree and doctor cannot read its version, so a plugin older than both the CLI and the repository still draws no local warning — and the hook, the only reader of that term, is exactly the component that would be too old to report it. Owned by issue #112, which also owns the plugin-runtime probe such a report would need.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.48.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.47.0 - a path is what the value declares

- **`declaredPath()` returns the path the value declared, not one it found nearby** (closes issue #113). Measured across five consuming repositories — 910 task capsules, 624 path-shaped `Durable owner:`/`Resolved here:` declarations — the extractor answered with something else for 34 of them, in two independent shapes. Re-running the fixed extractor over the same corpus takes the mis-extractions from 15 to 2, and the 2 that remain are values that declare no path at all. (keel-core-gates)
- **A sentence supplies no whitespace to end a path.** `openspec/FOLLOWUP.md。②本波两次重录重验` extracted whole: the run is bounded by whitespace, and Chinese prose puts none after a path. `DECLARED_PATH_TRAILING` already held `。`, but it strips what *trails* the run and never reached a terminator sitting inside it — the ASCII spelling of the same sentence always worked. A bare run now ends at whitespace **or** at a sentence terminator of a script that does not separate words with whitespace. ASCII punctuation keeps the other treatment, permitted inside the run and trimmed from its end, because `a.b/c-d.e` and `f(1)/g` are paths; the asymmetry follows from the writing system. Adding terminators does not narrow the alphabet, so issue #60's own example, `notes/note-006-转岗最难的不是流程/note.md`, still resolves in full.
- **A citation outranked the declaration, and that half did not refuse — it accepted.** The backtick branch ran first and searched the whole value, so `Durable owner: scripts/regen_baselines.py，判据见 \`tests/e2e/test_x.py\`` resolved to the quotation. `Findings` is free prose in which naming the owner and then citing a file is ordinary, and the cited file usually exists — so the gate passed, having checked a file the author never declared. Measured 20 times, among them `docs/operations/packaging.md` returned where the author had declared `scripts/build_dist.py`. The declaration is now what the value opens with: a leading backticked path, else the first bare run, and a backticked span elsewhere only when the value declares nothing else — which keeps `Durable owner: 见 \`docs/a b.md\`` working. The scenario proves this by *deleting* the declared file, because while both files exist a right answer and a wrong one give the same verdict.
- **A separator with nothing on either side is not a path.** Two adjacent inline code spans put one there — `` `networkx`/`PyYAML` `` closes one span and opens the next — and a backtick-delimited capture spanning that gap was the single character `/`, reported as a file that does not exist. Found by re-measuring the corpus after the two fixes above, in the fallback branch this change retains.
- **Both defects are upgrade-surfaced.** The repositories carrying them run Keel 5.14.0 and 5.20.0, older than the release that introduced the whitespace-run rule, so neither sees either defect today; a corpus this size had accumulated them unnoticed. What remains unfixed is recorded rather than hidden: a value that declares no path while its prose contains a separator — `协议/端口标注`, `(M2/M3)` — still yields a path-shaped run, and telling a CJK word pair from a two-segment path needs semantics a gate does not have.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.47.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.46.0 - the suite answers from the repository

- **The validation suite resolves `openspec` from the package's own installed dependencies before `PATH`** (closes issue #105). `@fission-ai/openspec` is a declared dependency and lands at `node_modules/.bin/openspec`; npm scripts see that directory, and a Python subprocess started by `node scripts/run_python.js` does not. So on a checkout that had installed everything it declares, `--all` reported `validation --all failed for: compact-task-authoring` while the schema that scenario said it could not resolve resolved perfectly through `node_modules/.bin/openspec schema which`. The declared dependency now wins over `PATH`, because it is the version this repository is tested against and a global install that happens to be on `PATH` is a different version answering for it. Verified as the issue's own command: with no `openspec` anywhere on `PATH`, `--all` now reports 153 scenarios passing, where 5.45.0 reports the failure. (keel-validation-runner)
- **A probe that cannot find its CLI no longer reports that as a failure of the thing it was probing.** `compact-task-authoring` guarded two distinct facts behind `if which is None or which.returncode != 0`, so "the tool was never found" and "the tool ran and refused" printed the same sentence — and the reader was sent to a schema with nothing wrong with it. Split: an unresolvable CLI reports the skip contract with exit `3` and names the locations searched, and a CLI that ran and refused fails and prints what it said. The two skip messages that named `PATH` as the only place the CLI could have been now name the search order. `assertion-shape-count` bounds this shape across the suite but counts assertion sites rather than scenario control flow, which is why this one had to be found by hitting it.
- **What the published package contains is decided by the repository, not by the machine that packs it** (closes issue #110). `files` names `scripts/`, and declaring a `files` array means the repository's ignore file stops filtering inside it, while `__pycache__` is not on npm's default exclusion list. One commit packed 41 files on a clean checkout and 42 after anyone had run the Python in `scripts/`. The published 5.44.0 was the 41-file build and every file in it matches `main` byte for byte — but which build got published was decided by the publisher's working tree. **Issue #110's own suggested repair does not work**: measured here, a root `.npmignore` carrying `__pycache__/` and `*.pyc` is not consulted for a directory named by `files` and still packs 42 — the arrangement that reads as correct does nothing. The exclusion is therefore written as negated `files` entries, which sit beside the inventory they qualify and cover every included directory rather than one. A new capability, `keel-release-artifact`, states the rule, and a new scenario reproduces the residue and then asserts that every packed file is tracked by Git — the requirement stated directly, rather than a recomputed expected list that would have to reimplement npm's inclusion rules. (keel-release-artifact)
- No production code changed. `bin/`, `src/core/`, and the shipped assets are untouched; what moved is how the suite finds its own dependency, what two diagnostics say, and which files the packer includes.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.46.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.45.0 - a refusal names the cause

- **A file at the repository root is nameable as a `Durable owner:` and as `Resolved here:` evidence** (closes issue #107). `declaredPath()` located a path by finding a run of non-whitespace *containing a path separator*, and a root file has none — so `Durable owner: AGENTS.md` was refused with `it names neither a check nor a path`, for a path whose file exists. Nine files sit at this repository's root today, `AGENTS.md`, `CLAUDE.md`, `README.md`, `LICENSE`, and `package.json` among them, and every one is a legitimate owner; the way past it was `./AGENTS.md`, a concession to the extractor rather than a path anyone meant. Reproduced while completing 5.43.0's own release task. The separator form is tried first and is unchanged, so nothing that resolved before resolves differently, and the trailing-punctuation trim runs before the new shape is judged so a root file ending a sentence is still a root file. **The boundary is the half worth reading**: a value with neither a separator nor a filename shape stays `unrecognized`, because `Durable owner: pending` reported as a file that does not exist would send the author to create one; and the extension must begin with a letter, which is what keeps a version string like `5.44.0` from reading as a file named `44`. Existence still decides, and where a reader names a missing path — `## Invalidates` and `## Expectation Coverage` — it names a separator-free name the same way. `Findings` reports one owner refusal for every unusable owner, as it always has. (keel-core-gates)
- **An `## Invalidates` quoted phrase may wrap across the entry's lines** (closes issue #108). The check was `/"[^"\n]{3,}"/`, so a quotation running past the end of a line was reported as `names where to look but not what to look for` — when it had named exactly that, and the only repair was to reflow the text. Five entries across three changes hit this in one session. The corpus looked clean for a misleading reason: **42 of this repository's 194 archived entries span more than one line and not one carries a wrapped quotation**, because the gate refused every one that did — the shape is absent as a workaround, not as a fact about how authors write. `Findings` in the same file was already read as wrapping. The entry's bounds are the section parser's, so a quotation cannot reach past its own entry; the new scenario asserts that from the other side, with a wrapped I1 above an unquoted I2 and the refusal naming I2 alone. An entry carrying no quotation anywhere is still refused. (keel-expectation-slice-evidence-gates)
- Both changes are loosening, each in the one place it was refusing correct work, and both are bounded by an assertion on what still fails. Two new scenarios drive the real CLI; `durable-owner-vocabulary`, `an-owner-outlives-the-change`, and `task-start-invalidation` all pass unchanged, so no verdict that was right became wrong.
- `assertion-shape-count` refused this change's own first draft of a scenario for guarding two distinct failures behind one condition, at 81 sites against a recorded bound of 80. The condition was split rather than the bound raised, which is what that check exists to prevent.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.45.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.44.0 - the spec names the managed set

- **`keel-openspec-surface-overlay`'s specification says which actions it covers, and a check keeps it saying so** (closes issue #86). `bin/keel.js` has managed four actions — `propose`, `apply`, `archive`, `sync` — for some time, but `propose` and `sync` arrived as *new requirements appended to the same file* rather than as edits to the statement that says what the set is. So the file disagreed with itself: the summary at the top named two actions and the requirements below it covered four. Measured across `openspec/specs/` against 5.43.0: 9 statements name a proper subset, all in that one file — the `## Purpose`, the opening requirement's name and body, its three per-target scenarios, and the two install/refresh scenarios that say `apply/archive/sync` about behavior covering `propose` as well. Issue #86 reports the first of the nine. All nine now name the managed set, and the per-target scenarios enumerate the actual surfaces per target, including OpenCode receiving no authoring overlay. (keel-openspec-surface-overlay)
- **Why the Purpose line survived issue #79's sweep, stated rather than left as a puzzle.** OpenSpec's delta format has operations for Requirements only — `ADDED`, `MODIFIED`, `REMOVED`, `RENAMED` — confirmed against openspec 1.6.0's own change parser. A capability's `## Purpose` is written once when the spec is created and edited directly afterwards; OpenSpec's generated placeholder says as much ("Update Purpose after archive"). No change was ever going to route that line through a review, which makes it the location most likely to drift and least likely to be noticed. The requirement now records that, and the Purpose is the first thing the new check reads.
- **The check is two named locations, not a scan, and that is the point.** Three published statements name a proper subset of the managed set and are correct: `apply/archive/sync` in `keel-target-surface-diagnostics` is `overlayActionLabel()`'s output, which excludes the authoring action deliberately because that line counts state-changing command surfaces; `sync/archive decisions` names what the current agent owns rather than what Keel overlays; and `authoring/apply/archive/sync` names all four with `propose` spelled as authoring. A check that read the file for action words would refuse all three. The new `the-spec-names-the-managed-set` scenario instead parses `OPENSPEC_OVERLAY_ACTIONS` out of `bin/keel.js` — no literal of its own, the same rule the runtime summaries already follow — asserts the two locations, and asserts those three spellings stay accepted. It fails on five constructed drifted copies, and reports an absent requirement heading as an absent location rather than as a missing action name.
- This extends the existing "Every overlay summary names the managed action set" requirement, which made the runtime summaries derived and drift-checked in 5.30.0 and left the specification's own statement of the set out of that rule.
- No production code changed. `bin/keel.js` is read, not written: the managed set was already derived there, and this release makes the prose agree with it rather than moving the authority.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.44.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.43.0 - an owner outlives the change

- **A `Durable owner:` or `Resolved here:` naming a path inside the change's own directory is refused** (closes issue #100). The existence check is the one real guarantee these forms carry, and for this class of path it expires by construction: archiving moves `openspec/changes/<name>/` under `openspec/changes/archive/`, so the pointer is true when the gate reads it and false one workflow step later. Measured across this repository's 35 archived changes: 10 declarations name a path inside a live change directory — 8 `Durable owner:` and 2 `Resolved here:` — **all 10 are dead, and all 10 point at the change that wrote them**. The field report measured the same shape independently in a consuming repository: 36 such pointers, 35 dead, the survivor being the one change still in flight. A pointer that must break is worse than none, because the Review reads as closed while the trail ends halfway. The refusal names the cause — the directory moves when the change is archived — rather than reporting a spelling problem the author does not have, and it reaches all four readers that resolve one: Review `Findings`, `Resolved here:` evidence, `## Invalidates`, and `## Expectation Coverage`. This is the second entry on the line `keel/HANDOFF.md` already sat on: existence is necessary, not sufficient. (keel-expectation-slice-evidence-gates)
- **A path inside a *different* live change directory is unchanged and still accepted.** The resident protocol names a new OpenSpec change as a legitimate owner of deferred work, and zero measured pointers have that shape — refusing it would have traded a real defect for an invented one. The rule is stated on the directory the workflow is about to move, not on change directories in general.
- **Every refusal that lists the accepted owner forms now says what each one is worth**: a repo-relative path is checked for existence at the moment it is cited and is not re-checked afterwards, and a tracker reference is accepted on its shape because a gate runs offline and never fetches one. Issue #100's second half is that the tracker branch is never validated; that stays true and stays deliberate, because a gate that reached the network would lose the local, offline, deterministic property its verdict rests on. What changes is that the author is no longer left to infer a check ran that did not. `keel-review-checklist` still carries the semantic half — a cited URL must already carry the content it claims to hold — where a model can judge it.
- **Not changed: archived pointers already written.** They are a record of what was written, and editing them to stay true would falsify the record. The gates refuse an archived change rather than recompiling one, so no existing declaration in this repository is retroactively refused. Reporting them through `keel --doctor` is issue #100's direction 2 and a separate change.
- Two pre-existing scenarios demonstrated an accepted owner with a path inside the fixture's own change and were repaired rather than deleted, each keeping the assertion it existed for: `durable-owner-vocabulary`'s change-artifact form now names another live change, and `review-entry-extent`'s wrapped-Findings owner names the repository ledger. One new scenario, `an-owner-outlives-the-change`, drives `task-start`, `task-complete`, and `change-close` through the real CLI and asserts the refusal text rather than only the verdict.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.43.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.42.0 - quoted text is not a claim

- **`keel --check` no longer reads a `tasks.md` line's quoted spans** (closes issue #65 items 2 and 4, owner-decided 2026-09-05). Evidence prose quotes what it is evidence of — the command that ran, the output it printed, the branch base an `M<n>.red` ran against, the name of the requirement under change — and every one of those carries exactly the words the recorded-state rules refuse. Measured across this repository's 35 archived `tasks.md` (8,169 lines, against 5.41.0): the rules fire on 91 lines, and 21 of those matches sit entirely inside an inline code span or a quotation span, among them a Scope check recording that it ran `` `git status --short` `` and an `M1.red` naming the branch base `` `68e4fd2` `` it failed against. 70 lines stay refused. `withoutInlineCode()` in `src/core/task-contract.js` settled this shape for the field reader when it shipped; this reader never had it. The removed spans are inline code, a fenced block, and `"…"`/`“…”`/`「…」`/`《…》` — not the ASCII single quote, which is an apostrophe far more often than a quotation mark and would silence the remainder of any line carrying a contraction. Text outside the spans is still read, asserted from both sides: a line quoting an identifier and recording `uncommitted` outside the quotes is still refused and still names its line. Fenced blocks are included on the same argument although the corpus holds zero instances of one, because accepting a one-backtick span and refusing a three-backtick fence would put the code at odds with the rule it states. (keel-stateless-continuity)
- **The `已提交` family refuses a line only when a Git word shares it** (closes issue #103, owner-decided 2026-09-05). `TASKS_COMMIT_STATUS_PATTERNS[2]` matched `已提交`/`未提交`/`待提交`/`尚未提交` as bare words, requiring no Git identifier and no Git context, and 提交 is an ordinary transitive verb — 提交资料, 提交审核, 提交申请. The reported line records that a user submitted merchant paperwork to a third-party review queue and was refused as recorded commit state, while the same fact written in English (`has submitted the paperwork`) passed untouched: the check's verdict depended on which language the author wrote in. The family now needs a word naming Git or a Git object on the same line (`git`, `commit`, `master`, `main`, `HEAD`, `branch`, `PR`, `merge`, 分支, 仓库, 代码库, 代码, 合入, 工作区, 暂存). The 合入 family keeps matching bare — it names the Git act and has no ordinary-prose reading — and the Chinese words keep supplying context to a hash-shaped token unchanged, which is what their missing word boundary was always for. This supersedes 5.29.0's "The Chinese context words carry no boundary, and must not": the boundary reasoning stays true for the hash-context rule and stops carrying the wording rule. The cost is stated rather than left to be found: a recorded commit state phrased with no Git noun — `该任务尚未提交，等待评审` — now passes, and that false negative is owned by issue #103. (keel-stateless-continuity)
- **Not changed: the failure level.** Issue #65 item 3 asked for these refusals to degrade to warnings. Declined by the owner on 2026-09-05: making every true positive quieter is the worse trade once the false positives are gone, so a real match still makes `keel --check` report `keel state: failed`.
- Three pre-existing scenarios asserted the removed behavior and were repaired rather than deleted, each keeping the assertion it existed for: `a-context-word-is-a-word`'s three bare Chinese fixtures now carry a hash-shaped token and no other context word, which is what the missing boundary actually buys; `decimal-runs-are-not-hash-shaped`'s wording-only fixture names 分支; and `a-covers-citation-is-not-a-record`'s field-boundary fixture uses 已合入. Two new scenarios, `a-quoted-span-is-not-a-claim` and `a-submission-is-not-a-commit`, drive `keel --check` through the real CLI against an installed fixture repository.
- Issue #49 was confirmed already fixed in the current tree and closed with evidence rather than reopened: its three reports were covered by 5.34.0, 5.38.0, and 5.40.0.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.42.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.41.0 - authorize continuation between tasks

- **`continuation` joins the standing-authorization vocabulary as the fifth name** (closes issue #94, owner-decided 2026-08-17: candidate ② of the three the issue posed). The protocol's "one task, then stop" boundary folded two different stops into one: stops at real decisions — a blocker, fingerprint drift, an out-of-scope need, a material alignment escalation, an unresolved `Q<n>` — each with its own independent trigger, and the stop at a task boundary inside a change whose `tasks.md` the owner already approved, which re-asked for an approval already given and had no durable place to record the answer (the conversational grant is exactly the channel issue #34 catalogued as not surviving a context reset). Declared in `authorize:`, `continuation` covers exactly the boundary between a durably complete task and the next unchecked task of the same change, in the approved `tasks.md` order, and nothing else: each next task still starts through `keel gate task-start` with its own recorded fingerprint, every gate, evidence requirement, semantic Review, and the write guard run unchanged, no repository action rides along (`commit`, `push`, `release`, `archive` each still require their own name), and nothing schedules — proven inert against a silent twin repository on gate results and continuity selection. One production edit (`STANDING_AUTHORIZATION_ACTIONS` in `src/core/config.js`); every consumer — doctor rows, unknown-entry message, `keel context` warnings, capsule inheritance — reads the constant. The goal skill's stop rule, `README.md`, `keel/config.yaml`'s comment, and `AGENTS.md`'s Execution boundary now name the word and its bounds. On an older Keel the entry is unrecognized and the whole declaration authorizes nothing until corrected — fail-closed, never a silent grant. This repository's own `authorize:` list is unchanged; declaring the word here is a separate owner decision. Settles the C-class row issue #94 found missing from issue #34's closing settlement: C-class task-boundary stops are now closable by declaration, while every other stop class keeps its trigger. (keel-standing-authorization, keel-single-task-goal-execution)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.41.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.40.0 - covers accepts what authors write

- **`criticalAuthority()` now resolves a `design.md` critical-statement line in the shapes authors actually write** (closes issue #49 Section 1, owner-decided 2026-08-17): an optional CommonMark list bullet (`-`, `*`, or `+`), the identifier bare or wrapped in balanced `**`, then the dash and statement — so `- D2 — …`, `**D2** — …`, and `- **D2** — …` all resolve where 5.38.0–5.39.0 refused them as `Unparsed` and earlier releases as `Missing`. Measured across the 62 archived design.md files of this repository: 3 used the bare shape the parser required, 45 wrote `**D<n>**`, 15 wrote `- D<n> —`; Keel's own shipped design template teaches the bulleted shape. A reference matching more than one line — in any mix of shapes — still fails as duplicated, and the `Unparsed` message (still fired by headings, colons, and mid-line mentions) now names the accepted shapes. This supersedes the 5.38.0 entry's description of bullet/bold wrapping as mis-shaped. (keel-expectation-slice-evidence-gates)
- **A Covers entry that opens with a critical-statement identifier followed by a dash (`D2 — annotation`) now resolves as that critical statement instead of silently degrading to an unlinked `legacy-task-reference`** (the fail-open half of issue #49 Section 1). Reproduced against 5.39.0: such an entry passed `keel gate task-start` with zero problems even when the identifier appeared nowhere in `design.md` — the link check looked like it ran and was skipped. The identifier now resolves (the annotation stays annotation; `design.md` owns the statement text) and a missing identifier fails as `Missing`. The boundary is whitespace or an em dash after the identifier, so free text like `D2-compatible` and colon-form entries (`E1: text`) stay free-text references. Stricter in effect: entries that previously passed unchecked are now checked. (keel-task-capsule)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.40.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.39.0 - a regression the change owns

- **A `(regression)`-tagged `M<n>` check's bare Evidence may now read `deferred to C<n>`, pointing at a check declared once for the whole change instead of run once per task** (closes issue #95). Reproduced against 5.38.0: `completionChecks()` validated a `(regression)`-tagged check's bare Evidence with nothing but `isConcrete()`, so any change-wide check an author wanted to amortize across several tasks had no place to live — repeat it on every task, attach it only to the last one and leave the earlier ones with no safety net, or drop it. `tasks.md` gains two optional, change-level sections: `## Change Verify` (`Strategy:` plus one `C<n>: <check>` line per check) and `## Change Evidence` (one `C<n>: <result>` line per declared check). Neither is required unless some task's Evidence defers to a `C<n>`. `keel gate task-complete` requires the reference to resolve; `keel gate change-close` requires every declared `C<n>` to carry concrete `## Change Evidence`. A non-`(regression)` check may not defer. No change to `src/core/task-contract.js`'s compiled capsule or fingerprint — the deferral lives entirely in Evidence. (keel-core-gates)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.39.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.38.0 - unparsed is not missing

- **A Covers reference to a `D<n>`/`F<n>`/`A<n>`/`Q<n>` critical statement that is present in `design.md` but not in the required line shape (for example wrapped in bullet or bold markup) now reports `Unparsed Covers critical statement: <ref>.`, naming the required shape, instead of the misleading `Missing Covers critical statement: <ref>.`** (closes issue #49 item 1). Reproduced directly against 5.37.0: a `design.md` line `- **D2** — Keep one shared parser.` referenced from tasks.md as `D2` failed `keel gate task-start` with `Missing`, sending the author to write a statement that already existed instead of to the one-line shape fix that resolves it. `criticalAuthority()`'s zero-match branch now runs a whole-word check before falling back to `Missing`; an identifier textually absent from `design.md` is unaffected. Issue #49's other two sub-issues (Review Findings wording, Evidence raw-HTML placeholder detection) were confirmed already fixed in the current tree and are untouched by this release. (keel-expectation-slice-evidence-gates)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.38.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.37.0 - shorter guard warnings

- `keel guard status`/`clear`/`start` disclaimers get shorter (closes issue #92 item 1): the two standing warnings `guardResult` attaches to every guard result carried ~300 chars of boilerplate on every call. The owner authorized shortening the wording while keeping `openspec/specs/keel-touch-write-guard/spec.md:89`'s MUST satisfied — the disclaimer stays in the default output; nothing moved to `--verbose` or became first-call-only. Measured on a fresh directory with no manifest: `keel guard status` drops from 398 to 334 chars, `keel guard clear` from 397 to 333, while every idea the pre-existing `guard-status-is-not-enforcement` scenario checks for (disposable/not-durable-authority, selection independence, manifest-only status, runtime-hook/cannot-observe, not-evidence-of-a-checked-write) still holds, verified by a new `guard-warnings-are-concise` scenario. `#92` item 2 (the `keel-align-expectations` injection-surface restructuring) remains undecided — the owner did not authorize it as Full-mode work in the same decision. (keel-touch-write-guard)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.37.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.36.0 - a value is not a name

`#93` measured that `keel/config.yaml`'s `authorize:` vocabulary (`commit`, `push`, `release`, `archive`) does not include `sync`, while `keel gate change-close --action sync|archive` accepts `sync` as a value beside `archive`. A reader who copies from `--help` reasonably copies both into `authorize:`, and the declaration then fails closed exactly as designed — except the failure was reported only by `keel --doctor`, an explicitly-invoked diagnostic; `keel context`, the command a session runs first per `AGENTS.md`, said nothing about it. The issue's own repro shows the same broken declaration sitting uncaught for eight days.

`#93` named three candidate directions and took no position among them. Widening `authorize:` to accept `sync` was not this release's decision to make: this repository's own `sync-surface-overlay` scenario (`#54`, M4) already asserts that `keel/config.yaml` never adds `sync` to its own `authorize:` list, reasoning that naming the gate that governs an action and deciding whether a repository may authorize it once are separate. `authorize:`'s accepted vocabulary is unchanged by this release.

- **The `authorize:` unrecognized-action message, printed by `keel --doctor`, now names the confusion specifically when `sync` is among the unrecognized entries** — it states that `sync` is a `change-close --action` value, not an `authorize:` name, and points at `archive` as the name to declare instead. An unrelated typo (for example `deploy`) is unaffected; the message gains no sentence it does not already carry.
- **`keel context` now reports a broken `authorize:` declaration as a `Warning:` line**, carrying the same message `--doctor` already prints. Previously `keel context`'s `warnings` said nothing about this declaration at all, so learning it was dead required a separate, explicitly-invoked `--doctor` call. `status` and `nextAction` are unaffected by the warning.
- `src/core/config.js`'s `readStandingAuthorization` now computes this message once (a new `message` field, null when the declaration is clean) and both `bin/keel.js` and `src/core/context.js` read it, so the two surfaces cannot re-diverge the way they already had for this exact declaration.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.36.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.35.0 - a hash decides what changed

`#72` measured that `keel gate task-complete`'s default (no `--base`) dirty-path attribution subtracted a path from attribution the moment it was dirty when the task started, regardless of what happened to it afterwards. Two tasks of one change, each declaring one file in its own Touch, walked in this repository's normal order — no commit between tasks — and the second task's undeclared write to the first task's already-dirty output passed `task-complete` and `change-close --action archive` with zero problems and zero warnings. The issue measured this as the common case, not the edge case: 81% of this repository's 44 archived changes carry two or more tasks, and 70% of tasks are not their change's first, so most tasks begin with a tree a prior task's legitimate output already left dirty — and every one of those paths was, until this release, a no-further-checks zone for every task that followed.

Three directions were measured on the issue (2026-08-03). 乙 (commit after every task) was excluded because it collides with `repo-action` being the only mode allowed to commit — a protocol change, not a gate fix. 丙 (exempt only the union of prior tasks' own declared Touch) was the owner's first decision (2026-08-04), but an unattended run's own measurement (2026-08-04) showed replaying it against this repository's 44 archived changes fires 458 times across 87% of non-first tasks without ever catching the reproduced defect, with at least one of those 458 already proven a false positive by its own task's Review. The owner then picked **甲** over 丙 (2026-08-05, dasauto#18): record a content signature per dirty path at task start, and attribute a path only when its content no longer matches that signature at completion.

- **`keel gate task-start` records each dirty path's content signature (a sha256, or an explicit absent marker) alongside its name in `keel/guard.json`**, taken at the same moment and by the same worktree read the completion gate already used for the bare path list.
- **`keel gate task-complete`'s default comparison now exempts a dirty-at-start path only while its content still matches the signature recorded then.** A path whose content changed since task start is attributed as outside Touch even though it was already dirty when the task began — the defect `#72` reproduces. A path left untouched since task start stays exempt exactly as before; this is not a reopening of the false-positive class 5.16.0 removed.
- `--base`-driven comparison, the completed-sibling exclusion, the guard-manifest and change-directory exemptions, and every other `outside-touch` behavior are unchanged — this release touches only the no-`--base`, has-a-record branch of `scopeEvidence`. `change-close` performs no dirty-path comparison of its own (unchanged, and out of this release's scope: adding one would be a separate, un-owner-authorized decision), and the write guard (PreToolUse hook) still denies purely by Touch membership and never reads the recorded set — its blindness to shell-issued writes remains a separate, already-shipped concern (5.15.0/5.16.0).
- `openspec/specs/keel-core-gates/spec.md`'s "Dirty-worktree attribution is conservative" requirement and `openspec/specs/keel-touch-write-guard/spec.md`'s "The manifest records what was dirty when the task started" requirement are updated to state the conditional exemption and the content-signature record; the former's "Keel stores no baseline" scenario is narrowed to name the one scoped hash set this release adds, since it previously claimed no hash set is ever persisted.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.35.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.34.0 - the instruction leads the menu

`#49` (section 2) measured that the `finding-owner` diagnostic — produced by `keel gate task-complete` when a Review `Findings` value carries no recognized disposition — stated its one actionable instruction ("Name a path after `Durable owner:` so it reads as the owner rather than a file the finding mentions") as its *last* sentence, after a three-way enumeration of the accepted forms (`Resolved here:`, `Durable owner:`, `Discard reason:`/`Discard rationale:`). An author who forgot to name a path — the reported failure mode — read the enumeration first and the instruction last, when the instruction was the only sentence that said what to do. Confirmed still current at 5.33.0 before this release.

Two prior unattended runs on this issue (2026-08-02, 2026-08-04) each independently declined to move it — not because moving it is a material decision, but because both were mid-diff on an unrelated behavior fix and judged that editing this string in the same diff would mix a message edit with a behavior change. This release is the isolated diff those runs deferred: no other message, no accepted or refused verdict, and no code path changed.

- **The `finding-owner` message states its actionable instruction immediately after its opening sentence, before enumerating the three disposition forms**, instead of after them. Every word of the message is unchanged; only its position moved.
- `openspec/specs/keel-core-gates/spec.md`'s "A finding resolved in its own task is recorded as resolved" Requirement gains a sentence pinning the order, and a new Scenario proving it, alongside its three unchanged existing Scenarios.
- The `core-gates` validation scenario gains three single-cause order assertions on the `finding_owner_message` capture it already built, plus an update to a pre-existing pinned-literal fixture (`review-entry-extent`'s unwrapped-message check) that quoted the sentence's old trailing position.
- `#49` section 1 (bare `D<n>` Covers references reported `Missing` when present but unparsed) is a separate, unresolved material decision escalated twice to the owner and is untouched by this release.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.34.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.33.0 - a rejection is a line, not a write

`#70` measured that "a gate never false-stops" has no ongoing check: the archive under `openspec/changes/archive/` is filtered by the very gates it would need to audit, so it only ever holds what passed. A false stop today leaves no trace — the author is refused, assumes the refusal is correct, edits the contract into the shape the gate accepts, and the archived artifact is the edited version, indistinguishable from one that was never rejected. An unattended run has no one to notice this happening.

Three directions were measured on the issue: comparing rejected-and-resubmitted contract text mechanically, making "I think the gate is wrong" a cheap recordable act, and keeping the rejected shape at archive time. The third's most direct form — the gate itself writing the rejected shape at the moment of refusal — was measured against `keel-core-gates:231`, which is unconditional: every failing or `needs-review` outcome must not write project state. Replaying that write across this repository's own 44 archived changes fired 458 times, because tasks in this repository don't commit between each other, so a path outside a task's own `Touch` already being dirty at its `task-start` is the normal shape of most non-first tasks, not the rare shape that direction needed it to be.

The owner picked recording the rejection in the task's own Evidence (R2) over a gate-side write (R3) on 2026-08-05: the task author records what a gate rejected themselves; the gate adds no write of its own and validates only the entry's shape. This keeps `keel-core-gates:231` intact — recording a rejection is the same trust boundary Review, Findings, and every other author-written Evidence entry already carry, not a new mechanism.

- **A task's `Evidence` gains an optional `Reauthorizations` entry, sibling to `Blocker`.** `Reauthorizations: none` is the default; when a gate rejects a task and the author revises and resubmits, the author records what was rejected and what changed as free text under the label. `task-complete` validates only the entry's shape — absent, `none`, or `pending` need no entry; any other content must carry no unfilled `<slot>`/`TODO`/`TBD`/`placeholder` token — and never judges whether a rejection factually occurred or requires the entry's presence or count to match anything else.
- **Presence does not block completion, unlike `Blocker`.** A concrete `Reauthorizations` entry is a log, not a stop condition: a task that recorded real rejections and resolved them still completes. Proven able to fail rather than assumed — a concrete `Blocker` on the same fixture does fail completion, so the comparison is not vacuous.
- **The entry reuses `reviewValue()`'s existing sibling-bound extent** (5.28.0, "a review field is what the author wrote"), so a `Reauthorizations` block spanning several lines is read whole, including an unfilled token left on a continuation line rather than the label line itself.
- Both `tasks.md` templates gain `- Reauthorizations: none` after `- Blocker: none`, with no effect on `task-start` — the field is not part of the compiled capsule, only of completion's shape check.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.33.0; the OpenSpec dependency pin stays `^1.4.1`.
- No change to `field()`, `fieldValues()`, `parseTasks()`, `reviewValue()` itself, or any of the four existing Review entries. No change to what `task-start`, `Blocker`, or any existing Evidence field accepts, and no new project write on any gate outcome. Validator at 139 registered scenarios, one added (`reauthorizations-shape`).

## 5.32.0 - a pointer replaces a duplicate

`#55` measured the `keel-align-expectations` skill's injection footprint and found its `## Unattended runs` section (1,581 characters, 19% of the skill) is a near-verbatim second copy of `AGENTS.md`'s own `## Unattended runs` section (1,457 characters), read twice per session in any repository that has both files. Owner decision (2026-08-05, `dasauto#18`): leave a one-line pointer instead of keeping the skill fully self-contained.

- **The skill's `## Unattended runs` section is now a pointer, not a restatement.** Both the canonical skill (`src/skills/keel-align-expectations/SKILL.md`) and its plugin-distributed copy shrink from 8,364 to 7,152 characters, staying byte-identical. `AGENTS.md`'s own section is unchanged — it is the surface the pointer names, and nothing about its content or loading behavior moves. (keel-unattended-triage, #55)
- **Two deterministic validators pinned the duplication and are now updated, not removed.** `validate_unattended_boundary_scenario` and the M5 block inside `validate_triage_admits_from_the_repository_scenario` required five boundary phrases and the issue-number phrase inside both skill copies as well as `AGENTS.md`. Both still require the full phrase sets against `AGENTS.md`, unchanged; the skill copies are now checked for a pointer marker (`states no separate copy`) instead.
- **Two new scenarios record that a secondary surface may point instead of repeat.** `keel-unattended-triage`'s "A repository declares which work may start without asking" and "An unattended run may open a pull request and may not merge" requirements each gain a "A secondary surface points instead of repeating" scenario, naming the skill as the example and requiring the protocol's own statement to remain complete.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.32.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. No change to `AGENTS.md`'s content, admission/gate/write-guard behavior, or any code path that reads the skill at runtime — a documentation-surface consolidation. Validator at **138 registered scenarios**, none added: the two updated functions are existing scenarios with relaxed requirements on two files, not new checks.

## 5.31.0 - a third action joined the code, not the prose

`#75` fixed the last literal copy of `apply/archive` in code: `refreshOpenSpecSurfaceOverlay`'s summary line now reads `overlayActionLabel()`, which has named `apply/archive/sync` since `sync` joined the managed set in 5.22.0. Published spec prose was never revisited. `#79` grepped `openspec/specs/` and found nine lines still saying `apply/archive`.

- **Seven of the nine lines now name `sync` alongside `apply` and `archive`**, checked against the code each line describes rather than assumed from the grep: the "Keel refreshes existing overlays idempotently" requirement (`refreshOpenSpecSurfaceOverlay` iterates every managed action uniformly), "Thin CLI owns OpenSpec initialization and overlays only" (already separated `authoring` from the action group, so the action group was extended rather than a new phrasing invented), and "Missing Keel overlays are visible" (doctor's own status line already reads `Keel apply/archive/sync overlay`). (keel-openspec-surface-overlay, keel-target-surface-diagnostics, closes #79)
- **One line was deliberately left unchanged.** `keel-openspec-surface-overlay/spec.md`'s "Keel overlays apply and archive surfaces" requirement tests only apply and archive surfaces, on all three targets, never sync — a separate requirement, "The sync surface carries the overlay that governs it," covers sync on its own terms and names `propose, apply, and archive` as the pre-existing group it is projected onto. The two requirements are deliberately layered, not one drifting description of a single set; rewording the first would have duplicated the second's scenarios.
- **One line is out of this change's reach.** The file's Purpose statement has the same drift, but OpenSpec's delta format has no `Purpose` operation — only `ADDED`/`MODIFIED`/`REMOVED`/`RENAMED Requirements`. The merge logic's only `Purpose` handling writes a `TBD` placeholder when a capability is created; an existing spec's Purpose is never touched by sync or archive. Fixing it would mean hand-editing the published store outside the archive/sync flow every other published-spec write in this repository's history has gone through. Filed as #86 rather than done here.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.31.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. No code change — `overlayActionLabel()`, `openspecOverlaySurfacesForTarget`, and `refreshOpenSpecSurfaceOverlay` are unchanged; this aligns spec prose to behavior they already have. Validator at **138 registered scenarios**, none added: this change is prose-only.

## 5.30.0 - a command exists whether or not the help text says so

`keel --help`'s `Usage:` block lists every top-level command the CLI dispatcher recognizes except one. `triage` has been recognized since 5.7.0, gained a second flag in 5.24.0 (`--issue`, beside `--labels`), and is documented in `README.md`'s `## Commands` block — the one place, and not the one reachable from the terminal. Found while implementing #62 and filed rather than folded in, since a missing help line and where an admission decision is recorded are different defects on the same surface. Reported as #77.

- **`keel --help` now lists `keel triage [repo] [--labels <l1,l2>] [--issue <n>] [--json]`**, in the position `README.md` already uses, plus a matching `Examples:` entry. (keel-unattended-triage, closes #77)
- **Confirmed by grep, not assumed: `triage` was the only gap.** Of the eight dispatcher-recognized top-level commands (`context`, `capabilities`, `project`, `gate`, `guard`, `lenses`, `triage`, `openspec`), the other seven were already listed. This was one missing line, not a pattern needing a general mechanism — so the fix is a literal, matching how every other `HELP` line is written, rather than a new derivation.
- **The `cli` scenario now asserts the line and each flag as three separate conditions** (line present, `--labels` present, `--issue` present), so a future regression names which one broke instead of one message covering all three. Splitting that check itself moved `assertion-shape-count`'s measured count from 75 to 76 sites at first — the initial version was one `if` guarding all three behind a single message — and splitting it into three single-cause `if` statements brought the count back to the recorded 75.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.30.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. No change to `keel triage`'s flags, behavior, admission logic, or exit codes — discoverability only. Validator at **138 registered scenarios**, none added: this change extended the existing `cli` scenario rather than adding one.

## 5.29.0 - a word inside a word is not the word

`keel --check` scans every active `tasks.md` for state git already owns. Two of its rules read free prose, and both were matching text that was never a claim. `remaining` supplied the context word `main`; `heading` supplied `head`. And a `Covers` entry — a citation whose three segments must resolve to names that exist in a spec — was read as a sentence, so citing `keel-core-gates / Dirty-worktree attribution is conservative` was refused as recording a dirty worktree. Both halves reported as #65, whose material choices the owner decided on 2026-08-04.

- **A context word is now a word.** The ASCII alternatives carry `\b` and their inflected forms: `commits?|committed|committing|master|main|HEAD|hash(es)?`. Across all 53 `tasks.md` in this repository's history, contextual refusals fall from **12 to 8, with none newly refused** — and the four that go are `remaining` twice and `heading` twice, every hex token on them a `sha256:` contract anchor or a recompiled capsule fingerprint, read line by line rather than counted. (keel-stateless-continuity, #65)
- **The stricter boundary was available and was not taken.** `\b(commit|master|main|HEAD|hash)\b` drops the same four false positives, and also drops `committed` and `hashes` — 4 real refusals in the corpus, mostly `Scope check:` prose quoting `git status`. The owner's answer to "is that worth paying" was no, so the inflections are spelled out. This is the trade-off, not an oversight in the pattern.
- **The Chinese context words carry no boundary, and must not.** `\b` is defined between a word and a non-word character, and every character of `提交` is a word character, so `\b提交\b` matches neither `已提交` nor `未提交` — exactly what the wording rule exists for. Adding one there would have disabled the rule silently rather than wrongly, which is the failure no existing fixture would have caught, so it now has its own.
- **A `Covers` citation is not a record of what it cites.** The field is exempt from both prose rules. This half is **wider than #65 reported**: 11 lines across 4 changes in this repository's history are refused this way, 8 of them citing requirements published in `openspec/specs/` today, and the rules have been in the file since the initial commit — so those lines were live `state-error`s for as long as their changes were active. The issue reports one change's three lines, because the workaround (rename the requirement) was cheaper than the report. 5.19.0's own requirement is named "commit **identifier**" for precisely that reason; that constraint is now gone.
- **The exempt region is the field, not the label line.** All 165 `Covers:` labels in the corpus are the block form with citations on the lines below, so a label-only exemption would have changed nothing. The bound is `parseTasks()`'s own — a two-space `- Name:` line, holding every line until the next one — copied from `src/core/task-contract.js` so the exempt set is exactly the lines the contract compiler reads as citations, and a line cannot be a citation for one tool and prose for the other.
- **What the exemption costs, stated rather than left to be found.** A genuine commit hash pasted inside a `Covers` entry is no longer refused by this check. It is bounded by `unresolved-covers`, which already refuses any entry that does not resolve to a spec name or a design reference, so the hash would have to be part of a name published in a spec. `Evidence` and `Verify`, where a hash actually gets pasted, are untouched — asserted from the other side, by a fixture whose wording is exempt inside the field and still refused one line later.
- **Two of #65's four items are still the owner's and are not reopened.** Exempting backticked text and downgrading a violation to a warning were declined in 5.19.0's D3, for reasons this change adds no fact to. One measured instance is recorded against the first: authoring this change's own `tasks.md` required rewording it three times to get past the rules being repaired, and the new case is `## Invalidates`, where the protocol asks you to quote the wording that goes stale and the check refuses the quote.
- Version alignment: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.29.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **138 registered scenarios**, two added: `a-context-word-is-a-word` and `a-covers-citation-is-not-a-record`, each pairing every accepted fixture with a refused one in the same repository, because a check that passes on acceptance passes just as well when the rule has stopped running.

## 5.28.0 - a review field is what the author wrote

One release after a change-level section stopped being cut short of what its author wrote, the same defect turns up one level in. A task's Review lives inside `Evidence` as four labelled entries — `Status`, `Acceptance check`, `Scope check`, `Findings` — and `reviewValue()` matched each with a line-anchored regex whose `(.*)` stops at the newline. The continuation lines were already in hand: `parseTasks()` gathers the whole field body and `field()` joins it. This one reader threw the rest away. So a `Findings` recording its `Durable owner:` on the fourth line was refused with the owner present, the path existing, and the form correct — and joining the identical text onto one line, without changing a word, made it pass. Reported as #49's first supplement, where the author records landing in it twice in one session.

- **A Review entry is now the text the author wrote under its label.** It runs from the label line to the next entry at the same or shallower indentation. A finding may wrap across as many lines as it needs and still be read whole. (keel-core-gates, #49)
- **The reported half: a durable owner below the first line is now seen.** The diagnostic made this worse than a plain refusal. It closes with "Name a path after `Durable owner:` so it reads as the owner rather than a file the finding mentions" — a sentence about *notation*, true when a path was written in passing and false here, since the author had named it exactly where the message asks. Faced with a message about wording, an author checks the wording. The cause was that lines two through four were never read.
- **The silent half, which #49 does not report and which is the worse one.** A `Findings` reading `none` on its first line and recording two unowned findings below it produced no problem at all — the check tested `/^none\.?$/i` against the word `none` and never saw the rest. A finding with no owner passed the gate whose subject matter is finding ownership. That is why the widened read covers all four entries rather than only the one the issue names.
- **Widening the read stops at the sibling entry.** Without that bound `Findings` — always the last of the four — would run to the end of `Evidence` and read `- Blocker:` as its own text, trading a fail-closed defect for a fail-open one. A deeper-indented `- ` line is a continuation, which is what keeps a `Findings` written as a sub-list one entry.
- **`Status` is the one place the wider read newly refuses rather than newly accepts.** A wrapped `Status: pass` is now judged on its whole text and reported as outside the accepted vocabulary. That is the right answer for a vocabulary field — text under `Status` is text about the status, and discarding it silently is the defect being removed — but it is the direction nobody asked for, so it is named here rather than left to be discovered. Exempting `Findings` alone would have put a per-field special case where one reader belongs, and left three entries judging text they had not read.
- **Nothing about what is accepted moved.** Every disposition marker, owner form, `Status` token, concreteness rule, diagnostic code, and message string is what it was; the only verdicts that change are those turning on text the gate previously discarded. Measured against the whole history: of **640 Review entries** across every change under `openspec/changes`, **zero** wrap, so no archived verdict moves.
- **`Verify`'s own line-wise splitting was deliberately left alone.** A continuation line under `- M1: …` is still refused as `invalid-command-label` — #49's second supplement, reproduced at 5.27.0 and untouched here. `Verify`, `Covers`, and `Touch` read entry *lists*, where one line per entry is the meaning rather than an accident, and `Touch` is compiled by the write guard. That is a separate reader and a separate change.
- **The sibling bound is asserted by mutation rather than assumed**, since it passes before and after. The first mutation — dropping the break entirely — turned the *wrong* cell red: `Status` then swallowed the other three entries and the Review failed before the Findings check was reached. Narrowing it to invert the comparison struck the intended cell. A mutation that goes red is not automatically the mutation you meant.
- Version alignment: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.28.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency, no gate, timing, or ordering change, and no schema change. Validator at **136 registered scenarios**, one added: `review-entry-extent`.

## 5.27.0 - the other surface that answers the same question

5.12.0 taught the write guard to separate a manifest whose change directory is *gone* — a fact — from one whose task id it merely cannot find in a live `tasks.md` — a parse miss it must not guess about. That repair landed in the PreToolUse hook and stopped there. `keel guard status` answers the same question about the same manifest and had one branch for both states, so it printed byte-identical output for two states needing opposite actions, and for the archived one every word of its advice was unusable: it said to reauthorize through `keel gate task-start`, which reports a missing tasks file, and `keel guard start`, which reports that the task does not exist. Neither names `keel guard clear`, which is the only thing that resolves it. The state is reachable exactly once per archive — at the first write of the next change — so a session that closes two changes met it twice. Reported as #56, whose first half 5.12.0 closed.

- **`keel guard status` now says which of the two states the manifest is in.** A manifest whose change directory no longer exists is reported as stale, names `openspec/changes/<change>` as the thing that is gone, and names `keel guard clear`. A task id absent from a live `tasks.md` is untouched — same status, same `authority-drift` code, same message, byte for byte. Both surfaces decide it by testing the same object, the change directory, so neither can drift into disagreeing about a state a reader is looking at from both. (keel-touch-write-guard, closes #56)
- **The two states are now separable by a machine, not only by prose.** The archived case carries its own `stale-manifest` problem code, so a `--json` reader tells them apart without matching on message text. This is additive: nothing in the repository reads a guard problem code, and the one thing that reads `guardStatus()` reads its status word, which did not move. `drifted` was never the wrong classification — the manifest really has drifted from the repository. What was missing was which way.
- **Failing closed does not change, deliberately.** The first write after an archive still needs `keel guard clear`, and the published requirement still says so: if archiving a change made its guard expire on its own, `openspec archive` would be a silent off switch. The cost is kept; what changed is that the surface reporting it now names the way out. That trade was the owner's call on the issue, not this change's to make.
- **A third state was found and pinned that the issue does not mention.** A change directory that exists while its `tasks.md` does not is a live change mid-authoring, where reauthorizing after writing the tasks file genuinely *is* the way out — so it keeps the old message. Testing the directory rather than the tasks file is what puts it there, and a scenario cell fails if the two are ever swapped.
- **The unchanged half is asserted by mutation rather than assumed.** The parse-miss cell passes before and after this change, which is also exactly what it does when the mechanism producing it is broken. Two mutations were aimed at it: inverting the directory test turned the archived cell red, and forcing every state down the stale branch left that cell green while turning the parse-miss cell red on the exact comparison it exists for — `Expected ['authority-drift'], got ['stale-manifest']`.
- **Why this surface was skipped is worth recording, because the mechanism will recur.** The design that shipped 5.12.0 recorded, as a verified fact, that `keel guard status` "classifies the same state correctly, reporting `Status: drifted`". That was true of the status *word* and was taken as true of the whole surface; nobody read the sentence underneath it. A measurement of one field stood in for a measurement of the message, and the repair stopped one function short.
- Version alignment: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.27.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency, no gate, timing, or ordering change, and no schema change. No write that was allowed is now denied, and none that was denied is now allowed. Validator at **135 registered scenarios**, one added: `guard-status-stale-manifest`.

## 5.26.0 - a section is what the author wrote

`## Invalidates` and `## Expectation Coverage` were each read by finding the heading and taking everything up to the next `## ` heading. That is the right bound for a document made of headings, and a tasks.md is not one: its dominant structure is a list, and what follows a change-level section is almost always a task. So whenever either section was not the file's last one, it ran over the whole task list and judged what the tasks had declared. Every archived change happens to put both sections in the tail — 49 of 49 — which is why this never surfaced from the archive. The position that avoided it was written down nowhere: not in `AGENTS.md`, not in either template, not in the schema, not in any diagnostic. It was a habit. Reported as #71, found while authoring a fresh change rather than by reading the archive, which can only hold what passed.

- **A change-level section now ends at the next `##` heading or at the next task, whichever comes first.** Its extent is the section the author wrote, wherever in the file it sits. Both readers compute it through one `sectionBody()` rather than through two character-identical copies, and the task half is the task list already parsed for that file — not a second checkbox pattern that would have to keep agreeing with `parseTasks()`. (keel-task-capsule, closes #71)
- **The loud half: an entry that was closed was reported as unclosed.** With `## Expectation Coverage` above the task list, `change-close` refused with `E1 lacks behavior coverage, durable owner, or discard rationale.` for an `E1` closed by `Covered by: 1.1` three lines above. The entries it judged were the `- E1:` lines each task declares under its own `Covers`. Moving the identical section to the tail made the same command pass with no edit to its content — so the diagnostic sent the reader to an entry that had nothing wrong with it, and an unattended run to a repair that was not needed.
- **The quiet half, which #71 does not report and which is the worse one.** The section's `- None.` early return tested the whole swallowed body. A `repo-action` task declares `Touch` as a bare `- none`, so with `## Invalidates` above the task list an `I1` that closed nothing at all returned `pass` from `keel gate task-start` — the entire declaration read as "this change invalidates nothing". The gate whose subject is what a change makes stale was failing open on it. That cell is why both readers were fixed rather than only the one the issue names.
- **Position is now irrelevant rather than required.** #71 offered both endings. Requiring the tail would have refused a layout nothing has ever documented as wrong, would have needed a new diagnostic to say so honestly, and buys nothing — what the checks judge is the section's content. What closes an entry is untouched, every diagnostic code and message is untouched, and the entry patterns are untouched.
- **The heading half was deliberately left alone, and that is the owner's decision.** An earlier attempt unified it with `parseTasks()`'s `/^\s*##\s/` on the reasoning that the two patterns match the same headings. They do not: a tail-position section whose body contains an indented `## …` line truncated there, and an unclosed `- I2:` after that line stopped being reported at all — a new instance of the exact failure class this release removes. The published requirement asks that consumers of *a task's extent* share one boundary, which the task half satisfies literally; a section's own heading bound is not a task's extent.
- **The tail position is asserted rather than argued.** It is the shape all 49 archived changes use and it passes before and after, which is also the shape that passes when the mechanism producing both sides is broken. So the boundary was mutated to end at the first task unconditionally: `section-boundary` went red naming the tail fixture, and the same mutation failed six scenarios across the suite.
- Version alignment: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.26.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency, no gate, timing, or ordering change, and no schema change. Validator at **134 registered scenarios**, one added: `section-boundary`.

## 5.25.0 - the copy nobody was watching

`overlayActionLabel()` was written in 5.20.0 to end a drifting literal: the overlay's action list had been the string `apply/archive`, correct while those were the managed actions and wrong the moment a third joined them. `--doctor` was converted to call it. The summary line at the end of `refreshOpenSpecSurfaceOverlay`, twenty lines below in the same file, was not — so the fix for a drifting literal left a second copy of that literal behind, and the copy it left was the one with no assertion watching it. `sync` joined the managed set in 5.22.0 and did not reach it. Two commands on one repository, back to back, described the same surface list differently: `--init` reported `OpenSpec apply/archive overlay refreshed=8` while `--uninstall` reported `OpenSpec apply/archive/sync overlay removed=8`. Reported as #75, found while implementing #50.

- **The refresh summary derives its action list from the managed set.** `keel --init`, `--install`, and `--check` now report `OpenSpec apply/archive/sync overlay refreshed=N`, the same three actions `--doctor` and `--uninstall` already reported. An action added to `OPENSPEC_OVERLAY_ACTIONS` reaches this line without the line being edited. Nothing else moved: which surfaces are overlaid, the `refreshed=`/`current=`/`missing=` counts, the per-surface dry-run lines, and `overlayActionLabel()`'s deliberate exclusion of `propose` are all unchanged. (keel-openspec-surface-overlay, closes #75)
- **The line now has an assertion, which is the part that outlives the fix.** The defect was never the wrong string — it was a copy nobody was watching, so correcting the string would have been the same defect one action later. `openspec-surface-overlay` now extracts the action label from all three summaries one repository produces and compares them against each other rather than restating the literal a fourth time. The doctor label is already pinned to `apply/archive/sync`, so the next action to join the set needs exactly one literal updated and the other two lines follow or fail here.
- **Absence is checked separately from disagreement, and both were proven red.** A check that passes when two labels *agree* also passes when neither line was found, so agreement alone proves nothing. Three mutations were aimed at the branches: the shipped state produced the disagreement failure, a pattern aimed at a line that does not exist produced `found no refresh overlay summary at all`, and a refresh line interpolating an empty label produced `read an empty action label`. Worth recording because it is not obvious: breaking `overlayActionLabel()` itself never reaches the empty branch — the doctor assertion fires first — so the empty control had to be aimed at the single caller, which is the drift direction it can actually see.
- **The same drift class is still in the published specs, and is filed rather than folded in.** Nine sites across `keel-openspec-surface-overlay` and `keel-target-surface-diagnostics` still say `apply/archive` in requirement prose and scenario wording, spelled three different ways. Spec prose cannot be derived and no assertion can compare it, so it needs an owner rather than a mechanism, and rewriting requirement text is a spec change of its own. Tracked as #79.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.25.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.24.0 - admission is not a field on someone else's report

`triage:` decides which work may start unattended, and the only place that decision could be written was a label on the issue. So the owner's answer to "this may run without me" lived in a field the person who reported the bug can see and edit, in the vocabulary they were asked to file under. In a repository whose issues all come from its owner that costs nothing — and that is the case least in need of curation. In one where other people report and the maintainer fixes, the curation step was required to happen in the wrong place. Reported as #62.

- **An issue number listed in `keel/config.yaml` now admits work, beside the label.** `triage:` accepts `labels:` and `issues:` as independent sources, either sufficient alone, and `keel triage` accepts `--issue <n>` beside `--labels`, requiring at least one rather than requiring labels specifically. The reason names which source answered — a label, or `issue number 62, listed in keel/config.yaml`. (keel-unattended-triage, closes #62)
- **What did not change is the point.** Admission is still a declaration and never an inference; #62 explicitly declined to overturn the stance that "which issues look easy" is the judgement 5.7.0 refused, and nothing here adds a way to make it. One issue is still the unit — a number is typed by hand for one issue exactly as a label is applied to one issue. Admission still answers "may this begin" and nothing after it, and no declaration authorizes a merge. The two sources differ only in where the decision is written down: the label writes it on the issue, the number writes it in a file only a committer can change, that appears in a diff and can be revoked one entry at a time.
- **Every existing declaration keeps its exact meaning, asserted character for character.** A bare list under `triage:` still means labels, and no bare token is read as a number. The check compares the admit and refuse reason strings against the 5.23.0 text exactly rather than by keyword, because "still admits" and "still admits for the same stated reason" are different claims and only the second tells an owner their policy did not quietly change shape. This earned itself during implementation: the first reader understood only the nested form, and the check failed with `the bare list stopped admitting its labels` — every repository that had ever declared `triage:`, including this one, silently admitting nothing.
- **A declaration Keel cannot fully read now admits nothing and names the entry that failed.** `issues: '#62'`, an unknown sub-key, a bare list mixed with sub-keys, and the flow style `triage: { issues: [62] }` copied from #62's own text each refuse the whole policy — including the half Keel did read — rather than granting the entries beside a mistake, which is what an unrecognized `authorize:` action and `delegation:` tier already do. The refusal is worded distinctly from the undeclared-policy refusal, so a broken declaration does not read as an absent one. That check passed on its first run, so a mutation was aimed at the fail-closed return to prove it fires: with the readable half returned, a declaration whose `'#62'` failed admitted the issue anyway on the label beside it.
- **`keel --doctor` reports every declared source, and names none that is undeclared.** A repository declaring both reads `issues labelled auto, and issues numbered 62 may start work unattended`; one declaring only numbers does not mention labels; one whose block is unreadable reports `triage: unreadable` with the offending entry, rather than the `none` that would tell the owner their file was not the problem.
- **This repository declared no issue numbers.** The mechanism ships; using it is the owner's act, and widening a triage policy is not something a run may do to itself. `keel/config.yaml` also stays in the bare-list form deliberately — the repository that ships the compatibility is the one that demonstrates it.
- **Found while implementing, filed rather than folded in**: `keel --help` lists no `keel triage` line at all, so `--issue` is exactly as discoverable as `--labels` was, through `README.md` only. Recorded as #77.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.24.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency — the nested form is read by the same line-oriented reader that already reads one level of nesting for `delegation:`. No gate, timing, or ordering change. Validator at **133 registered scenarios**, one added: `triage-admits-from-the-repository`.

## 5.23.0 - uninstall leaves nothing behind

Keel writes a `keel:openspec-surface-overlay` block into files OpenSpec owns — the `opsx` command surfaces and the `openspec-*` skills — and `keel --uninstall` never took it back out. What was left behind is not inert: every line of that block is about Keel, naming `keel gate change-close --action sync`, `keel-review-checklist`, `keel openspec`, and the standing authorization in `keel/config.yaml`. After an uninstall none of those exist, so `/opsx:sync` still told an agent to run a command the same run had just deleted. Reported as #50.

- **Uninstall now removes the overlay from every surface installing wrote it to.** `keel --uninstall` and `keel --clear` strip the block on all three targets, including the four Codex surfaces under `CODEX_HOME/prompts/` that sit outside the repository, driven by the same `openspecOverlaySurfacesForTarget` list the install side uses — one list, so a surface added to one direction cannot be missed by the other. (keel-openspec-surface-overlay, closes #50)
- **Measured before it was fixed, on all three targets.** At 5.22.0, after `keel --init` then `keel --uninstall`: Claude kept 8 of 8 surfaces, Codex 8 of 8, OpenCode 6 of 6. The same runs *did* remove the `keel:start` managed block from `AGENTS.md` and `CLAUDE.md` — which is why the uninstall looked clean in the two files anyone checks first. The two paths had never met: the overlay is written by the Node CLI, `--uninstall` runs the Python installer, and `grep -c overlay scripts/install_to_repo.py` returns 1, its module docstring.
- **The removal is bounded to the block, and that boundary is asserted rather than asserted-about.** The scenario keeps each surface's bytes up to the overlay marker and afterwards compares the *whole file* against them, so a removal that took the marker and any OpenSpec content either side of it fails — where a check for the marker's absence would pass. It caught a real defect at once: removing only the marked span left the blank line the install side inserts before it, two bytes of Keel residue in a file Keel does not own.
- **A dry run reports what it would remove, and a second uninstall is not an error.** `--uninstall --dry-run` names each surface and writes nothing; `--init` reports `refreshed=8`, the first uninstall `removed=8 absent=0 missing=0`, the second `removed=0 absent=8 missing=0`. The count is always printed, including zero, because an uninstall that cleaned everything and one that never looked leave the same tree behind. A repository installed with `--install` alone, which never receives the OpenSpec surfaces, uninstalls successfully rather than failing on a missing file.
- **What uninstall does not do**, stated so a later reader meets it as intent: it removes Keel's block and nothing more. Restoring the surrounding file to its pristine upstream state is `openspec update`'s concern.
- **Found while implementing, filed rather than folded in**: the overlay *refresh* summary line still writes the literal `apply/archive` while covering apply, archive, and sync — the exact drift `overlayActionLabel()` was introduced to end, left behind in one of its two call sites and the one with no assertion watching it. Visible back to back on one repository: `--init` prints `apply/archive`, `--uninstall` prints `apply/archive/sync`. Recorded as #75.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.23.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. No gate, protocol, or interface changed. Validator at **132 registered scenarios**, one added: `uninstall-removes-the-overlay`.

## 5.22.0 - a check that names nothing runs nothing

A task's `Verify` block names the scenarios its checks will run. When one of those names is not registered, nothing said so until the check was executed — and a *regression* check that names an unregistered scenario cannot run at all, so the thing it claims to protect went unprotected while the contract read as covered. #51 records two occurrences in consecutive changes, each corrected only at execution time, each costing a reauthorization cycle.

- **A scenario name in an active task contract is now checked against the registry.** The new `authored-scenario-names-are-registered` scenario reads every active change's `tasks.md` and fails naming the file, the 1-indexed line, and the name. Archived changes are not scanned: renaming a scenario does not make a completed record wrong. (keel-validation-runner, addresses #51)
- **A fifth occurrence was found while reproducing, and #51 does not record it.** `openspec/changes/archive/2026-08-01-the-name-is-not-the-thing/tasks.md:132` declares ``M3 (regression): `tasks-template-validates` … stay green``, and `git log -S"tasks-template-validates" -- scripts/validate_plugin.py` returns no commit — the name has never been registered at any point in this repository's history. That task's Evidence records M3 as passing. The archived record is left as written, because `openspec/changes/archive/` is history rather than a working file; the measurement is recorded in the change's `## Invalidates` instead of the correction being made silently.
- **The two recognized forms were measured, not chosen.** The obvious rule — every backticked kebab-case token in a check — flags **22 of the 55** such tokens across the archive, because gate stages (`task-start`), diagnostic codes (`contract-drift`), skill names (`keel-review-checklist`), capability names, and hook events (`subagent-stop`) are spelled the same way. What ships is the two forms that measured exact: a name after `--scenario` (113 references, 0 unregistered), and a backticked lowercase token in a `Verify` check asserting something *stays green* (30 references, 1 unregistered — the fifth occurrence above). Keying on the bare word `scenario` instead of `--scenario` was measured and rejected on one false positive. Both of #51's recorded occurrences were written in the stays-green form, so both would have been caught at authoring time.
- **The check cannot pass on an empty scan.** A repository between changes has no active change, so the live half's input is normally nothing, and a run that verified nothing looks exactly like a run that verified everything. The recognized forms are asserted against content the scenario controls, and a temporary repository carries a planted reference as the positive control for the file selection. That control earned itself immediately: the archive exclusion as first written was inert — a one-level glob could not reach an archived `tasks.md` at all, so the filter guarded nothing and a mutation aimed at it passed green.
- **Deliberately not done: the `Touch` path warning.** #51's other candidate is left with the owner, with the measurement. Its two stated examples cannot both hold — a new file and a mistyped filename are the same shape on disk. Over the last 40 commits the base rule ("any missing path") fires on 11 legitimately added files and the refined rule ("missing path, missing parent") on 5, four of them the `openspec/specs/<new-capability>/spec.md` every capability-adding change creates; neither fires on the one recorded `Touch` mistake, which named a file that exists. Shipping either would add a warning that on this repository's evidence would have been wrong every time it fired, which is what #58 already argued is how a check stops being read. Recorded on #51 with the measurement and a recommendation.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.22.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. No gate, product behavior, or interface changed. Validator at **131 registered scenarios**, one added.

## 5.21.0 - a name the spec already knows

`Covers: demo-cap / A published store passes the pinned validator` was refused with `Covers reference could not be resolved:` and the reference handed back — while the spec being read declared that exact name one heading level down, as a Scenario. Reported on #49; the cost was two rounds, the first of them spent on a different shape problem because the message named none.

- **The refusal now says which segment failed.** A Scenario written where a Requirement goes is named as one, with the Requirement it sits under and the corrected reference spelled out: ``"A published store passes the pinned validator" is a Scenario of Requirement "The store validates itself", not a Requirement; … Write it as: demo-cap / The store validates itself / A published store passes the pinned validator.`` A name the capability declares nowhere reports that its spec was read and holds no such name. A capability with no spec at all says that instead, rather than implying the name inside it was wrong. (keel-task-capsule, addresses the 2026-08-02 supplement on #49)
- **The hierarchy sentence was already in the function and unreachable.** It fired only when a reference carried *more* segments than allowed — so writing too many was explained and writing the right number with the wrong name in the middle was not, which is both the commoner mistake and the harder one to see. It is now one shared constant that both branches read, so the two cannot drift apart.
- **The shipped task template was teaching the shape that fails.** Its `Covers` line offered ``capability / requirement or scenario heading`` — a two-segment form whose second segment may be a scenario heading, which the parser has never accepted. Found while reproducing, not reported. Both copies now state the two accepted forms and that a scenario is named in the third segment.
- **An ambiguous name is not given a correction.** When the same Scenario name appears under two Requirements, the diagnostic names both and offers no `Write it as:` — a suggested reference that then fails as ambiguous would cost the author the round this diagnostic exists to save.
- **What resolves is unchanged.** Every reference that compiled before compiles now, to the same authority, source, and Acceptance; every case above still fails, with the same `unresolved-covers` code. Reading more of the spec on the failure path is the one direction in which a refusal could have become a resolution, so the scenario asserts it rather than arguing it.
- **Deliberately not done: the design.md critical-statement shape.** `criticalAuthority()` accepts only a line beginning with a bare token, and measurement at 5.20.0 found that `- **D2** — text`, `**D2** — text`, and `- D2 — text` all report `Missing Covers critical statement: D2` — identical to a design.md that has no `D2` at all — while no design.md in this repository is written in the accepted shape. The escape hatch is worse than the defect: adding a trailing gloss makes the entry pass as an unlinked `legacy-task-reference`, silently dropping the authority link. Widening the accepted shape changes what the gate accepts, and fixing only the wording institutionalizes a shape nobody writes; both are user-visible, so both are left with the owner, recorded on #49 with the four-shape measurement.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.21.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **130 registered scenarios**, one added: `unresolved-covers-names-what-failed`, which drives all five references through `keel gate task-start` on real repositories and asserts each new sentence, that every case still returns `fail` with the unchanged code, and that a reference which resolves is untouched.

## 5.20.0 - a field the schema does not have

`task-complete` refused a compact task and led with `Commands must define at least one M<n>.` — naming a field the compact schema does not have. The cause was two bare angle brackets in an `Evidence` sentence, half a sentence apart. About twenty minutes went into auditing the `Verify` block the message pointed at.

- **The first problem was an artifact of a fallback.** A contract carrying any diagnostic is discarded whole, after which the completion check falls back to reading `Commands` — the expanded v3 field a compact task never declares, so its absence was guaranteed rather than observed. It sorted first and was the only one naming a field, which is why it absorbed the entire investigation. With no compiled contract the gate now asserts nothing about the verification form: the compiler's own diagnostics already say what is wrong. (keel-core-gates)
- **A field refused for a token now names the token.** `Evidence must be concrete.` stated the verdict and left the author to bisect the field. It now reads ``Evidence carries the unfilled slot `<0.02），最小照亮比例 0.998107（判据 >`, so it is not concrete`` and names the inline-code escape. The captured span is the author's own prose, and its visible length is the clearest signal that the match was accidental. This is not a new rule — `M<n>` checks and `Verify` have named their token since 5.7.0; the required fields validated beside them had not. (keel-task-capsule, addresses #52 and the third section of #49)
- **What the gate accepts is unchanged.** Every byte that was refused before is refused now; only the sentence changed. The narrowing of `<[^>]+>` that #52 also proposes is deliberately absent: it would make `（判据 <0.02）` newly acceptable, which is a user-visible boundary and the owner's call, and it reverses a decision this repository already recorded in `keel/archive/follow-ups/2026-07-27-unfilled-token-keywords.md` — that all four token forms are exempt inside backticks and reported outside them, because "the backtick is a deliberate act". Left open on #52 with the measurement and a recommendation.
- **Suppressing a problem is the direction that can wrongly make a gate pass**, so that is asserted rather than argued: the scenario checks the gate still returns `fail`, and it structurally cannot do otherwise, since the suppression's precondition is that the compiler's diagnostics exist and those are reported unconditionally.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.20.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **129 registered scenarios**, one added: `unusable-contract-names-only-its-cause`, which reproduces the reported pair through `keel gate task-complete` on a real repository, then asserts the derived problem is gone, the remaining one names the span and the escape, the refusal stands, fencing what the message names clears it, an empty field keeps the unqualified wording, and a task declaring no verification form is still refused naming `Verify`.

## 5.19.0 - a decimal run is not a hash

`keel state: failed` on a line holding no commit identifier. The evidence prose contained a fake phone number, `13800138000`, and the check answered `remove contextual commit hash from tasks.md; git log is the source of truth`.

- **Eleven decimal digits are eleven characters of `[0-9a-f]`.** The criterion paired a context word with any run of 7–40 characters from that class, so a phone number, a timestamp, an order number, a port, and every numeric fixture were commit identifiers to it. A run must now carry at least one `a`–`f`, which is the only reason those letters appear in a hexadecimal identifier at all. (keel-stateless-continuity, closes #58)
- **The cost was never the refusal — it was what the refusal asked for.** Nothing was wrong with the line, so the only way past it was to write the evidence differently; the reporter changed the number to `138****0000`. Evidence reworded to satisfy a pattern is weaker than the evidence that was true, and a check that fails on correct work is one people learn to route around. At that point it is not protecting anything.
- **What the narrowing costs, measured rather than assumed.** An abbreviated identifier that happens to carry no letter is now missed — `(10/16)^7` ≈ **3.7%** of seven-character abbreviations, 0.6% at twelve, nothing at forty. Two things bound it: across every tasks.md in this repository's OpenSpec history, active and archived, **5,210 lines, no verdict changes**; and the commit-*wording* patterns are untouched, so `已合入 master`, `未提交`, and `merged into main` still fail on the words regardless of the digits.
- **The same cause as #60, repaired in the opposite direction.** 5.18.0 widened a class that was too narrow; this narrows one that was too wide. Its `D5` said so in advance, and both entries now stand for one rule: the implementation must match the criterion, in whichever direction that lies. "Loosen the pattern" was never the lesson, and neither is "tighten it."
- **Three repairs the issue proposes are deliberately not here**, because they change *which lines the rule refuses* rather than how it recognizes what it already refuses — how much surrounding context is required, whether backticked text is exempt, and whether a violation stops `--check` at all. Each is the owner's call. Filed with the measurement as **#65**, together with a fourth found while writing this change: the wording rule refuses a tasks.md that *cites* it, because a `Covers` entry has to quote its requirement name verbatim. The requirement here is named "commit identifier" for exactly that reason — the same cost the issue reports, paid in the spec's vocabulary.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.19.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **128 registered scenarios**, one added: `decimal-runs-are-not-hash-shaped`, which asserts through `keel --check` that the three reported shapes pass, that a real hexadecimal identifier beside the same context word still fails and names its line, and that the wording rule still fails on its own.

## 5.18.0 - every path reader reads every path

A `Durable owner:` naming a file under a Chinese directory was refused, and the refusal named a path nobody wrote: `notes/note-006-转岗最难的不是流程/note.md` exists, and `change-close` reported that `notes/note-006-` does not.

- **The extractor answered the wrong question.** It was `[A-Za-z0-9._-]+(?:/[A-Za-z0-9._-]+)+` — it decided *where a path ends* by assuming *what a path is made of*. A path is now a run of non-whitespace containing a separator, whatever script it is written in. The check being performed is whether the file exists, and a path that exists is a path an author may name. (keel-core-gates, closes #60)
- **Two more shapes fell out while reproducing it**, and the issue's own suggested fix would have left one of them broken. A path whose *first* segment is non-ASCII did not match at all rather than truncating. And a path containing a **space** truncated at the space — which no character-class widening can repair, because there the terminator is the problem.
- **A path may be wrapped in backticks**, which is how one containing whitespace is declared. This is not a new convention: `touchEntries` has always stripped backticks from a `Touch` entry, so `Touch` and `Durable owner:` had been spelling one authorship two different ways depending on which reader would read it.
- **Trailing punctuation is trimmed, in both families.** A Chinese sentence ends in `。`, which is not whitespace, so a non-whitespace run swallows it. Once the extractor stops assuming ASCII, its terminators cannot assume ASCII either.
- **Four copies became one.** The durable-owner reader, the resolution-evidence reader, and both `keel/archive/…` readers each carried the same character class. That is why this survived #40, which fixed the identical class in `gitPaths` on the worktree-reading side: that repair fixed one reader rather than how the repository extracts paths.
- **Not precedent for widening anything else.** #58 is the same cause with the opposite repair — `[0-9a-f]{7,40}` matching an eleven-digit phone number as a commit hash, where the fix is a *narrowing*. The general rule is that the implementation must match the rule, in whichever direction that lies; "loosen the pattern" is not the lesson.
- **Deliberately untouched**: the change-name validators. Those match an OpenSpec-generated kebab-case identifier, not a filesystem path, and widening them would accept names the tool will not produce.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.18.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **127 registered scenarios**, one added: `declared-paths-are-read-whole`, which asserts the negative case beside the positives — a widening whose tests only prove that more things pass has not shown it kept the check.

## 5.17.0 - the store validates itself

The specs Keel publishes are the artifact it asks every consumer to trust, and nothing in the repository ever ran the validator Keel ships over them. `--specs` appeared zero times in the suite.

- **Validating a change says nothing about the store.** Every change's closing task runs `openspec validate <change> --strict`, which reads the change directory and stays green. The published store under `openspec/specs/` was read by no check at all. `npm test` now asserts it, fails naming each spec that did not pass, and states the validator version it exercised. (keel-validation-runner, closes #46)
- **The assertion is absolute, not the ratchet the issue proposed** — and the reason is the correction below. A recorded tolerance is a budget, and a budget for failures is where the next one hides.
- **The 8 failures #46 recorded were a different program's output.** The issue reports `13 passed, 8 failed` as an `openspec 1.6.0` result. Measured here: `node_modules/.bin/openspec` is **1.6.0** and reports `21 passed, 0 failed`; bare `openspec` on PATH is **1.4.1** and reports exactly `13 passed, 8 failed`, naming the same eight specs in the same order. **The store has always passed under the version this repository pins.** This is precisely the drift the `keel doctor` cross-check exists to expose — landing on the bug report that was trying to use it.
- **The suite has been reading PATH all along.** `run_openspec` resolves through `shutil.which("openspec")`, so every scenario sharing it answers for whatever OpenSpec happens to be installed rather than the pinned dependency. This change's first draft reproduced #46's 8 failures and briefly believed them current, which is how it was found. The new scenario resolves `node_modules/.bin/openspec` directly and **reports a skip rather than falling back**, because falling back is the mistake. Repairing the shared helper is real work for the scenarios that share it and is deliberately not bundled here.
- **What a spec author has to do differently**: put the modal verb in the requirement's **first** paragraph. The strict validator reads only the block directly under the `### Requirement:` heading, and this repository's house style of opening with a context paragraph is what produced the whole class.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.17.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **126 registered scenarios**, one added: `published-specs-validate-strictly`.

## 5.16.0 - the boundary holds only when asked

**BREAKING.** A task that writes a file outside its `Touch` now fails `keel gate task-complete`. Before this release the same task passed, with the offending path printed in a warning.

- **The refusal existed and was skipped.** `attributionResult` builds the whole comparison — diff, union with the dirty set, `pathAllowed` filter, `outside-touch` problem — behind `if (!base) return { problems: [] }`. Without `--base` none of it ran. Measured at 5.15.0 on one tree and one task: `pass` with the path in a warning, `fail` the moment `--base HEAD` was added. The boundary held only when the caller thought to ask for it.
- **Found by it happening, not by review.** During the 5.15.0 release task a file was written that the task had not declared. The write went through a `python3` heredoc in Bash, and the PreToolUse guard binds the host's file-writing tools rather than the shell, so it never saw it; `task-complete` returned `pass`; a human reading `git status` caught it. **Nobody reads `git status` in an unattended run**, and this repository admits work into unattended runs by declaration.
- **The base does not have to come from the caller.** `keel gate task-start` already writes the guard manifest at the instant a task is authorized. It now records the worktree's dirty-path set at that instant, and `task-complete` derives its baseline from that record: dirty now, not dirty then, outside Touch — refused. Local, offline, deterministic, and it works precisely where a Git ref does not, in a half-finished change whose worktree is already dirty. (keel-core-gates, keel-touch-write-guard)
- **What is preserved, deliberately.** An explicit `--base` still takes precedence, because it asks the broader question and substituting the narrower answer would make the flag mean something else. A manifest carrying no record — written by 5.15.0 or earlier, cleared, or started `--no-guard` — behaves exactly as before: paths reported, nothing attributed. **Absence of a record is not a record of absence**, and reading it as a clean start would fail every completion in a dirty repository.
- **The limit, stated rather than discovered.** A path already dirty when the task started is not attributed even if the task modified it again. Subtracting the start set is what removes the false-positive class that made automatic attribution unsafe, and it removes this true positive with it. The requirement text says so, so a reader learns it from the specification instead of from a write that was never reported; `--base` remains available for the stronger comparison.
- **Two things not done.** The guard still cannot intercept a shell write — what a command will touch cannot be decided before it runs — and that is why the completion gate is where this is caught rather than something to fix in the hook. And the unattributed-dirty warning keeps enumerating its paths: shortening it (#53 item 6) is a token-cost question, and that list is currently load-bearing, since `git-paths-carry-no-escaping` reads a rename's two endpoints out of it.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.16.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **125 registered scenarios**, one added: `default-completion-attributes-writes`. `gitPaths` moved from `gates.js` to `guard.js` so the recorded baseline and the comparison read one implementation — two readings that disagreed about what "dirty" means, or about how a rename is represented, would attribute a path nobody wrote.

## 5.15.0 - doctor answers for the repository it names

`keel --doctor` opens with `keel doctor for <repo>` and then answered about a different one. The OpenSpec version it reported as declared was read from `PACKAGE_ROOT/package-lock.json` — the directory Keel itself is installed in — not from the repository on the line above.

- **The check written to expose version drift was dead wherever version drift can happen.** The cross-check added in 5.11.0 (#36) exists to explain a green pipeline and a red worktree that were the same command run against two different programs. Rooting it at Keel's install location made it correct in exactly one arrangement: `node bin/keel.js` from Keel's own source checkout, where the two paths coincide. Measured 2026-08-02 at 5.14.0, a scratch repository pinning `9.9.9` was told `lockfile 1.6.0` — Keel's own pin — and a global install, which ships no lockfile, was told `lockfile unreadable` forever. The declaration is now read from the diagnosed repository, with **no fallback** to `PACKAGE_ROOT`: falling back would reinstate the misattribution and leave the reader unable to tell which case they were in. (keel-target-surface-diagnostics, closes #57)
- **Two versions on one line now have two owners.** `lockfile 1.6.0` named a file the reader was never shown. The line reads `(1.6.0, repo pins 1.6.0)`, and the answering build stays attributed by the path already printed beside it. A reader who sees two numbers can tell which one is theirs without knowing how Keel resolves anything.
- **Declaring nothing and failing to read are different facts.** A repository with no lockfile, and one whose lockfile names no OpenSpec, both *declare* nothing — the ordinary case for any project that does not depend on OpenSpec directly — and are reported as `repo declares no OpenSpec version` with no warning. Only a lockfile that exists and cannot be parsed is a read failure. Collapsing the three would either warn at everyone or hide a real failure.
- **Which `openspec` runs is deliberately unchanged.** #57 proposed rerooting resolution as well. That is declined and recorded as a decision rather than an omission: it would make Keel select a build on the user's behalf, which both `bin/keel.js` and this capability's spec refuse, and would silently change the program every existing consumer runs at upgrade — the same class of surprise this change exists to make visible. `keel openspec --version` reports the same build from Keel's checkout and from a repository declaring something else, and that is asserted, not assumed.
- **The coverage that hid it is the part worth reading.** Every scenario spawns `node <keel-checkout>/bin/keel.js`, so `PACKAGE_ROOT` was Keel's checkout no matter what the working directory was — `source-repo-cli-resolution` already drove doctor from a temp consumer directory and still could not see this. The new scenario separates the two roots by giving the diagnosed repository its own declaration, which needs no second installation and no network. A defect reachable only from outside the source checkout needs a check driven from outside it, or the suite reports facts about an arrangement no user is in.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.15.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **124 registered scenarios**, one added: `doctor-reads-the-diagnosed-repository`. Two notes recorded against existing issues rather than folded in: the `Covers` diagnostic reports an unresolvable reference without saying that the second segment is the requirement and the third the scenario (#49, same shape by a different route), and `keel gate task-start --record` no longer causes guard drift as reported in #53.

## 5.14.0 - the sync surface says nothing

`AGENTS.md` gates two actions identically: "`/opsx:sync` and `/opsx:archive` completion is gated by `keel gate change-close --action sync|archive` plus `keel-review-checklist`". Archive's command surface carried a Keel overlay saying so. Sync's carried none.

- **The surface that performs a gated action never named its gate.** `OPENSPEC_OVERLAY_ACTIONS` listed propose, apply, and archive, so `.claude/commands/opsx/sync.md`, `.claude/skills/openspec-sync-specs/SKILL.md`, and the Codex projection received nothing — measured, none of them contained `change-close`, `keel gate`, or `keel openspec`. An agent invoking `/opsx:sync` read generic upstream instructions and was told nothing about the gate that decides whether the sync may complete, nothing about the semantic review, and nothing about invoking OpenSpec off PATH. The protocol stated the requirement in a file the agent may not have been reading at that moment; the surface it *was* reading contradicted it by silence. The sync overlay now says what the archive overlay says for its own action, plus the half archive already documented from the other side — **sync is what promotes the spec delta**, so an archive that follows one uses `--skip-specs`. (keel-openspec-surface-overlay)
- **The doctor label was a hardcoded pair.** `keel --doctor` printed `Keel apply/archive overlay`, which was correct while those were the managed actions and became wrong the moment a third joined them — silently, and while still reporting a healthy count. It is now derived from the managed action list, so an action added to the set cannot be left out of the diagnostic. Overlay markers go from nine to **twelve**. (keel-target-surface-diagnostics)
- **Two things deliberately not done, recorded so they do not read as oversights.** `/opsx:explore` receives no overlay: it reads and reports, reaches no gate, and changes no state, so an overlay there would be governance where there is none. And `sync` is **not** added to the `authorize:` vocabulary — naming the gate that governs an action and deciding whether a repository may authorize it once are separate decisions, and only the first was needed here.
- **Where this leaves #34.** The issue's four layers were largely already delivered and the ledger had gone stale against the releases: L1 (repository-level standing authorization) shipped in **5.5.0**, L2 (decision precedents, with promotion to auto-applicable kept an owner act) shipped in **5.6.0**, and L0's other half — the per-occurrence confirmations a standing authorization removes — shipped in 5.5.0 alongside it, in the apply and archive overlays. This is the piece of L0 that was genuinely missing. Keel still schedules nothing; `/loop`, cron, and CI triggers belong to the host runtime.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the twelve OpenSpec surface overlays, and this changelog share Keel 5.14.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **123 registered scenarios**, one added: `sync-surface-overlay`. Two defects found while building it are filed rather than folded in: `keel --uninstall` leaves the overlay block on every OpenSpec surface (#50), and authored task contracts have named a non-existent scenario, file, or behavior four times across three changes (#51).

## 5.13.0 - surfaces that agree with each other

Keel has several surfaces that answer questions about the environment it runs in. Three of them were wrong, and each looked exactly like working — an environment check that is wrong is invisible, because the thing it would have told you is the thing you do not know.

- **`keel --doctor` called an interpreter ok that the suite refuses.** It printed `python3: ok - python3` while `run_python.js` on the same machine printed "no Python 3.10 or newer was found — tried python3 (3.9.6)". Two Keel surfaces, one question, opposite verdicts, and the one a person runs *deliberately to check their environment* was the wrong one. The cause was two implementations: `bin/keel.js` carried its own candidate list that asked only whether a command runs. It now imports the rule from `scripts/run_python.js` instead of restating it, and prints the version it found — `ok` with no number behind it is a claim the reader cannot check, and here it was the wrong claim for as long as the line existed. (keel-target-surface-diagnostics)
- **The interpreter search now tries versioned names.** `python3.13` down to `python3.10`, after the unversioned ones so a machine where `python3` already qualifies is unaffected, and `KEEL_PYTHON` still short-circuits everything. On macOS `python3` is the system 3.9 while Homebrew installs `python3.11` beside it, so the refusal was telling a reader who had already installed a newer Python to install one. **This repository no longer needs `KEEL_PYTHON` set by hand.** The names are generated from the declared minimum, so raising it drops the ones below without a second edit. (closes the L1 layer of #38)
- **`keel context` now names the Keel that produced its answer**, and the resident protocol asks for it beside the protocol version the repository declares. This is the load-bearing change and the reasoning matters more than the line. Measured here: installed plugin **5.7.1**, CLI **5.7.0**, repository protocol **5.12.0**, and no session said anything — because the SessionStart version comparison shipped in *5.9.0*, so the installed plugin does not contain it. **The check that reports a stale runtime is part of the stale runtime**, and its silence is indistinguishable from three versions agreeing, which is exactly what 5.9.0 designed silence to mean. No amount of work inside that mechanism fixes it: an absent mechanism cannot announce itself. What is always current is the repository — the working tree is what every runtime reads — so the comparison is asked for in `AGENTS.md`, explicitly whether or not the hook said anything. (keel-stateless-continuity, closes the L3 layer of #38)
- **`keel gate task-start` warns when two tasks in a change are shaped like one behavior** — an identical Touch set under a red-green strategy — and names the other task. Issue #41 records the case: a split that passed this gate and the Slice Start Gate and was not executable, because the first half was wrong on its own and, once it was right, the second had no honest red left. A **warning, not a `needs-review`**: a genuine vertical split can share files, and there is no way to acknowledge a verdict, so promoting the signal would leave a legitimate split unstartable. `keel-review-checklist` asks the same question at completion, which is the first point at which it is answerable. (keel-core-gates, closes #41)
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the nine OpenSpec surface overlays, and this changelog share Keel 5.13.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **122 registered scenarios**, three added: `interpreter-surfaces-agree`, `context-names-its-keel`, `task-shape-warning`.

## 5.12.0 - a message that cannot be true

Three surfaces stated something the reader could not act on, and in each the true statement had no form available. A check can be perfectly right about *whether* to fail and still describe the wrong failure — and a reader acting on that sentence goes to a place with no problem in it, which costs more than saying nothing.

- **A finding fixed in its own task had to be recorded as discarded.** This capability's spec says "**WHEN** Review identifies an *unresolved* finding" and `keel-review-checklist` says "each *unresolved* finding with a durable owner"; the implementation applied the requirement to every non-`none` Findings value. So a finding found and repaired inside one task had no accepted form, and in 5.11.0 the text "Closed here; no follow-up is owed" was refused — the only way through the gate was `Discard reason:` for something that had been fixed. The archive recorded a repair as a dismissal. **`Resolved here:` is now the third disposition**, and it must name what proves the fix: an `M<n>` check the task declares, or a repo-relative path that exists. A bare marker is refused, or the new state would be a way out of the other two. So is a tracker reference — a link to work someone else will do is the durable-owner state, not evidence this task did it — and that case is tested *before* the path form, so a URL is not refused by reporting that some substring of it is not a file. `## Invalidates` has carried the same third slot since it shipped, where `Updated by:` names tasks of this change. (keel-core-gates)
- **The criterion is now written down, not left to whichever marker passes.** `AGENTS.md` and both copies of `keel-review-checklist` state all three: fixed here with a check that proves it → `Resolved here:`; still open and owned by someone → `Durable owner:`; considered and deliberately not done → `Discard reason:`. Only the last two are follow-ups. The gap that produced this was never a missing marker alone — an author at the gate picks whichever marker gets through.
- **A stale write-guard manifest denied by giving advice that could not be followed, and granted authority it no longer had.** `taskIsChecked` reads the guarded change's `tasks.md`; once the change is archived that read throws, the miss is read as "not checked", and control reaches the Touch comparison. A write *outside* the archived task's Touch was denied by a message naming a task that cannot be reauthorized; a write *inside* it **passed silently**, so an archived task went on granting write authority. The second half is the worse one and was found by aiming the check inside Touch. The hook now separates a change directory that is gone — a fact `keel guard status` already reports as `drifted` — from a task id missing from a live `tasks.md`, which is a parse miss it must not guess about. The first denies and names `keel guard clear`; the second is unchanged. It still denies: failing closed is what stops `openspec archive` from quietly disabling the guard. (keel-touch-write-guard)
- **The one-message-many-failures assertion shape is now counted.** Issue #43 records it caught by `keel-review-checklist` in three consecutive changes, every time in `scripts/validate_plugin.py`: `if <the run did not work> or <the output lacks a specific thing>:` under one `report(...)` describing only the second operand. Measured: 1069 report-then-return assertion sites, 287 with an `or`, and **75** of the counted shape — so the lint the issue proposed is unshippable as a pass/fail rule, and the three that were caught are the three someone happened to look at. A recorded count fails when the number rises and lists what it measured, and **fails when it falls without the constant being lowered**, because a number that only checks for rises stops being true the first time a site is fixed. **The number bounds a shape and is not a count of defects**; whether a given sentence misleads needs a model and stays in the checklist. The constant was first written as 77, predicted rather than measured, and the check refused it on its first run. (keel-validation-runner, closes #43)
- **Known limits, recorded rather than papered over.** `Findings` is one line of free prose the gate cannot split, so one valid disposition satisfies a block that also holds an unresolved finding — the same limitation the owner forms have had since they shipped. And writing the marker's *name* inside a Findings block counts as using it, so a finding that discusses the disposition must name it in words instead of quoting it. Both are in the change's design.md with the reasoning; fixing either means one-finding-per-line Findings, which is a protocol change with its own cost.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the nine OpenSpec surface overlays, and this changelog share Keel 5.12.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **119 registered scenarios**, three added: `findings-resolved-here`, `guard-stale-manifest`, `assertion-shape-count`. All three contributed zero counted assertion sites, which is why the recorded number is the same 75 the file carried before this change.

## 5.11.0 - the name is not the thing

Five checks compared names instead of things, and each failed silently while looking exactly like a check that works. The write guard is the one that matters, because it is the only mechanism that enforces anything at write time; everything else in Keel's write discipline is convention the guard is supposed to make real.

- **The write guard could be bypassed by a symlinked path.** Containment was `path.relative(repo, path.resolve(repo, target))`, and `path.resolve` never follows a symbolic link while the `cwd` the operating system reports usually already has. Measured against a repository reached through a link, manifest active, Touch allowing `src/allowed.js`: `<real>/src/denied.js` was **denied** and `<symlink>/src/denied.js` was **allowed**. The same file. The hook returned before reading the manifest at all. On macOS `/tmp` is such a link by default, and any repository reached through one — a symlinked checkout, a home-directory link — was affected on every platform. Both sides are now resolved, from the nearest existing ancestor because a guarded write is usually a file about to be created. **A write that passed yesterday through a symlinked path is denied today**; that is the fix, and it can land mid-session. (keel-touch-write-guard)
- **`src/core/helper.js` had the mirror image**, calling a path inside the worktree external, so the helper wrote its baseline into the repository it had just promised not to touch. That is why `native-helper-read-only` had been red on macOS and green on Linux CI. It passes now without being edited: the defect it was reporting was real.
- **A Chinese filename in Touch could not complete.** Git octal-escapes any path holding a non-ASCII byte and quotes it; `gitPaths` then ran `line.slice(3).trim().replace(/\\/g, "/")`, which left the quote attached and turned `\346` into `/346`. Paths are now read with `--porcelain=v1 -z` and `--name-only -z`, which emit raw bytes for non-ASCII, spaces, quotes and backslashes alike — measured, because `core.quotepath=false` removes the octal and still quotes the rest, and `status` and `diff` do not agree on which cases they quote. A flag rather than a repository setting, so the answer does not depend on how a repository happens to be configured. (keel-core-gates, closes #40)
- **Three separator rewrites were removed, not one.** `gitPaths` corrupted every escape it read; `pathAllowed` rewrote the Touch entry; `scopeEvidence` rewrote the candidate. The last two cancelled each other for a filename holding a literal backslash, which is why nothing had ever surfaced — while a Touch entry naming `src/back/slash.js` silently admitted a changed `src/back\slash.js` the task never declared. Git emits forward slashes on every platform, so all three normalized a separator that never arrives.
- **The suite ran on whatever interpreter and OpenSpec answered.** `run_python.js` accepted any interpreter whose `--version` exited zero, so macOS system Python 3.9 ran a suite needing 3.10 and failed ten scenarios with messages naming ten unrelated features; it now requires 3.10 and names every candidate with the version it reported. `keel` resolved `openspec` from PATH in silence when `node_modules` was absent, so this repository validated against 1.4.1 while its lockfile resolves 1.6.0. `keel doctor` now names the resolved command and both versions, and the suite fails naming both when they differ. Keel reports which build answered and selects none. (keel-target-surface-diagnostics, closes #36)
- **The template fixture was malforming the template.** `fill_template_slots` replaced every HTML comment with slot text, including the own-line author instruction the spec template gained in `ed1388d` — the change whose own task asserted that a requirement written from this template validates. The instruction became a bare paragraph above `The system SHALL …`, and `openspec validate` reported the requirement as lacking a modal verb. One rule for both templates now, and a new assertion that fails at the fixture rather than at the template.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the nine OpenSpec surface overlays, and this changelog share Keel 5.11.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **116 registered scenarios**, three added: `guard-containment-is-resolved`, `git-paths-carry-no-escaping`, `runtime-versions-are-checked`. `npm test` is green with no exceptions for the first time since the move to macOS.

## 5.10.0 - the anchor is compared, not counted

The contract anchor exists to answer one question: did the task's authority change while it was being implemented? `keel context` compared it. `keel guard status` compared it. `keel gate task-complete` — named in the same protocol sentence, and the gate that decides whether a task is finished — checked only that sixty-four hex characters were present, then discarded the value.

- **A well-formed but non-matching anchor now fails where it passed.** Measured before the fix: a task whose Touch was rewritten from `src/feature.js` to `src/DRIFTED.js` after recording passed `task-complete`, and the gate's own JSON printed the recompiled `2ca3e03d…` beside the recorded `241984…` in the same payload. It held both numbers and did not compare them. An anchor of sixty-four zeros passed with an empty `problems` array. Both now fail with `contract-drift`. **The recovery is `keel gate task-start --record`**, which rewrites the anchor in place; the refusal names it, names both fingerprints, and says that execution evidence produced under the previous contract is stale — the same sentence `--record` already emitted as a warning when it replaced a different value. (keel-core-gates)
- **`change-close` compares too, and refuses a checked task that recorded no anchor.** Issue #37 named `task-complete`; stopping there would have left the entire window between the last checkbox and the archive open at the one gate whose job is closing it, and `change-close` already compiled every task's capsule, so the comparison was free. The missing-anchor half is the stricter part and the part most likely to be met on upgrade: without it the comparison is bypassed by deleting a line. Its diagnostic is written for the close rather than reused from completion, whose remedy ends "then complete it" and would send the reader of an already-checked task somewhere with no problem in it.
- **Archived changes are unaffected.** Change discovery excludes the archive tree, so no gate can select an archived change and no archived anchor is ever recompiled. That boundary was already stated in `keel-core-gates` — an archived task's capsule names source paths under a directory that archiving renamed, so it recompiles to a different value by design — and this change depends on it rather than moving it.
- **The `keel-task-capsule/v1` prefix stays optional.** A fingerprint is a digest over the canonical capsule serialization, so a value that matches could only have come from the schema that produced it; requiring the prefix would add a second failure mode for hand-written anchors while proving nothing the comparison does not. It earns its place inside the drift message, where naming which schema compiled the current value is what separates contract drift from a capsule-format change. This answers the adjacent question issue #37 raised rather than deferring it.
- **Two shipped requirements stopped being false.** `keel-touch-write-guard` said a contract edit is caught because `task-complete` "refuses the recorded anchor, because both compile the capsule and compare it"; `keel-core-gates` said a recorded anchor "is compared against the recompiled fingerprint". Neither was true. This is the defect class 5.7.1 named — a check whose form is valid and whose content is never examined — sitting inside the mechanism the rest of the protocol's drift detection rests on.
- **The scenario that claimed to prove the comparison was itself the proof it never ran.** `completion-requires-a-recorded-anchor` recorded the fingerprint of one change and wrote it into a different change's `tasks.md`; those values differ, because a compiled capsule names its own source paths. It passed anyway. It now records against the change it completes and asserts that the foreign fingerprint is refused. Three more shipping fixtures were closing changes whose checked tasks had no anchor, or editing Touch without reauthorizing — each was corrected to what an author does, not accommodated.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the nine OpenSpec surface overlays, and this changelog share Keel 5.10.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency, and no new runtime cost: both gates already compiled the value they were failing to compare. Validator at **113 registered scenarios**, one added: `contract-anchor-is-compared`.

## 5.9.0 - the runtime says which version it is

Every answer Keel gives rests on its checks being local, deterministic, and reproducible. It has never said which build produced them. The SessionStart projection now compares the plugin executing the hook, the CLI it invokes, and the protocol version the repository stamped into its managed block, and reports a disagreement on both channels.

- **It reports, and does not manage.** The obvious next sentence after "your plugin is stale" is "so let me update it", and the host already owns that command — which is exactly why this is where 5.8.0's scope rule was most tempting to break. The remedy named is `claude plugin update`, and only for the target whose manifest was actually read; an unprobed target gets a description rather than an invented command line. Naming is not running, and that is checked rather than asserted: a preload patches `child_process` inside the hook's own process, and the log holds exactly the two `keel` invocations the hook already made. Those two are also the recorder's positive control — a recorder that had stopped working would leave an empty log and fail the same count. (keel-native-runtime-projection, keel-surface-evolution-policy)
- **Silence when aligned.** A matching set adds nothing. This diverges from issue #38's own wording, which proposed a line naming all three versions every session; the divergence is deliberate, and the cost is accepted — confirming which build is running is now a question you ask, and `keel --version` answers it. A line printed every session stops being read weeks before the session it mattered in.
- **Missing is not mismatched.** A repository with no managed block is a normal state, not a fault. An undiscoverable version never produces a line on its own, and fewer than two readable versions is nothing to compare rather than agreement. When one appears beside a real disagreement it is named as `undiscovered, not compared`, so a partial comparison cannot be read as a complete one.
- **The comparison is exact string equality, not semantic ordering.** The question is whether the runtime is the protocol, and any difference answers it. Ordering would invite a judgement about which direction is acceptable — a newer plugin than protocol, an older CLI than plugin — and every such judgement is a rule that has to be right.
- **The report names the restart requirement**, because a session's hooks are fixed at session start. Without that sentence the reader updates the plugin, sees the same warning, and concludes the check is broken. That is not hypothetical: it is what happened on 2026-08-01, when `claude plugin update` succeeded and the old hook kept denying a write the new record layer permits until the session was restarted.
- **No new mechanism.** The hook already ran `keel --version` and parsed it only far enough to check the major number, then discarded the rest; it already emitted both channels. The added cost is one `plugin.json` read and one regex, which matters because this runs on every session including post-compaction reinjection, under `KEEL_HOOK_TIMEOUT_MS`. Nothing reaches the network — Keel compares what is installed against what the repository declares, and never asks what the newest release is.
- **It caught real drift on its first live run**, on the machine it was written on: plugin 5.8.0, CLI 5.7.0, protocol 5.8.0. The globally installed CLI was a release behind and nothing had said so.
- **Two tasks were merged mid-change because the split could not be executed.** Implementing "report a disagreement" without "missing is not mismatched" left `protocol null` in the projection of every repository with no managed block, breaking a shipping scenario; and once it was implemented correctly, the second task had no honest red left to record. The guard hard-stopped the contract edit and `task-start` reauthorized at a new fingerprint, which is the protocol working — but nothing in authoring flagged that two tasks sharing one Touch set were one behavior, and that is #41.
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, the nine OpenSpec surface overlays, and this changelog share Keel 5.9.0; the OpenSpec dependency pin stays `^1.4.1`.
- No new dependency. Validator at **112 registered scenarios**, one added: `runtime-version-drift`, covering the comparison, the silence, the partial report, and the spawn log. 110 pass here; the two that do not are the local-environment failures owned by #36. (Earlier entries counted passes rather than registrations, which is why this number jumps by three.)

## 5.8.0 - declare who runs the task

A repository can say that a task may be implemented by a subagent, and at which capability tier. The interesting part is what did not have to be built.

- **The containment was verified, not written.** A probe on 2026-08-01 spawned a subagent under a live guard manifest: its write outside `Touch` was denied with the byte-identical message the current agent receives, and its write inside `Touch` succeeded. That second half is the positive control — without it the probe would have shown only that subagents cannot write at all. The manifest scopes a repository and a task, never the identity of the process writing, so delegation needed a declaration rather than a mechanism. The probe is now a permanent scenario, because nothing in the hook mentions delegation and a future reader has no local signal that it matters. (keel-authorized-delegation, keel-touch-write-guard)
- **A capability the target runtime already provides is not Keel's to build.** The surface-evolution policy carried the procedures serving this rule — do not cede a maintained surface without a coverage report, do not integrate a host surface without recorded design authority — and never the rule itself. A procedure without its rule is followed where it was written and nowhere else, which is exactly why this change proposed a write-capable brief module before anyone asked whether the host already carried one. It is not built; the `subagent-start` projection Keel already publishes carries the write boundary and the tier instead. The requirement separates a *conflicting* surface from a duplicating one: duplication wastes effort, while a surface contradicting the runtime leaves the agent no correct action. (keel-surface-evolution-policy)
- **The tier is declared, never inferred.** `delegation:` in `keel/config.yaml` over a closed vocabulary — `routine`, `standard`, `deep` — inherited by a task that authored no `Delegation:`, with the capsule naming the file as the source. A tier names the capability the work requires rather than a guess at its size, because a tier named for size authorizes precisely the judgement 5.7.0 refused for triage. Keel names no model: one is target-specific and expires at the next release, in a file whose point is to still be correct after both.
- **`authorize:` is deliberately not extended.** Its four names each change durable repository or outside-world state; delegation only routes execution. A fifth name would redefine a closed set whose value is being narrow enough to read at a glance — and the aimed red shows the cost concretely, since with `delegate` inside it `authorize: [commit, delegate]` grants both.
- **A delegate's result is a claim, and the current agent re-runs every check.** This is structural rather than cautious: the before/after byte-identity verification that lets a read-only helper's return be trusted cannot apply to something authorized to write, so re-running is what restores the property it provided. It is also what makes a wrong tier cost a retry instead of a bad merge.
- **Delegation is refused with no active guard manifest.** An absent manifest passes every write through silently and looks identical on screen to one the guard checked, so the condition is answered before a delegate starts rather than inferred from what it did afterwards.
- **The single-task goal path admits a delegate, and its invariant is restated rather than removed** — the current agent is the sole holder of *write authority*. The invariant's purpose was never that one process performs the writes; it was that one party is answerable for them. The delegation fields sit inside the 4,000-character activation budget, so an overflow refuses rather than trimming.
- **Keel cannot observe which model ran and does not pretend to**, in the same shape 5.7.0 states that it cannot verify a human applied a triage label. Established from the Claude Code runtime binary rather than its documentation: `SubagentStart` and `SubagentStop` exist, and neither payload carries a model identifier. The one indirect route is refused rather than unavailable — reading a native transcript would contradict `keel-stateless-continuity`.
- **No behavior change without a declaration.** Asserted by comparing a declaring repository against an identical silent one across `task-start`, `task-complete`, `context`, and `triage`, on a failing fixture as well as a passing one, with a positive control that first proves the declaration loaded at all. The capsule field is emitted only when a tier resolves — an unconditional one moved every compiled fingerprint, including every live change in every consumer repository, and `task-body-ends-at-heading` caught it.
- Two defects found while building this and filed rather than folded in: `keel gate task-complete` never compares the recorded anchor to the recompiled one, so a `Contract` line of 64 zeros passes (#37); and Keel has no view of its own runtime health, which cost more time in one session than any protocol stop (#38).
- **Version alignment**: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.8.0; the OpenSpec dependency pin stays `^1.4.1`. The alignment check now compares the changelog's *newest* entry to the package version — presence was not alignment, and this entry was written announcing 5.8.0 while every manifest still said 5.7.1, satisfying every check that existed.
- No new dependency. Validator at **109 scenarios**, with seven added for the declaration, its inheritance, the projection, the goal budget, the guard binding, inertness, the overlay, and the resident text.

## 5.7.1 - a valid reference is not a full one

Closes **#33** and the second instance recorded on it. Two failures in this repository share one shape: a check whose **form** is valid while its **content** is empty or wrong.

- **A durable owner declared as a URL must already carry its content at the moment it is cited.** A valid link to an empty issue owns nothing. Caught empirically in 5.4.0, where expectation E5 cited issue #32 as the place a rejected proposal's reasoning was recorded while `gh issue view 32` returned zero comments — the claim was false when both deterministic gates returned `pass`, and it was noticed only because someone happened to look.
- **A failure message must name the actual cause.** The trigger to watch for is one condition guarding two distinct failures: `if result is None or result["status"] != expected` reports the first failure's message when the second one happened, sending a reader somewhere with no problem in it. Reproduced in 5.7.0's own new triage scenario — in a repository that fixed this class in 5.2.3, by the agent that had just read the rule. A fix that corrects instances without leaving a recurrence guard has a half-life, and this is the guard.
- **Both stay semantic-review checks, and the spec now says why they must not become gate checks.** A gate that fetched a reference would stop being local and offline, failing differently on a plane than in CI; judging whether a sentence misleads needs a model. `keel-expectation-slice-evidence-gates` already stated that a gate "cannot confirm that a URL resolves" and then assigned the resulting check to nobody — this names the owner rather than adding a mechanism.
- Neither check judges quality. Both concern whether content is present and whether a stated cause is the real one, never whether reasoning is sound or wording is elegant.
- **This change was admitted to an unattended run** by the `auto` label on issue #33, evaluated by `keel triage`. Admission started the work and decided nothing in it: the change went through authoring, both gates, and semantic review exactly as any other, and it ends at a pull request rather than a merge.
- No behavior change to any gate, command, or config surface. Validator at **101 scenarios**.

## 5.7.0 - declare what may run unattended

Third layer of **#34**. 5.5.0 declared which *actions* may proceed; 5.6.0 recorded *why decisions went the way they did*. Neither said which **work** may start, so an unattended run had nothing to consult at the moment it mattered most — an issue arrives and something must decide whether it becomes a change at all.

- **A repository declares which issues may start work unattended**, as a label allowlist under `triage:` in `keel/config.yaml`. `keel triage --labels <labels>` evaluates it and returns admit or refuse with a reason. Absent declaration admits nothing. (keel-unattended-triage)
- **That decision could not have been reached any other way, and the reason is worth stating.** "Should this issue be done" sits in the materiality categories that require asking, and 5.6.0's precedent rules forbid a precedent from moving a decision out of that list — deliberately, because a system that can learn its way out of asking drifts toward asking nothing at a rate nobody notices. So no accumulation of triage history can make this automatic. The only route is the one standing authorization already established: the owner declares it, and a declaration *is* the decision rather than a claim about what the owner would decide. The precedent spec now says so explicitly, since a store of past triage decisions is the most tempting thing a reader would try to apply.
- **A label is the unit on purpose.** A person applies one to a specific issue, so the policy admits a class the owner curates one issue at a time. The alternatives were considered and refused: author allowlists authorize a person rather than a piece of work; title or body keywords authorize whatever anyone chooses to type; and size or complexity estimates authorize the agent's guess about difficulty, which is exactly the judgement that should not be automated. Keel cannot verify a human applied the label and does not pretend to — a repository whose automation can label issues has a broader policy than it appears.
- **Keel never fetches the issue.** The agent reads it with `gh` and passes the labels in. A check that reaches the network trades the local, offline, deterministic evaluation that makes every other Keel answer worth trusting, and it also makes the check untestable without a network. Proven under a preload that makes every network primitive throw, with the same inputs asserted to give the same answer twice.
- **Admission answers "may this begin" and nothing after it.** Every gate, evidence requirement, Review, and the write guard behave exactly as they do for work nobody triaged — asserted by comparing a declaring repository against an identical silent one, with a positive control that was itself verified to fire.
- **A run may open a pull request and may not merge one.** No configuration key grants a merge. Merging is where an unreviewed decision becomes the project's history, and a pull request is what makes an unattended run reviewable after the fact.
- **Stopping at a material decision is the designed boundary, not a failure.** The protocol says so, and says not to widen the triage policy to stop it happening — without that sentence, "it keeps stopping" turns into exactly the pressure this design exists to resist.
- **Keel schedules nothing.** `/loop`, cron, and CI triggers belong to the host runtime; claiming otherwise would be asserting a capability Keel does not have. This is a spec requirement rather than a disclaimer in prose.
- This repository declares no triage policy of its own. Doing so would start unattended work on its own issues, which is its owner's decision rather than a default worth shipping — so unlike 5.5.0 and 5.6.0, this interface ships fixture-tested rather than in use, and that gap is recorded on #34.
- No behavior change without a declaration, and nothing to do on upgrade. No new dependency.
- Validator at **100 scenarios**, with three added for the declaration, its inertness, and the boundary.

## 5.6.0 - the reasoning is the part that transfers

Second layer of **#34**. 5.5.0 gave a repository somewhere to record *that* an action is authorized. This gives it somewhere to record *why a decision went the way it did* — the part that would generalise to a decision not yet seen, and the part that a context reset destroys completely.

- **A repository can point Keel at a directory of precedents** by declaring `precedents:` in `keel/config.yaml`. Keel bundles none and creates none, exactly as it bundles no domain lens. The path is declarable rather than fixed — unlike `keel/lenses/`, which is necessarily in-repo because a lens describes that repository's domain — so one store outside your repositories can serve all of them. (keel-decision-precedent)
- **The mechanism is the one Keel already had.** Domain lenses were already user-authored markdown in a declared directory, self-describing, loaded only on match, with nothing shipped. Precedents are a sibling of that surface rather than a new invention; they differ in two ways that made sharing the file space wrong — they accumulate over time, and each carries a promotion state a lens has no concept of.
- **A precedent must carry its rationale, and one that carries only a conclusion is reported incomplete.** "Chose A" applies only to the situation literally recorded; "chose A because B fails offline" can be applied to a case nobody has seen — and, just as importantly, recognised as *not* applying when the new case is online. The check is structural: Keel reports the field's presence and never claims to have judged the reasoning.
- **Three rules, all of them chosen against a specific failure.** A precedent is cited exactly where it replaced a question the user would otherwise have been asked, so a citation always marks a decision made in their place rather than running commentary. Promotion from `recorded` to `authorized` happens only when the user accepts a proposal — never by a usage count, because a threshold crosses with nobody watching. And a precedent answers a *recurrence* within a materiality category; it can never move a decision out of the categories that require asking, or the system drifts toward asking nothing at a rate too slow to notice.
- **A precedent informs a decision and never substitutes for a proof.** Gates, evidence, Review, and the write guard are untouched. Asserted the same way 5.5.0 asserted it for standing authorization: compare a store-declaring repository against an identical silent one, with a positive control that first proves the two actually differ — a store that silently failed to load would make every such comparison trivially equal.
- **SessionStart carries a pointer, never a body.** Counts and freshness only. The store grows without bound while the precedents relevant to any one session are a small subset, and the hook pays its cost on every session including post-compaction reinjection. The projection is checked against a sentinel string planted in the precedent bodies, so a leak fails loudly rather than being caught by a length limit.
- **A declared store that is not there behaves exactly as no declaration** — no error, no changed exit code. This repository declares a private store, so that path is what every other clone and every CI run lands in, and it is tested by actually removing the store rather than by reasoning that the code handles it.
- Three documents enumerated what `keel/config.yaml` holds or which surfaces are user-authored. All now include the precedent store; the config header's "two independent declarations" was written one release ago and is now three.
- No behavior change without a declaration, and nothing to do on upgrade. No new dependency.
- Validator at **97 scenarios**, with four added for the declaration, its inertness, the projection pointer, and the three rules.

## 5.5.0 - authorize once, in a file

First layer of **#34**, which asked why execution keeps stopping for confirmations the owner already decided.

- **A repository can now declare standing authorization once**, in `keel/config.yaml`, over a closed vocabulary: `commit`, `push`, `release`, `archive`. Before this there was nowhere to put such a decision — the task capsule had the vocabulary (`Autonomy boundary:` / `Pre-authorized fallback:`) but no repository-level default to inherit, so a permission granted in conversation died at the next `/clear` and was asked for again. (keel-standing-authorization)
- **A task inherits the declaration only where it authored nothing.** A task that declares its own `Autonomy boundary:` keeps it untouched; a repository-wide default that could overwrite a task's stated boundary would make the capsule unreadable on its own. The compiled capsule names `keel/config.yaml` as the source of any entry it supplied, so an inherited authorization is never mistaken for one the task decided. (keel-task-capsule)
- **It authorizes the action and never the proof.** Every gate, evidence requirement, semantic Review, and the write guard run exactly as before: `keel gate task-complete` returns the same status, the same problem set, and the same failure text whether or not anything is declared. This is asserted, not asserted-to — the test compares an authorizing repository against an identical silent one and first proves the two actually differ, because a declaration that failed to reach the capsule would make every comparison trivially equal.
- **It is not a trigger.** `keel context` returns the same selection and next action either way. Nothing schedules itself and no next task is chosen for you; the declaration removes a confirmation, not the step that reaches the action.
- **An unrecognized action name is reported with the accepted set and authorizes nothing** — including the valid entries beside it. Silently dropping a typo would leave the author believing they had granted something they had not.
- **The apply and archive overlays now route confirmations to the declaration** instead of asking again, and say in the same breath that an undeclared action still requires today's confirmation and that authorization never substitutes for a gate. A repository that declares nothing sees no change on any surface.
- Four documents stated the hard-stop default and the unauthorized-action list unconditionally — the compact-task template and the schema, in both their source and installed copies, plus the resident protocol. All now state the condition. `keel/config.yaml`'s own header no longer introduces the file as if `fast_check` were its only key.
- No behavior change without a declaration: an absent, blockless, or empty `authorize:` block leaves every action hard-stop, which is exactly 5.4.0's behavior. Nothing to do on upgrade.
- No new dependency. The reader is line-oriented like `fast_check`'s, in a new `src/core/config.js` shared by the CLI and capsule compilation; the package still carries one runtime dependency and zero devDependencies.
- Validator at **93 scenarios**, with three added for the declaration, its inheritance, and its inertness.

## 5.4.0 - the projection reaches the human

Closes **#32**, whose analysis of the available channels was correct when written and wrong for Claude Code 2.1.220.

- **The SessionStart projection now reaches the person, not only the agent.** It was delivered entirely through `additionalContext`, which the host injects into the model and never renders, so the only path to the user was an instruction asking the agent to restate it — which requires the agent to comply and requires the user to send a first message. Someone who opened a session and waited was told nothing, which is exactly how the issue was reported. (keel-native-runtime-projection)
- **The channel already existed and Keel was not using it.** The host's common hook-output schema declares `systemMessage` beside `continue`, `suppressOutput`, and `decision`, and consumes it in the same handler as `additionalContext` with no gating by event. Issue #32 concluded the only human-visible seam was `exit 2` plus stderr — true of earlier versions, and the reason it proposed a statusline instead. That proposal is **not** built; its author withdrew it in favour of this.
- **Every branch carries it, degraded ones included.** Idle, ambiguous, blocked, missing CLI, malformed output, and timeout each emit their status, their explicit next command, and the authority note. A fallback that stays silent to the human is indistinguishable from a hook that never ran, which is the failure this change exists to close.
- **Both channels ship, and neither is redundant.** The host's line says what the state is; the instruction to restate it is what surfaces the state the agent is actually working from. Only the second can expose the two disagreeing — as one did during development, when the projection selected a task that `tasks.md` already showed complete.
- **An opt-in panel**, off by default: `KEEL_SESSION_PANEL=1` frames the message in a titled box with a Keel mark, sized to its content so a long change name widens the frame instead of being truncated. The default single line is unchanged and carries the same information, which is enforced rather than intended — the tests strip the frame and the mark away and require the status and next command to survive.
- Three documents asserted that the projection reaches only the agent. All three now state both channels and why the agent still restates the projection; the requirement they justified survives for a different reason.
- No behavior change for a host that does not recognise `systemMessage`: the field is optional in the host's own schema, and the `additionalContext` payload is byte-identical to 5.3.9's. Nothing to do on upgrade.
- Validator at **90 scenarios**, with `native-plugin-session-start` grown to exercise all six branches in both panel modes.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.4.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.9 - the guard's scope is the repository

Closes **#31**, found while verifying the last unverified item of #28 against 5.3.8.

- **A corrupt `keel/guard.json` no longer denies writes outside the repository.** Whether a target lies outside the repository is computable from the event's working directory and target path alone, but the invalid-manifest denial ran first — so a broken manifest blocked scratch and diagnostic work until `keel guard clear`, which is exactly what an author should not have to run to write a file the guard was never protecting. This was not fail-closed reasoning under uncertainty: the one fact required was known with certainty and the guard declined to use it. (keel-touch-write-guard)
- **The boundary is now decided before the manifest is read at all**, not merely before it is validated. Every manifest-derived denial sits structurally downstream of a check that needs no manifest, so a branch added to the manifest section inherits the correct behavior. That matters because this is the third ordering defect in the same function: #28 item 10 was the drift check running before the passthrough, fixed on 2026-07-27 by moving the passthrough up one step. This is the same correction one step further up.
- **The spec now owns the behavior.** The hook's header comment stated the passthrough unconditionally while `keel-touch-write-guard` never mentioned the repository boundary and said a path outside the Touch list is denied — which reads as covering every path anywhere. A reviewer reading the spec would have concluded the opposite of what the code does and reasonably "corrected" the code toward denying. The requirement now states the scope and its precedence, and the outside-Touch requirement is scoped to in-repository paths so the two cannot be read as contradicting.
- The scenario asserts the **precedence**, not the passthrough: it drives the hook through the corrupt-manifest and drift states, because a check of the valid-manifest passthrough alone would have been green before this change. Seven of its eight assertions were already green at red time, which is the evidence that the reordering changes nothing else.
- No in-repository behavior changes. The invalid-manifest, drift, completed-task, and outside-Touch denials all keep their current behavior. Nothing to do on upgrade.
- Validator at **90 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.9; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.8 - the gate reads what it promises

Closes **#29** and **#30**. Both are cases where a structure was read differently from how it is documented, and the gap stayed invisible until it misfired.

- **A task body now ends at the next task or the next `##` heading** (closes #29). `parseTasks` gave a task every line up to the next task or end of file, and a heading did not stop it, so `## Invalidates` and `## Expectation Coverage` were appended to whichever field was open last — the `Evidence`, in every shipped template. A token quoted in either section made that Evidence non-concrete, and the gate then reported a task whose own Evidence was fine. A task group heading leaked into the preceding task's last field the same way. (keel-task-capsule)
- **That also dissolves the contradiction, rather than papering over it.** `invalidation-phrase` requires the searchable wording in double quotes; the concreteness test rejects an angle-bracket slot outside inline code. Once the section is no longer read as Evidence, the same text satisfies both — the two checks were never in conflict, the parser only made them appear so. A control fixture asserts the phrase check was not simply weakened. This mattered most under #16, which requires an invalidation to quote exactly the kind of prose that carries such tokens.
- **Measured, not assumed:** the compiled fingerprints are byte-identical before and after the extent change, so no live change drifts. Both values are now pinned in the suite, so a later extent or capsule-shape change cannot move an anchor silently.
- **`task-complete` refuses a task that recorded no start fingerprint** (closes #30). `anchoredFingerprint` returns null for a non-digest anchor and completion then skipped the comparison entirely, so a task with `Contract: pending` passed with zero problems. It could be implemented against one contract, have its Touch or Verify rewritten mid-flight, and complete clean, purely by never running `task-start --record`. 5.3.7 closed the inferred-selection path; this closes the explicitly named one. (keel-core-gates)
- The missing anchor joins a named task's problem list rather than short-circuiting it, so it cannot hide everything else the task has wrong — the masking shape 5.3.7 removed twice. Selection ambiguity still short-circuits, because there the gate does not know which task the caller meant.
- The change broke 11 existing validator scenarios, every one a fixture that completed a task without ever starting it. That is the behavior being introduced, not collateral damage; each now runs the real loop.

### Upgrade notes

**This is a narrowing.** `keel gate task-complete` now refuses any task whose Evidence `Contract` anchor holds no compiled fingerprint. A repo that never ran `task-start --record` must now run it before completing — the refusal names the command, and `--record` rewrites the anchor in place, so recovery is one command with no manual edit. The step was already the documented loop in `AGENTS.md` and the bootstrap block; it is now enforced rather than assumed.

The `## Invalidates` fix has no upgrade action: it only stops a section from being read as a field it never belonged to, and the compiled fingerprints are unchanged, so no live change drifts.

- Validator at **89 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.8; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.7 - the diagnostic and the template both name what to do

Closes the six actionable findings of issue #28, an authoring-DX report measured at roughly eight extra gate round-trips on one real change — every one of them an authoring-format problem, not a design problem. Item 8 is upstream OpenSpec CLI; items 1 and 10's second half already shipped; item 10's first half is unverified and stays open. Two dogfooded Full-mode changes, archived as `2026-07-28-diagnostics-name-the-cause` and `2026-07-28-templates-pass-their-own-gates`.

### Diagnostics name the cause (closes #28 items 4, 5, 6, 9)

All four are gate diagnostics that knew what was wrong and reported something else. Three of the changes **widen** what is accepted; the fourth adds one refusal, described below.

- **Citing a resolved question no longer re-opens it** (closes #28 item 9). The question scan ran over the whole `Covers` field, so a task whose entry read `F13 (Q1 resolved: …)` was told to declare a pre-authorized fallback for a question it does not carry. The only fix available to the reporter was deleting the strings `Q1`/`Q2` from their traceability text — the check punished the authoring it exists to protect. A `Q<n>` is now read only where it opens a `Covers` entry. (keel-task-capsule)
- **A non-concrete `M<n>` check names the slot it matched** (closes #28 item 5). `unfilledToken` already identifies the matched slot and the `Verify` diagnostic already reports it; the per-check message said only that the check "must define a concrete public check", which is the consequence rather than the cause. An author with several slots in one check had to guess which one was read. An empty or `pending` check keeps the unqualified wording, because there is no slot to name. (keel-task-capsule)
- **A missing verification form is one problem, not nine** (closes #28 item 4). Compact detection read only `isConcrete(Verify)`, so a task that simply had no verification field was reported as an expanded v3 task missing nine fields — ten diagnostics in the reproduction, the one actionable line last. Of those fields `Owner`, `Mode`, `Read`, and `Acceptance` resolve to documented defaults or derive from `Covers`, `Report` is consumed nowhere, and `Candidate Boundary` and `Stop Rules` belong to the coupling contract, which requires them when `Coupling: required`. The expanded required set is now the compact set with `Commands` in place of `Verify`. The new diagnostic replaces only the v3 cascade: `Covers` and `Evidence` still report, so a near-empty task still learns everything it is missing. (keel-task-capsule)
- **`task-complete` refuses to infer a task that never started** (closes #28 item 6; the one narrowing). The reporter asked for the most recently completed task instead, but the documented order is gate-then-checkbox — `assets/bootstrap/AGENTS.md`, `keel-single-task-goal-execution`, and `keel-run-single-task-goal` all put the gate before the box — so first-unchecked is correct there and stays. The narrower hazard is inferring a task that has not started and printing its readiness problems under a heading the author reads as their own task's failure. A started task records a fingerprint in its Evidence `Contract` anchor, and without one there is nothing for completion to compare, so no-arg `task-complete` now returns `ambiguous-completion-selection` naming the inferred task, the most recently checked task, `--task`, and `task-start --record`. An explicit `--task` is never second-guessed. (keel-core-gates)
- **Filed #30 from that task's red.** The unstarted task did not report the wrong problems — it passed clean, zero problems, with `Contract: pending`. `anchoredFingerprint` returns null for a non-digest anchor, so completion compares nothing and says nothing; the fingerprint guarantee reads as unconditional but holds only for tasks that recorded an anchor. This change closes the inference path only. An explicitly named unrecorded task still passes, and making that a hard failure changes completion for every consumer repo, so it is its own decision. (Taken in the next release: it is now refused.)
- **A narrowed refusal is now asserted from both sides** (keel-validation-runner). Each of the three widenings ships a scenario that also asserts the shape which must still be refused, because a scenario checking only the newly-passing shape would be satisfied by deleting the check outright — which is the defect family issue #18 opened.
- **#29 bit three times while authoring this change, and the third time was a hard contradiction.** `invalidation-phrase` requires the searchable wording in double quotes; the concreteness test rejects an angle-bracket slot outside inline code; and `## Invalidates` is absorbed into the last task's `Evidence`. So an entry quoting wording that contains `<n>` cannot satisfy both checks at once, and the resulting failure names a task whose Evidence is fine. Worked around by quoting a slot-free excerpt. (Fixed in the next release, which ends a task body at the next `##` heading; the two checks were never in conflict.)
### Following the template no longer guarantees a refusal (closes #28 items 2, 3, 7)

Both remaining findings are the same shape: an author who copies the shipped template exactly produces something the gate then refuses. Neither gate changes; the templates were disagreeing with rules that were already correct.

- **A requirement written from the spec template validates on first run** (closes #28 item 7). The template's requirement body was the comment `<!-- requirement text -->` with no modal verb, and `openspec validate` requires `SHALL` or `MUST`, so the reporter's 16 requirements produced 16 errors. The body now carries the literal line `The system SHALL` before its behavior slot.
- **The tasks template shows the red-green shape it describes** (closes #28 items 2 and 3). The prose has said since 5.3.4 that `.red`/`.green` come *in addition to* the bare `M<n>` entry, but the only example was the flat form — so the reporter tried annotated labels, was refused, landed on the flat form, and was refused again for the missing bare entry. A third template group now shows a `vertical-tdd` strategy, an untagged check carrying all three Evidence entries, and a `(regression)`-tagged check carrying only its bare entry, each annotated with why. The untagged check is annotated as load-bearing, since a red-green group whose every check is tagged refuses itself.
- **Both are asserted by running the template, not by reading it** (keel-validation-runner). The scenarios fill each template's author-facing slots and hand the result to the tool that consumes it — the real `openspec validate`, and `task-start` over all three template groups. A prose assertion would be satisfied by a template that mentions the rule only in a comment, which is exactly the state that produced the reported failures; and a structural assertion alone would still pass for an example the gate refuses. The templates can no longer drift from the gates without the suite noticing, which is the durable property — the two findings are only today's instances.
- The mechanical slot filler needed three rules the templates taught it: a task title is itself a comment, so own-line comments are stripped while inline ones are filled; a slot may quote an identifier shape like `Q<n>`, whose inner brackets block the outer match unless substitution runs innermost-first to a fixed point; and `Strategy:` is a fixed-vocabulary slot, so it is named explicitly.

### Upgrade notes

- Every currently passing `tasks.md` keeps passing. The three widenings only remove refusals, and the shipped templates gained text without changing any field they already emitted.
- The one behavior to know about: `keel gate task-complete` **without** `--task` now refuses when the first unchecked task has recorded no fingerprint in its Evidence `Contract` anchor. A repo that checks the box before gating, or that never passes `task-start --record`, needs `--task` — which the refusal names. `task-start` is unchanged.
- Validator at **87 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.7; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.6 - the dry run accounts for what the real run writes

Closes issue #27. No install behavior changes; only what the dry runs say about it.

- **`keel --check` printed an empty plan for a run that writes** (closes #27). The OpenSpec overlay refresh is a Node-side step after the Python installer, and `--check` only ran the installer, so the refresh was structurally outside its plan. A dry run exists so a reader can decide whether to proceed; one that under-reports offers a promise it does not keep. `--check` now runs the overlay step in dry-run mode. (keel-target-surface-diagnostics)
- **The one place overlays *were* mentioned was wrong in the opposite direction.** `keel --install --dry-run` announced "would refresh" for every surface without reading any of them — with one stale marker out of six it claimed all six would change. Both dry runs now classify each surface with the same read-and-compare the real run uses, so they name only what would change and report it in the real run's own `refreshed=/current=/missing=` shape.
- The two paths now share one definition of pending work, so a change to what counts as current cannot move one without the other. Measured: with one surface stale, both dry runs print `refreshed=1 current=5 missing=0` and the install immediately afterwards reports the same.
- Filed **#29** while writing this change's own tasks. `## Invalidates` and `## Expectation Coverage` are absorbed into the last task's `Evidence` field, because the field parser appends every non-field line to the current field and a `##` heading does not stop it. Quoting a token like an angle-bracket slot inside either section therefore makes the Evidence non-concrete and `task-start` complains about a task whose Evidence is fine. **5.3.3's fingerprint claim holds** — verified, an added entry leaves the last task's fingerprint byte-identical — but its "stays outside every task body" does not. (Fixed in the release after 5.3.7: a task body now ends at the next `##` heading.) This one is sharpened by #16: an invalidation entry is *supposed* to quote wording that may well contain such a token.
- Validator at **81 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.6; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.5 - the suite stops writing to the repository it validates

Closes issue #26. No product behavior changes; `keel --install` against the source repository is still supported. What changes is that the *test* stops calling it there.

- **A validation run now leaves the working tree byte-identical** (closes #26). `source-repo-bootstrap-skip` ran a real `keel --install --target claude` against the repository root to prove that install skips `AGENTS.md` in Keel's own repo. It asserted the skip and nothing else, so the install's overlay refresh silently rewrote the `.claude/` markers and `CLAUDE.md` every time. The scenario now builds a fixture carrying the two signals `is_keel_source_repo` actually reads — a `package.json` named `@christang/keel` and a `plugins/keel/` directory — and additionally fails naming any file the install rewrote without announcing it, which is the assertion whose absence was the real defect. (keel-validation-runner)
- **The worse half, and the reason this is not just tidiness.** The marker-alignment check added in 5.3.4 was green on the `.claude/` side *because the suite wrote those markers*, not because anything guaranteed them. One run demonstrates both fixes at once: rolling a `.claude/` marker back to `5.3.3` and running `npm test` now leaves it at `5.3.3` **and fails** with `shipped version marker disagrees with the package version 5.3.4`. Before, the same rollback ended the run repaired and green. A check whose input its own run produces cannot fail, however green it reports.
- A baseline check refuses any scenario passing the repository root to a mutating Keel command, naming file, line, and invocation. It keys on the subcommand rather than on the root, so the many read-only invocations — `--help`, `--version`, `--doctor`, `gate …` — stay legal. The sweep confirmed the relocated call was the only offender.
- This is the third form in the family issue #18 opened. First: a check that compares nothing, because its root does not exist. Second: a check comparing a directory against itself (`dist_root = source_root`). Third: a check kept green by a side effect of the same run. The shared question that catches all three — **can this assertion's input be changed by the process running it?**
- Filed #27 from the same investigation: `keel --check` prints an empty dry-run plan while `keel --install` reports `refreshed=1` and rewrites a file, because the overlay refresh runs outside the action plan. A dry-run that under-reports is why this side effect stayed invisible to anyone reading the plan.
- Validator stays at **80 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.5; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.4 - refusals that name what they accept, and checks that actually run

Closes issues #15, #18, #20, #21, #22, and #23. Both gate changes **widen** what is accepted, so every currently passing tasks.md keeps passing; two narrowings are called out below.

### Statements that stopped being true (closes #15, #22, #23)

- **The consumer bootstrap now names the record-write exemption** (closes #15). It said Touch is the write boundary "for product files" and left the reader to infer what the qualifier excluded; the inference actually made is that `tasks.md` belongs in Touch, the trap #8 reported. It now says "Touch bounds product writes; the change's own dir is exempt." Room was made by listing one guard opt-out instead of two — `keel guard clear` is unchanged as a command, it just no longer costs resident bytes — so the block **shrank** to 1012 against an unchanged 1024-byte budget. (keel-openspec-surface-overlay)
- **Live specs stopped requiring versions that already shipped** (closes #22). A sweep found **seven** version-pinned statements across two capabilities — `3.0.0`, `4.0.0`, a forbidden `2.7.0` — all false at 5.3.4, one of them asking for version markers on the retired `dist/` tree. The requirement naming a version is replaced by the invariant it was reaching for: every shipped marker agrees with the package version. Zero version literals remain in live specs.
- **That invariant is now enforced rather than asserted** (closes #23). Baseline validation walks every shipped `.md`/`.json`, extracts each `keel:… version=` marker, and fails naming the file when one disagrees. The marker list is discovered, not declared, so it cannot become the next thing to fall behind, and `bump_version.js` sweeps the same set — all twelve markers move in one step instead of `.codex/` waiting for someone to remember.
- **Correction to the 5.3.3-era account of that drift.** It was recorded as "the release bump carries `.claude/` along and leaves `.codex/` behind". That was wrong: `bump_version.js` never touched either. The validator scenario `source-repo-bootstrap-skip` runs a real `keel --install --target claude` against the repository root, and that install silently refreshed the Claude overlays. So it was "a test installs one target and nothing installs the other" — and a test mutating the working tree is its own defect, filed as **#26**.
- **The contract-anchor guarantee states its bound** (closes #24 as documented). An anchor is reverifiable while its change is live; once archived it is a historical record. The boundary turned out to be **enforced** rather than merely undocumented — the gates reject a change name under `archive/`, so no CLI path recompiles an archived task. **Second narrowing:** `bump_version.js` compared an LF changelog header against a CRLF working copy and aborted after every marker had been written, leaving the repository half-bumped; fixed.

### A regression check can stand on its own (closes #21)

- **A red-green strategy no longer demands a red that cannot exist.** It required `.red` and `.green` for every `M<n>`, but a regression check asserts that something already green is still green and has no honest red. The author's only options were to fabricate one or to fold the guard into the behavior check — this repository took the fold twice while shipping 5.3.2 and 5.3.3, and recorded both times that it cost expressiveness. The gate's shape was deciding the task's decomposition. (keel-task-capsule)
- An `M<n>` may now carry a comma-separated tag set after its label: `fast`, `full`, and the new `regression`. The set form exists because a regression check is exactly the kind you want in the fast pre-push loop, so `M3 (fast, regression): …` had to be sayable.
- Two properties keep the tag from becoming an escape hatch. A red-green strategy must retain **at least one untagged check**, refused at task-start as `regression-only-strategy`. And the tag lands in the compiled capsule, so the exemption is a visible term of the contract rather than a silent skip. A tagged check is exempt from red-green, **not** from evidence: its bare `M<n>` entry is still required.
- Untagged checks emit no tag key at all, following the 5.2.2 layer-tag precedent, so **no recorded contract fingerprint moves**. Proven on real tasks rather than fixtures: this change's own 1.1 and 3.1 recompile to the values captured before any of the code existed, and emitting the key unconditionally moves both.

### A durable owner can be a file the repository keeps (closes #20)

- **`Durable owner:` accepted three prefixes and the refusal said only "lacks a durable owner".** An author pointing at their own ledger — `openspec/FOLLOWUP.md` in the report — was told the entry had no owner while it plainly named one, and could only find the boundary by trial. (keel-expectation-slice-evidence-gates)
- The whitelist verified nothing: a gate runs without network, so it cannot resolve a URL, and it never confirmed a `keel/archive/…` path either. A repo-relative path is the one form it *can* check, which made it the least defensible thing to refuse. Now a URL is accepted on shape and **any repo-relative path is accepted on existence**, across all three places the form is shared — Review `Findings`, `## Expectation Coverage`, and `## Invalidates`.
- **Narrowing, deliberate:** a path with no file behind it is now refused by name (`invalidation-owner-missing` / `expectation-owner-missing`). Previously a `keel/archive/…` path passed without existing. A note nobody wrote owns nothing.
- `keel/HANDOFF.md` is still refused although it exists — existence is necessary, not sufficient, for something the protocol defines as a pointer. In `Findings`, which is free prose, a path counts only when it follows `Durable owner:`, because mentioning the file a finding concerns does not give that finding an owner. That rule bit its own author within the hour: the first draft of task 2.1's Findings named an archive note in passing and `task-complete` refused it.
- Every refusal now lists the accepted forms from one shared string, so the three messages cannot drift apart.
- Authoring surface: the tasks template, the `tasks` artifact instruction, and the resident protocol all carry both rules. The new scenario reads the instruction the way an author receives it — install into a temp repo, scaffold a change, ask the CLI — rather than from the schema file it is composed from, so a change that never reaches the author fails. Also fixed there, #21's second report: the template read as though `.red`/`.green` **replace** the bare `M<n>` entry, when the gate has always wanted all three.

### A check that fails by doing nothing (closes #18)

- **Six assertions covering the packaged OpenSpec schema had never executed** (closes #18). `packaged_openspec_schema_install_paths()` resolved a root under `dist/` — a tree the validator itself asserts has been removed — and answered `[]`. All six call sites were `for … in <empty>`, so whether `keel --install` writes the schema into a consumer repository, and whether `--uninstall` and `--clear` remove it, had no executing verification at all, while `keel-openspec-surface-overlay` requires that behavior. The helper now resolves `assets/openspec/schemas/keel-spec-driven`, the root `install_to_repo.openspec_schema_actions` reads, and **raises** on a missing root. The installer already raised on exactly that condition; the same fact being fatal there and silent here was the defect, not the wrong path string. (keel-validation-runner)
- The restored coverage is real and was measured, not assumed: with the old helper, deleting a packaged schema template from an installed fixture left `thin-native-install` passing clean. `cli` and `uninstall` turned out to have adjacent nets that catch the same fault with a vaguer message, so for those two this sharpens the diagnostic rather than adding a catch — recorded as measured rather than claimed as more.
- **All four restored scenarios passed on first real execution**, so nothing was hiding behind the vacuity. Had one failed it would have been a product defect, which is why the change was authored to stop and reauthorize rather than fix inline.
- New: `validate_paths` reads the validator's own source and fails on any line building a `Path` into a retired distribution tree, naming file, line, and expression. It keys on the construction form, so the retirement list itself and the README and `package.json` literals that must name `dist/` stay legal. Seven live instances failed it before the sweep.
- Removed: `run_keel_hook` (zero callers, pointing at a hook the custom distribution took with it); `compact-task-authoring`'s projection loop, whose comparison `invalidation-authoring-surface` now performs against the copies that exist; and `validate_openspec_schema`'s source-versus-dist diff, which assigned `dist_root = source_root` and so compared a directory against itself. Both survivors were mutation-tested to confirm the deletions cost no coverage. The package-hygiene loops were repointed rather than removed, and now scan the roots `package.json` actually ships.
- The shape worth naming: this is issue #16's rule turned on tests. #16 required an invalidation entry to quote a *searchable symptom phrase* because the text that goes stale is the text you were not thinking about. The same asymmetry governs assertions — the ones that go vacuous are the ones nobody rereads, and a check whose failure mode is silence never asks to be reread.
- Filed #22 from the same sweep: `keel-expectation-slice-evidence-gates` still carries a live requirement pinning the version to `3.0.0` and asking for `dist/` asset markers.
- Filed #24 from task 1.1: recompiling an archived task no longer reproduces its recorded fingerprint, all 47 of them. It blocks nothing — archived tasks are never resumed — but it is why the fingerprint evidence above uses before-and-after values rather than the archive as a corpus.
- Validator at **80 scenarios**.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.4; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.3 - a change declares what it makes stale

Closes issue #16. **Migration: every change in flight gains a required `## Invalidates` section in tasks.md**, and `keel gate task-start` refuses without it. The migration is one line — `- None.` — and the template supplies it for new changes.

- **The Task Authoring Gate now asks what a change invalidates** (closes #16). Follow-up Ownership governs work a change left undone; nothing governed the opposite shape — statements left standing by work the change *completed*. A fix is correct and still makes every sentence describing the old behavior wrong, and no gate, spec, or checklist asked. On the day that produced this issue, ten changes shipped and the closing audit found stale statements created by that same day's fixes. `task-start` now requires a `## Invalidates` section: one `- I<n>: "the wording that is now wrong" — where it lives.` entry per stale statement, closed by `Updated by:` naming tasks of this change, a `Durable owner:`, or a `Discard reason:`, or `- None.` when nothing is invalidated. (keel-expectation-slice-evidence-gates)
- **An entry must quote a searchable phrase, not merely list paths.** This is the load-bearing constraint rather than a formatting preference. The text that goes stale is the text the author was not already holding in mind — every miss in the recorded case was a file that merely mentioned the behavior, while every catch was a file already open — so a list of remembered locations reproduces the failure it is meant to prevent. A location-only entry is refused as `invalidation-phrase`.
- **Asked at authoring time, not at the close.** The whole value is that affected paths enter Touch before implementation; asking at `change-close` finds the same facts *after* the reauthorization it was meant to prevent, which is what happened four times in the recorded case. Closure is checked for form, not completion — at authoring time the named updater has not run, so completion is structural: that task carries the paths in its Touch and passes its own gate. Nothing re-verifies at the close, which is the accepted cost of a single checkpoint.
- The section is a sibling heading, so it stays outside every task body and **moves no capsule fingerprint**. The compact parser slices a task body to the next task or EOF, so a trailing block that is not a `##` heading would be absorbed into the last task's final field.
- Authoring surface: the shipped tasks template carries the section with a `- None.` default and its example inside the guidance comment, the `tasks` artifact instruction describes the entry and closure forms, and the resident protocol names it under Completion gates. Two resident sentences were **corrected** rather than supplemented — `task-start` was described as returning the capsule and fingerprint, and Follow-up Ownership read as the complete account of what a change owes at its close.
- Found by the new rule, on its own author: a symptom search for the stale wording surfaced the `tasks` artifact instruction in both schema copies, a surface the change's own proposal had not listed. That is the argument for searching by symptom rather than recalling by filename, demonstrated by the change that introduced it.
- New: the `invalidation-authoring-surface` scenario asserts the repo-local and packaged schema copies are byte-identical. `compact-task-authoring` intended that check but compares against a canonical root absent from this layout, so its `rglob` iterates nothing and has been silently vacuous; the dead loop itself is issue #18. Validator at **75 scenarios**.
- Adding the gate broke 17 existing fixtures, each repaired with the same single line a consumer will add — the migration cost measured rather than estimated.
- npm note: **5.3.2 was tagged but never published**, because its whole change was in the plugin script and `bin`/`src` were byte-identical to 5.3.1. This release does change the CLI.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.3; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.2 - the session projection stops talking only to the agent

- **SessionStart projection now instructs the agent to disclose what it found.** The projection is emitted as `additionalContext`, which the host injects into the agent and never renders for the human, so a session would open, the hook would fire, and the user would still have to ask where the work stood. Nothing was broken — the projection was accurate and invisible, which is worse, because a projection nobody sees is a projection nobody checks against OpenSpec and Git. Every branch now carries one line asking the agent to state status, selection, and next action in its first reply: the ready branch, the shared non-ready branch, and all three fallbacks. The degraded branches are the point — a missing CLI or a timeout is exactly the case where the agent's silence reads to the user as established continuity. The instruction confers no authority: the projection still selects nothing, records nothing, and starts nothing. (keel-native-runtime-projection)
- **The resident protocol carries the same rule**, so it holds when no plugin projection runs. A host loads its plugins once per session and can hold a stale set for reasons no repository check can observe — which is not hypothetical, it is why the write guard sat inert through an entire session of this project's own development. The `native-plugin-session-start` scenario reads the shipped `AGENTS.md` rather than a fixture, and pins the two rules that section already carried alongside the new one, because adding a rule to a resident block is precisely where a quiet substitution happens.
- Coverage gained an idle fixture: the scenario previously jumped from a ready repository straight to an ambiguous one, so the most common real state — an OpenSpec repository with no active change — went unexercised.
- The consumer bootstrap does **not** carry this rule. Its managed block has roughly seven bytes of headroom against the sub-1024-byte assertion, and in a consumer repository `keel --install` rewrites `AGENTS.md` from that block — so for consumers the bootstrap is the only durable carrier, and it is the one place the sentence will not fit. That is the same wedge as issue #15 and remains open with it.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.1 - the full gate runs in CI; a finished task no longer fails the next one

Closes issues #10 and #13. With #8 and #15 item 1, every issue opened against 5.2.x is now resolved except the resident-block byte budget.

- **A finished task's uncommitted work is no longer the next task's scope failure** (closes issue #13, its last item): `task-complete --base HEAD` diffed the worktree and attributed every changed path outside the selected task's Touch, so when the previous task of the same change had finished but was not yet committed, its files landed on whoever ran next. A path is now withheld from the selected task when a **checked** task of the same change declares it in Touch — derived from `tasks.md`, which the gate had already parsed, so no new state and no fingerprint change. Only a checked sibling counts: an unchecked task's Touch is a plan, not a record. The exclusion is **reported, not silent** — a base comparison cannot establish which task wrote a path, so a warning names the path and the owning task. The per-task commit habit stays the better practice; forgetting it no longer produces a diagnostic naming a file the author never touched. (keel-core-gates)
- **Keel runs its own full gate in CI** (closes issue #10): the 70-odd validator scenarios' only regression net was a pre-push hook on one Windows machine, which is also what `keel-verification-layering` already said should not be the case — it places the full gate "at CI or `keel gate change-close`". Two things blocked it, both smaller than the comment in `publish.yml` implied: **two** scenarios hard-required local `codex`/`claude` CLIs, and **six** assertions hardcoded Windows path separators. `.github/workflows/test.yml` now runs `npm test` on `ubuntu-latest` for every push and pull request; `publish.yml` is untouched and keeps only its tag/version guard. (keel-validation-runner)
- **An absent external runtime skips instead of failing.** A scenario exits `3` when a runtime it probes is not installed — `0` pass, `1` fail, `2` unknown scenario, so conflating an unavailable runtime with either would hide both. `--all` counts skips separately, names each with its reason, and **excludes them from the verified count**, so the number in evidence is the number actually run. The reason is narrow by design: an inconvenient assertion, a hard fixture, or a platform difference is a failure, never a skip. (keel-validation-runner)
- **Assertions no longer encode the host path separator**: a `posix_paths` helper folds captured output and assertions state the forward-slash form — not branching on the platform, and not accepting both spellings, which would pass on a platform printing neither correctly. (keel-validation-runner)
- **Resident-block topics are matched as topics, not as prose** (closes issue #15 item 1): the ten required entries were a flat substring list, so the consumer bootstrap's wording was pinned character-for-character by a check whose purpose is only that the block still covers its topics. An entry may now be a **literal** — for a command, marker, or identifier, where a rename must fail — or a **pattern**, for prose whose wording may move; the diagnostic says which kind was missing. Only the entry that had demonstrably blocked work is converted. (keel-validation-runner)
- The consumer bootstrap now says Touch is the write boundary **for product files**, so a consumer no longer infers that Touch bounds every write. Naming the record-layer exemption outright still does not fit the block's 1024-byte budget — measured at 3 bytes over — which is what remains of issue #15.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.3.0 - Touch layering: records are not product, and a repository action is a legal task

Closes issue #8. Minor rather than patch: the write guard's decision changes, and there is a new task mode.

- **A task's own change directory is a record-write layer** (issue #8 example 1, and the five reauthorization cycles in its comment): `keel-core-gates` already required that `keel/guard.json` and paths under the selected change's own `openspec/changes/<change>/` directory not be attributed as outside-Touch failures — they are the authoring artifacts the completion gate is completing against — and `task-complete` implemented exactly that. The write guard did not: it denied writes there, and it hashed that directory's `tasks.md` as authority, so **ticking a checkbox or appending Evidence locked the task out of its own bookkeeping**. Declaring `tasks.md` in Touch, the more careful act, produced the worse experience. The guard now derives the same record prefix from the manifest field it already carries — writes under it are allowed undeclared, and recorded authority entries under it are skipped for drift. **No manifest schema change**, so an older plugin hook against a newer CLI keeps its previous behavior instead of failing closed. (keel-touch-write-guard)
- **Post-completion denial is now stated, not inferred**: byte hashing was also what incidentally stopped a checked task from writing. A checked task now gets no further product writes by an explicit checkbox check, while its own records stay writable so it can finish the Evidence its completion gate requires. (keel-touch-write-guard)
- **Write-time drift detection is narrowed, deliberately.** A hook that cannot compile a capsule cannot tell a contract edit from a record write in the same file. Contract drift inside the change directory — a moved Touch, Verify, Covers, title, or boundary — is now caught by `keel guard status` and `keel gate task-complete`, which compile and compare the fingerprint, rather than at the next write. Authority *outside* the change directory still denies at write time. A new spec scenario states where each is caught. (keel-touch-write-guard)
- **`Mode: repo-action`** (issue #8 example 2): a task whose whole effect is an authorized repository-level action — a commit, a tag — writes no worktree file, so it had no concrete Touch; it is not `diagnose-only`, because it has real side effects needing evidence; and `Touch: none` was accepted for no other mode. The reporter was forced to name a path the task did not write, which then tripped the drift defect above. `repo-action` requires `Touch: none`, carries `must not write product files`, and is the one mode whose prohibitions omit `must not commit`. Push, sync, archive, and marking tasks complete stay prohibited. Whether the action performed was the authorized one remains a Review judgment; the capsule fixes the write posture, and the mode is recorded in the fingerprint. Rejected: `Mode: implementation` with `Touch: none`, since `implementation` means "modify only Touch files" and a mode meaning the opposite should not share its name. (keel-task-capsule)
- Authoring surface: the shipped `keel-spec-driven` tasks template and the resident protocol name the new mode and the record layer. The consumer bootstrap could not carry the record-layer qualifier — it is 1013 bytes against a 1024-byte budget and its wording is a literal required topic — so that gap is tracked as issue #15.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.3.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.2.4 - Keel's own surfaces stop manufacturing work and stop overstating what they know

- An issue tracker can own a follow-up (closes issue #12): `keel-expectation-slice-evidence-gates` requires "a durable follow-up owner" without constraining its form, but the gate enumerated three — a `Discard reason:` prefix, a `keel/archive/…` path, or an existing `openspec/changes/…` artifact — so a project whose declared owner is an issue tracker had to write a local note per finding whose only job was to be a shape the gate recognized. An absolute `http`/`https` reference is now accepted, in both the Review `Findings` check and the `## Expectation Coverage` `Durable owner:` check, and both rejection messages list it. The accepted-form list moved into one shared constant so a form added to one check can no longer be missing from the other. Every form each check accepted before is still accepted, and `keel/HANDOFF.md` is still refused. (keel-core-gates)
- A gate run no longer dirties `git status` (closes issue #11): `task-start` writes `keel/guard.json` and nothing declared it ignorable, so every gate run left an untracked file — and since `task-complete` attributes working-tree paths against Touch, that was a permanent exception the author re-adjudicated at every completion. `keel --install` now scaffolds `keel/.gitignore` declaring it, reusing the scaffold-once strategy so a project's own file is never rewritten. (keel-touch-write-guard)
- A written guard manifest is not observed enforcement (closes issue #14): `Guard: started` means the manifest was written, and authors read it as "writes are being checked now". The two came apart when a session kept plugin state that predated a marketplace switch — the manifest was valid and the PreToolUse hook never ran. Every guard result now carries a second standing statement: the status describes the manifest, enforcement runs as a runtime hook in the host that Keel cannot observe from the repository, and a written manifest is not evidence that any write was checked. This is the same caution `--doctor` already applies when it refuses to infer activation from a target's name. (keel-touch-write-guard)
- Keel's own developers are told to run Keel's own CLI (closes issue #13 item 3): a bare `keel gate …` resolves to the installed package, so when the repository under change *is* Keel, gate commands verify the released CLI rather than the working tree — and the failure mode is a silently stale result, not an error. `keel --doctor` now reports one advisory line, gated on `isKeelSourceRepo` so consuming projects never see it, naming the invocation to use instead including the explicit repository argument the local entry point requires. Issue #13 item 2 stays open. (keel-target-surface-diagnostics)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.2.4; the OpenSpec dependency pin stays `^1.4.1`.

## 5.2.3 - diagnostics name their cause; reauthorizing a task no longer needs a hand edit

- No silent compact-to-v3 downgrade (closes issue #7): `requiredFieldProblems` used to pick between the compact v4 and legacy v3 required-field sets with `isConcrete(Verify)`, so a valid v4 task whose `Verify` prose contained angle brackets silently compiled as v3 and reported seven fields the author never intended to use. A non-concrete `Verify` now produces its own `non-concrete-verify` diagnostic naming the offending token and stating that the expanded v3 fields are not required. (keel-task-capsule)
- Documented patterns are writable in task fields: the unfilled-token test now strips inline code spans before looking for a slot — and does so *after* the empty test, so a field whose whole value is one span is not read as empty — covering all four token forms, not only angle brackets. A token left bare outside backticks is still reported. Issue #7's original reproduction goes from 10 problems to 0. (keel-task-capsule)
- Covers and authority diagnostics name their cause (closes issue #7): `unresolved-covers` now states when a requirement name in the target capability contains the ` / ` hierarchy separator, and an over-segmented reference whose first segment names an existing capability fails loudly instead of degrading to an unlinked `legacy-task-reference` with empty Acceptance — which was the worse half of the reported defect, since the *correct* spelling passed silently. `unresolved-authority` now names the exact field and line prefix it wants (`Autonomy boundary:` / `Pre-authorized fallback:`) instead of pointing at `design.md`. (keel-task-capsule)
- Dev-only checks are scoped to Keel's own repository (closes issues #6 and #9): a new `isKeelSourceRepo` predicate — `package.json` name `@christang/keel` **and** `plugins/keel/` present — with a Python mirror in the installer. `keel --doctor` omits the `native plugin source` line in consuming repositories, where it was permanently `missing` with remediation telling an author who had just installed the plugin to install the plugin; and `keel --install` skips the `AGENTS.md` bootstrap write inside Keel's own repository, printing an explicit skip line, instead of overwriting the protocol file and turning the repository red. (keel-target-surface-diagnostics)
- Recording a contract fingerprint is idempotent (closes issue #13 item 1): `keel gate task-start --record` used to refuse whenever the selected task's anchor was anything but the literal `- Contract: pending`, so the recovery path Keel's own drift diagnostics prescribe — "reauthorize through `keel gate task-start`" — required hand-editing the fingerprint line back to `pending` first, a manual step that ran five times in one dogfood session and risks silently revoking another task's authorization. `--record` now replaces the anchor whatever it holds and refuses only when the task has no `- Contract:` line at all. The result reports which of three outcomes occurred — `recorded`, `rerecorded`, `unchanged` — and carries the replaced value; an `unchanged` outcome writes nothing, so gate write-boundedness is tightened rather than loosened, and a re-record landing a different fingerprint warns that evidence produced under the previous contract is stale. (keel-core-gates)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.2.3; the OpenSpec dependency pin stays `^1.4.1`.

## 5.2.2 - verification layering: fast inner-loop pre-push vs full gate

- Verification layering (closes issue #5): a new `keel-verification-layering` capability and a "Verification layering" section in both READMEs document splitting verification into a **fast inner-loop check** (seconds, run at a local pre-push and during iteration) and the **full gate** (the complete or slow suite — golden byte-determinism tests, cross-platform runs — run at CI or `keel gate change-close`), so a slow suite never blocks `git push`. Generic pre-push hooks that run the full suite are the trap this convention avoids. (keel-verification-layering)
- Fast-check declaration and opt-in pre-push: projects declare their fast inner-loop command as `fast_check:` in a new `keel/config.yaml` that `keel --install` scaffolds once (a commented template it never overwrites). `keel --install --with-git-hooks` — an explicit, opt-in flag — reads `fast_check`, writes a `#!/bin/sh` `.githooks/pre-push` that runs it, and sets `core.hooksPath` to `.githooks` (per-clone, repo-local, reversible); it refuses when no `fast_check` is declared, a plain `keel --install` never touches git config, and `keel --uninstall`/`--clear` unset `core.hooksPath` only when Keel set it to `.githooks`. `keel --doctor` gains a read-only "Fast pre-push surface" section reporting the `fast_check`, the pre-push hook, and `core.hooksPath`.
- Task-capsule Verify layer tag: a task capsule `Verify` check may carry an optional `(fast)` or `(full)` tag after its `M<n>` label to mark which checks the fast inner loop runs; an untagged check is `full`. The tag is declarative — it never changes check text, Evidence label mapping, or what `change-close` requires — and the compiled capsule emits the layer only for `fast` checks so untagged checks keep a byte-identical shape and fingerprint. (keel-task-capsule)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.2.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.2.1 - self-update defaults to the npm registry; lens vocabulary and rename-scope fixes

- Self-update defaults to the published registry package (closes issue #4): `keel --update` now defaults its fetch source to `@christang/keel` (a registry-type spec) instead of the `github:TanglmChris/keel` git spec, so `npm pack` no longer performs a git-type fetch that hard-fails with `EALLOWGIT` in npm environments that disable git-type fetches — the published `latest` is the canonical released CLI. An explicit `--source` argument or `KEEL_UPDATE_SOURCE` git spec still installs an unreleased build; the `keel-native-plugin-package` "self-update defaults to the published registry package" requirement and the `update-default-registry` validator scenario lock the default (and the existing `update-pack-install` scenario still proves the git override). (default-self-update-to-registry)
- Lens vocabulary modernization: the retired `--profile` flag's rejection now points at user-authored lenses (`keel/lenses/*.md`, scaffolded with `keel lenses add`) instead of the removed "bundled with keel-align-expectations" mechanism it used to name; the generic "profile" vocabulary is swept to "lens" across the sourcing/alignment/evidence-gate specs and both design templates (v3-artifact `keel-profile-*` references preserved); and the `keel-domain-profiles` capability is renamed `keel-domain-lenses`, with the `domain-lenses` validator scenario updated to match. (modernize-lens-vocabulary)
- Rename-aware scope attribution: `keel gate task-complete`'s scope check no longer false-fails a `git mv` rename whose old and new paths are both in Touch — `gitPaths` now splits a porcelain `old -> new` status entry into its two independent endpoints so each is attributed against Touch. A `keel-core-gates` scenario and the `scope-rename-attribution` validator scenario lock the behavior. (attribute-renamed-paths-in-scope)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.2.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.2.0 - pluggable domain lenses; gate authoring-surface and install/runtime honesty

- Domain guidance is now pluggable and user-authored. Keel core keeps only the mechanism — detect a domain signal, load the one matching lens, feed it to alignment/execution/review — while the lens *content* lives in the repository at `keel/lenses/*.md`. Each lens is self-describing: an `Applies when:` header states its trigger signals and an `Execution and review checks` section carries the depth. The `keel-align-expectations`, `keel-tdd-or-test-first`, `keel-debug-failure`, and `keel-review-checklist` skills consult only the matching lens and load nothing when none matches; core no longer bundles any domain knowledge.
- The three former built-in references ship as opt-in templates under `assets/lenses/` (`web`, `hardware`, `hardware-dsl`) and are never installed automatically. New CLI: `keel lenses list` shows shipped templates and installed lenses, and `keel lenses add <name>` scaffolds a template into `keel/lenses/`, refusing to clobber an existing lens without `--force`.
- Renamed the domain vocabulary from "reference/profile" to "lens" across `AGENTS.md`, the keel-spec-driven schema and tasks template (source and repo copies), and the READMEs; the `authoring-continuity` and `domain-lens-scaffold` validators assert the new wording and CLI behavior.
- `keel --doctor` now reports a "Domain lens surface" section — the shipped lens templates as present or incomplete, any lenses installed in `keel/lenses/`, and a migration warning for a leftover v3 `keel-profile-*` skill (reported, left untouched, and never treated as active capability state).
- Gate authoring-surface alignment (closes issue #1 cases B/C/D): `keel gate task-complete` now accepts `Status: done`, and the accepted Review Status vocabulary (`pass, passed, complete, completed, ok, done`) is single-sourced across `gates.js` and `context.js` and documented in the `keel-task-capsule/v1` template and tasks instruction; the `semantic-review` error names the failing field and lists the accepted tokens. The keel-spec-driven tasks template now ships the `## Expectation Coverage` section that `change-close` requires (with a `- None.` default and an `E<n>: … Covered by:` example), and the `finding-owner` gate, template, and instruction enumerate the accepted Findings forms (`none`, a `Discard reason:`/`Discard rationale:` prefix, a `keel/archive/…` path, or an existing `openspec/changes/…` artifact; not HANDOFF); both errors carry a format sample.
- Install and runtime honesty (closes issue #1 case A, #2, #3): keel-* behavioral skills are now honestly reported as plugin-delivered — the dead `dist/`-sourced install path is removed, `keel --help` no longer claims the CLI installs `.claude/skills/keel-*`, and `keel --doctor` reports keel-* as a plugin surface with remediation. A new `keel openspec …` passthrough resolves OpenSpec through Keel, and the apply/archive overlays direct OpenSpec calls through it; `keel --doctor` downgrades `openspec` from `ok` to a warning when only a non-PATH nested shim resolves, naming the failure and the working invocation. The archive overlay now directs `openspec archive --skip-specs` after `/opsx:sync` has already promoted the spec delta (archive is not idempotent) and reminds the author to run `keel guard clear` (the read-only gate never clears the guard).
- Record-compatible template anchor: the keel-spec-driven tasks template emits the literal `- Contract: pending` anchor that `keel gate task-start --record` rewrites in place, so recording a fresh scaffold needs no manual trim.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.2.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.1.2 - CI: automated npm trusted publishing

- Added a GitHub Actions workflow (`.github/workflows/publish.yml`) that publishes the package to npm via OIDC trusted publishing when a GitHub Release is published, after running the full validation suite and asserting the release tag matches the package version.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.1.2; the OpenSpec dependency pin stays `^1.4.1`.

## 5.1.1 - public-release preparation: MIT relicense, bilingual README, documentation accuracy, privacy scrub

- Relicensed under MIT: a root `LICENSE` file is added and the npm package plus both native plugin manifests share the `MIT` SPDX id (previously `UNLICENSED`).
- The README is split into an English front page (`README.md`, now the default) and the comprehensive Chinese manual (`README.zh-CN.md`), both rewritten around the v5 native-plugin surface with a shared language switcher; the feature-documentation validators (`native-tasks-view`, `plan-funnel-guidance`, `domain-execution-references`, `precompact-probe`, `touch-guard-surface`, `validation-runner`, and the Dedicated Skill Policy check) now assert against the Chinese manual.
- Documentation accuracy: the target table, install-output list, and the retired `UserPromptExpansion` sync/archive hook claims across the README and `AGENTS.md` now match the real v5 install path — `keel --init` writes only the AGENTS.md bootstrap, the CLAUDE.md import, `openspec/config.yaml`, and the schema/overlay; execution skills and the SessionStart/PreToolUse hooks ship in the plugin; and `/opsx:sync`/`/opsx:archive` completion gates through `keel gate change-close` plus `keel-review-checklist` (capability `manual` on every target).
- Removed the orphaned v3 `.agents/keel/keel-adapter.js`; the Codex `.agents/plugins/marketplace.json` stays canonical.
- Privacy for the public repository: scrubbed the Windows username and personal path placeholders from tracked archive documents, and added `.claude/settings.local.json` to `.gitignore`.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.1.1; the OpenSpec dependency pin stays `^1.4.1`.

## 5.1.0 - authoring-artifact scope exemption, parallel validation runner, recorded contract anchor, spec-traceable validator pins

- `task-complete --base` no longer attributes changed paths under the selected change's own `openspec/changes/<change>/` directory as outside-Touch scope failures, so a change can be completed under an explicit base before its authoring commits land; other changes' directories, the archive tree, specs, and schemas stay attributable and no-base behavior stays warning-only. The tracked v3-era `.agents/skills/keel-*` copies are removed (the native plugin distribution stays canonical). (exempt-authoring-artifacts-and-clean-agents-legacy)
- `validate_plugin.py` gains one ordered scenario registry driving `--scenario` dispatch and a new `--all [--jobs N]` runner that executes every scenario as a parallel subprocess, fail-loud, with output replayed in registry order; `npm test` becomes a single `--all` invocation and drops from 3-4 minutes to roughly 25 seconds. Registration is enforced through registry membership instead of grepping the npm chain. (consolidate-and-parallelize-validation-runner)
- `keel gate task-start --record` writes the compiled capsule fingerprint into the selected task's Evidence by replacing exactly its literal `- Contract: pending` line; a non-pending or missing anchor refuses deterministically and writes nothing. The capsule fingerprint excludes Evidence values, so recording never drifts the contract or an active guard. The permitted gate writes become the disposable guard manifest plus this opt-in anchor replacement. (record-contract-anchor-on-task-start)
- The `expectation-alignment-skill` validation asserts only document structure and spec-traceable contract anchors — each retained literal cites the `keel-expectation-alignment` requirement or scenario that names it — instead of pinning roughly forty sentence-length and common-word phrases, so editorial rewording no longer forces paired validator edits. (pin-skill-validation-to-contract-anchors)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.1.0; the OpenSpec dependency pin stays `^1.4.1`.

## 5.0.0 - retire grill, thin execution skills to contract content

- **BREAKING** `keel-grill-open-questions` is retired: the source skill, plugin distribution copy, CLI/installer listings, and all schema/docs references are removed. `keel-align-expectations` deep alignment is the only question-loop entry. `keel --install`/`--init` removes byte-identical previously packaged copies (v4 redirect and v3 dist variants) from target repos and preserves user-modified copies with a manual migration warning, mirroring the v4 profile-retirement pattern; the new `grill-retirement` scenario locks the surface absence, fresh-install behavior, both target migrations, and the preserve path. (retire-grill-and-thin-execution-skills)
- `keel-tdd-or-test-first`, `keel-debug-failure`, and `keel-align-expectations` are thinned to Keel-unique contract content: procedural teaching the host runtimes now natively provide (red-green loop mechanics, horizontal-slicing narrative, mocking tutorial, generic diagnosis and interview mechanics) is dropped or demoted to a one-line ownership boundary, while the Verify strategy taxonomy, per-label red/green evidence contract, capsule binding, domain-reference hooks, retry fuse, checkout preservation, failure-report shape, materiality routing, candidate-expectation rule, D/F/A/Q provenance, and write-back ownership stay intact. No skill names or requires a host-native skill, so Codex/OpenCode portability is unchanged.
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 5.0.0; the OpenSpec dependency pin stays `^1.4.1`.

## 4.3.0 - native tasks view and guard-manifest scope exemption

- `keel project tasks --target claude` compiles a disposable `keel-native-tasks/v1` checklist view from the selected change's tasks.md — ordered task ids, titles, checkbox state, the default-selected task, and the source fingerprint — for the current agent to mirror manually into host-native task tools. Claude target only; read-only, never persisted, no synchronization loop, and host-side disagreement is projection evidence that never writes back. (project-native-tasks-view)
- `task-complete --base` no longer attributes `keel/guard.json` — the one artifact the gate contract itself permits a gate to write — as an outside-Touch scope failure, so default-guarded tasks complete without a manual `keel guard clear`. The exemption is the exact literal path in `scopeEvidence`; guard lifecycle is unchanged. (exempt-guard-manifest-from-scope-comparison)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 4.3.0; the OpenSpec dependency pin stays `^1.4.1`.

## 4.2.0 - post-audit hardening (touch write guard, compaction continuity, execution-phase domain references, surface alignment)

- `keel guard start|status|clear` turns Touch from discipline into deterministic interception on the Claude target: `guard start` requires a passing `task-start` compile, writes a one-shot `keel/guard.json` (`keel-write-guard/v1` with change/task, capsule fingerprint, normalized Touch, and authority-file hashes), and the plugin `PreToolUse` hook then deterministically rejects `Edit`/`Write`/`NotebookEdit` outside Touch with exact paths and recovery commands. Fingerprint or authority drift invalidates the guard instead of enforcing a stale contract. (enforce-touch-write-guard)
- Post-compaction continuity is source-aware: the SessionStart hook distinguishes startup, resume, clear, and compaction sources and reinjects only the authoritative continuity pointer after compaction, with honest pre-compaction capability reporting instead of claiming probes it cannot run. (wire-compaction-continuity-projection)
- Domain references (web, hardware, hardware DSL) extend beyond authoring into execution and review phases, loaded only when the selected task touches the matching domain. (extend-domain-references-to-execution)
- The managed bootstrap marker is single-sourced from `assets/bootstrap/AGENTS.md`, README and surface docs align with the v4 runtime, and plan-mode output funnels into OpenSpec authority instead of remaining chat-only. (align-v4-surface-docs-and-markers)
- Version alignment: the npm package, both native plugin manifests, protocol docs, and this changelog share Keel 4.2.0; the OpenSpec dependency pin stays `^1.4.1`.

## 4.1.0 - native-single-task-goal-execution

- `keel project goal --target codex|claude --change C --task T` compiles one authorized task capsule into a disposable `keel-native-goal/v1` projection (objective, Acceptance, command labels, verification strategy, Touch, stop boundary, current-agent ownership, and a terminal completion condition); OpenSpec, Git, the capsule fingerprint, and deterministic gates stay the only durable authority.
- The native goal is target-neutral and normalizes to the same semantic fields on Codex and Claude; Claude conditions above 4,000 characters are refused rather than truncated, and OpenCode stays manual compatibility only. Continuity is reconstructed from OpenSpec and Git, with `--expected-fingerprint` and `--expected-owner` hard-stopping on drift, divergence, missing authorization, or a completed task instead of chaining to a next task.
- `keel project helper` compiles a bounded read-only `keel-helper-brief/v1` for one question or one repository-byte-stable command, and `keel project helper --verify` accepts a return only after before/after repository byte identity, reporting exact changed paths without cleanup. Helpers never write products, delegate, nest, or hold completion authority, and helper absence never disables current-agent goal execution.
- New portable `keel-run-single-task-goal` skill and thin Codex/Claude activation adapters own the single-task lifecycle, positive/negative triggers, and manual fallback; `keel capabilities` reports helper discovery, tool restriction, nested-delegation prevention, byte-stability, and enforced/advisory/manual levels separately.
- Version alignment: the npm package, both native plugin manifests, marketplaces, diagnostics, bootstrap marker, docs, and changelog share Keel 4.1.0 while OpenSpec stays 1.5.0-integrated; no goal scheduler, cursor, queue, global Stop hook, or OpenCode automation is introduced.

## 4.0.0 - native-plugin-packaging

- **BREAKING** Keel ships as one canonical dual-runtime native plugin at `plugins/keel` (`.codex-plugin/plugin.json` + `.claude-plugin/plugin.json`) discovered through repo marketplace catalogs; skills and the SessionStart hook are plugin-owned.
- **BREAKING** The custom distribution is retired: the root `plugin.json`, `dist/` projections, the `build_plugin.py` builder, `src/adapters`, `src/hooks`, and the duplicate full-protocol assets are removed. Migration removes byte-matching packaged v3 skill/adapter/hook copies and preserves user-modified copies with exact-path warnings; existing OpenCode files are left untouched and outside v4 support.
- `keel --init/--install` is a thin host operation: it installs the official OpenSpec 1.5.0 schema, managed overlays, one sub-1KB `AGENTS.md` bootstrap block, and one Claude `@AGENTS.md` import; it no longer copies Keel skills, hooks, adapters, or full protocol payloads.
- `keel --doctor` reports native plugin source/runtime, bootstrap, Claude import, OpenSpec, and legacy-migration surface states from probes rather than copied trees.
- The npm package ships only the thin CLI/Core, schema, bootstrap, native plugin, and docs; the executable `@christang/keel` CLI and the native plugin are installed separately and share the base version.

## 4.0.0 - align-expectations-before-specs

- New `keel-align-expectations` skill owns the pre-spec/pre-task checkpoint: quick path for complete low-risk requests, deep path asking one material decision at a time with recommendations; repository facts are inspected before user questions and inferred candidates stay unauthorized until accepted.
- **BREAKING** `--profile` is removed; web/hardware/hardware-dsl guidance ships as on-demand references inside the alignment skill. Migration removes packaged-identical legacy profile copies and preserves user-modified copies with a warning.
- `keel-grill-open-questions` is a compatibility redirect to the alignment deep path.
- Codex and Claude OpenSpec propose surfaces gain a managed Keel Authoring Overlay; the apply overlay now returns newly discovered material expectations to alignment. OpenCode keeps portable artifacts only.
- Forward-test evidence for the skill lives under keel/archive/skill-evidence/.

## 4.0.0 - repair-and-thin-task-contract

- Compact v4 task source form: tasks record Covers, Touch, Verify (Strategy plus M<n> checks), and an Evidence anchor; omitted fields inherit versioned `keel-task-capsule/v1` defaults.
- Compatible expanded v3 tasks compile through the same parser; contradictory legacy fields fail with migration diagnostics. OpenSpec 1.5.0 is the authoring/validation baseline.
- `keel gate task-start` returns the compiled capsule and deterministic fingerprint; the recorded Evidence Contract anchor gates resume, HANDOFF continuation, projection, and completion, and drift hard-stops until explicit reauthorization.
- `keel gate task-complete` enforces strategy-aware evidence: red-green strategies need concrete per-label `.red`/`.green` records; unsupported strategies fail task-start.
- `keel context` excludes storage-only zero-checkbox backlogs from inference with a warning while keeping explicit selection and authoring changes actionable.
- OpenCode keeps manual compatibility only; this change ships no native goal/plugin automation.

## 3.0.0

- Continuity is recomputed by `keel context`; new installs omit HANDOFF and preserve legacy files.
- Shared read-only Core gates expose task-start, task-complete, and change-close.
- Target adapters and doctor use capability evidence with conservative manual fallback.
- Codex and Claude projection is one-way, disposable, and explicitly authorized for goal/task/subagent views.
- Risk-triggered authoring guidance keeps accepted hidden knowledge in durable OpenSpec artifacts.
- Optional `web`, `hardware`, and `hardware-dsl` profiles are packaged but never installed implicitly.
