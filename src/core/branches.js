"use strict";

// A role's merged task branches (#469): listed with their sha and the trunk
// that contains them, deleted only under `delete-branch:merged`, with a record
// that restores each one. Keel lists without fetching; prune fetches first,
// because it acts on what it finds.

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { listWorktrees } = require("./worktrees");

const REMOTE = "origin";

class BranchesError extends Error {
  constructor(message, code = 1) {
    super(message);
    this.code = code;
  }
}

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return { ok: result.status === 0, out: String(result.stdout || "").replace(/\s+$/, ""), err: String(result.stderr || "").trim() };
}

function realpath(file) {
  try {
    return fs.realpathSync(file);
  } catch {
    return path.resolve(file);
  }
}

// `*` within a `/` segment and `**` across them, as Touch globs read (D2 e).
function globRegExp(glob) {
  let source = "";
  for (let i = 0; i < glob.length; i += 1) {
    if (glob[i] === "*" && glob[i + 1] === "*") {
      source += ".*";
      i += 1;
    } else if (glob[i] === "*") {
      source += "[^/]*";
    } else {
      source += glob[i].replace(/[.+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${source}$`);
}

const { readBranchesDeclaration } = require("./config");

function remoteDefault(cwd, remote = REMOTE) {
  const head = git(cwd, ["symbolic-ref", "--quiet", "--short", `refs/remotes/${remote}/HEAD`]);
  if (head.ok && head.out) return head.out.slice(remote.length + 1);
  for (const name of ["main", "master"]) {
    if (git(cwd, ["rev-parse", "--verify", "--quiet", `refs/remotes/${remote}/${name}`]).ok) return name;
  }
  return null;
}

// The trunks as remote-tracking refs, and the declared ones that have none.
function trunks(cwd, declared) {
  const names = [...new Set([remoteDefault(cwd), ...declared.trunk].filter(Boolean))];
  const found = [];
  const missing = [];
  for (const name of names) {
    const ref = `refs/remotes/${REMOTE}/${name}`;
    if (git(cwd, ["rev-parse", "--verify", "--quiet", ref]).ok) found.push({ name, ref });
    else missing.push(name);
  }
  return { found, missing };
}

function refs(cwd, prefix) {
  const listed = git(cwd, ["for-each-ref", "--format=%(refname)\t%(objectname)", prefix]);
  return listed.out.split("\n").filter(Boolean).map((line) => {
    const [ref, sha] = line.split("\t");
    return { ref, sha };
  });
}

function checkedOut(cwd) {
  const checkedOutBranches = listWorktrees(cwd, { optional: true }).map((row) => row.branch).filter(Boolean);
  return new Set(checkedOutBranches);
}

function bindings(where) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(where.root, "roles.json"), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        Object.values(data).some(value => typeof value !== "string")) {
      throw Error("expected a worktree to role mapping");
    }
    return data;
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw new BranchesError(`Cannot read roles.json: ${error.message}`);
  }
}

// Branches a worktree bound to the role has checked out, from its own HEAD
// reflog (D2 d, F1). `without` leaves one binding out, as an unset would (#483).
function owned(where, role, without = null) {
  const roles = bindings(where);
  const names = new Set();
  for (const [worktree, name] of Object.entries(roles)) {
    if (name !== role || worktree === without || !fs.existsSync(worktree)) continue;
    const reflog = git(worktree, ["reflog", "show", "--format=%gs", "HEAD"]);
    for (const line of reflog.out.split("\n")) {
      const moved = line.match(/^checkout: moving from (\S+) to (\S+)$/);
      if (moved) {
        names.add(moved[1]);
        names.add(moved[2]);
      }
    }
  }
  return names;
}

// Patch and tree matches are review hints only. Neither can enter merged().
function integration(cwd, sha, targets) {
  const match = targets.find(t => git(cwd, ["merge-base", "--is-ancestor", sha, t.ref]).ok);
  if (match) return {state: "merged", target: match.ref};
  for (const {ref} of targets) {
    const base = git(cwd, ["merge-base", ref, sha]);
    if (!base.ok) continue;
    const patches = git(cwd, ["cherry", ref, sha]);
    const tree = git(cwd, ["rev-parse", sha + "^{tree}"]);
    const history = git(cwd, ["log", "--format=%T", base.out + ".." + ref]);
    const sameTree = tree.ok && history.ok && history.out.split("\n").includes(tree.out);
    if (sameTree || (patches.ok && patches.out && patches.out.split("\n").every(line => line.startsWith("- ")))) {
      return {state: "possible-equivalent", target: ref};
    }
  }
  return {state: targets.length ? "unmerged" : "unknown", target: null};
}

function inventory(where) {
  const cwd = where.worktree;
  const declared = readBranchesDeclaration(cwd);
  const {found, missing} = trunks(cwd, declared);
  const keep = declared.keep.map(globRegExp);
  const roles = bindings(where);
  const owners = new Map();
  for (const role of new Set(Object.values(roles))) {
    for (const name of owned(where, role)) {
      if (!owners.has(name)) owners.set(name, new Set());
      owners.get(name).add(role);
    }
  }
  const trees = listWorktrees(cwd).map(row => {
    const status = fs.existsSync(row.path) && git(row.path, ["--no-optional-locks", "status", "--porcelain"]);
    return {path: row.path, branch: row.branch, role: roles[realpath(row.path)] || null,
      dirty: status.ok ? Boolean(status.out) : null};
  });
  const tips = new Map();
  const aliases = new Map();
  for (const [side, prefix] of [["local", "refs/heads/"], ["remote", "refs/remotes/origin/"]]) {
    for (const {ref, sha} of refs(cwd, prefix)) {
      const name = ref.slice(prefix.length);
      if (name === "HEAD") continue;
      if (!tips.has(name)) tips.set(name, {local: null, remote: null});
      tips.get(name)[side] = sha;
      if (!aliases.has(sha)) aliases.set(sha, new Set());
      aliases.get(sha).add(name);
    }
  }
  const targets = [...found];
  if (!targets.length) {
    const local = ["main", "master"].find(name => tips.get(name)?.local);
    if (local) targets.push({name: local, ref: "refs/heads/" + local});
  }
  const results = new Map();
  function classify(sha) {
    if (!sha) return null;
    if (!results.has(sha)) results.set(sha, integration(cwd, sha, targets));
    return results.get(sha);
  }
  const branches = [];
  for (const [branch, {local, remote}] of tips) {
    const checkouts = trees.filter(tree => tree.branch === branch);
    const names = new Set(owners.get(branch));
    for (const row of checkouts) if (row.role) names.add(row.role);
    const sameTip = [...new Set([local, remote].flatMap(sha => [...(aliases.get(sha) || [])]))]
      .filter(name => name !== branch);
    const localState = classify(local);
    const remoteState = classify(remote);
    const reasons = [];
    if (targets.some(t => t.name === branch) || missing.includes(branch)) reasons.push("trunk");
    if (keep.some(pattern => pattern.test(branch))) reasons.push("keep");
    if (checkouts.length) reasons.push("checked-out");
    if (checkouts.some(t => t.dirty)) reasons.push("dirty");
    if (checkouts.some(t => t.dirty === null)) reasons.push("unavailable");
    if (names.size !== 1) reasons.push(names.size ? "multiple-owners" : "unknown-owner");
    if (local && !remote) reasons.push("local-only");
    if (local && remote && local !== remote) reasons.push("different-tips");
    for (const info of [localState, remoteState]) {
      if (info && info.state !== "merged" && !reasons.includes(info.state)) reasons.push(info.state);
    }
    const next = reasons.length ? "retain and review" : "verify remote and open PRs before role review";
    branches.push({branch, local, remote, localState, remoteState, owners: [...names], checkouts, sameTip, reasons, next});
  }
  return {remote: REMOTE, fetched: lastFetch(cwd), freshness: "unverified", openPRs: "unknown",
    targets, missing, message: declared.message, branches, detached: trees.filter(tree => !tree.branch)};
}

function describeInventory(result) {
  const lines = [`Cached origin refs (last fetch: ${result.fetched || "unknown"}). Freshness unverified, open PRs unknown.`];
  if (result.message) lines.push(result.message);
  for (const row of result.branches) {
    const tip = side => row[side] ? `${row[side]} ${row[side+"State"].state} ${row[side+"State"].target || ""}` : "-";
    lines.push(`${row.branch} [${row.owners.join(", ") || "unknown"}] local ${tip("local")} origin ${tip("remote")}`);
    if (row.sameTip.length) lines.push("  same tip: " + row.sameTip.join(", "));
    for (const tree of row.checkouts) lines.push("  checkout: " + tree.path);
    lines.push("  " + [...row.reasons, row.next].join(", "));
  }
  for (const tree of result.detached) lines.push("detached: " + tree.path);
  return lines.join("\n");
}

function lastFetch(cwd) {
  const file = git(cwd, ["rev-parse", "--git-path", "FETCH_HEAD"]);
  if (!file.ok) return null;
  try {
    return fs.statSync(path.resolve(cwd, file.out)).mtime.toISOString();
  } catch {
    return null;
  }
}

// The role's qualifying branches on each side (D2).
function merged(where, role, { without = null } = {}) {
  const cwd = where.worktree;
  const declared = readBranchesDeclaration(cwd);
  const { found, missing } = trunks(cwd, declared);
  const trunkNames = new Set([...found.map((t) => t.name), ...missing]);
  const busy = checkedOut(cwd);
  const mine = owned(where, role, without);
  const kept = declared.keep.map(globRegExp);
  const containing = (sha) => found.find((trunk) => git(cwd, ["merge-base", "--is-ancestor", sha, trunk.ref]).ok);
  const branches = [];
  const sides = [
    { side: "local", prefix: "refs/heads/", list: refs(cwd, "refs/heads/") },
    { side: "remote", prefix: `refs/remotes/${REMOTE}/`, list: refs(cwd, `refs/remotes/${REMOTE}/`) },
  ];
  for (const { side, prefix, list } of sides) {
    for (const { ref, sha } of list) {
      const name = ref.slice(prefix.length);
      if (name === "HEAD" || trunkNames.has(name) || !mine.has(name) || kept.some((re) => re.test(name))) continue;
      if (side === "local" && busy.has(name)) continue;
      if (side === "remote" && busy.has(name)) continue;
      const trunk = containing(sha);
      if (trunk) branches.push({ side, branch: name, sha, trunk: `${REMOTE}/${trunk.name}` });
    }
  }
  return {
    role,
    trunks: found.map((t) => `${REMOTE}/${t.name}`),
    missingTrunks: missing,
    branches,
    fetched: lastFetch(cwd),
    message: declared.message,
  };
}

// What unbinding `worktree` would leave unreachable: listed now, not without it (#483 D1).
function stranded(where, role, worktree) {
  const key = (b) => `${b.side} ${b.branch}`;
  const kept = new Set(merged(where, role, { without: worktree }).branches.map(key));
  return merged(where, role).branches.filter((b) => !kept.has(key(b)));
}

function label(b) {
  return `${b.side === "remote" ? `${REMOTE}/` : ""}${b.branch} ${b.sha.slice(0, 12)}`;
}

function describe(result) {
  const lines = [];
  if (result.message) lines.push(result.message);
  for (const name of result.missingTrunks) lines.push(`Trunk ${name} has no ${REMOTE}/${name} here, so nothing is judged against it.`);
  if (!result.branches.length) {
    lines.push(`No merged task branch of ${result.role} to delete (trunks: ${result.trunks.join(", ") || "none"}; refs as last fetched ${result.fetched || "never"}).`);
    return lines.join("\n");
  }
  lines.push(`Merged task branches of ${result.role} (trunks: ${result.trunks.join(", ")}; refs as last fetched ${result.fetched || "never"}):`);
  for (const b of result.branches) lines.push(`- ${label(b)} (in ${b.trunk})`);
  return lines.join("\n");
}

// Delete the role's merged task branches (D4), only under
// `delete-branch:merged`. Each deletion is recorded before it happens, so a
// mistaken one is restored from the record's sha.
function openReviews(cwd) {
  const read = flags => git(cwd, ["remote", "get-url", "--all", ...flags, REMOTE]);
  const fetch = read([]);
  const push = read(["--push"]);
  const refused = () => { throw new BranchesError("Cannot verify open pull requests for origin. Nothing deleted."); };
  if (!fetch.ok || !push.ok || !fetch.out || fetch.out !== push.out || fetch.out.includes("\n")) refused();
  const url = fetch.out;
  if ((!url.includes(":") && fs.existsSync(path.resolve(cwd, url))) || /^file:\/\/\//.test(url)) return new Set();
  const match = url.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w.-]+\/[\w.-]+?)(?:\.git)?$/i);
  if (!match) refused();
  const result = spawnSync("gh", ["pr", "list", "--repo", "github.com/" + match[1],
    "--state", "open", "--limit", "1000", "--json", "headRefName,baseRefName"], {
    cwd, encoding: "utf8", timeout: 30000, env: {...process.env, GH_PROMPT_DISABLED: "1"},
  });
  if (result.status !== 0) refused();
  let rows;
  try { rows = JSON.parse(result.stdout); } catch { refused(); }
  if (!Array.isArray(rows) || rows.length >= 1000) refused();
  const protectedNames = new Set();
  for (const row of rows) {
    for (const name of [row?.headRefName, row?.baseRefName]) {
      if (typeof name !== "string" || !name) refused();
      protectedNames.add(name);
    }
  }
  return protectedNames;
}

function prune(where, role, authorized) {
  const cwd = where.worktree;
  if (!authorized) return { ...merged(where, role), refused: "delete-branch:merged", deleted: [], failed: [] };
  const before = merged(where, role);
  if (before.message) throw new BranchesError(before.message);
  const planned = new Set(before.branches.map(b => JSON.stringify([b.side, b.branch, b.sha])));
  const fetched = git(cwd, ["fetch", "--prune", "--quiet", REMOTE]);
  if (!fetched.ok) throw new BranchesError(`git fetch --prune ${REMOTE} failed, so nothing was deleted: ${fetched.err}`);
  const result = merged(where, role);
  if (result.message) throw new BranchesError(result.message);
  const protectedNames = openReviews(cwd);
  const blocked = new Set(result.branches.filter(b =>
    !planned.has(JSON.stringify([b.side, b.branch, b.sha]))).map(b => b.branch));
  const skipped = [];
  const ledger = path.join(where.root, "branches", "deleted.jsonl");
  fs.mkdirSync(path.dirname(ledger), { recursive: true });
  const deleted = [];
  const failed = [];
  for (const b of result.branches) {
    const ref = "refs/heads/" + b.branch;
    const local = git(cwd, ["rev-parse", "--verify", "--quiet", ref]);
    const remote = git(cwd, ["rev-parse", "--verify", "--quiet", "refs/remotes/origin/" + b.branch]);
    const reason = protectedNames.has(b.branch) ? "open pull request"
      : blocked.has(b.branch) ? "changed since review"
      : local.ok && remote.ok && local.out !== remote.out ? "different tips"
      : listWorktrees(cwd).some(row => row.branch === b.branch) ? "checked out" : null;
    if (reason) {
      skipped.push({...b, reason});
      continue;
    }
    fs.appendFileSync(ledger, `${JSON.stringify({ at: new Date().toISOString(), role, side: b.side, branch: b.branch, sha: b.sha })}\n`);
    const done = b.side === "local"
      ? git(cwd, ["update-ref", "--no-deref", "-d", ref, b.sha])
      : git(cwd, ["push", "--quiet", `--force-with-lease=${ref}:${b.sha}`, REMOTE, ":" + ref]);
    const restore = b.side === "local" ? `git branch ${b.branch} ${b.sha}` : `git push ${REMOTE} ${b.sha}:refs/heads/${b.branch}`;
    if (done.ok) deleted.push({ ...b, restore });
    else {
      blocked.add(b.branch);
      failed.push({ ...b, error: done.err || "failed" });
    }
  }
  return { ...result, refused: null, deleted, failed, skipped, ledger };
}

function describePrune(result) {
  if (result.refused) {
    return `${describe(result)}\nNothing was deleted: keel/config.yaml does not declare \`${result.refused}\` under authorize:, which is what lets \`keel branches prune\` delete them.`;
  }
  const lines = [];
  if (!result.deleted.length && !result.failed.length) lines.push(`No merged task branch of ${result.role} to delete.`);
  for (const b of result.skipped) lines.push(`Kept ${b.side} ${b.branch}: ${b.reason}.`);
  for (const b of result.deleted) lines.push(`Deleted ${b.side} ${b.branch} ${b.sha.slice(0, 12)} (in ${b.trunk}); restore: ${b.restore}`);
  for (const b of result.failed) lines.push(`Could not delete ${b.side} ${b.branch}: ${b.error}`);
  if (result.deleted.length) lines.push(`Recorded in ${result.ledger}.`);
  return lines.join("\n");
}

const USAGE = [
  "keel branches inventory [repo] [--json]   review cached branch tips and worktrees without fetching",
  "keel branches [repo] [--role <role>] [--json]         a role's merged task branches, with their sha; fetches and deletes nothing",
  "keel branches prune [repo] [--role <role>] [--json]   delete them, under authorize: delete-branch:merged, recording each first",
].join("\n");

function parse(argv) {
  const options = { json: false, role: null, positionals: [], help: false, unknown: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") options.json = true;
    else if (arg === "--role") options.role = argv[++i] || null;
    else if (arg === "--repo") options.positionals.push(argv[++i]);
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg.startsWith("-")) options.unknown = arg;
    else options.positionals.push(arg);
  }
  return options;
}

function runBranches(argv) {
  const options = parse(argv);
  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  if (options.unknown) {
    process.stderr.write(`keel branches: unknown option ${options.unknown}\n${USAGE}\n`);
    return 2;
  }
  const reviewing = options.positionals[0] === "inventory";
  if (reviewing) options.positionals.shift();
  const pruning = options.positionals[0] === "prune";
  if (pruning) options.positionals.shift();
  const store = require("./role-state");
  try {
    const where = store.requireLocation(path.resolve(options.positionals[0] || process.cwd()));
    if (pruning && store.isShared(where)) {
      throw new BranchesError("A shared role cannot prune another checkout's branches.", 3);
    }
    if (reviewing) {
      if (options.role || options.positionals.length > 1) throw new BranchesError(USAGE, 2);
      const result = inventory(where);
      process.stdout.write((options.json ? JSON.stringify(result) : describeInventory(result)) + "\n");
      return 0;
    }
    const role = options.role || store.currentRole(where);
    if (!role) throw new BranchesError("This worktree is bound to no role; name one with --role.", 2);
    if (!pruning) {
      const result = merged(where, role);
      process.stdout.write(options.json ? `${JSON.stringify(result)}\n` : `${describe(result)}\n`);
      return 0;
    }
    const { readStandingAuthorization } = require("./config");
    const authorized = readStandingAuthorization(where.worktree, { role }).scopes.get("delete-branch") === "merged";
    const result = prune(where, role, authorized);
    process.stdout.write(options.json ? `${JSON.stringify(result)}\n` : `${describePrune(result)}\n`);
    if (result.refused) return 3;
    return result.failed.length ? 1 : 0;
  } catch (error) {
    if (error instanceof BranchesError || error instanceof store.RoleStateError) {
      process.stderr.write(`keel branches: ${error.message}\n`);
      return error.code || 1;
    }
    throw error;
  }
}

module.exports = { BranchesError, readBranchesDeclaration, remoteDefault, merged, stranded, label, describe, prune, runBranches, globRegExp, REMOTE, USAGE };
