"use strict";

// `keel tick` (the owner's CLI waker, 2026-10-19; #356): one model-free step a
// host scheduler such as launchd calls every few minutes. It runs the patrol
// only once the last run's recommended `next_at` has passed. The recurrence is
// the host's: Keel registers nothing, and `keel tick task` prints the job.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const store = require("./chat/store");
const { stableNode, launchdPath } = require("./launchd");

const USAGE = "keel tick [--repo <path>] [--json]   one model-free step: run the patrol when it is due\n"
  + "       keel tick task [--json] [--repo <path>]   print the launchd job that calls it";
const INTERVAL_SECONDS = 300;
// A tick silent for three of the job's intervals is reported (#510 D2).
const STALE_MS = 3 * INTERVAL_SECONDS * 1000;
const KEEL = path.resolve(__dirname, "..", "..", "bin", "keel.js");

class TickError extends Error {}

function stateFile(where) {
  return path.join(where.root, "tick", "state.json");
}

function readState(where) {
  const state = store.readJsonFile(stateFile(where));
  return state && typeof state === "object" ? state : {};
}

// Each declared patrol runs in the worktree bound to its role, whichever
// worktree called (#434 D7); a list's first role is the one a bare
// `patrolWorktree` answers for.
function patrolWorktrees(where) {
  const all = require("./config").readPatrolDeclarations(where.worktree);
  if (!all.declarations.length) {
    return [{ declaration: null, worktree: null, why: all.messages.join(" ") || "keel/config.yaml declares no `patrol:` with role and every." }];
  }
  const roles = Object.entries(store.readJsonFile(path.join(where.root, "roles.json")));
  return all.declarations.map((declaration) => {
    const bound = roles.filter(([, role]) => role === declaration.role).map(([worktree]) => worktree).sort();
    if (!bound.length) {
      return { declaration, worktree: null, why: `No worktree is bound to role ${declaration.role}; bind one with \`keel chat role --set ${declaration.role}\` there first.` };
    }
    // A removed worktree stays bound until `keel chat role --prune` (#503 D3):
    // the first one that still exists is used, and when none does the patrol
    // does not start in a directory that is gone.
    const present = bound.filter((worktree) => fs.existsSync(worktree));
    if (!present.length) {
      return { declaration, worktree: null, why: `Role ${declaration.role} is bound to ${bound.join(", ")}, which no longer ${bound.length === 1 ? "exists" : "exist"}; \`keel chat role --prune\` drops the binding, and \`keel chat role --set ${declaration.role}\` in a worktree that exists binds the role again.` };
    }
    return { declaration, worktree: present[0], why: null };
  });
}

// The directory a launchd job names so that it outlives the role's worktree
// (#503 D1): the repository's main checkout, from which every run finds the
// bound worktree again. It stands in only when it exists and its
// keel/config.yaml declares a `patrol:`, since that is the file `keel tick
// --repo` reads; otherwise `dir` is null and `why` says which.
function stableRepo(where, patrolless = false) {
  if (path.basename(where.common) !== ".git") return { dir: null, why: "the repository has no main checkout" };
  const dir = path.dirname(where.common);
  // With no patrol anywhere nothing is read from it, so it stands in as it is (#509 D2).
  if (!patrolless && !require("./config").readPatrolDeclarations(dir).declarations.length) return { dir: null, why: `the main checkout ${dir} declares no \`patrol:\`` };
  return { dir, why: null };
}

// Free space on a worktree's filesystem in GiB, as `df -g` reports it (#456 D1).
function freeDiskGb(dir) {
  try {
    const stats = fs.statfsSync(dir);
    return { gb: Math.floor((Number(stats.bavail) * Number(stats.bsize)) / 2 ** 30), error: null };
  } catch (error) {
    return { gb: null, error: error.message };
  }
}

const QUOTA_MAX_AGE_MS = 6 * 3600 * 1000;

function readQuota(where, declared, now) {
  if (!declared) return { state: "unchecked", percent: null, text: "quota is not checked: no `patrol:` item declares quota_file" };
  const file = path.resolve(where.worktree, declared.replace(/^~(?=\/|$)/, os.homedir()));
  let stat;
  let body;
  try {
    stat = fs.statSync(file);
    body = fs.readFileSync(file, "utf8");
  } catch (error) {
    return { state: "unreadable", percent: null, text: `quota file ${file} cannot be read (${error.code || error.message}), so quota is not checked` };
  }
  if (now.getTime() - stat.mtimeMs > QUOTA_MAX_AGE_MS) {
    return { state: "stale", percent: null, text: `quota file ${file} is stale, last written ${store.isoLocal(stat.mtime)}, so quota is not checked` };
  }
  const number = body.match(/\d+(?:\.\d+)?/);
  if (!number) return { state: "unreadable", percent: null, text: `quota file ${file} holds no number, so quota is not checked` };
  const percent = Math.round(Number(number[0]));
  return { state: "read", percent, text: `quota is read from ${file} (${percent}%)` };
}

const ISSUE_FIELDS = "number,title,state,labels,updatedAt";
const ISSUE_WINDOW = 100;

// The issues open `issue #<n> closed` waits name, in any group (#473 D1).
function waitedIssues(where) {
  const numbers = store.openWaits(where).map((wait) => (String(wait.condition).match(/^issue #(\d+) closed$/) || [])[1]);
  return [...new Set(numbers.filter(Boolean).map(Number))].sort((a, b) => a - b);
}

function runGh(cwd, args) {
  const command = `gh ${args.slice(0, args[1] === "view" ? 3 : 2).join(" ")}`;
  const ran = spawnSync("gh", args, { cwd, encoding: "utf8", timeout: 60000 });
  if (ran.error || ran.status !== 0) {
    const why = ran.error
      ? (ran.error.code === "ENOENT" ? "gh is not on PATH" : ran.error.message)
      : String(ran.stderr || `exit ${ran.status}`).trim().split("\n")[0];
    return { error: `\`${command}\` failed: ${why}` };
  }
  try {
    return { value: JSON.parse(ran.stdout) };
  } catch {
    return { error: `\`${command}\` printed no JSON` };
  }
}

// Issue state for the patrol, fetched with `gh` only when an `issue_roles:`
// route or an issue wait needs it (#473 D1, D2; owner, 2026-10-26). What was
// read is passed even when a call failed.
function fetchIssues(where, worktree, now) {
  const routes = require("./config").readIssueRoles(worktree).routes;
  const waited = waitedIssues(where);
  if (!routes.length && !waited.length) {
    return { state: "unneeded", file: null, text: "issue checks: nothing needs them (no issue_roles route, no issue wait), so gh is not run" };
  }
  const issues = [];
  const errors = [];
  const listed = runGh(worktree, ["issue", "list", "--state", "all", "--search", "sort:updated-desc", "--limit", String(ISSUE_WINDOW), "--json", ISSUE_FIELDS]);
  if (listed.error) errors.push(listed.error);
  else if (!Array.isArray(listed.value)) errors.push("`gh issue list` printed no JSON array");
  else issues.push(...listed.value.filter((issue) => issue && Number.isInteger(issue.number)));
  for (const number of waited) {
    if (issues.some((issue) => issue.number === number)) continue;
    const viewed = runGh(worktree, ["issue", "view", String(number), "--json", ISSUE_FIELDS]);
    if (viewed.error) errors.push(viewed.error);
    else if (viewed.value && Number.isInteger(viewed.value.number)) issues.push(viewed.value);
    else errors.push(`\`gh issue view ${number}\` printed no issue`);
  }
  let file = null;
  if (issues.length || !errors.length) {
    file = path.join(where.root, "tick", "issues.json");
    store.writeJsonAtomic(where, file, issues);
  }
  if (errors.length) return { state: "failed", file, text: `issue checks are not run: ${errors.join("; ")}` };
  return { state: "read", file, text: `issue checks: read ${issues.length} issue(s) with gh at ${store.isoLocal(now)}` };
}

function patrolWorktree(where) {
  const all = patrolWorktrees(where);
  return all.find((found) => found.worktree) || all[0];
}

// Roles whose CLI session ended while a record addressed to them waits are
// resumed once per new record (#348 D4); a parked role is left alone.
function wakeEnded(where, state) {
  const notice = require("./chat/notice");
  const roles = [...new Set(Object.values(store.readJsonFile(path.join(where.root, "roles.json"))).filter(Boolean))].sort();
  state.woken = state.woken || {};
  const woken = [];
  for (const role of roles) {
    // A managed Codex or AGY role must never fall through to the Claude CLI waker.
    if (fs.existsSync(path.join(where.root, "codex-roles", `${role}.json`))) continue;
    if (fs.existsSync(path.join(where.root, "agy-roles", `${role}.json`))) continue;
    if (notice.parkOf(where, role)) continue;
    const entry = notice.asleep(where, role);
    if (!entry || !entry.cli) continue;
    const waiting = store.unread(where, role).filter((record) => store.wakes(record, role)).map((record) => record.id).sort();
    const newest = waiting[waiting.length - 1];
    if (!newest || (state.woken[role] && state.woken[role] >= newest)) continue;
    const resumed = notice.resumeCli(entry, where);
    // Marked woken only once it worked, the session or its directory is gone
    // (#465 D2), or three tries failed for this record (#408 D3); a newer
    // record starts the count again.
    const before = (state.wake_attempts || {})[role];
    const count = before && before.record === newest ? before.count + 1 : 1;
    state.wake_attempts = { ...(state.wake_attempts || {}), [role]: { record: newest, count } };
    if (resumed.ok || resumed.removed || resumed.moved || count >= 3) state.woken[role] = newest;
    woken.push({ role, session: entry.session, record: newest, ok: resumed.ok, output: resumed.output });
  }
  return woken;
}

// What `tick/state.json` says about whether the tick runs (#510). Only that
// file is read: a tick that does not run cannot report it, so the report comes
// from the trace it left, and Keel asks the host nothing (D6). `state` is
// `ok`, `stale`, `never` (a declared tick with no run recorded), or null when
// nothing here uses a tick.
function heartbeat(where, now = new Date()) {
  const at = readState(where).last_tick;
  if (at === undefined || at === null) {
    const declared = require("./config").readPatrolDeclarations(where.worktree).declarations.some((item) => item.runner === "tick");
    return declared
      ? { state: "never", at: null, text: "has never run here although keel/config.yaml declares `runner: tick`; run the install commands `keel tick task` prints" }
      : { state: null, at: null, text: "" };
  }
  const age = now.getTime() - Date.parse(at);
  const repair = "run the install commands `keel tick task` prints again, or the machine was asleep";
  if (Number.isNaN(age)) return { state: "stale", at, text: `has a last_tick that is not a date (${JSON.stringify(at)}); ${repair}` };
  if (age > STALE_MS) return { state: "stale", at, text: `has not run since ${at} (${Math.round(age / 60000)} min ago); ${repair}` };
  return { state: "ok", at, text: `last ran ${at}` };
}

async function tick(where, now = new Date()) {
  const result = { patrol: null, woken: [] };
  // First, so a run that fails later still counts as a run (#510 D1).
  store.writeJsonAtomic(where, stateFile(where), { ...readState(where), last_tick: store.isoLocal(now) });
  result.sync = require("./lock").renewHeld(where);
  const wakeState = readState(where);
  const managedDelivery = require("./codex-host").wakeManaged(where);
  const managedAgyDelivery = require("./agy-host").wakeManaged(where);
  try {
    result.woken = wakeEnded(where, wakeState);
    if (result.woken.length) {
      store.writeJsonAtomic(where, stateFile(where), { ...readState(where), woken: wakeState.woken, wake_attempts: wakeState.wake_attempts });
    }
  } finally {
    result.codex = await managedDelivery;
    result.agy = await managedAgyDelivery;
  }
  result.handedOver = require("./shift").handOver(where);
  // A single mapping keeps its due time at `patrol`; a list keeps each role's
  // under `patrols`, the first falling back to `patrol` when it was a mapping.
  const all = patrolWorktrees(where);
  const listed = all.length > 1;
  const state = readState(where);
  // Repository-wide settings come from the first item declaring each (#456 D2);
  // every run gets them, and the patrol decides who reports (#434 D4).
  const declared = all.map((found) => found.declaration).filter(Boolean);
  const diskMinGb = (declared.find((d) => d.diskMinGb) || {}).diskMinGb || null;
  // Quota comes from a file the repository names, never from a command Keel
  // runs (#456 D3, D4); its state is said when it changes, not every tick.
  const quota = declared.length
    ? readQuota(where, (declared.find((d) => d.quotaFile) || {}).quotaFile || null, now)
    : { state: null, percent: null };
  if (quota.state && quota.state !== state.quota_state) {
    result.quota = quota;
    state.quota_state = quota.state;
    store.writeJsonAtomic(where, stateFile(where), state);
  }
  // Fetched once per step, before the first due patrol (#473 D1).
  let issues = null;
  result.patrols = all.map((found) => {
    if (!found.worktree) return { role: found.declaration ? found.declaration.role : null, ran: false, why: found.why };
    const role = found.declaration.role;
    const own = listed ? ((state.patrols || {})[role] || (role === all[0].declaration.role ? state.patrol : null)) : state.patrol;
    const due = own && own.next_at ? Date.parse(own.next_at) : NaN;
    if (!Number.isNaN(due) && due > now.getTime()) {
      return { role, ran: false, why: `${listed ? `${role}'s ` : ""}patrol not due until ${own.next_at}`, next_at: own.next_at, worktree: found.worktree };
    }
    // The host task this replaces fetched first (F1); a failed fetch is reported
    // and the patrol still runs on the refs it has.
    const fetched = spawnSync("git", ["-C", found.worktree, "fetch", "-q", "origin"], { encoding: "utf8" });
    const fetchError = fetched.status === 0 ? null : String(fetched.stderr || fetched.error || "fetch failed").trim();
    const args = [KEEL, "patrol", "--repo", found.worktree, "--since-last", "--notify", "--json"];
    const disk = freeDiskGb(found.worktree);
    if (disk.gb !== null) args.push("--disk-free-gb", String(disk.gb));
    if (diskMinGb) args.push("--disk-min-gb", String(diskMinGb));
    if (quota.percent !== null) args.push("--quota", String(quota.percent));
    if (!issues) issues = fetchIssues(where, found.worktree, now);
    if (issues.file) args.push("--issues", issues.file);
    const ran = spawnSync(process.execPath, args, { cwd: found.worktree, encoding: "utf8" });
    let payload = {};
    try {
      payload = JSON.parse(ran.stdout);
    } catch {
      payload = {};
    }
    const next = payload.next_at || null;
    const record = { next_at: next, last_run: store.isoLocal(now), last_exit: ran.status };
    if (listed) state.patrols = { ...(state.patrols || {}), [role]: record };
    else state.patrol = record;
    store.writeJsonAtomic(where, stateFile(where), state);
    return {
      role, listed, ran: true, worktree: found.worktree, exit: ran.status, next_at: next, rule: payload.next_rule || null,
      fetchError, diskError: disk.error, error: ran.status === 1 ? String(ran.stderr || "").trim() : null,
    };
  });
  result.patrol = result.patrols[0];
  // Kept for `keel --doctor` every time, said only when it changes (#473 D2, D3).
  if (issues) {
    const latest = readState(where);
    if (!latest.issues || latest.issues.state !== issues.state) result.issues = issues;
    latest.issues = { state: issues.state, text: issues.text, at: store.isoLocal(now) };
    store.writeJsonAtomic(where, stateFile(where), latest);
  }
  return result;
}

function render(result) {
  const woke = (result.woken || []).map((w) => `keel tick: ${w.ok ? "resumed" : "could not resume"} ${w.role}'s CLI session ${w.session} for ${w.record}`);
  const handed = (result.handedOver || []).map((h) => `keel tick: ${h.role}'s hand-off ${h.state}${h.new_session ? ` as session ${h.new_session}` : ""}${h.error ? `: ${h.error}` : ""}`);
  const codex = (result.codex || []).filter(entry => entry.state !== "already-delivered")
    .map(entry => `keel tick: Codex ${entry.role}: ${entry.error || entry.state}${entry.record ? ` for ${entry.record}` : ""}`);
  const agy = (result.agy || []).filter(entry => entry.state !== "already-delivered")
    .map(entry => `keel tick: AGY ${entry.role}: ${entry.error || entry.state}${entry.record ? ` for ${entry.record}` : ""}`);
  const quota = result.quota ? [`keel tick: ${result.quota.text}`] : [];
  const issues = result.issues ? [`keel tick: ${result.issues.text}`] : [];
  return [...(result.sync || []), ...handed, ...woke, ...codex, ...agy, ...quota, ...issues,...(result.patrols || [result.patrol]).map(renderPatrol)].join("\n");
}

function renderPatrol(p) {
  if (!p.ran) return `keel tick: ${p.why}`;
  const lines = [`keel tick: ran ${p.listed ? `${p.role}'s` : "the"} patrol (exit ${p.exit})${p.next_at ? `; next ${p.next_at} (${p.rule})` : ""}`];
  if (p.fetchError) lines.push(`fetch failed: ${p.fetchError}`);
  if (p.diskError) lines.push(`free disk not measured: ${p.diskError}`);
  if (p.error) lines.push(`patrol failed: ${p.error}`);
  return lines.join("\n");
}

function xml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function task(where) {
  // A repository that declares no patrol still gets a job: the tick's resume of
  // ended sessions and its hand-over need none (#509 D1). A declaration Keel
  // cannot read carries a message and is refused as before (D4).
  const declared = require("./config").readPatrolDeclarations(where.worktree);
  const patrolless = !declared.declarations.length && !declared.messages.length;
  const found = patrolless ? { worktree: null, why: null } : patrolWorktree(where);
  if (!patrolless && !found.worktree) throw new TickError(found.why);
  const label = `dev.keel.tick.${where.project.replace(/[^A-Za-z0-9.-]/g, "-")}`;
  const logs = path.join(where.root, "tick");
  // The job names the main checkout when it can stand in (#503 D1), so that
  // binding the role elsewhere or pruning a worktree changes nothing it names.
  const stable = stableRepo(where, patrolless);
  const repo = stable.dir || found.worktree || where.worktree;
  const args = [stableNode(), KEEL, "tick", "--repo", repo];
  const plist = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    "<dict>",
    "  <key>Label</key>", `  <string>${xml(label)}</string>`,
    "  <key>ProgramArguments</key>", "  <array>", ...args.map((arg) => `    <string>${xml(arg)}</string>`), "  </array>",
    // The job names its repository after --repo and runs from the root, so no
    // tool that waits for a checkout to be idle counts a tick as a holder (#524).
    "  <key>WorkingDirectory</key>", `  <string>${xml(path.parse(repo).root || "/")}</string>`,
    "  <key>EnvironmentVariables</key>", "  <dict>", "    <key>PATH</key>", `    <string>${xml(launchdPath(process.env.PATH))}</string>`, "  </dict>",
    "  <key>StartInterval</key>", `  <integer>${INTERVAL_SECONDS}</integer>`,
    "  <key>StandardOutPath</key>", `  <string>${xml(path.join(logs, "tick.log"))}</string>`,
    "  <key>StandardErrorPath</key>", `  <string>${xml(path.join(logs, "tick.err"))}</string>`,
    "</dict>",
    "</plist>",
  ].join("\n");
  const target = path.join(os.homedir(), "Library", "LaunchAgents", `${label}.plist`);
  return { label, interval: INTERVAL_SECONDS, repo, stable: Boolean(stable.dir), why: stable.why, patrolless, worktree: found.worktree, plist, target,
    install: [`mkdir -p ${path.dirname(target)} && cat > ${target} <<'PLIST'\n${plist}\nPLIST`, `launchctl bootstrap gui/${process.getuid ? process.getuid() : "<uid>"} ${target}`] };
}

function renderTask(job) {
  // The main checkout is named when it can stand in, and the tick finds each
  // role's bound worktree on every run; otherwise the worktree is named, and
  // the job stops working if that worktree moves (#503).
  const where = job.patrolless
    ? `for ${job.stable ? "the main checkout" : "the worktree"} ${job.repo}; keel/config.yaml declares no \`patrol:\`, so each run resumes ended sessions and carries hand-overs out and runs no patrol${job.stable ? "" : `, and the job stops working if that worktree is moved or pruned (${job.why})`}`
    : job.stable
      ? `for the main checkout ${job.repo}, and the tick runs each declared patrol in the worktree its role is bound to when due, so binding a role elsewhere needs no new job`
      : `for the worktree ${job.repo}, because ${job.why}; the job stops working if that worktree is moved or pruned, so declare the \`patrol:\` in the main checkout and print it again`;
  return [
    `launchd job for \`keel tick\` (label ${job.label}): it calls \`keel tick\` every ${job.interval} s ${where}, and runs from the filesystem root so the repository's checkout is never its working directory. Keel creates nothing: install it with the two commands below.`,
    "",
    job.plist,
    "",
    "Install:",
    ...job.install,
    "",
    `Remove: launchctl bootout gui/${process.getuid ? process.getuid() : "<uid>"}/${job.label} && rm ${job.target}`,
  ].join("\n");
}

async function runTick(argv) {
  try {
    const options = { repo: process.cwd(), json: false };
    const rest = [];
    for (let index = 0; index < argv.length; index += 1) {
      const arg = argv[index];
      if (arg === "--json") options.json = true;
      else if (arg === "--help" || arg === "-h") {
        process.stdout.write(`${USAGE}\n`);
        return 0;
      } else if (arg === "--repo") {
        const value = argv[++index];
        if (!value || value.startsWith("--")) throw new TickError("--repo needs a path.");
        options.repo = value;
      } else if (arg.startsWith("--")) throw new TickError(`Unknown argument ${arg}. ${USAGE}`);
      else rest.push(arg);
    }
    const where = store.requireLocation(path.resolve(options.repo));
    if (rest[0] === "task") {
      const job = task(where);
      process.stdout.write(`${options.json ? JSON.stringify(job, null, 2) : renderTask(job)}\n`);
      return 0;
    }
    if (rest.length) throw new TickError(`Unknown subcommand ${rest[0]}. ${USAGE}`);
    const result = await tick(where);
    process.stdout.write(`${options.json ? JSON.stringify(result, null, 2) : render(result)}\n`);
    return 0;
  } catch (error) {
    if (error instanceof TickError || error instanceof store.ChatError) {
      process.stderr.write(`keel tick: ${error.message}\n`);
      return 1;
    }
    throw error;
  }
}

module.exports = { runTick, tick, heartbeat, TickError };
