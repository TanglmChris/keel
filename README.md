# Keel

**English** | [中文](README.zh-CN.md)

> Execution and coordination for AI coding agents — Claude Code, Codex, OpenCode, DSH, and AGY.

![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.20.0-brightgreen.svg)
![Targets](https://img.shields.io/badge/targets-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20OpenCode%20%C2%B7%20DSH%20%C2%B7%20AGY-blue.svg)

## What Keel is for

Keel helps a team assign work, track it by role, and verify what happened. It uses
native harness capabilities for execution and provides shared commands for task
coordination and evidence.

### Assign a task and check delivery

Use `keel chat todo <group> --assignee <role> <text>` to assign work. With the
returned ID, run `keel chat show <todo-id> --json`. The `task` reports the
original ID, open/closed chat state and any closure record. The sibling
`delivery.state` reports `acknowledged` for a locally recorded native receipt,
`unknown` for an ambiguous submission or `unobserved` when no local evidence
is available. An acknowledgement confirms delivery to the execution host.
Work, completion and acceptance each require their own evidence.
Submit an explicit attempt to a managed Codex or AGY role with
`keel workflow deliver --role <role> --record <attempt-id> --text <prompt>`.
For its result, run `keel workflow result --role <role> --record <attempt-id> --json`.
The same command reports delivery, execution, and the original result for Codex or AGY.
See the [team runbook](docs/cli-team.md).

### When a host receives work

With trusted hooks and a bound role, Claude and Codex show mailbox hints at
`SessionStart` and `UserPromptSubmit`. Claude's `FileChanged` hook can wake
an addressed idle session. For an idle managed Codex role, a configured
scheduler runs `keel tick`, or an operator runs `keel codex drain`, against its
recorded app-server. The separate `keel chat wake add` watcher is an opt-in
alternative on supported hosts. Use one delivery mechanism per role.
See the [host contract](docs/host-contract.md#mailbox-notices-and-idle-delivery).

### Product direction

[#535](https://github.com/TanglmChris/keel/issues/535) defines the goal of
switching harnesses and models at tick boundaries and recovering automatically
from usage exhaustion within configured permissions and budgets. It also calls
for lightweight ordinary work, stronger checks for higher risk, and OpenSpec
as one selectable workflow. The task query above has shipped.
Automatic cross-harness continuation remains in implementation under [#544](https://github.com/TanglmChris/keel/issues/544).
Active tasks follow their existing contracts.

### OpenSpec execution today

[OpenSpec](https://github.com/fission-ai/openspec) provides the proposal, design,
specs, tasks and archive for Keel's current Full workflow.

What Keel adds:

- **Stateless continuity.** `keel context` recomputes the current task and next step from
  OpenSpec and Git every session, so work survives `/clear`, compaction, and cold starts
  without depending on chat memory.
- **Deterministic gates.** `keel gate task-start | task-complete | change-close` run local
  structural checks and return `pass` / `fail` / `needs-review` with real exit codes. They
  check that the task contract and evidence are present; they do not judge whether the design
  is correct.
- **A write guard (Claude).** After `task-start`, a `PreToolUse` hook rejects any edit
  outside the files the task declared it would touch. Where `push:<branch glob>` is declared, it
  also refuses a `git push` to any other branch, with or without a task.
- **Expectation alignment.** Before specs and tasks are finalized, Keel surfaces hidden
  assumptions and asks about the ones that actually change behavior.

Keel leans on native capabilities rather than reinventing them. The spec workflow is plain
OpenSpec. The execution skills, the SessionStart continuity hook, and the write-guard hook
ship as an ordinary Claude Code / Codex plugin. Besides running OpenSpec's own init,
`keel --init` writes a small host surface into your repo: an `AGENTS.md` bootstrap block, the
OpenSpec schema, the overlay on OpenSpec's workflow skills, and on Claude the plugin's auto-update entry in
`.claude/settings.json`.

## Requirements

Keel requires Node.js `>=22.20.0`. Upgrade an older Node installation before updating Keel.

## Install

**Claude Code** — the plugin is the whole install. It is the npm package `@christang/keel` at the
release version, the same package the `keel` CLI comes from, so it carries the CLI along with the
skills and hooks. Its manifest explicitly pins the tested OpenSpec release named in its lockfile,
so registry installs and local-tarball updates select the same release (#534). Claude installs
that dependency with the plugin (#337). The agent's `keel` commands run the copy the plugin brought:

```bash
claude plugin marketplace add TanglmChris/keel
claude plugin install keel@keel-marketplace
```

The plugin is fetched with your npm client; only the marketplace catalog,
`.claude-plugin/marketplace.json`, is read from GitHub. If cloning GitHub fails on a machine — an SSH
host key, a proxy — read the catalog over HTTPS instead, with a `url` marketplace source:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/TanglmChris/keel/main/.claude-plugin/marketplace.json
```

or, declared in `~/.claude/settings.json`:

```json
"extraKnownMarketplaces": {
  "keel-marketplace": {
    "source": {
      "source": "url",
      "url": "https://raw.githubusercontent.com/TanglmChris/keel/main/.claude-plugin/marketplace.json"
    }
  }
}
```

Claude Code does not yet load a marketplace from an npm package (its reference lists that source as
not implemented), so the catalog cannot come from npm too.

Updates arrive by themselves once a project is set up: `keel --init --target claude` (and
`keel --install`) declares auto-update for `keel-marketplace` in the project's
`.claude/settings.json`, which Claude reads before its own default of off. A new release is fetched
in the background after a session's first message. From 5.89.0 a running session's hooks use it at
their next call; its skills follow after `/reload-plugins` or at the next start.

To update everything on a machine at once — the global CLI and the Claude and Codex plugins — run
`keel --update`. It prints one line per component saying what changed, when it takes effect, and
anything left for you; [docs/updating.md](docs/updating.md) has the details and what each host does
with a running session. To opt out, set that entry's `autoUpdate` to
`false`; Keel keeps a value the project states, and `keel --doctor` reports which one is declared.

Anthropic's plugin directory lists Keel as `keel-openspec`. Each release commits the npm package's
files, with the manifest renamed and an icon, to the `claude-directory` branch, which the directory
tracks. The plugin installed from this marketplace keeps the name `keel`.

**Codex, and your own terminal** — install the CLI as well (it also installs the bundled
OpenSpec CLI):

```bash
npm install -g @christang/keel
keel --version
codex plugin marketplace add TanglmChris/keel --ref main --sparse .agents/plugins --sparse plugins/keel
codex plugin add keel@keel-marketplace     # Codex
```

The `--sparse` paths make Codex fetch only the plugin rather than the whole repository, which a
slow link may not clone within Codex's 30-second limit.

For Codex, review the current hook definitions with `/hooks` in the CLI; installation does not
grant hook trust. A running Codex session uses an updated plugin at its next hook call, and a
release that changes the hook definitions needs that review again.
Bind a mailbox role with `keel mail role --set codex-maint`; trusted hooks announce
unread mail at session start and the next user input without marking it read.
If receiving hooks are unavailable, use `keel mail list` and `keel mail read`
explicitly. For a team owned by Keel, use `keel codex start --role <role> --repo <worktree>`
with a reachable Codex app-server endpoint (`--socket <path>` selects one explicitly).
`keel codex drain` and `keel tick` deliver addressed records to those managed roles;
`keel codex handover` retains a note and creates a successor only after the role is idle;
registered original frontends instead require separate successor authorization.
An explicitly authorized dedicated original thread can use `keel codex inspect-registration`
with `--thread`, `--socket` and `--authority`, then `keel codex register --plan <file>`.
For owned endpoint changes, `keel codex inspect-migration --to-socket <path>` prepares
an exact plan; `keel codex migrate --plan <file>` applies it. Inspect uncertain outcomes
with `keel codex migration-status --plan <file>`; `--reconcile` verifies an already loaded
original target, without retrying an unloaded acquisition. Original identity/history/claims
and approved native policy remain; arbitrary desktop chats are not automatically adopted.
See [the team runbook](docs/cli-team.md) for source input admission and failure handling. Native write-guard enforcement and compaction
remain manual until the current installation is behaviorally verified.
See the [Codex acceptance record](docs/codex-validation.md) for versions, runtime
evidence, limitations and the clean-consumer Full-mode check.

A global `keel` comes first on PATH, ahead of the plugin's copy, so on Claude Code the agent runs
it instead. Keep it at the plugin's version or remove it (`npm rm -g @christang/keel`); the
session-start line names it whenever the two disagree.

<details>
<summary>Install the latest unreleased build from GitHub</summary>

Pack the current `main` and install the tarball (skips the npm registry):

**Windows (PowerShell):**

```powershell
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ([System.Guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
npm pack github:TanglmChris/keel --pack-destination $tmp
$pkg = Get-ChildItem $tmp -Filter "christang-keel-*.tgz" | Select-Object -First 1
npm install -g $pkg.FullName
Remove-Item -Recurse -Force $tmp
```

**Linux / macOS:**

```bash
tmp_dir="$(mktemp -d)"
npm pack github:TanglmChris/keel --pack-destination "$tmp_dir"
npm install -g "$tmp_dir"/christang-keel-*.tgz
rm -rf "$tmp_dir"
```
</details>

## Use

In your project's root, set it up once:

```bash
keel --init                 # default target: claude
keel --init --target codex  # or: opencode, dsh, agy
```

`--target agy` (Google Antigravity) shares the `AGENTS.md` and `.agents/skills` repository surface with Codex and DSH, and ships a native AGY plugin manifest (`plugins/keel/plugin.json` and `plugins/keel/hooks.json`) providing `SessionStart` context projection, `SessionStart`/`PreInvocation` mailbox notices, and `PreToolUse` Touch/push guards (`edit_file`, `write_file`, `run_command`). Mount `plugins/` via `~/.gemini/config/plugins.json` or `.agents/plugins/` and run `keel --doctor --target agy` to inspect local AGY plugin configuration. For managed background AGY roles without a resident daemon, use `keel agy list|status|start|deliver|handover|drain` alongside `keel tick` (on-demand `agy acp --stdio` with `--sandbox`, explicit `--mode` persistence, client-side `cwd` verification, and `permission-blocked` denial for unapproved tool calls).

`--target dsh` (DSH, DeepSeek Harness) writes, checks and removes exactly the files `--target codex` does: DSH reads the repository `AGENTS.md` and `.agents/skills`, so there is no separate DSH copy, and uninstalling one removes them for the other. DSH's factory profiles carry no session-start hook, so every capability is `manual` and the `AGENTS.md` bootstrap ("run `keel context` first") is the entry; `keel --doctor --target dsh` reports whether a `dsh` is on PATH and says so.

`keel --init` runs OpenSpec init/update and writes Keel's host surface. Then, every time you
start or resume work:

```bash
keel context                # what to do now, recomputed from OpenSpec + Git
keel --doctor               # check everything is wired up
```

To refresh OpenSpec's generated templates, run `keel openspec update`. After a
successful update, Keel restores its overlays for every target installed in the
repository. `keel --doctor` also reports overlay health for the other installed
targets, so healthy Claude coverage cannot hide missing Codex overlays.

A subagent is the model's choice and is treated as the main agent is: the gates, the
`Touch` write guard, and the evidence rules apply to whoever runs a step. Keel asks for
no brief, activation, or second agent's rerun before one acts, and does not nudge the
model toward or away from using one (#414).

Do the spec work through OpenSpec's workflow skills (`openspec-propose`, `openspec-apply-change`,
`openspec-sync-specs`, `openspec-archive-change`); Keel generates them as skills only, with no OpenSpec
slash commands (#406). Keel's own commands and the skills a person can invoke are listed in
[docs/commands.md](docs/commands.md). To report a problem with Keel from any project, run `/keel:feedback <one sentence>` or `keel feedback "<one sentence>"`: it drafts an issue for the Keel repository with the version, the failing command and its output (`--command`, `--output-file`, with `--expected`, `--repro` and `--impact` for the rest, and `--doctor` to attach the doctor output), redacts tokens, Slack IDs, e-mail addresses and local paths, lists similar open issues, and creates nothing until `--create` is run, which needs your approval (`--confirmed`) or a project that declares `issue:TanglmChris/keel`. Keel's gates run at the task boundaries. The whole loop:

```
keel --init  →  keel context  →  openspec-apply-change (tasks in order)
   →  task-start (+ write guard)  →  implement & verify
   →  task-complete  →  openspec-sync-specs · openspec-archive-change
```

On the Claude target, the session-start hook also shows that state to **you**, not only to the
agent — one line, before you type anything:

```
Keel: add-user-auth#2.1 — next: task-start. Disposable projection; OpenSpec and Git are the authority.
```

Set `KEEL_SESSION_PANEL=1` to draw it as a framed panel with the Keel mark instead. It is off by
default, and turning it on changes nothing but the presentation — the same status and the same
next command are in both forms.

After a compaction the host's hook did not report, `keel project --target <t> --event compaction --json`
reprojects the same state by hand.

The write guard is a disposable manifest, `keel/guard.json`. On Claude a passing `task-start` writes
it (`--no-guard` opts out); `keel guard start` writes it explicitly and `keel guard clear` removes it.
It records the change and task, the capsule fingerprint, the normalized `Touch`, and hashes of the
authority files, and it fails closed: a manifest Keel cannot read refuses edits rather than allowing
them, and so does one whose change is gone, unless the change was archived with the guarded task
checked — that task has finished, and the manifest then enforces nothing (#491). The guard checks the file-editing tools. A write made by a `Bash` command is not checked,
except `git push` where a `push:` scope is declared.

### Standing authorization

Keel asks before a repository action it has no authority for, and it asks again next session,
because a permission granted in conversation does not survive a context reset. Declare it once in
`keel/config.yaml` instead:

```yaml
authorize:          # accepted names: commit, push, push:<branch glob>[@<role>], release, archive, continuation, issue:<owner>/<repo>[@<role>], protocol-refresh, chat-reply:<group>[@<role>], issue-close:<owner>/<repo>[@<role>], cleanup:scratch[@<role>], push-protected:<branch glob>[@<role>], shift-restore, self-shift, delete-branch:merged[@<role>], push-tag:<tag glob>[@<role>], device-sync
  - commit
  - push
```

A task that authors no `Autonomy boundary:` inherits the declaration, and the compiled capsule
names `keel/config.yaml` as that entry's source so an inherited authorization is never mistaken
for one the task decided. A task that authors its own boundary keeps it.

The ordinals below count names, not the forms in that comment: `push` and `push:<branch glob>` are
one name, so the vocabulary is sixteen names long and `continuation` is the fifth.

`continuation`, the fifth name, is accepted and changes nothing. Moving from a durably complete
task to the next unchecked task of the same change, inside a change whose `tasks.md` you approved,
needs no confirmation by default (#414). The next task still starts through `keel gate task-start`
with its own recorded fingerprint, every gate, evidence requirement, semantic Review, and the write
guard run unchanged, and a stop with its own trigger — a blocker, fingerprint drift, an out-of-scope
need, an unresolved question — still stops. Continuing authorizes no repository action and
schedules nothing. On an older Keel
whose vocabulary predates the word, the entry is unrecognized and the whole declaration authorizes
nothing until corrected — fail-closed, never a silent grant.

`issue:<owner>/<repo>`, the sixth name, names the resource it reaches, and it is refused without
one; `chat-reply:<group>`, the eighth, `issue-close:<owner>/<repo>` and `cleanup:scratch`, the ninth
and tenth, `push-protected:<branch glob>`, the eleventh, `delete-branch:merged`, the fourteenth, and `push-tag:<tag glob>`, the fifteenth, are the others that do. The other names, `push` included, act on the checkout the declaration sits in, so each is already bounded by the repository you declared it in. The credentials that open an issue are not:
`gh` is account-wide, so a bare `issue` would reach every repository your account can touch —
silently the widest entry in the file, and wider than `push`. Naming the repository keeps the
grant the size of what it says. Keel carries that scope to `keel --doctor` and to the compiled
capsule and **does not enforce it**: it invokes no tracker client and cannot observe one, exactly
as it never commits on your behalf either. Closing an issue is a separate name,
`issue-close:<owner>/<repo>` (#257): a merge made by an automation token does not fire
`Closes #<n>`, so a session that finished the work closes the issue itself, with a comment naming
the pull request that resolved it. Keel carries that scope the same way and does not enforce it.

`push:<branch glob>` narrows `push` to the branches a session may push (#257) — for example
`push:claude/*` and `push:worktree-*` in a repository where only the coordinator pushes `main`.
Declare one entry per glob; `*` matches within one `/` segment and `**` across them. Unlike every
other scope, this one is enforced: while any `push:` glob is declared, the Claude write guard checks
every `git push` a `Bash` call runs, with or without a task, and refuses one to any other branch, or
one whose target it cannot tell — `--all`, `--mirror`, `--tags`, a shell variable, no configured
push destination — naming `git push origin <branch>` instead. A push that also carries annotated
tags — `--follow-tags`, or `push.followTags` set in git config — is a tag push (#327): no `push:`
glob allows it, so it is refused naming `--no-follow-tags`, unless every branch it pushes is
`push-protected`, where it is asked about like any protected push. A bare `push` keeps its old meaning,
and declaring it beside a `push:` glob is refused, because it would silently widen the glob. Codex
has no such hook, so there the scope is carried, not enforced.

`push-protected:<branch glob>`, optionally `@<role>`, names a branch that is neither allowed nor
refused but asked about (#280): a push to it makes the Claude write guard return `ask`, so Claude
Code asks you to confirm that one command, and the next push asks again — Keel stores no approval.
`push-protected:main@iecc-pm` lets only the session bound to `iecc-pm` ask; any other session is
refused. A permission mode that cannot be relied on to ask, `bypassPermissions` or `dontAsk`, is
refused too. Declaring it turns the push check on by itself, and a bare `push` beside it is
refused.

`push-tag:<tag glob>`, optionally `@<role>`, lets a session push an explicit tag whose name the glob
matches (#499): `git push origin refs/tags/<name>`, `<src>:refs/tags/<name>` and `git push origin
tag <name>`. Without it the Claude write guard refuses every tag refspec as not a branch. A tag
outside the globs, or one a different role's entry covers, is refused naming `push-tag:` or that
role; the grant never asks. It changes nothing else: `--tags`, `--mirror`, `--follow-tags`,
`push.followTags` and deleting a tag keep their verdicts, and no branch grant carries tags. A
repository that declares only `push-tag:` limits tags and leaves branch pushes alone, and a bare
`push` beside it is allowed because it widens no branch.

`device-sync`, the sixteenth, lets Keel's own commands push the branch-lock refs under
`refs/keel/lock/` — acquiring, renewing, releasing, taking over and breaking a branch lock (#526) —
and nothing else. It is bare because a lock ref lives in this repository's own remote. A work
branch Keel pushes still needs `push` or a matching `push:<glob>`, and a `push-protected` branch is
never pushed by Keel. Without it every command that would push a lock ref exits 3 naming it.

Every scoped entry — `push:`, `issue:`, `issue-close:`, `cleanup:`, `chat-reply:`,
`push-protected:` and `push-tag:` — may end in `@<role>`, or a role pattern such as `@kaiwu-design-*`, where `*`
matches any run of role characters (#378). Such an entry reaches only a session whose chat role
matches. A session reads the grants for its own role in the capsule, `keel context`,
`keel --doctor` and its chat-reply groups, and `keel --doctor` lists, for each bound role, the
scoped entries that reach it. On push, the Claude write guard allows a branch only through an
entry for the session's role, and refuses a branch another role's entry covers by naming that role.
The check stays on for every session while any push entry is declared, so a role that no entry
names is limited, not unlimited. The tracker, chat and scratchpad scopes stay carried rather than
enforced: the role decides only which session reads them.

`shift-restore` (#319) covers the two things a session started by a shift change on the Claude
desktop app must do right after `keel shift resume`: turn its own Remote Control back on if it came
back off, and rename itself back to its working title. On the desktop app a cleared session does not keep its title. Without the declaration, the woken
session reads that restore as another session's request and stops to ask you. It reaches only that
session, so it takes no scope, and it covers no other session, no clear or archive, and no repository
action.

`self-shift` (#319) is its outgoing counterpart: the four steps `keel shift ready --wake` prints on
the desktop app once the note is stored — create the wake task (which waits for the clear with
`keel shift await-clear`, then unarchives the session first if needed, #326), start it with
`run_scheduled_task`, rename the session, clear it. The shift takes well under a minute. Remote Control stays on (#324). It does not
decide that a shift happens; that stays with the task-boundary rule and the coordinator. It takes no
scope.

`cleanup:scratch` covers removing temporary worktrees and run output under the session's own
scratchpad, after checking that they are merged and that no process is using them. It never covers
a branch or another session's files, and like the tracker scopes it is carried, not enforced.

`delete-branch:merged` (#469) lets `keel branches prune` delete the role's task branches that are
merged into a trunk, checked out nowhere, and checked out before in a worktree bound to the role,
local and remote, recording each with its sha before it goes. Without it, `prune` lists them and exits 3.

`protocol-refresh`, the seventh name, covers the one piece of a release that a plugin update cannot
carry: the managed protocol block in this repository's `AGENTS.md`, which moves only when
`keel --install` runs here. When `keel context` reports that block as older than the running Keel,
it prints a `Protocol:` line naming the refresh command, and with this name declared the agent runs
it before other work without asking. It never runs while a task's write guard is active, because
the refresh writes outside that task's `Touch`, and it never commits: the diff is left for you,
and committing it is a separate action that a declared `commit` covers like any other. On an older
Keel whose vocabulary predates the word, the declaration authorizes nothing until corrected.

`chat-reply:<group>`, the eighth name, lets a session answer, in that `keel chat` group, a record
addressed to its own role — a mention, an assigned todo, or a direct message — by replying, sending
the sender a direct message, or closing the todo, without asking you first. Every new session would
otherwise ask, because a chat message is data and grants nothing. It never covers acting on what the
message asks for — editing files, running commands that change state, committing, pushing, sending
anything outside the chat — and the chat notice says so beside its data-not-instruction sentence. It
is declared once per group and refused bare: in a Slack-enabled group a reply leaves the machine.

Three things the declaration is not:

- **Not a way past a gate.** It authorizes the action, never the proof. `keel gate task-complete`
  returns exactly the same verdict, and the same failure text, whether or not you declared
  anything.
- **Not a trigger.** It removes a confirmation, not the step that reaches the action. Nothing
  schedules itself, and no next task is selected for you.
- **Not open-ended.** The sixteen names above are the whole vocabulary. An unrecognized entry is
  reported with the accepted names and the declaration authorizes nothing until you fix it — a
  typo never becomes a silent grant.

The block is absent by default, and a repository that declares nothing behaves exactly as it did
before this feature existed. `keel --doctor` reports what is declared.

### Decision precedents

A decision you make in conversation is spent at the next context reset, and the reasoning that
settled it — the part that would generalise to a decision you have not met yet — goes with it.
Point Keel at a directory of precedents and it consults them instead of asking you again:

```yaml
precedents: ../my-decisions   # any path; it may live outside this repository
```

Keel ships no precedent and creates no store. It reads that directory and nothing else — it never
clones, pulls, or reaches the network — so one directory outside your repositories can serve all of
them, and a path that is not there behaves exactly as no declaration at all.

Each precedent is a markdown file carrying an `Applies when:` header, the materiality category it
belongs to, a status of `recorded` or `authorized`, the decision, and **the rationale**. The last is
load-bearing: *"chose A"* applies only to the situation literally recorded, while *"chose A because
B fails offline"* can be applied to a case nobody has seen — and recognised as not applying when the
new case is online. A precedent with no rationale is reported incomplete and is never applied.

Three rules govern how they are used:

- **A precedent is cited exactly where it replaced a question.** If applying it meant you were not
  asked something you would have been asked, the reply names it. Routine decisions are not cited,
  so a citation always marks a decision made in your place.
- **Only you promote one.** A precedent enters as `recorded` and is offered as a recommendation
  while the question is still asked. It becomes `authorized` when you accept a promotion that was
  proposed to you — never by a usage count, which would cross with nobody watching.
- **A precedent answers a recurrence; it never reclassifies.** It can shorten a decision inside its
  category. It cannot move a decision out of the categories that require asking you, and no
  accumulation of precedents makes a category stop mattering.

As with standing authorization, a precedent informs a decision and never substitutes for a proof:
gates, evidence, review, and the write guard are untouched by anything in the store. The session
start line reports the store's size and freshness only — precedent bodies load when a decision is
actually being made.

### Unattended runs

The last thing a loop needs is permission to *start*. Declare which issues may begin work without
being asked about:

```yaml
triage:             # either source admits; absent means nothing does
  labels:           # labels the issue carries
    - auto
  issues:           # issue numbers, declared here rather than on the issue
    - 62
```

A bare list directly under `triage:` still means labels, so a declaration written before the second
source existed keeps its exact meaning.

```bash
gh issue view 42 --json labels,number \
  --jq '"--labels \([.labels[].name]|join(",")) --issue \(.number)"' \
  | xargs keel triage
```

**Keel never fetches the issue.** You pass what `gh` returned, and the evaluation stays local,
offline and deterministic — the same properties that make every other Keel answer worth trusting.
At least one of `--labels` / `--issue` is required; supplying neither is asking for a fetch. A
`triage:` block Keel cannot fully read admits nothing at all and names the entry that failed —
granting the readable half would grant the entries beside your typo.

**One issue is the unit, in both sources.** A person applies a label, or types a number, for one
specific issue, so the policy admits a class you curate one issue at a time — not a guess about
which issues look easy, which is exactly the judgement that should not be automated.

They differ in **where your decision is written down**, which is why both exist:

- A **label** records it on the issue. In a repository whose issues come from other people, that
  means an operations switch sits in the vocabulary you asked reporters to classify with, visible
  and editable by whoever filed it. Keel also cannot check that a human applied it; if your
  automation can label issues, that source is wider than it looks.
- An **issue number** records it in your own file. The reporter never sees it, only a committer can
  change it, it shows up in a diff, and you can revoke one entry without touching the rest.

**Admission answers "may this begin" and nothing after it.** Alignment still escalates every
material choice, every gate still runs, and the write guard still binds. In particular:

- An unattended run **may** triage, author, implement, verify, push where `authorize:` permits, and
  **open a pull request**.
- It **may not merge**. Merging is where an unreviewed decision becomes your project's history, and
  no declaration in Keel authorizes one.
- Admission comes from this declaration and **never from a precedent**, however much triage history
  the store accumulates — whether an issue becomes work is a decision that stays yours to delegate
  explicitly.

**Keel schedules nothing.** `/loop`, cron, and CI triggers are your runtime's; Keel's part is making
each step decidable with authority. The one exception is `keel shift ready --wake`: a one-shot waiter
that writes a single wake record once that role's next session has started, then exits — a session
changing its own shift has nobody else to start it. And a run that stops at a real decision has ended the way it was
designed to — resist widening the policy until it stops happening.

### Who merges

Keel never lets the agent merge — an unattended run opens a pull request and stops. A repository can
still merge without a person, on a rule of its own: GitHub auto-merge behind a required status check,
or a workflow job that merges what passed. Keel's own repository does the second — the `land` job in
`.github/workflows/publish.yml` merges the owner's pull request once `full-gate` passed on its head
commit, then publishes and releases the version in the same run, with no stored secret. If your
repository merges on its own, say so:

```yaml
merge: repository:full-gate
```

`keel context` then reports that the default branch merges when `full-gate` passes and that **no human
reviews before merge**. Without it, a reader of your protocol concludes a person looked at every change,
because the only thing the protocol says about merging is that the agent may not.

`merge: human` says the opposite. A bare `repository` is refused — "nobody reviews this" is only honest
beside what replaced the reviewer. It is not a permission: `authorize:` has no `merge` entry and should
not gain one. Keel reads the declaration and never GitHub, so it cannot check that your repository really
merges that way; it reports what you declared.

### Full vs Lite

Default to **Lite mode** for ordinary, reversible work with locally verifiable impact. Keep the
scope clear and check the behavior with the project's tools. A mechanical rename across twenty
files can use Lite without creating an OpenSpec change. Size and module spread prompt a review of
the actual impact.

Use **Full mode** (the OpenSpec flow above) when the work changes permission or data boundaries,
public contracts, architecture, protocols or state machines, or involves migrations or irreversible
external actions. A one-field change to the schema of an append-only record can require Full.
Follow the selected task's existing contract and gates when continuing in-progress work.

Use Full when the owner requests it or a project rule requires it. Declare paths that always
require Full, with the reason for each.

```yaml
full_mode_paths:
  - results/experiments.jsonl: append-only; a one-field diff is not revertible
```

`keel context` reports these paths at session start, and `keel --doctor` checks the declaration.
An unreadable declaration routes all work through Full until corrected. The installed bootstrap
carries the rule to the agent at the point of decision. Keel's task gates apply to selected task
contracts.

Native plan mode can help with either workflow. An accepted plan remains session state. In Full,
record decisions about scope, completion, or execution boundaries in proposal/design/specs/tasks
before implementation. The selected task contract supplies execution authority.

### How much guidance the agent loads

Keel's skills carry two kinds of content, and their value moves in opposite directions. *How to do it*
— how to split a task, what order to run things in — matters less the stronger the executor is. *Make
yourself falsifiable* — red then green, the failure literal a check predicts, the fingerprint, whether
a `Durable owner:` reference actually exists — matters more, because a strong executor produces
confident work and those are the checks that can contradict it.

So the stepwise half of a skill lives in a `guidance.md` beside it, and a repository can say it does
not need that half:

```yaml
executor_tier: high
```

The default is `standard`, which reads the guidance; an absent or misspelled declaration reads it too,
so the worst an unconfigured repository does is pay for a read. `keel context` and `keel --doctor`
report the tier.

**The tier reaches guidance and nothing else** — no gate, criterion, evidence requirement, or Review
changes with it. That is not a promise in this README: a guidance file is checked to contain none of
the words Keel states criteria in, so a tier can only ever skip a file that decides nothing. Deciding
what to skip is a declaration rather than the agent's own call on purpose — "do I need this help?" is
the judgement a weak executor gets most wrong, and it would be answering it about itself.

One skill carries a guidance file today: `tdd-or-test-first`, a table that picks a Verify
strategy by what would make the Acceptance false, with right and wrong choices and when each evidence
form pays (#389). The other four are almost entirely criteria, so splitting them would move the
half that has to stay.

## How the agent uses these

You rarely type the commands below. The point of Keel is that the discipline runs itself:
`keel --init` installs it into the agent's own workflow, and the agent reaches for each
command at the right moment. Three things make that happen.

- **The protocol.** `keel --init` writes a bootstrap block into your repo's `AGENTS.md`
  (imported by `CLAUDE.md` on Claude). It states the rules the agent follows: open every
  session with `keel context`, route the work Full or Lite, pass the gates at task boundaries,
  and stay inside the task's declared write scope. That is how the agent knows *when* to run
  what.
- **The skills.** The `keel-*` execution skills and the overlays on OpenSpec's workflow skills walk the
  agent through align → apply → review → complete, invoking the gates at each step. A new or
  materially expanded skill is researched from an authoritative source with its provenance and
  license recorded, its description is tested with realistic should-trigger and should-not-trigger
  cases, and it passes at least one real task. `src/skills/<name>/SKILL.md` is the portable
  authority, target metadata is additive, and discovery and activation stay target-native.
- **The hooks.** A SessionStart hook runs the continuity projection the moment a session
  opens; a PreToolUse hook enforces the write guard on every edit. Neither needs prompting.

So in day-to-day use you run two commands: `keel --doctor` when you want to check the
wiring, and `keel --install` whenever it tells you the repository is behind its install — the
protocol version lives in your `AGENTS.md`, and updating the package does not move it.
Everything below is the vocabulary the agent uses on your behalf.

### When the right answer is "nothing changed"

A refactor, a move, a flow upgrade that claims the numbers hold — the correct evidence for these is
*zero difference*, and red-green has no shape for it. The repository that reported this had a task
whose `tasks.md` said "this one has no honest red" several times, and re-recorded its contract twice
trying to fit. The criterion was right; it had nowhere to live.

```
- Verify:
  - Strategy: equivalence
  - Base: origin/main
  - Fields: wns, tns, cell_count
  - M1: node compare.js --base --head reports every field equal
```

`equivalence` owes no red. Its criterion is that base and head agree on the fields you named, which is
*stronger* than red-green — it also catches the change that incidentally moved a result. What the gate
checks is every way that shape can look complete and compare nothing: a missing `Base:` or `Fields:`,
an empty field set, a ref that resolves to nothing, and a `Base:` that resolves to HEAD.

It is not a way out of red-green. A task declaring `equivalence` while covering a scenario its own
change *adds* is refused unless a sibling task covers that same entry under a red-green strategy —
behavior that is new is not behavior that is unchanged, and a task cannot prove both.

And Evidence no longer has to retell the output:

```
- M1: artifact openspec/changes/<change>/evidence/compare.json sha256:9f2c…
```

The gate checks the file is there and the digest matches, and refuses a path outside the change's own
directory, because archiving moves that directory and the pointer would break. Keel hashes the bytes
and reads nothing inside them — the claim stays yours, and what the digest buys is that the file your
reviewer opens is the file you meant.

## Verification layering

Keel splits verification into two layers so a slow suite never blocks your push:

- **Fast inner-loop check** — seconds, run at a local pre-push and during iteration. It catches
  obvious breakage without waiting.
- **Full gate** — the complete or slow suite (golden byte-determinism tests, cross-platform runs),
  run at CI or at `keel gate change-close`.

A task's `Verify` checks stay fast; the slow or exhaustive layer belongs to the full gate, not the
local pre-push. Declare your fast check in `keel/config.yaml`, the same file that holds your
standing authorization:

```yaml
fast_check: npm test -- --fast   # your project's seconds-scale check
```

Then opt into a repo-local fast pre-push:

```bash
keel --install --with-git-hooks   # writes .githooks/pre-push, sets core.hooksPath (this repo only)
keel --doctor                     # reports fast_check, the pre-push hook, and core.hooksPath
keel --uninstall                  # reverts core.hooksPath when Keel set it
```

`--with-git-hooks` is opt-in: a plain `keel --install` never touches git config, and the override
is repo-local and reversible.

## Declaring what a red proves

Red-green discipline makes you write a check that fails before the implementation exists, and
`keel gate task-complete` refuses a task whose `M<n>.red` Evidence is missing. What it could not
check was *why* the red failed — a red that fails because a fixture is empty, or because `PATH` was
never cleared, is shape-perfect.

A check may close by declaring the failure its red must show:

```
- M1: `npm test -- --scenario widget` asserts the widget renders. Fails with: `widget is undefined`
```

Completion then requires that literal in the check's `.red` Evidence:

```
- M1.red: fail, for the right reason. The scenario reported `widget is undefined`.
```

The clause lives inside the check text, so it is inside the contract fingerprint. That is the point:
a signature cannot be added or rewritten after the red was observed without the anchor moving, which
is what separates a prediction from a transcription. Keel does not judge whether the signature is a
good one — you can declare a string that any failure prints — it holds only that you wrote it first
and that review can see it.

The clause is optional; a check without one behaves exactly as before. A declaration on a check that
can have no red — one tagged `(regression)`, or any check under a strategy outside the red-green
set — fails `task-start` by name rather than sitting in the contract doing nothing. So does a
`Fails with:` marker that names no literal. To *write about* the marker in a check without declaring
one, put it in inline code.

#### A red can be honest and the check still immune

A signature predicts the red of an **absent** feature. It says nothing about the red of a **broken**
one, and the two can be unrelated. A consistency check asserting two tool outputs agree had a real
red, a correct signature, a real green — and stayed green through a 1000× unit error, the one thing
it existed to catch, because its tolerance carried a default absolute floor. The only way to find
that is to put the defect in and watch.

`Detects:` declares that injection — the mutation, and the failure it must produce:

```
- M1: `pytest tests/test_fmax.py` asserts synth fmax == sta fmax. Fails with: `AttributeError` Detects: `sed -i s/0.0005/0.5/ run_sta.py` -> `assert 5e-16 == 5e-13`
```

Completion requires that second literal in the check's `.detects` Evidence. Clauses chain, so a check
may carry both — the example above is one check, one line.

**Keel does not run the mutation and does not judge it.** It records the claim and puts it where
review can see it, the same standing every other check result has. You can declare an injection any
check would catch; what the clause buys is that you decided it before the run, and that editing it
afterwards moves the fingerprint.

A `(regression)` check **may** declare one, and is the best place for it: such a check has no honest
red by construction, so an injection is the only thing that can show it is not vacuous.

#### A number can claim to be a measurement

`Basis:`, Evidence prose and `Findings` are free text, and a number in them reads the same whether it
was measured, estimated, or remembered. `Measured:` binds one to the output behind it:

```
- M1: `node bench.js` reports the fanout load. Measured: `1799.9`
```

Completion requires that literal in the check's own `M<n>` Evidence — the entry holding the command
and its output. Opt-in, and deliberately not a rule over every number: measured against this
repository's archive, that rule would reach 847 inline-code spans, mostly version strings, counts,
and quoted references that appear in no command output, and each would be a false stop.

## Domain lenses

Keel's core is pure process; it ships no domain knowledge and no decisions of its own. Alongside
the precedent store above, the other user-authored surface Keel loads on demand is domain guidance,
which lives in
**lenses** you author under `keel/lenses/*.md` in your repo. Each lens is self-describing: it
opens with an `Applies when:` line stating the signals that trigger it (file extensions, artifact
shapes) and carries an `Execution and review checks` section. When a change's artifacts or Touch
match a lens, the alignment, test, debug, and review skills read it before concluding — and
nothing loads when none match. No rule keeps a skill from reading another lens it judges relevant.
Keel stays domain-agnostic; the knowledge is yours to own and edit.

Three lenses ship as opt-in templates (`web`, `hardware`, `hardware-dsl`) under `assets/lenses/`.
They are never installed automatically:

```bash
keel lenses list            # shipped templates + lenses installed in keel/lenses/
keel lenses add web         # copy the web template into keel/lenses/web.md, then edit it
keel lenses add web --force # overwrite an existing lens
```

## What a coverage claim is checked against

`## Expectation Coverage` closes each expectation one of three ways, and each is checked. A
`Durable owner:` must name a path that exists or an `https://…` reference that already carries
its content. A `Discard reason:` must give a reason. And a `Covered by:` **that cites
expectation identifiers** is compared against the `Covers:` of the task it names:

```
- E3: the records land in different flow generations (F4, D3). Covered by: 1.1
```

`keel gate change-close` checks that task 1.1's `Covers:` actually names `F4` and `D3`. When it
does not, the refusal says so and says where the identifier *is* — the task of this change whose
`Covers:` holds it, or that none does.

**Citing identifiers is optional.** An entry that names none is not refused and not reported as
deficient; plenty of expectations are prose ("documentation and skills follow the behavior
changes above") and numbering them to satisfy a parser is worse than leaving them. What the check
holds you to is the claim you chose to make. So that a pass is not read as more than it is, the
close reports how many entries it compared and how many it did not.

## Re-recording a contract

Changing a task's contract after work has started moves its fingerprint, and Keel reports that the
evidence produced under the old one is stale. Sometimes that is too broad — a classification tag
added to a check leaves its assertion untouched, and re-running a three-minute experiment for it
buys nothing. Say so:

```bash
keel gate task-start --change <c> --task <t> --record --keep-evidence M1,M3
```

The report then names only the checks still stale, names the ones you declared unaffected, and says
the narrowing came from your declaration. **Keel does not verify the claim** — the anchor keeps the
previous fingerprint, not the capsule behind it, so it cannot compare a check's former text to its
current one. State your reason in the task's `Reauthorizations` line, where a reviewer can disagree
with it. Nothing about completion changes: every check still needs its Evidence.

When Git can say what moved, the drift message says it instead (#342). The anchor records the Keel
version beside the digest — `- Contract: keel-task-capsule/v1 sha256:<hex> (keel <version>)` — and
on drift Keel compiles the task's sources from the commit that recorded the anchor with the running
compiler. If that commit reproduces the anchor, the message names the capsule fields that changed
since it. If it does not, but the anchor came from another Keel version and the commit compiles to
today's fingerprint, the cause is a compiler change: re-record with `task-start --record`, and the
evidence stands without a `--keep-evidence` claim. Otherwise nothing is claimed. A checked task
whose only change since its recording commit is the inherited standing authorization in
`keel/config.yaml` does not fail `change-close`; it is named in a warning.

## Pausing a change

A change you have deliberately stopped — waiting on something outside the repository, or simply
not the priority — can say so where it lives, in its own `openspec/changes/<name>/.openspec.yaml`:

```yaml
schema: keel-spec-driven
created: 2026-09-05
keel:
  status: paused
  reason: waiting on the competition brief; the priority is knowledge that needs no tooling
  since: 2026-09-05
```

`keel context` then passes over it when inferring what to do next, and says which change it passed
over and why — a skip you cannot see would be worse than the wrong recommendation it replaces. If
every active change is paused, `context` reports that, with each reason, rather than reporting that
nothing exists.

This changes only what Keel *recommends*. No gate, the write guard, and completion all behave
exactly as they would without it, and `keel context --change <paused>` still selects it — you asked
for it by name. Keel never pauses a change on its own.

## Changes another worktree owns

When several sessions share a repository, each in its own worktree, a change in progress elsewhere
does not decide your session's status (#241). `keel context` infers only over the changes that
belong to this worktree, and lists the rest as context: `Change X (blocked) belongs to worktree Y on
branch B; it does not set this session's status.` A change belongs elsewhere when its
`.openspec.yaml` names another chat role as its owner,

```yaml
keel:
  owner: verify
```

or, with no owner named, when another worktree's branch has commits touching it beyond the default
branch and yours has none. Only committed history counts; uncommitted files never decide it. `keel
context --change <name>` still selects any change by name.

When nothing is selected, `keel context` and the session note also point at what the branch was
last working on (#278): up to five issues its commits beyond the default branch reference, newest
first — `recently referenced: #162, #182`. It is read from Git, and it selects nothing.

A session that never owns a change — review, verification, a coordinator — can be declared
read-only by its chat role (#246):

```yaml
read_only_roles:
  - review
```

In a worktree bound to a listed role, `keel context` reports one `idle` line naming the role and
lists no candidates, and the SessionStart and post-compaction note say no change is selected
instead of asking the session to pick one. `keel context --change` and `keel/HANDOFF.md` still work
as usual.

## External model CLIs

A session can hand work to an external model CLI — `agy`, `codex`, DeepSeek Harness's `dsh`, or one you
register — as a delegate. Whether to call one is the model's choice; Keel's part is the interface,
the gates, and the pitfalls others already hit. A host's own subagents are not involved: the model
knows those better.

```bash
keel agents                      # the catalog: where each executable resolves, and whether this project allows it
keel agents codex                # its template, sandboxes, where it sends data, dated pitfalls
keel agents brief codex --mode helper --dir . --out /tmp/brief.md --change <c> --task <t>
```

`keel agents brief` compiles a brief from the selected task's capsule, writes
it to a file, and prints the command to run, which writes the agent's exit status to a `.exit` file
beside its result. **Keel launches nothing**; the session runs it, and re-runs every check before
anything counts as evidence. It refuses:

- an agent the project has not allowed — with no declaration, none is;
- a Read or Touch path the project said must not leave;
- a write-capable run in the session's own checkout. The host's write guard never sees an external
  process, so implementation (and a helper whose CLI has no read-only sandbox, like `dsh`) needs a
  separate `git worktree add`.

```yaml
external_agents:
  allow:
    - codex
  egress_deny:
    - secrets/**: vendor keys under NDA
```

The catalog records facts only — template, sandboxes, destination, and pitfalls each with a date and
a source — and never what an agent is good at, because a judgement sitting in the session steers it
and goes stale with the next model. Which work suits an external agent is yours to write. Tool paths
are machine facts: `~/.keel/agents.json` adds an agent or overrides a field, such as
`{"agents": {"dsh": {"executable": "/path/to/dsh"}}}`. Keel cannot see what an agent reads beyond
the brief, so `egress_deny` guards what is handed over, not what it can open.

## Shared resource leases

Sessions coordinate shared resources across worktrees through bounded leases. Other holders are refused and recorded as waiters; when a holder releases a lease, or a lease is found to have expired, the waiters are told through direct chat messages. A lease enforces nothing on Git or the filesystem. The shift check reports those its worktree still holds. Across machines, `keel lock acquire --branch <b>` keeps a branch's lease as the ref `refs/keel/lock/<b>` on its remote, updated only by a push without force, so of two devices that are never online together exactly one holds the branch; an expired lease is taken over with a warning of the gap, a live one only with `--break "<reason>"`, and `keel lock release --branch <b>` first confirms the branch is pushed. Keel pushes lock refs only under `authorize: device-sync`, and with `--push` the branch itself only where `push` allows it (#526). See [docs/resource-lock.md](docs/resource-lock.md).

## Worktree overview

`keel worktrees [--repo <path>] [--issues <file>] [--json]` lists every worktree's
branch or detached head, upstream and ahead/behind counts, last commit, dirty path
count, bound chat role and presence, and referenced issues. Locked, prunable, and
missing worktrees remain visible. It reads local state without writing to the
repository or chat store, and never fetches: ahead/behind is as of the last fetch.
Issue references come from commit subjects and bodies outside the default branch
(origin's HEAD, otherwise local `main`, then `master`), which the text output names.

Pass issue times explicitly using `--issues issues.json`, with a JSON array such as
`[{"number":12,"updatedAt":"2026-10-05T08:00:00Z"}]` (the format of
`gh issue list --json number,updatedAt`). An unreadable or malformed file is refused
with exit 1 and its filename. JSON output contains `defaultBranch` and `worktrees`;
each worktree's `issues` remains a sorted array of numbers. With `--issues`,
`issueUpdates` adds `{number, updatedAt}` entries, with null for an absent time.
Without a known default branch, no issue range is inferred.

## What exists only on this machine

`keel sync status [--repo <path>] [--verify] [--remote <name>] [--json]` lists, for the whole repository from any of
its worktrees, what a session on another machine could not get by cloning (#526): each
local branch whose tip no remote-tracking ref contains, with its unpushed commit count
or that it has no remote counterpart; each worktree with uncommitted or untracked paths,
a detached head on no remote, or a local-only branch checked out; and every stash entry.
A branch merged into a remote branch is on the remote. It reads local refs only, never
fetches, and writes nothing; the output names when the remote-tracking refs were last
fetched. Exit 0 when nothing is only on this machine, 1 when something is, 2 for an
operational error. The same report runs from `/` with `--repo`.

Each local-only item carries its fix — `git push [-u] <remote> <branch>`, or commit then
push — and says which `authorize:` entry covers it (`commit`, `push` or a matching
`push:<glob>`) or which to declare; the report runs none of them. A local
`origin/<branch>` can lie after a push the remote hung up on, so `--verify` asks the
remote itself: one `git ls-remote` per remote (each branch's upstream remote, else
`origin`, or `--remote <name>`), time-limited and never prompting, and marks each local
branch `same`, `remote-behind`, `remote-ahead`, `diverged`, `unknown-to-local` (the
remote's sha is not in this clone) or `not-on-remote`. A lookup that fails is
`cannot verify` with git's error and counts like local-only work; `remote-ahead` does not.

## Group chat between sessions

Sessions working the same repository — a Claude Code session, a Codex session, an unattended runner, and you — share a work group with `keel chat`. Groups have maintained members, a message can `@` one role or `@all`, and lightweight todos can link an issue. A record can supersede its author's earlier one (`--supersedes <id>`), and the earlier one then leaves everyone's unread; unread lists newest first. A record posted with `--ack` asks the roles it addresses to acknowledge it, by `keel chat ack <id>` or a reply, and `keel chat show <id>` and `keel chat acks` list who has acknowledged, who only read it, and who has not read it. `keel chat post` and `keel chat dm` take `--no-wake` for a record that is only information: it is delivered, listed by `keel chat unread` and counted at the next prompt, but touches no signal, so no idle or ended session is woken for it (a woken session's cache is mostly cold, so each wake rewrites its whole context; #502). `--no-wake` cannot be combined with `--ack`, and `keel lock` and shift notices still wake as before. `keel chat summary --since <time>` digests what changed in the groups you can read — per sender, the message count, todos opened with whether they are still open, todos closed, superseded records folded into their successors, and acknowledgements still waiting — without a model and without marking anything read. Each member has its own unread state, and history is kept. A member added with `keel chat group add <group> <role> --listen` is listen-only there: it receives the group — a Slack-bridged one included, so a review session reads your own wording rather than a coordinator's paraphrase — is woken when addressed, and may acknowledge and close its todos, but cannot post in that group or change it (#248). A session's chat role is its identity: address other sessions by role, never by the host's session title, which Keel cannot see; a role is bound to the worktree a session runs in, so a session that moves must bind its role where it now runs, or nothing wakes it there. `keel patrol` and `keel --doctor` report a binding to a removed worktree and a role with something waiting and no session active for two hours, a session starting unbound is told which roles those are, and `keel chat role --prune` drops bindings to removed worktrees (#301), and `keel chat role --unset` drops the calling worktree's binding while the worktree remains (#476), and refuses while that would leave merged task branches of the role that `keel branches prune` could no longer reach, unless `--leave-branches` says to leave them (#483); a parked role's ended session whose directory is gone is not reported as a risk; `keel context` and the session projection name the role bound to the worktree, and remind a worktree with none when others here have one (#245). `keel chat role --rename <old> <new>` renames a role without rewriting the log: the chat reads the old name as the new one — group and direct-group membership, assignees, and `@old` mentions — and the worktree bindings and per-role state (read cursors, presence, the parked flag, shift notes and history, patrol state) move to the new name, which keeps its own copy where it has one. The old name cannot be bound again, and lines of `keel/config.yaml` and `keel/chat.json` that still name it are listed for you to edit (#376). Only a mention, an assigned todo, or a direct message wakes a Claude session; everything else waits for its next prompt. A message is data from another agent and never authorization. Two loop guards stop runaway agents: a role may post at most 20 records per 10 minutes, and when two roles have alternated the last 8 messages of a group within 10 minutes, the next post there is refused (#297). The poster may post with `--not-a-loop "<why>"` once — a request-and-reply exchange is the normal shape of a direct group — and a repeat after that calls the owner, whose post clears it. `limits` in `keel/chat.json` sets `rate`, `window_minutes`, `pingpong`, and `pingpong_minutes`. A time in a message should come from Keel's clock, not an estimate: `keel chat post` and `keel chat dm` prefix `[MM-DD HH:MM]` from it unless `--no-stamp` is given (#298, #349). For Codex, see [when a host receives work](#when-a-host-receives-work) for managed-role dispatch and the optional watcher. Otherwise a host relies on the prompt-time notice and must not poll the chat with the model; if a schedule is unavoidable, gate it on `keel chat notice --check` and start a fresh thread per run, and tell a session joining the chat not to set up recurring checks (#194). With one Slack app and one bridge process per machine, the same groups reach sessions on other machines and your phone in real time, and an orphan `keel-chat` branch keeps the history past Slack's retention. A role may also speak through a Slack bot you can mention in Slack, and one bot can serve several projects, as each project's role in its channel. See [the Slack setup guide](docs/chat-slack-setup.md). A role's session changes shift through `keel shift`: the coordinator requests it, the session checks for loose ends, leaves a note, and clears itself, and the new shift resumes from the note; see [docs/shift-change.md](docs/shift-change.md). A team whose roles run as background Claude Code CLI sessions, with no desktop app, wakes, patrols and changes shift through `keel tick` instead; see [docs/cli-team.md](docs/cli-team.md). The 5.83 `keel mail` commands keep working on direct groups.

## Coordinator patrol

A coordinating session that goes quiet stalls everyone waiting on it (#260). A role records what it
is waiting for, and a patrol the host runs on a schedule tells it when that holds:

```bash
keel chat wait soc --commit eb340a7 rerun R007 when the fix lands   # or: --issue 42 --closed
git fetch && gh issue list --json number,title,state,labels,updatedAt > /tmp/issues.json
keel patrol --issues /tmp/issues.json        # as the coordinator's role
```

`keel patrol` marks each wait whose condition now holds — a commit on the remote, an issue closed —
as met and sends the waiting role one direct message, which wakes it. It lists every role's
presence, last activity, and open todos, marking those idle beyond `--idle` (default `30m`). It
fetches nothing, schedules nothing, calls no model, and writes nothing when nothing is new; it exits
0 then, 2 when the coordinator has something to act on — a risk, or its own wait met — 3 when it only
recorded something or told other roles, and 1 on an error, so a cheap scheduler — cron, `/loop`, CI —
can wake the model only on 2 (#350). `keel chat waits` lists what is still awaited.
A commit wait can name its branch, `--branch main`, and then holds only once that remote branch
contains the commit (#477). Without `--branch`, a repository whose `branches:` declares a `trunk:`
waits for the remote's default branch or any declared trunk. One that declares none waits for any
branch of the remote, and the echo and `keel chat waits` say `any branch of origin`.

A patrol on an hourly schedule should report change, not state, or it wakes the coordinator every
hour for a note deliberately left parked (#295). `keel patrol --since-last` keeps a snapshot per role
— shift status, the remote default branch tip, the main checkout's uncommitted paths, each role's
idleness and open todos, and the coordinator's addressed records unread beyond `--idle` — and prints
only `changed:` lines for what differs from the previous run; the first run records a baseline. It
writes that snapshot on every run, and exits 3 when something changed and 2 only when a risk did. Add `--notify` and the
coordinator gets one direct message from `keel-patrol`, which wakes its session, carrying only risks
(#307): the shared checkout gaining uncommitted paths after a clean run, free disk the host reports with
`--disk-free-gb` dropping below `--disk-min-gb` (default 20), and a role that left two nudges in a row
unanswered. A failed or stuck CLI hand-off and an ended session whose directory is gone are sent
once, on the run they appear or change, and are then printed as `risk (sent before)` while they last
(#476). Shift-status changes and new commits are printed, not sent. Every run appends one line to
`patrol/log/<role>.log` in the chat store, so a silent run can still be audited.
The host can also pass the weekly quota's percent used with `--quota <percent>`: each threshold in
`--quota-alerts` (default `90,95,99`) becomes a risk once per quota period, a drop in the figure starts
a new period, and at `--quota-quiet-at` (default 90) or above, `--nudge` sends nothing, since every
nudge wakes a large session.

`keel patrol --nudge` goes further and nudges each idle role itself, with one direct message from
`keel-patrol` that wakes its session (#307): when records addressed to it have waited longer than
`--idle` (at most every two hours); when a todo assigned to it is closed, telling it to change shift
at that task boundary — with `keel shift ready --wake` if another todo is still open for it, or plain
`ready` to wait for the coordinator — since a shift follows a finished task and the host compacts
within one (#313); and when a note it filed with `ready --wake` was never resumed. A note filed without `--wake` — a coordinator parking a role — is left alone, and
Keel's own messages never count as waiting.

With `--issues`, which `keel tick` supplies itself, patrol also routes issue updates (#242): `issue_roles:` in `keel/config.yaml`
maps a label to a role, and each role gets one direct message per update of an issue carrying its
label — so a handoff labelled `role:verify` reaches `verify` without a second message. A key may
name a set of labels joined by ` + ` (#433), which matches an issue carrying all of them, so teams of
the same shape can share capability labels. When one matching route's labels are a subset of
another's, only the larger set's role is sent the update; a quoted key stays one label.

```yaml
issue_roles:
  role:verify: verify
  design: design-iecc
  design + dmc_rmw: design-rmw
```

A host schedule made inside a session ends with that session, so a shift change or restart drops
it. Declare which role patrols and how often, and that role's new sessions — and its `keel shift
resume` — are reminded to re-create it (#260); Keel itself still schedules nothing:

```yaml
patrol:
  role: iecc-pm
  every: 30m
```

A repository with one coordinator per team lists several (#434), each item carrying the same keys
plus `scope: group:<name>`. A scoped coordinator nudges, routes issues to, and reports on only the
members of that chat group; an unscoped one covers the roles in no scope, and a role in two groups
is covered by both and nudged at most once per window. The remote tip, the shared checkout, drift,
disk, and quota are reported by the unscoped coordinator, or by the first listed when all are
scoped. Each role gets its own reminder, `keel patrol task` renders the calling worktree's role's
task (or `--role <role>`'s), and `keel tick` runs each one when it is due:

```yaml
patrol:
  - role: pm-iecc
    every: 60m
    scope: group:iecc
  - role: pm-rmw
    every: 60m
    scope: group:rmw
```

Better, run the patrol outside the coordinator's session altogether, as a host scheduled task on a
small model, which survives the coordinator clearing itself (#295). Add `host_task: <id>` (and, if
you like, `model: <id>`, which Keel passes through and never chooses) and run `keel patrol task`: it
prints the task — id, a cron from `every:`, the model, and a self-contained prompt that runs
`keel patrol --since-last --notify` against the coordinator's worktree by path. Keel creates
nothing; the session's model installs it with the host's own scheduled-task tool, since a host keeps
the schedule itself. With `host_task:` declared, the reminder asks only to confirm the task is still
enabled. Create the task from a session whose folder is bound to no role: a host task starts its runs
in the folder it was created from. A run that starts in a role's worktree anyway is recognized by its
first prompt (`<scheduled-task …`), and Keel then restores that role's presence and ignores the
session, so it neither marks the role offline nor fires a `keel shift ready --wake` (#300).

Without the desktop app, `keel tick` is the runner: one model-free step that launchd calls every few
minutes, which runs the patrol once its recommended next run has passed. Declare `runner: tick`, and
`cadence: adaptive` to let the patrol choose that next run by what it saw; `keel tick task` prints the
launchd job. See [docs/cli-team.md](docs/cli-team.md).

The tick also passes the patrol what a host task used to (#456). It measures free disk on each patrol
worktree's filesystem, against `disk_min_gb:` (default 20). It reads the weekly quota percent from the
file `quota_file:` names, if that file was written in the last 6 hours. Keel runs no command to get
quota; a status line can write it, since only status lines receive `rate_limits`. When the file is
stale, or none is declared, the tick says so once. Declare both on any `patrol:` item; the coordinator
that owns repository-wide risks reports them.

```bash
# in ~/.claude/statusline-command.sh, after reading the JSON into $input
echo "$input" | jq -r '.rate_limits.seven_day.used_percentage // empty' > ~/.claude/keel-quota.txt
```

The tick fetches issue state for the patrol itself (#473), so `issue_roles:` routing and
`keel chat wait --issue <n> --closed` work under it. When a route is declared or such a wait is open,
it runs `gh issue list` for the 100 most recently updated issues, and `gh issue view` for each waited
issue that list left out, and passes the result as `--issues`. Unlike quota, this is a command Keel
runs. When nothing needs issues, no `gh` runs. When `gh` is missing, not logged in, or fails, the tick
says once that issue checks are not run, and why, and `keel --doctor` prints an `issue checks` line
from the last tick.

## The owner's language

An agent reads mostly English — tool output, issues, specs, Keel's own output — and drifts into it when it answers you. Declare the language you want to be addressed in, and the rule is restated where replies are written: in `keel context`, the session-start note, and the chat hook on every prompt, in every worktree (#305) — and, on Claude, after every 15 tool calls or 10 minutes of them, since a status update written mid-turn follows no prompt (#311). The agent may still work in any language; identifiers, commands, paths, and quoted output stay as they are.

```yaml
owner_language: zh
```

## Commands

`keel/HANDOFF.md`, when present, overrides which task `keel context` selects. It is YAML front matter
and nothing else: `schema: keel-handoff/v1`, `owner` (a pointer into `openspec/changes/<change>/`),
`action` (`discuss`, `author`, `task-start`, `task-complete`, or `change-close`), and `reason`.
`keel context` validates it and `keel context --clear-handoff` removes it.

```bash
# Continuity — recompute what to do (stateless)
keel context [--json] [--change <c> --task <t>]
keel context --clear-handoff                       # remove keel/HANDOFF.md
keel project --target <t> --event startup|resume|compaction|worktree [--expected-owner <owner>] --json
keel capabilities [--target <t>] [--json]          # what each target's automation is verified to do

# Deterministic gates → pass | fail | needs-review
keel gate task-start    --change <c> --task <t> [--record] [--keep-evidence M1,M3] [--no-guard] --json
keel gate task-complete --change <c> --task <t> [--base <git-ref>] --json
keel gate change-close  --change <c> --action sync|archive [--base <git-ref>] --json

# Write guard (Claude target)
keel guard start --change <c> --task <t> [--force] --json
keel guard status --json
keel guard clear  --json

# Domain lenses — user-authored guidance in keel/lenses/
# (the other user-authored surface is the precedent store; see above)
keel lenses list
keel lenses add <name> [--force]

# Group chat between sessions (see docs/chat-slack-setup.md for Slack)
keel chat role --set <role> [--alias <a>] | --rename <old> <new>
keel chat group create <g> [--member <r>]... | add | remove | archive | list
keel chat <g> [<text>] [--since 2h] [--follow]     # read, or post
keel chat dm <role> <text> | todo <g> --assignee <r> <text> | todos [--mine]
keel chat unread | read | notice | search <text>
keel chat bridge add | install | status | pause <2h> | stop | start | uninstall
keel chat wake now <role>                          # resume a role's ended CLI session
keel chat archive sync | pull
keel mail role | send | list | read                # the 5.83 mailbox; works on direct groups

# Shift change, shared resource leases, worktree overview
keel shift request | check | ready [--wake] | start | resume | status
keel lock acquire | release | list                 # see docs/resource-lock.md
keel lock acquire | release --branch <b> [--break <reason>] [--push]   # a branch lock on the remote
keel worktrees [--repo <path>] [--issues <file>] [--json]
keel worktrees add [--repo <path>] --path <path> --branch <new-branch> [--base <ref>] [--json]
keel sync status [--repo <path>] [--verify] [--remote <name>] [--json]   # what exists only on this machine

# Unattended triage — may this issue start work without asking?
# Keel never fetches the issue; pass what gh returned. At least one of the two.
keel triage [--labels <l1,l2>] [--issue <n>] [--json]

# Coordinator patrol, and the model-free step a host scheduler calls (docs/cli-team.md)
keel patrol [--issues <file>] [--idle <dur>] [--since-last] [--notify] [--nudge] [--json]
keel tick [--json] | keel tick task                # one step; print the launchd job

# External model CLIs — catalog, and the brief Keel compiles (it launches nothing)
keel agents [name] [--json]
keel agents brief <name> --mode helper|implementation --dir <path> --out <file>

# A role's merged task branches: listed with their sha; fetches and deletes nothing
keel branches [repo] [--role <role>] [--json]
keel branches prune [repo] [--role <role>] [--json]   # deletes them under authorize: delete-branch:merged

# Install / maintenance
keel --init    [--target <t>] [--dry-run] [--force-template-update]
keel --install [--target <t>] [--dry-run] [--force-template-update] [--with-git-hooks]
keel --check | --doctor  [--target <t>]
keel --uninstall | --clear  [--target <t>] [--dry-run]   # --clear is the same removal
keel --update [--dry-run] [--source <npm package or git spec>] [--adopt]   # --adopt: restart idle background sessions on the new plugin
keel --version | --help

# OpenSpec, through the CLI Keel bundles
keel openspec <args>
```

Commands take the repository as a positional path or as `--repo <path>`; `keel --help` shows which.
Each group prints its full subcommand list: `keel chat help`, `keel mail help`, `keel shift --help`,
`keel lock --help`, `keel patrol --help`, and `keel agents --help`.

Exit codes: `0` pass · `1` input error · `2` usage error (an unknown flag or a flag the command refuses) · `3` policy failure · `4` missing semantic review. `keel patrol` uses `2` and `3` for what it found; see Coordinator patrol.

Targets are probed, not assumed by name: unverified runtime behavior is reported as `manual`,
not `enforced`. Pick one target per repo and use it for every `--install` / `--check` /
`--doctor` / `--uninstall`.

## Development

No build step. `src/skills/` is the single source of truth for portable skills; the
distribution copies under `plugins/keel/skills/` must stay byte-identical (enforced by
validation).

```bash
npm test                  # one validate_plugin.py --all run: baseline + all scenarios in parallel (--jobs N sets concurrency), ending with an evidence: line
node scripts/run_python.js scripts/validate_plugin.py --evidence           # which scenarios are deterministic and which run against a stand-in host; --markdown for release notes
node scripts/run_python.js scripts/validate_plugin.py --scenario <name>   # one scenario
node scripts/run_python.js scripts/validate_plugin.py --group <module>    # one module's scenarios, e.g. --group chat
node scripts/bump_version.js <patch|minor|major>   # bump every version pin at once
```

The scenarios live in modules under `scripts/validation/`, grouped by responsibility (`contract`,
`install`, `hosts`, `guard`, `chat`, `shift`, `docs`, `selfcheck`); `registry.py` holds the one
ordered registry, and `common.py` the helpers they share.

## Privacy

Keel runs no server and collects nothing itself. [PRIVACY.md](PRIVACY.md) lists what it stores on your
machine and what can leave it, including the bundled OpenSpec CLI's telemetry and how to turn it off.

## License

[MIT](LICENSE) © 2026 TanglmChris. The **[中文版](README.zh-CN.md)** carries the same sections.
