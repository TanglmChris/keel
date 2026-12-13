"use strict";

const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const {createHash, randomUUID} = require("node:crypto");
const {spawnSync} = require("node:child_process");
const {parseArgs} = require("node:util");
const {isKeelSourceRepo} = require("./capabilities");
const {readReadOnlyRoles} = require("./config");
const {guardHolds} = require("./guard");
const {listWorktrees} = require("./worktrees");
const {registeredHosts} = require("./managed-role-owner");
const store = require("./role-state");
const {compareReleaseVersions, protocolMarker} = require("../../plugins/keel/scripts/release-version");
const runtimeVersion = require("../../package.json").version;

const USAGE = [
  "keel protocol prepare --commit <reviewed-commit> [--auto] [--repo <path>] [--json]",
  "keel protocol status|apply|rollback|disable|pin|unpin [--repo <path>] [--json]",
].join("\n");
const CARRIERS = ["AGENTS.md", "CLAUDE.md"];
const OPERATIONS = ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-apply", "rebase-merge", "sequencer", "BISECT_START"];
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const shared = where => path.join(where.common, "keel-protocol-upgrade");
const journal = where => path.join(where.gitDir, "keel-protocol-upgrade.json");
const pin = where => path.join(where.gitDir, "keel-protocol-pin.json");

function git(where, args, input, allowFailure = false) {
  const result = spawnSync("git", args, {cwd: where.worktree, encoding: "utf8", input,
    env: {...process.env, GIT_OPTIONAL_LOCKS: "0"}, timeout: 3000, maxBuffer: 4 * 1024 * 1024});
  if (result.status === 0) return result.stdout;
  if (allowFailure && typeof result.status === "number") return null;
  throw Error(result.error?.message || result.stderr.trim() || "Git check failed");
}

function read(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function write(where, file, data) {
  store.writeJsonAtomic(where, file, data);
}

function preview(plan) {
  if (!plan) return null;
  const {patch, ...summary} = plan;
  return summary;
}

function loadPlan(where) {
  const plan = read(path.join(shared(where), "plan.json"));
  if (!plan) return null;
  const {mode, patchId, ...body} = plan;
  if (plan.schema !== 1 || !["auto", "manual"].includes(mode) ||
      !Array.isArray(plan.files) || !plan.files.every(protocolPath) ||
      patchId !== digest(JSON.stringify(body))) throw Error("reviewed protocol plan is invalid");
  return plan;
}

function protocolPath(file) {
  return CARRIERS.includes(file) || file === "openspec/config.yaml" ||
    /^(?:openspec\/schemas\/keel-spec-driven\/[A-Za-z0-9_./-]+|(?:\.agents|\.claude|\.opencode)\/skills\/openspec-[a-z0-9-]+\/SKILL\.md|\.codex\/prompts\/openspec-[a-z0-9-]+\.md)$/.test(file) &&
    !file.split("/").some(part => !part || part === "." || part === "..");
}

function stamped(where, ref) {
  for (const carrier of CARRIERS) {
    try {
      const bytes = ref ? git(where, ["show", `${ref}:${carrier}`], undefined, true)
        : fs.readFileSync(path.join(where.worktree, carrier), "utf8");
      const version = bytes?.match(protocolMarker)?.[1];
      if (version) return version;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  return null;
}

function surroundingText(bytes) {
  const start = bytes.match(protocolMarker);
  const end = /<!--\s*keel:end\s*-->/.exec(bytes);
  if (!start || !end || end.index < start.index ||
      protocolMarker.test(bytes.slice(end.index + end[0].length)) ||
      protocolMarker.test(bytes.slice(start.index + start[0].length, end.index))) {
    throw Error("each changed protocol carrier needs one complete managed block");
  }
  return [bytes.slice(0, start.index), bytes.slice(end.index + end[0].length)];
}

function prepare(where, commitInput, auto) {
  if (isKeelSourceRepo(where.worktree)) throw Error("Keel's own protocol follows its source branch");
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(commitInput)) throw Error("use the full reviewed commit ID");
  const commit = git(where, ["rev-parse", "--verify", "--end-of-options", commitInput + "^{commit}"]).trim();
  const parents = git(where, ["rev-list", "--parents", "-n", "1", commit]).trim().split(" ").slice(1);
  if (parents.length !== 1) throw Error("use a reviewed single-parent protocol commit");
  const [parent] = parents;
  const diff = git(where, ["diff-tree", "-r", "--no-renames", "--no-commit-id", "--raw", "-z", parent, commit]);
  const fields = diff.split("\0");
  const files = [];
  for (let i = 0; i + 1 < fields.length && fields[i]; i += 2) {
    const details = fields[i].match(/^:(000000|100644) (000000|100644) [a-f0-9]+ [a-f0-9]+ ([AMD])$/);
    const name = fields[i + 1];
    if (!protocolPath(name)) throw Error(`${name} is not a protocol path`);
    if (!details) throw Error(`unsupported file type or mode in ${name}`);
    if (CARRIERS.includes(name)) {
      if (details[3] !== "M") throw Error("reviewed upgrade requires an existing managed carrier");
      const before = git(where, ["show", `${parent}:${name}`]);
      const after = git(where, ["show", `${commit}:${name}`]);
      if (JSON.stringify(surroundingText(before)) !== JSON.stringify(surroundingText(after))) {
        throw Error(`reviewed patch changes project-owned text in ${name}`);
      }
    }
    files.push(name);
  }
  if (!files.some(name => CARRIERS.includes(name))) throw Error("reviewed commit changes no managed carrier");
  const fromVersion = stamped(where, parent);
  const targetVersion = stamped(where, commit);
  if (targetVersion !== runtimeVersion || !(compareReleaseVersions(fromVersion, targetVersion) < 0)) {
    throw Error(`reviewed commit must upgrade to this CLI's protocol version (${runtimeVersion})`);
  }
  const patch = git(where, ["diff", "--no-renames", "--no-ext-diff", "--no-textconv", "--binary",
    "--src-prefix=a/", "--dst-prefix=b/", "-U1", parent, commit, "--", ...files]);
  const body = {schema: 1, commit, parent, fromVersion, targetVersion, files, patch};
  const plan = {...body, patchId: digest(JSON.stringify(body)), mode: auto ? "auto" : "manual"};
  const file = path.join(shared(where), "plan.json");
  const original = loadPlan(where);
  if (original?.patchId !== plan.patchId || original.mode !== plan.mode) write(where, file, plan);
  return preview(plan);
}

function lockOwner(directory) {
  try {
    const names = fs.readdirSync(directory);
    if (!names.length) return {empty: true};
    if (names.length !== 1 || !/^[0-9a-f-]{36}$/.test(names[0])) return {};
    return {name: names[0], ...read(path.join(directory, names[0]))};
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function clearLock(directory, owner) {
  if (owner.name) {
    try { fs.unlinkSync(path.join(directory, owner.name)); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  try { fs.rmdirSync(directory); }
  catch (error) { if (!["ENOENT", "ENOTEMPTY", "EEXIST"].includes(error.code)) throw error; }
}

function dead(owner) {
  if (owner.hostname !== os.hostname() || !Number.isSafeInteger(owner.pid) || owner.pid <= 0) return false;
  try { process.kill(owner.pid, 0); return false; }
  catch (error) { return error.code === "ESRCH"; }
}

function withLock(where, operation) {
  const root = shared(where);
  fs.mkdirSync(root, {recursive: true});
  fs.mkdirSync(path.join(where.root, ".tmp"), {recursive: true});
  const directory = path.join(root, "operation.lock");
  const temporary = fs.mkdtempSync(path.join(root, ".lock-"));
  const name = randomUUID();
  let held = false;
  try {
    fs.writeFileSync(path.join(temporary, name), JSON.stringify({pid: process.pid, hostname: os.hostname()}));
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try { fs.renameSync(temporary, directory); held = true; break; }
      catch (error) {
        if (!["EEXIST", "ENOTEMPTY"].includes(error.code)) throw error;
        const owner = lockOwner(directory);
        if (!owner) continue;
        if (!owner.empty && !dead(owner)) break;
        clearLock(directory, owner);
      }
    }
    if (!held) return null;
    return operation();
  } finally {
    if (held) clearLock(directory, {name});
    else fs.rmSync(temporary, {recursive: true, force: true});
  }
}

function fileImages(where, plan) {
  return plan.files.map(file => {
    const full = path.join(where.worktree, file);
    try {
      const stat = fs.lstatSync(full);
      if (!stat.isFile() || fs.realpathSync(full) !== full) throw Error(`unverified path ${file}`);
      return {file, sha256: digest(fs.readFileSync(full)), executable: Boolean(stat.mode & 0o111)};
    } catch (error) {
      if (error.code === "ENOENT") return {file, sha256: null};
      throw error;
    }
  });
}

function matchImages(where, plan, images) {
  return Array.isArray(images) && JSON.stringify(fileImages(where, plan)) === JSON.stringify(images);
}

function gitApply(where, plan, {check = false, reverse = false} = {}) {
  const flags = [...(check ? ["--check"] : []), ...(reverse ? ["--reverse"] : [])];
  return git(where, ["apply", "--whitespace=nowarn", ...flags, "--", "-"], plan.patch, check) !== null;
}

function readOnly(where) {
  const readOnlyRoles = readReadOnlyRoles(where.worktree).roles;
  return store.isShared(where) || [store.currentRole(where), store.boundRole(where)]
    .some(role => readOnlyRoles.includes(role));
}

function permissionsReason(where) {
  if (isKeelSourceRepo(where.worktree)) return "keel-source-repository";
  if (guardHolds(where.worktree)) return "active-write-guard";
  if (readOnly(where)) return "read-only-worktree";
  // The registry cannot prove that an external interactive writer has paused.
  if ([store.currentRole(where), store.boundRole(where)].some(role => role && registeredHosts(where, role).length)) {
    return "managed-worktree";
  }
  if (OPERATIONS.some(name => fs.existsSync(path.join(where.gitDir, name)))) return "git-operation-in-progress";
  if (!git(where, ["symbolic-ref", "--quiet", "HEAD"], undefined, true)) return "detached-head";
  if (listWorktrees(where.worktree).find(row => row.path === where.worktree)?.locked) return "locked-worktree";
  return null;
}

function inspect(where, plan, {checkPatch = false, auto = false} = {}) {
  const protocol = stamped(where);
  const base = {worktree: where.worktree, protocol, target: plan?.targetVersion ?? null,
    sessionProtocol: null, pluginReload: "unverified"};
  const deferred = reason => ({...base, state: "deferred", reason, next: "keel protocol status"});
  if (!plan) return {...base, state: "no-plan", next: "keel protocol prepare --commit <reviewed-commit>"};
  const receipt = read(journal(where));
  const samePlan = receipt?.patchId === plan.patchId;
  if (samePlan && receipt.phase === "applied" && protocol === plan.targetVersion) {
    return {...base, state: "applied", next: "Verify the protocol in a new session."};
  }
  if (fs.existsSync(pin(where))) return deferred("pinned-worktree");
  if (samePlan && receipt.phase === "applying") {
    if (protocol === plan.targetVersion && gitApply(where, plan, {check: true, reverse: true})) {
      const reason = permissionsReason(where);
      if (reason) return deferred(reason);
      return {...base, state: "recoverable", next: "keel protocol apply"};
    }
    if (!matchImages(where, plan, receipt.before)) return deferred("interrupted-edit");
  }
  if (samePlan && receipt.phase === "rolling-back") return deferred("interrupted-rollback");
  if (samePlan && receipt.phase === "rolled-back" && auto) return {...base, state: "rolled-back", next: "keel protocol apply"};
  if (protocol === plan.targetVersion) return {...base, state: "target-stamped", next: "Verify the protocol in a new session."};
  if (plan.targetVersion !== runtimeVersion) return deferred("different-cli-version");
  const reason = permissionsReason(where);
  if (reason) return deferred(reason);
  if (protocol !== plan.fromVersion) return deferred("different-base-protocol");
  if (git(where, ["status", "--porcelain=v1", "--untracked-files=all"])) return deferred("dirty-worktree");
  if (checkPatch && !gitApply(where, plan, {check: true})) return deferred("patch-conflict");
  return {...base, state: "eligible", next: "keel protocol apply"};
}

function apply(where, plan, auto) {
  const report = inspect(where, plan, {checkPatch: true, auto});
  if (!plan || (auto && plan.mode !== "auto")) return report;
  const receipt = read(journal(where));
  if (report.state === "recoverable") {
    // Match exactly what Git would reverse and what was approved. Keep the
    // original base snapshot from the journal for later operator review.
    write(where, journal(where), {...receipt, phase: "applied", after: fileImages(where, plan)});
  } else if (report.state === "eligible") {
    const applying = {patchId: plan.patchId, phase: "applying", before: fileImages(where, plan)};
    write(where, journal(where), applying);
    // Recheck eligibility after the journal write. The journal is in Git's
    // private worktree directory and is not a change to the checkout.
    const current = inspect(where, plan, {checkPatch: true, auto});
    if (current.state !== "eligible") return current;
    gitApply(where, plan);
    write(where, journal(where), {...applying, phase: "applied", after: fileImages(where, plan)});
  } else return report;
  return {...inspect(where, plan), changed: report.state === "eligible", recovered: report.state === "recoverable"};
}

function rollback(where, plan) {
  const existing = read(journal(where));
  if (!plan || existing?.patchId !== plan.patchId || !["applied", "rolling-back"].includes(existing.phase)) {
    throw Error("no applicable reviewed protocol receipt");
  }
  const reason = permissionsReason(where);
  if (reason) throw Error(`rollback deferred: ${reason}`);
  if (git(where, ["diff", "--cached", "--name-only", "--", ...plan.files])) {
    throw Error("review the staged protocol files before rolling back");
  }
  if (existing.phase === "rolling-back" && matchImages(where, plan, existing.before)) {
    write(where, journal(where), {...existing, phase: "rolled-back"});
    return inspect(where, plan, {auto: true});
  }
  if (!matchImages(where, plan, existing.after) || !gitApply(where, plan, {check: true, reverse: true})) {
    throw Error("review the applied files before rolling back");
  }
  write(where, journal(where), {...existing, phase: "rolling-back"});
  gitApply(where, plan, {reverse: true});
  write(where, journal(where), {...existing, phase: "rolled-back"});
  return inspect(where, plan, {auto: true});
}

function contextStatus(where) {
  const plan = loadPlan(where);
  if (!plan) return null;
  const result = inspect(where, plan, {auto: true});
  return {...result, mode: plan.mode, auto: plan.mode === "auto" &&
    ["eligible", "recoverable"].includes(result.state)};
}

function run(args) {
  try {
    const [action, ...options] = args;
    if (action === undefined || action === "--help") { console.log(USAGE); return 0; }
    if (!["prepare", "status", "apply", "rollback", "disable", "pin", "unpin", "on-session-start"].includes(action)) throw Error(USAGE);
    const {values} = parseArgs({args: options, options: {
      repo: {type: "string", default: process.cwd()}, json: {type: "boolean"},
      ...(action === "prepare" ? {commit: {type: "string"}, auto: {type: "boolean"}} : {}),
    }});
    const where = store.requireLocation(path.resolve(values.repo));
    let result;
    if (action === "status") {
      const plan = loadPlan(where);
      result = {plan: preview(plan), worktrees: listWorktrees(where.worktree).map(entry => {
        const checkout = store.locate(entry.path);
        if (!checkout || checkout.common !== where.common) return {...entry, state: "unavailable"};
        return {...entry, ...inspect(checkout, plan, {checkPatch: true, auto: true})};
      })};
    } else {
      // A SessionStart without an enabled plan remains read-only.
      if (action === "on-session-start" && loadPlan(where)?.mode !== "auto") return 0;
      if (readOnly(where)) throw Error("read-only worktree");
      result = withLock(where, () => {
        if (action === "prepare") {
          if (!values.commit) throw Error("--commit is required");
          return prepare(where, values.commit, Boolean(values.auto));
        }
        const plan = loadPlan(where);
        if (action === "pin" || action === "unpin") {
          if (action === "pin") write(where, pin(where), {pinned: true});
          else fs.rmSync(pin(where), {force: true});
          return {pinned: action === "pin", worktree: where.worktree};
        }
        if (action === "disable") {
          if (plan?.mode === "auto") write(where, path.join(shared(where), "plan.json"), {...plan, mode: "manual"});
          return preview(plan ? {...plan, mode: "manual"} : null);
        }
        if (!plan) return {state: "no-plan"};
        return action === "rollback" ? rollback(where, plan) : apply(where, plan, action === "on-session-start");
      });
      if (result === null) result = {state: "deferred", reason: "repository-operation-in-progress"};
    }
    console.log(JSON.stringify(result, null, values.json ? 0 : 2));
    return 0;
  } catch (error) {
    console.error("keel protocol: " + error.message);
    return 1;
  }
}

module.exports = {run, contextStatus};
