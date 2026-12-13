# Managed execution with Keel

[中文](cli-team.zh-CN.md)

The `portable-project-check` fixture uses Codex and AGY SessionStart envelopes, not live sessions. With Keel 6.1.0 as baseline, an unbound sample stayed at 501 prompt bytes. A review checkout with a guide went from 526 to 625 bytes, including its absolute path. The hook adds no host calls. A guide saves a manual path lookup, and notes still need explicit reading. Remove these hints when native discovery reliably exposes the same checkout, method and local note count. Native rule reload remains manual.

## Check responsibilities and project acceptance

Check the checkout with `keel role` and `keel context`. Version the guide and checks in Git and rerun them on the next host. After a tick ends the caller can switch targets with a fresh record. On exceptions, inspect the original record, external effects and project evidence before the owner decides whether to proceed.

A checkout bound to `review` can link its practices from `keel/roles/review.md`. From Keel 6.2.0, context and SessionStart report only the path. Keep the index readable inside the checkout. For example, the reviewer reads the project skill, checks only `result.txt`, and sends the result to the owner for signoff. To try the project check without a plugin, put `grep -Fxq ready result.txt` in `check.sh`. Run `sh check.sh` with one line `pending` in the file (exit 1), then with `ready` (exit 0).

With Keel 6.2.0 or newer, use `keel worktrees --role review` to list paths (* marks the current checkout). Check `keel role --expect review` in the target. A mismatch exits nonzero without switching. In Codex CLI 0.177.4, treat /cd as manual. Rule reload and writable roots are unverified. Start `codex -C "/absolute/path"` if uncertain, check `pwd`, project instructions and write scope, then rerun `keel context`.

Use `keel role --share review` in another checkout for the same responsibilities. Repeating it is safe. Check the original registration if the binding becomes stale. Sharing grants no role-specific access or managed target.

Before changing sessions, run `keel note check` for local changes, upstream and task status. Save a decision with `printf 'Wait for the pilot before refactoring' | keel note save --title Pilot`. Use `keel note list` and `keel note show <id>` to review branch, base or role changes. Only `keel note clear <id>` removes that note. Copy needed notes before removing the worktree. They live in its private Git directory, outside commits and legacy shift.

Context and SessionStart show only the local note count and `keel note list`. Read notes explicitly. They never select a task or replace HANDOFF.

For an unavailable workflow result, read delivery, execution and result separately. A blocked attempt can carry `resource-exhausted`, while a failed attempt can carry `model-unavailable`. Keep unknown outcomes open. Verify the original receipt and external effects with the owner. Subagent observations alone cannot establish completion.

## Track a delivery goal

Start a goal as soon as the owner accepts the work. Use an ISO timestamp with timezone for a firm deadline. The estimate is separate and optional.

```bash
keel workflow goal start --id package-42 --title 'Deliver package' --owner maint --acceptor release-owner --criteria 'Package smoke test and sign-off' --deadline 2026-12-14T09:30:00+08:00 --estimate-minutes 45
keel workflow goal attempt --id package-42 --record package-42.a1 --role worker
keel workflow goal observe --id package-42 --record package-42.a1
keel workflow goal evidence --id package-42 --evidence qa/run-42.json
keel workflow goal accept --id package-42 --actor release-owner --evidence qa/run-42.json
```

Register each attempt from its delivery worktree with its managed role. Observe it from any worktree in the same local repository. The role's original workflow result supplies execution and receipt evidence. For a manual attempt, omit the role and use `observe --phase received --evidence <reference>`, or record a failure with `--phase failed`. The project verifies the named acceptor and the referenced evidence. A receipt alone leaves the goal open.

Set `{"receiptThreshold": 0.5}` in `keel/delivery-goals.json` to choose the default fraction for new goals. Use `goal extend --id <id> --deadline <ISO timestamp> --reason <text>` to revise a deadline while preserving its history. `goal show` and `goal list` report elapsed time and the intervals that cannot be attributed to an attempt. They share the Git common directory across local worktrees and hosts.

An existing trusted host can poll `keel workflow goal alerts --refresh --json`, recheck the alert before sending, use the ID as the channel's deduplication key and run `keel workflow goal ack --id <goal> --alert <alert-id>` after sending. Without host polling, the next `keel context` or alert check surfaces due items. `ack` records a handled alert. Business acceptance is a separate command.

## Reconcile a delivery package

Before a merge or handoff, save the package as JSON and register it with `keel workflow closeout track --file package.json --json`.

```json
{
  "issue": "team/project#42",
  "task": "1.1",
  "candidate": "35dde50fb85f1e74a52e40dca28bbbd5a42db29a",
  "prs": [{"pr": "team/project#46", "target": "main", "head": "35dde50fb85f1e74a52e40dca28bbbd5a42db29a"}],
  "related": [{"issue": "team/dependency#21", "state": "closed"}],
  "change": "prepare-package",
  "goal": "package-42",
  "attempt": "package-42.a1",
  "owner": "maint",
  "trigger": "Verify the installed package and obtain release-owner sign-off.",
  "refs": ["refs/heads/scratch/package-42"]
}
```

Use `closeout check --dry-run --json` to read live GitHub evidence through `gh` and inspect the original goal receipt. List additional required merges in `prs`, parent or child issue dependencies in `related`, and local temporary Git refs in `refs`. Keel reports kept and checked-out refs and dirty worktrees. Set `change` to `null` for work without OpenSpec. For an OpenSpec change, check from a checkout that retains the candidate's original change evidence. An archive without its original evidence is a reported gap.

After verifying the exact candidate, the named goal acceptor registers and signs the check's `acceptanceReference` using `workflow goal evidence` and `workflow goal accept`. A new candidate needs new acceptance. Use each risk ID as the deduplication key. Run `closeout recover --id <id> --ack <risk-id>` after handling a reminder to record the current issue observation and acknowledgement locally. Use `closeout disposition --id <id> --state <state> --reference <decision>` to record a deferred, duplicate or superseded decision. Context shows the journal pointer without polling.

The original issue's repository must grant `issue-close:owner/repo` in the default branch's `keel/config.yaml`, optionally scoped to a worktree role. Run `closeout close --id <id> --dry-run`, review the current evidence, and use `closeout close --id <id> --confirm <digest>` only after confirming that issue's close. Changed evidence or authorization needs a fresh preview. Designate one writer per issue. Keel journals the request before sending it and reads the issue back. After an interruption or reopen, use `closeout check` to review the journal and current issue state. Preserve the journal and resolve ambiguity with the issue owner before taking any new action.

## Review temporary branches

Use `keel branches inventory --json` after delivery to review local branches, cached origin tips, known owners and checkouts. Unknown PRs or stale refs require verification. A matching patch or tree is only a hint. Protect long-lived branches with `branches.keep` in keel/config.yaml. Inventory never fetches or deletes.

Authorized `keel branches prune` checks GitHub open PR heads and bases via `gh` before deleting. Unknown network hosts, different fetch and push URLs, a failed lookup or 1,000 open PRs stop deletion. Local filesystem remotes need no hosting check. Changed tips and checked-out branches are retained. Review the printed restoration commands.

## Managed Codex generations in Keel 6.2.0

New managed Codex threads show the role, generation and UTC creation minute. Legacy handover uses a short thread identifier in place of a generation. Existing titles survive recovery and compaction. Dispatch always uses the verified registration.

Run `keel codex doctor --role worker --json` in the registered checkout. This read never resumes a thread. Check the state and the separate policy field. A cold thread, missing identity, pending claim, competing owner, queue, goal or terminal blocks rotation. A frontend or upgraded registration requires separate authorization. A new chat after /clear does not transfer a role.

1. Preview with `keel codex reset --role worker --json` or `keel codex retire --role worker --json`. Check the thread, generation, endpoint and checkout. Pause independent writers first.
2. Repeat that command with `--confirm <digest>` from the preview. A changed source requires fresh review. When reads omit effective policy, confirmation allows `thread/resume` with `excludeTurns` on the verified idle source to compare policy. No cold source is activated. Reset creates an empty thread on the same host. No login files, old turns or handover note are copied.
3. Recheck doctor. After retirement, writes stop. Query history with `keel workflow result --role worker --record <original-id> --json`. Never resend a historical attempt. If interrupted, preserve the journal. Only retry the original confirmation for the exact recorded successor after checking the cause. Missing identity, a stale process lock or policy drift requires manual reconciliation. Never delete a claim to retry.

Native evidence covers an isolated Codex 0.177.4 blank thread. History, concurrency and interrupted recovery use an isolated host double. For a separately approved frontend takeover, pause independent writers for both threads. Run `keel codex adopt --role worker --thread <id> --generation <n> --json` and check the target, endpoint and current generation before repeating it with `--confirm <digest>`. Both threads must be idle on the same endpoint and the target must appear in the current account. Confirmation can check an already-loaded thread's effective policy with `thread/resume` and `excludeTurns` when read omits it. The operation preserves the target's settings and turns. Use `keel codex doctor --role worker --thread <id> --generation <n> --json` to match the new registration. Both dispatch commands now require `--generation <n>` for this role. Historical results retain their attempt IDs. Qualify the successor separately before using a deployment-specific workflow contract.

For a previously registered E1 role on Codex 0.173.0, adoption also preserves an explicitly recorded restrictive profile. Verify both threads against the same recorded native policy and independently qualify the successor with `keel codex inspect-upgrade` and `keel codex upgrade` before sending E1 work. Historical results retain their original registration and remain readable by attempt ID. Use the new registration token and `--generation <n>` for new deliveries.

Verify this with the isolated native fixture:

```bash
KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 python3 -B scripts/test_codex_workflow_e1_native.py --adopt
```

## Migrate an existing deployment

Chat, mail, chat patrol, session shifts and local resource management are retired.
Stop the old message bridge and automatic delivery jobs before upgrading an active deployment.
Role bindings, native receipts and historical records remain in the Git common directory.
The deployment owns job admission, disk monitoring and quota policy. Toolchains that use
the local `cpu-heavy` lease must move that protection before upgrading Keel.
Bind a worktree with `keel role --set <name>` and use explicit host commands to deliver work.

## Project-local Codex worktrees

Choose a location beside the checkout and a fresh task branch. The starting
point defaults to the selected checkout's HEAD. Pass `--base <ref>` to choose
another local commit. Relative paths are resolved from `--repo`.

```sh
keel worktrees add --repo /path/to/project --path ../project-worktrees/review --branch codex/review --json
codex -C /path/to/project-worktrees/review
```

Use the `path` returned by the first command. To bind a Keel role, run
`keel role --set review` from that worktree. Discover all linked checkouts
and their bindings with `keel worktrees --repo /path/to/project`. Reopen an
existing checkout with `codex -C <path>`.

The command requires an unused path and branch. Review and preserve any local
edits before cleanup. After the Codex session has ended, inspect the checkout with
`git -C <path> status` and use `git -C /path/to/project worktree remove <path>`.
Git's ordinary removal refuses an unclean checkout and keeps its branch.

Codex Desktop's Worktree mode and Handoff manage their own checkouts under
`$CODEX_HOME/worktrees`. The command above creates a Git checkout for the CLI workflow.

## Submit and read a workflow attempt

Use the same commands with a managed Codex or AGY role. Pass the role worktree, role name,
and a unique attempt ID. Keep the ID for repeated submission and result lookup.

```sh
keel workflow deliver --repo /path/to/role-worktree --role worker --record package-42.a1 --text 'Review the fixed candidate' --json
```

`submission.state` reports `acknowledged`, `waiting`, `blocked`, `unknown`, or `refused`.
A receipt records the original submission. A repeated delivery can confirm its original receipt
while the endpoint is offline if the recorded execution owner still verifies. Query the same attempt
before recovery when the outcome is unknown. On Codex 0.175.0 and 0.177.1, the result command can find a newly
correlated submission in the original thread's recent history after the native reply was lost.
Repeat delivery with the identical text to save the original turn for later offline confirmation.
Missing or ambiguous evidence keeps the attempt unknown. These operations do not resend the input.
Approvals follow the managed role's existing host policy. Qualified single-host clients use their
existing delivery contract.

Read the original result with the same role and attempt ID.

```sh
keel workflow result --repo /path/to/role-worktree --role worker --record package-42.a1 --json
```

- `delivery.state` reports `acknowledged`, `unobserved`, or `unknown`.
- `execution.state` reports `running`, `completed`, `failed`, `blocked`, or `unknown` based on
  available evidence. Typed Codex quota failures and AGY ACP `max_tokens` or `max_turn_requests` stops report
  `blocked` with reason `resource-exhausted`. AGY permission blocks report `permission-blocked`.
  An explicit AGY workflow attempt with a native `refusal` or `cancelled` reply reports
  `failed` with reason `refused` or `interrupted`, respectively. Saved terminal outcomes remain
  visible offline and withhold any partial output. A native Codex `modelNotFound` on the original
  turn reports `failed` with reason `model-unavailable`.
- `result.state` reports `available`, `pending`, `unavailable`, or `unknown`. Only `available`
  includes `text`.

Completed execution can have no result. A saved AGY result can be read offline. An unreachable
Codex endpoint leaves unproved observations unknown and preserves the recorded acknowledgement.
Competing registrations leave the result unknown. The query starts no turns and writes no
receipts. The workflow still verifies and accepts its own deliverables.

Add `--observe` to the result command to read `backgroundTerminals` on the owned native thread.
`present` signals outstanding terminal activity, even with a completed execution and available result.
`none-observed` reflects an empty final inventory page. Unavailable evidence and AGY report `unknown`.
The same opt-in returns `approval`. `waiting` is a native approval flag on the verified original
turn while it is in progress. `none-observed` means the active thread reported flags without an
approval wait. Historical turns, unavailable evidence, and AGY report `unknown`. Approval decisions
remain with the host. Establish actual writer exit or isolation through the deployment before
granting a successor write access.

On Codex 0.177.1, a new native client can attach with `thread/resume` to the original thread
on the still-running App Server and receive its pending approval. A crash of that App Server
produced an acknowledged original attempt with `execution.reason: interrupted` and
`approval: unknown` after restart. Query the original receipt before deciding how to continue.
The portable query only reads state; present the approval to the operator through the native client.

## Managed Codex roles

From 5.231.12, `keel codex list --repo <path> --json` reads local registrations from any worktree. `roles` contains one row per registration in role order. Each row gives `role`, `worktree`, `thread`, `socket`, effective `parked` and `state` (`managed` or `invalid`). Invalid rows carry an `error` code and null for unavailable identity fields. A successful listing can contain invalid rows. An empty registry returns `{"roles":[]}`. This offline view makes no host calls and leaves unread records and receipts intact. Use `status` separately for live observations.

Create a distinct Git worktree per role. Start a Codex app-server with the intended network environment, or use the existing managed daemon. Keel connects to it and never starts a replacement automatically:

```bash
codex app-server --listen unix:///path/to/team.sock
keel codex start --repo /path/to/role-worktree --role worker --socket /path/to/team.sock --json
keel codex status --repo /path/to/role-worktree --role worker --json
keel codex list --repo /path/to/repository --json
keel codex handover --repo /path/to/role-worktree --role worker --note "Completed work, remaining work, and authority" --json
```

With no `--socket`, start selects `$CODEX_HOME/app-server-control/app-server-control.sock` (normally `~/.codex/...`); later operations use the recorded endpoint. Submit explicit work against the recorded role.

Successful `start` and hand-over successors receive the native thread name matching their role before Keel reports the new identity as managed. This native metadata write persists a blank thread without an implicit model turn, so its first delivery may arrive after the creating connection closes and the host unloads it. The created id is retained in pending initialization evidence if naming or identity validation fails. A pre-existing lost blank id with no rollout cannot be resumed; Keel preserves its registry and reports the error rather than silently replacing it.

Choose a thread-level reviewer explicitly at creation when needed:

```bash
keel codex start --repo /path/to/role-worktree --role worker --socket /path/to/team.sock --approvals-reviewer auto_review --timeout 30000 --json
```

`--approvals-reviewer user|auto_review` belongs to `start`. `user` routes approval
requests to the human; `auto_review` uses the native automatic reviewer. Both
retain `on-request` and `workspace-write`. The explicit choice is stored with the
owned role and carried into cold delivery and hand-over successors. Native
`thread/settings/update` persists it before a new identity is reported managed,
including a blank thread with zero model turns. Calls without the flag retain
their existing behavior. This option requires a host supporting the native
reviewer and settings APIs; it uses experimental API negotiation for roles with
an explicit choice.

A mismatched native reviewer, approval policy or sandbox fails before work
starts. Persistence failures retain the pending original/successor id for
inspection, and a timed-out creation remains unknown instead of being retried.
An explicit timeout controls each RPC budget; the example allows 30 seconds for
cold native setup. Inspect the retained record and host after a failure before
deciding the next action.

`deliver --role worker --record <stable-id> --text <text>` also accepts explicit work. The record id is an idempotency key: a repeated delivered id starts no second turn; uncertain results remain pending for inspection. Busy roles return waiting and require a later explicit attempt. Read status to inspect approval waits; use the native Codex interface for approval decisions. An unavailable host is reported without replacement. For a new record, an identity-verified owned notLoaded thread is resumed as the same thread and rechecked before work starts; active work still waits. Already-delivered claims return without loading it, and unknown claims refuse without replay. Cold resume has a 15-second default budget and can be overridden by `--timeout`. Existing desktop chats and hand-over do not gain automatic recovery. After an uncertain creation or hand-over, inspect the host and retained registry instead of deleting the record and trying again.

For an explicitly owned role whose native cwd drifted, run `keel codex recover --repo /path/to/role-worktree --role worker --json`. This restores the original thread's cwd/runtime workspace roots through native resume on its recorded endpoint; it does not migrate endpoints or adopt desktop threads. Active work returns waiting without resume. Native writer refusal, unknown state, policy or identity mismatch and timeout require inspection; a failed/unknown recovery may have changed native cwd, but the original role/history/delivery claims remain unchanged and no model turn or replacement is started. Success verifies the same id/cwd and the recorded native policy for registered/migrated roles, or on-request/workspace-write and any explicit reviewer for legacy roles; verify actual execution with the next authorized delivery. It does not recover App project/sidebar attachment or bypass a live foreign writer.

Codex hand-over uses `keel codex handover`, preserving the old thread and note in the managed registration history. The successor receives that note on its next addressed delivery. Existing dedicated frontend threads require the explicit registration plan below; there is no automatic desktop discovery/adoption. Hook trust and unproven guard/compaction enforcement remain unchanged. See `docs/codex-validation.md` for dated real-host evidence and limitations.


Use `keel codex status --repo <path> --role <role> --record <id> --json` to inspect a delivery receipt from the local registry while the host is offline. Acknowledged claims return the original thread and turn when recorded. Older claims can have a null thread. Unknown submissions keep their claims. Verification of the task still requires evidence of the actual outcome.

Add `--observe` to read the original native turn from the recorded endpoint.
`observation.state` reports `resource-exhausted` for the typed usage-limit failure,
a native turn state when known, or `unknown`. The separate `backgroundTerminals`
value is `present`, `none-observed`, or `unknown`. Treat the two observations as
point-in-time evidence. A terminal turn or an empty inventory cannot certify writer release.

### Results for workflow attempts

Use a unique attempt ID from the workflow and an existing managed role. The
workflow keeps the business task ID, its mapping to attempts, and its acceptance decision.

```sh
keel codex deliver --repo /path/to/role-worktree --role worker --record package-42.a1 --text 'Review the fixed candidate' --expect-result --json
keel codex result --repo /path/to/role-worktree --role worker --record package-42.a1 --json
```

The initial delivery records the opt-in before starting the native turn.
An existing plain delivery or chat record cannot be enrolled retroactively.
The result command reads the original turn and final answer through the recorded
owner and endpoint generation. It returns the existing delivery receipt
alongside `resultObservation`. `available` includes `text`. `pending`
means the original turn is running. `unavailable` reports a known absence
or terminal failure, and `unknown` reports uncertain submission, ownership,
or native observation. These states preserve the distinction between receipt,
result availability, and delivery acceptance.

The workflow persists accepted results and determines whether to close its
task. Result reads create no chat records, start no turns, and store no result
cache in Keel. Historical chat records remain on disk.

#### Historical workflow baseline

The recorded single-host pilot used `@christang/keel@5.234.1`. The attempt ID is scoped to
the local managed role registration in one Git common directory. Keel applies
no time-based expiry to that receipt. Reusing the ID keeps the original turn
as long as its claim is retained. Use `keel codex status --record` to read
the receipt when the host is unreachable. A different role or independent
checkout can have its own claim for the same string. Retain uncertain claims
and inspect the original attempt before considering another execution.

Run the public CLI fixture from a checkout of tag `v5.234.1`.

```sh
node --test --test-name-pattern='workflow result' scripts/test_codex_host.js
```

The fixture takes no live model requests. It checks the initial delivery and
same-ID repeat, explicit refusal to enroll an existing record, uncertain
submission without replay, and result selection using the exact original
native turn and attempt ID. When the simulated endpoint becomes unreachable,
the original receipt remains readable and result observation is unknown.

Run the native boundary sample with Codex CLI `0.173.0` on PATH.

```sh
python3 -u openspec/changes/archive/2026-11-24-observe-managed-codex-delivery/evidence/native_probe.py .
```

This uses an isolated Git workspace and a loopback provider. The original turn
reports resource exhaustion while its tool is still writing. The sample
observes the tool's final write and then an empty terminal inventory. Endpoint
loss leaves that inventory unknown. A real workflow must verify writer release
or isolation and reconcile pending effects before transferring execution.
Leave the attempt blocked when either proof is missing.

### Upgrade a managed Codex role in place

Available from `@christang/keel@6.0.0-rc.6` on the opt-in `retirement` channel.
Pin the exact build and a local Codex 0.173.0 App Server. Check `keel codex list`
and `capabilities` first. Keep an already supported registration. Existing roles
cannot register twice. If changing endpoints, complete the separate migration
and resolve any pending outcome first. Migration alone does not qualify E1.

Freeze input from clients, timers and frontends. Verify writer quiescence and
outstanding effects. Pin an independently controlled endpoint process and
absolute Unix socket, persistent Codex home, original rollout, policy, checkout
and Git common directory. Verify the original ID after a controlled idle restart.
A new socket path alone cannot prove independent ownership. Missing persistent
history blocks this route. Use a new private plan file outside the checkout.

```sh
keel codex inspect-upgrade --repo "$tree" --role "$role" --thread "$thread" \
  --socket "$socket" --authority "$approval_reference" --json > "$plan"
```

Inspection can load the original without starting a turn. Approve the plan ID,
role, worktree, thread, endpoint, version, sandbox, workspace roots, approval
policy, reviewer and history count and digest. The reference records the owner's
authorization. Then apply and check the original receipt.

```sh
keel codex upgrade --plan "$plan" --json
keel codex capabilities --repo "$tree" --role "$role" --json
keel codex status --repo "$tree" --role "$role" --record "$old_record" --json
```

Require supported E1 and `registration` equal to the approved ID. Use that ID
with a fresh attempt below. A later migration requires a new plan. After a lost
reply, check capabilities first. The same committed plan returns `already-upgraded`.
Keep uncertain claims without replay. After restart, recheck process ownership,
original identity, policy and capabilities before admitting work.

Before any further registry or history change, while still frozen, use
`keel codex rollback-upgrade --plan "$plan" --json` to withdraw the upgrade
and verify capabilities and old receipts again. After subsequent activity freeze
writes, retain the registry and reconcile original attempts. Downgrading the
CLI for readback cannot undo an upgrade. Reversing an endpoint move requires
a separate approved migration.

For a fresh same-name role after handoff, use an independent clone with its
own Git common directory, persistent Codex home and dedicated endpoint.
Reauthorize the new identity. Retain old evidence in its original store.
Linked worktrees share registration, independent clones do not share deduplication.

Run the isolated two-restart check with `KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 python3 -B scripts/test_codex_workflow_e1_native.py --upgrade`.

### Single-host workflow contract (E1)

Use a candidate that advertises `keel-codex-workflow/v1`. Its baseline is Keel
5.234.1 and its supported native app-server is Codex 0.173.0 on the same host.
Pin the Keel candidate build and the native executable in deployment. The original
5.234.1 release continues to serve legacy receipts and results; it does not accept
the v1 delivery flags.

Upgrade existing roles as above or register an approved unregistered thread as described below. Before dispatch,
check `capabilities --json` for `state: "supported"`, the exact contract, native
version, registration plan ID, role, worktree, thread and socket. The deployment
pins the effective native profile/configuration and endpoint process separately.
Pass the approved registration ID and a lowercase SHA-256 of the caller's
canonical request. The caller defines the canonical form and binds its task,
baseline and write scope. Keel additionally hashes the exact prompt and rechecks
the recorded native policy and the host version on the first submission.

```sh
keel codex capabilities --repo "$tree" --role "$role" --json
keel codex deliver --repo "$tree" --role "$role" --record "$attempt" --text "$prompt" \
  --expect-result --workflow-contract keel-codex-workflow/v1 \
  --registration "$approved_plan_id" --request-digest "$approved_request_sha256" --json
keel codex status --repo "$tree" --role "$role" --record "$attempt" --observe --json
keel codex result --repo "$tree" --role "$role" --record "$attempt" --json
keel codex view --repo "$tree" --role "$role" --record "$attempt" --json
```

On an identical qualified retry, `already-delivered` returns the original
local receipt without contacting the host. The scope is one Git common
directory and the same original role registration, while the claim is retained.
A different digest or prompt, an unqualified prior claim, or an unsupported
host version refuses a new qualified submission. A lost acknowledgement
retains `unknown` and the original claim. Keep historical receipts even
when live turn and result reads return `unknown`. In a mixed-version rollout,
the deployment must withhold write-capable access from old clients.

The `viewObservation` contains the exact original native turn when available.
This command reads without resuming the thread or exposing an input action.
It is suitable for a read-only frontend that cannot access the raw write
endpoint. A deployment freeze must gate native input channels too. Neither a
registered thread nor opening its history changes native input permissions.

The delivery receipt, `resultObservation` and `stopObservation` report
different facts. Keel reports stop as `unknown` with
`deployment-proof-required`. A terminal turn, empty inventory or dead endpoint
cannot establish that supervised tool descendants and external effects stopped.
The deployment proves exit or revocation over its declared writer domain and
reconciles observed effects. The workflow owns the business decision and signoff.

Run the isolated Linux fixture from the candidate checkout with actual native
binary paths. It uses a neutral temporary repository, verified Unix peer,
limited write directory, loopback model, and a frozen deployment front door.
A separate process observation proves the old child can write after native
completion and records its later exit and actual file digest. The optional
mixed host is a real incompatible app-server, with 0.174.0 used for E1.

```sh
KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 \
KEEL_E1_MIXED_CODEX_BIN=/absolute/native/codex-0.174.0 \
python3 -B scripts/test_codex_workflow_e1_native.py
```

## Native shared desktop connection

Keel 5.230.0 was measured with Linux App 26.1023.51421 and native backend 0.167.2.
The default desktop App's stdio runtime and an independent daemon are separate
writers even when both list the same history. Connect the foreground App to the
same native backend as its managed roles; pinning a chat or reading its id does
not establish this. This is an explicit native host setup, not an automatic Keel
switch. Other App builds and macOS need their own capability/acceptance check.

For the measured build, a dedicated profile can use the process-local native
WebSocket route, without restarting an existing App. Choose private directories,
the installed App executable, and the already running authenticated team's
absolute socket path. The native daemon owns execution, credentials and config;
Keel neither starts a second dispatcher nor changes the original App connection.

```sh
CODEX_ELECTRON_USER_DATA_PATH="/path/to/private-team-profile" \
CODEX_HOME="/path/to/private-team-home" \
CODEX_APP_SERVER_WS_URL="ws+unix://localhost/absolute/path/team.sock:/rpc" \
/path/to/installed/ChatGPT --user-data-dir="/path/to/private-team-profile"
```

The directories must belong to this dedicated window; an already running instance
with the same profile may receive the launch instead. A force-CLI override defeats
the native URL route. Verify the actual connection and role identity before work.
Never copy authentication files to make a private profile work. The optional
ChatGPT Local Work executor was unauthenticated in the disposable test profile;
that does not establish support for that unrelated feature.

Private frontend state does **not** isolate backend project trust. Opening a new
project may register its trust in the backend's config. Review that native trust
decision with the owner; do not promise zero global changes. Our isolated test
paused on that delta, obtained explicit permission for its sole temporary project
entry, and restored the exact original config afterward. Production trust entries
must not be silently removed or rewritten as cleanup.

Use only existing owned role ids after their actual source turns/tools have
finished and the old writer has released them. Keep the registered endpoint and
claim/history records. `recover` restores cwd on that same endpoint; it is not an
endpoint migration command. A foreign daemon's notLoaded or goal:null does not
prove source App idle. Writer refusal, unknown operation outcome or identity drift
stops recovery; do not force, delete the registry or create a replacement id.

Foreground busy work makes managed delivery return waiting until a later tick.
In this App, input during backend busy work uses native **Guide** and updates the
current turn; it can change the requested answer. It is not a guaranteed separate
queued task. For independent work, use a stable addressed record and normal
managed delivery after idle. Native queue/add accepts duplicate client UUIDs, so
it is not an idempotency substitute for the managed claim ledger.

Before production, prove real foreground input/backend follow-up, both busy
directions, unchanged id/cwd/policy/claims, and backend execution while this App
is normally closed. Then reopen and inspect the actual reply. Close only the
dedicated App after its accepted turns/tools finish; the native backend keeps
running. Rollback is a normal safe exit of that window and the original launcher
without these process variables. If a safe exit is unavailable, preserve work and
report it; do not kill the App, restart the backend or reset global settings.
The original all-idle restart route remains a separate explicitly authorized
operation. See [real-host evidence](codex-validation.md) and
[issue #541](https://github.com/TanglmChris/keel/issues/541).

## Register an authorized original Codex frontend (#547)

Bind the unique existing worktree/role first with `keel role --set review` in
that worktree. The deployment owner must already authorize the exact original
thread, worktree, role and native endpoint. `--authority` records that reference;
it is the caller's assertion, not an ACL or permission inferred from a DM/name.
Do not run `start --thread`: start creates a new thread.

```sh
keel codex inspect-registration --repo /path/to/owned-worktree --role review --thread ORIGINAL_THREAD_ID --socket /path/to/selected.sock --authority https://example.com/approved-role-list > /tmp/owned-registration.json
cat /tmp/owned-registration.json
keel codex register --plan /tmp/owned-registration.json --json
```

Inspect rejoins only that original native id without setting overrides, model
work or replacement creation; native resume may load/subscribe it. Active work
on the same runtime may be registered without an artificial idle window. Apply
rechecks canonical unique binding, effective approval/reviewer/sandbox/roots,
thread identity and conflicting current/historical/pending managed ids, then
atomically creates registration without replacing an existing record or binding.
Keep plans private: they include runtime endpoints and identity summaries.

The native policy snapshot controls later idle/cold delivery and recovery. Native
read-only review stays read-only; drift refuses work rather than granting write
access. Registered frontend `handover` refuses replacement; an authorized
successor workflow is separate. Use execution receipts and product artifacts to verify delivery.

## Migrate one owned endpoint (#546)

The deployment owner must hold admission for this exact source role through its
handoff: finish its actual turns/tools/input, preserve pending delivery claims,
and connect its frontend to the approved target runtime. This is not a whole-App
idle requirement. The CLI cannot prevent independent foreground input or change
App routing. `notLoaded` on a foreign host does not prove source release.

```sh
keel codex inspect-migration --repo /path/to/owned-worktree --role worker --to-socket /path/to/approved-target.sock --authority https://example.com/approved-migration > /tmp/owned-migration.json
cat /tmp/owned-migration.json
keel codex migrate --plan /tmp/owned-migration.json --json
keel codex migration-status --plan /tmp/owned-migration.json --json
```

The plan fixes the old registry digest, tuple, complete paginated persistent
history and effective policy. Inspection and apply both read the target's
identity and full paginated history before persisting intent or releasing the
source. A missing history field can cause this check to fail across native versions.
Migration requires an idle source, empty input queue/background terminals and no
Goal. After durable intent it unsubscribes only its own source connection and
waits for the source to report the same thread as `notLoaded`. The default wait
limit is 75 seconds. An explicit `--timeout <ms>` sets the limit for the unload
wait and for individual RPCs. A timeout preserves the original registration for
inspection. Native writer protection still governs target acquisition. Target
must retain the same persistent ID/history and approved policy. Only endpoint and migration
audit change; existing history, custom fields and all delivery claims survive,
including uncertain claims that remain blocked from replay. New delivery/recover
checks the recorded migration policy even for an older default managed role.

A failure after intent is **unknown**, not a promise that native state rolled
back. Inspect `migration-status`; repeating migrate does not retry handoff.
Explicitly use `migrate --plan /tmp/owned-migration.json --reconcile` only after
examining the outcome. Reconciliation checks an already loaded original target,
source release, original completed-history prefix and effective policy before a
registry comparison/commit. It preserves any newer target work. An unloaded
target refuses without native acquisition: the deployment owner must first
verify/rejoin that exact id under its native recovery authority, then reconcile.
If registry data changed concurrently, inspect the conflict rather than edit or
replace records. An interrupted final journal write can reconcile an exactly
matching already-applied registry without rewriting it.

Native built-in profile provenance may change between null and `:read-only` or
`:workspace-write` during cold loading; only the matching implicit representation
is normalized. Effective approval, reviewer, sandbox fields, roots and custom
profiles remain exact. A blank native thread may not cold-persist an explicit
approval before its first real turn: a changed policy refuses migration. There
is no hidden warm-up or policy repair. Frontend routing, project trust, service
layout and production rollout require their own exact deployment authority.

## Managed AGY roles over on-demand ACP

For Google Antigravity (`agy`), Keel manages background roles without a resident daemon by spawning on-demand `agy acp --stdio --sandbox --disable-telemetry` child processes serialized by a per-role lock under `<Git common dir>/keel-chat/agy-roles/`:

```sh
keel role --set worker
keel agy start --repo /path/to/worktree --role worker --mode auto --json
keel agy list --repo /path/to/worktree --json
keel agy status --repo /path/to/worktree --role worker --record <id> --json
keel agy handover --repo /path/to/worktree --role worker --note "<handover note>" --json
```

- `keel agy start` requires a unique `roles.json` worktree binding, defaults to native mode `default` (`--mode default|accept-edits|auto|plan` persisted and reapplied on every `deliver` and `handover`), always runs with `--sandbox`, and never passes `--dangerously-skip-permissions`.
- `keel agy deliver` enforces client-side `cwd` verification against `session/list`, persists `pending` / `delivered` / `permission-blocked` claims so turns are never duplicated, and returns `{ state: "waiting" }` while the role's lock is held.
- If `agy acp` sends `session/request_permission` during non-interactive delivery, Keel cancels the request, records `permission-blocked` for human review, and exits nonzero.
- Managed AGY roles are dedicated background sessions; do not share the same `sessionId` concurrently with an interactive foreground AGY terminal.

### Read an explicit AGY workflow result

Pass an attempt ID chosen by the workflow to an existing managed role. The
optional result contract uses the same `attemptId` and `result` fields as the
explicit Codex result request.

```sh
keel agy deliver --repo /path/to/worktree --role verify --record build-42 --expect-result --text "Read the approved build summary." --json
keel agy result --repo /path/to/worktree --role verify --record build-42 --json
```

Keel captures a matching JSON answer from the original native session when
its prompt ends normally. The result query reads that saved claim offline.
A valid result is `available`. A completed attempt without a matching result
or with a denied permission request is `unavailable`. An uncertain submission,
invalid claim or unverified ownership is `unknown`. Repeated delivery retains
the original claim. The workflow still owns product acceptance and recovery.
