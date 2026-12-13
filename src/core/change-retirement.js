"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {createHash, randomUUID} = require("node:crypto");
const {spawnSync} = require("node:child_process");
const {parseArgs} = require("node:util");
const store = require("./role-state");
const {listWorktrees} = require("./worktrees");

const SCHEMA = "keel-change-retirement/v1";
const MARKER = ".keel-retirement.json";
const VALID_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const ARCHIVE = /^\d{4}-\d{2}-\d{2}-superseded-([A-Za-z0-9][A-Za-z0-9._-]*)$/;
const USAGE = [
  "keel change status [--change <name>] [--repo <path>] [--json]",
  "keel change retire --change <name> --by <reference> --authority <reference> --scope <text>",
  "  --reason <text> --evidence <summary> [--confirm <digest>] [--repo <path>] [--json]",
].join("\n");
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const activeRoot = repo => path.join(repo, "openspec", "changes");
const sharedRoot = where => path.join(where.common, "keel-change-retirements");
const receiptPath = (where, change) => path.join(sharedRoot(where), change + ".json");

function entries(directory) {
  try { return fs.readdirSync(directory, {withFileTypes: true}); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
}

function read(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
}

function decisionId(record) {
  const {confirm, state, archive, retiredAt, ...decision} = record;
  return hash(JSON.stringify(decision));
}

function validRecord(record, change) {
  return record?.schema === SCHEMA && record.change === change &&
    ["superseded", "retirement-pending"].includes(record.state) &&
    record.confirm === decisionId(record) && typeof record.archive === "string" &&
    path.posix.dirname(record.archive) === "openspec/changes/archive" &&
    path.basename(record.archive).match(ARCHIVE)?.[1] === change;
}

function readDecision(file, change) {
  try {
    const record = read(file);
    if (!record) return null;
    if (validRecord(record, change)) return record;
  } catch (error) {
    if (error.code === "ENOENT") return null;
  }
  return {change, state: "retirement-unverified"};
}

function decisions(repo, location = store.locate(repo)) {
  const found = new Map();
  const archived = path.join(activeRoot(repo), "archive");
  for (const entry of entries(archived)) {
    const change = entry.isDirectory() && entry.name.match(ARCHIVE)?.[1];
    if (change) {
      const record = readDecision(path.join(archived, entry.name, MARKER), change);
      if (record) found.set(change, record);
    }
  }
  if (location) for (const entry of entries(sharedRoot(location))) {
    const change = entry.isFile() && entry.name.endsWith(".json") && entry.name.slice(0, -5);
    if (change && VALID_NAME.test(change)) {
      const record = readDecision(path.join(sharedRoot(location), entry.name), change);
      if (record) found.set(change, record);
    }
  }
  return found;
}

function disposition(repo, change) {
  return decisions(repo).get(change) ?? null;
}

function write(file, record, create = false) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  const temp = path.join(path.dirname(file), `.retirement-${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(temp, JSON.stringify(record, null, 2) + "\n", {flag: "wx", mode: 0o600});
    if (create) fs.linkSync(temp, file);
    else fs.renameSync(temp, file);
  } finally {
    fs.rmSync(temp, {force: true});
  }
}

function snapshot(root) {
  if (!fs.lstatSync(root).isDirectory() || fs.realpathSync(root) !== root) throw Error("expected a real OpenSpec change directory");
  const evidence = [];
  function visit(directory) {
    for (const entry of entries(directory).sort((a, b) => a.name.localeCompare(b.name))) {
      if (directory === root && entry.name === MARKER) continue;
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.isFile()) {
        evidence.push({path: path.relative(root, file).split(path.sep).join("/"),
          sha256: hash(fs.readFileSync(file)), executable: Boolean(fs.lstatSync(file).mode & 0o111)});
      } else throw Error(`cannot preserve a special path in the change: ${file}`);
    }
  }
  visit(root);
  return evidence;
}

function git(where, args, allowMissing = false) {
  const result = spawnSync("git", args, {cwd: where.worktree, encoding: "utf8", timeout: 3000,
    env: {...process.env, GIT_OPTIONAL_LOCKS: "0"}, maxBuffer: 16 * 1024 * 1024});
  if (result.status === 0) return result.stdout;
  if (allowMissing && result.status === 1) return null;
  throw Error(result.error?.message || result.stderr.trim() || "Git verification failed");
}

function trackedFiles(where, change) {
  const prefix = `openspec/changes/${change}/`;
  return git(where, ["ls-files", "-z", "--", prefix]).split("\0").filter(Boolean)
    .map(file => file.slice(prefix.length));
}

function references(content, change) {
  const escaped = change.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`openspec[/\\\\]changes[/\\\\]${escaped}(?:[/\\\\#]|(?=\\s|[)\x60]|$))`).test(content);
}

function checkDependencies(where, change) {
  const {parseTasks} = require("./task-contract");
  const root = activeRoot(where.worktree);
  const retired = decisions(where.worktree, where);
  for (const entry of entries(root)) {
    if (!entry.isDirectory() || ["archive", change].includes(entry.name) || retired.has(entry.name)) continue;
    const file = path.join(root, entry.name, "tasks.md");
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    const tasks = parseTasks(raw);
    const covered = tasks.some(task => !task.checked && references(task.body, change));
    const unparsed = !tasks.length && /\[ \]/.test(raw) && references(raw, change);
    if (covered || unparsed) throw Error(`active dependency in ${where.worktree}/openspec/changes/${entry.name}/tasks.md`);
  }
  const handoff = path.join(where.worktree, "keel", "HANDOFF.md");
  if (fs.existsSync(handoff) && references(fs.readFileSync(handoff, "utf8"), change)) {
    throw Error(`active dependency in ${handoff}`);
  }
}

function checkAllWorktrees(where, change, treeId) {
  const {readManifest, guardHolds} = require("./guard");
  for (const entry of listWorktrees(where.worktree)) {
    const checkout = store.locate(entry.path);
    if (!checkout || checkout.common !== where.common) throw Error(`cannot verify linked worktree: ${entry.path}`);
    const changePath = path.join(activeRoot(checkout.worktree), change);
    checkDependencies(checkout, change);
    const guard = readManifest(checkout.worktree);
    if ((checkout.worktree === where.worktree && guardHolds(checkout.worktree)) ||
        guard.state === "ok" && guard.manifest.change === change ||
        guard.state === "invalid" && fs.existsSync(changePath)) {
      throw Error(`active guard or unverifiable guard in ${entry.path}`);
    }
    if (!fs.existsSync(changePath)) continue;
    if (hash(JSON.stringify(snapshot(changePath))) !== treeId) throw Error(`divergent copy in ${entry.path}`);
    const role = store.boundRole(checkout);
    if (role && (fs.existsSync(path.join(checkout.root, "codex-roles", role + ".json.lock")) ||
        fs.existsSync(path.join(checkout.root, "agy-roles", role + ".lock")))) {
      throw Error(`managed role operation in progress in ${entry.path}`);
    }
  }
}

function required(values, field) {
  const value = values[field]?.trim();
  if (!value) throw Error(`--${field} is required`);
  return value;
}

function replacement(where, source, target, verify = true) {
  if (target.startsWith("https://")) {
    const url = new URL(target);
    if (url.username || url.password) throw Error("replacement URL must not contain credentials");
    return target;
  }
  const resolved = path.resolve(where.worktree, target);
  if (resolved === source || resolved.startsWith(source + path.sep) ||
      !resolved.startsWith(where.worktree + path.sep) || verify && (!fs.existsSync(resolved) ||
        !fs.realpathSync(resolved).startsWith(where.worktree + path.sep))) {
    throw Error("--by must name an existing replacement outside the change or an HTTPS reference");
  }
  return path.relative(where.worktree, resolved).split(path.sep).join("/");
}

function restoreTracking(where, record) {
  const matches = [...record.tracked, MARKER].map(file => `${record.archive}/${file}`)
    .filter(file => git(where, ["check-ignore", "--no-index", "-q", "--", file], true) !== null);
  if (matches.length) git(where, ["add", "-f", "--", ...matches]);
}

function retire(where, change, values) {
  store.requireExclusive(where);
  const roles = require("./config").readReadOnlyRoles(where.worktree).roles;
  if ([store.currentRole(where), store.boundRole(where)].some(role => roles.includes(role))) {
    throw Error("read-only worktree");
  }
  const source = path.join(activeRoot(where.worktree), change);
  const file = receiptPath(where, change);
  let existing = readDecision(file, change);
  if (existing?.state === "retirement-unverified") throw Error("existing retirement receipt is unverified");
  const authorization = {
    replacement: replacement(where, source, required(values, "by"), existing?.state !== "superseded"),
    authority: required(values, "authority"), scope: required(values, "scope"),
    reason: required(values, "reason"), evidence: required(values, "evidence"),
  };
  if (existing) {
    if (existing.worktree !== where.worktree || values.confirm !== existing.confirm ||
        Object.entries(authorization).some(([key, value]) => value !== existing[key])) {
      throw Error("retry the exact confirmed retirement in its original worktree");
    }
    if (existing.state === "superseded") return existing;
  } else {
    if (decisions(where.worktree, where).has(change)) throw Error("change is already superseded");
    if (!fs.existsSync(source)) throw Error("change does not exist");
    const files = snapshot(source);
    const treeId = hash(JSON.stringify(files));
    const tracked = trackedFiles(where, change);
    if (tracked.some(file => !files.some(entry => entry.path === file))) {
      throw Error("tracked change artifacts are missing from the checkout");
    }
    const taskFile = path.join(source, "tasks.md");
    const tasks = fs.existsSync(taskFile) ? require("./task-contract").parseTasks(fs.readFileSync(taskFile, "utf8")) : [];
    const decision = {schema: SCHEMA, change, worktree: where.worktree, ...authorization, treeId,
      tracked, files, checked: tasks.filter(task => task.checked).map(task => task.id),
      unchecked: tasks.filter(task => !task.checked).map(task => task.id)};
    const confirm = decisionId(decision);
    if (values.confirm && confirm !== values.confirm) throw Error("stale confirmation; review the original artifacts again");
    checkAllWorktrees(where, change, treeId);
    const day = new Date().toISOString().slice(0, 10);
    const archive = `openspec/changes/archive/${day}-superseded-${change}`;
    if (fs.existsSync(path.join(where.worktree, archive))) throw Error("superseded archive path already exists");
    if (!values.confirm) return {...decision, state: "preview", confirm, archive};
    existing = {...decision, state: "retirement-pending", confirm, archive, retiredAt: new Date().toISOString()};
    try { write(file, existing, true); }
    catch (error) {
      if (error.code === "EEXIST") throw Error("another retirement confirmation was recorded");
      throw error;
    }
  }

  const destination = path.join(where.worktree, existing.archive);
  checkAllWorktrees(where, change, existing.treeId);
  if (fs.existsSync(source)) {
    if (fs.existsSync(destination)) throw Error("archive already exists; preserve both copies for review");
    if (hash(JSON.stringify(snapshot(source))) !== existing.treeId) throw Error("confirmed change artifacts have drifted");
    fs.mkdirSync(path.dirname(destination), {recursive: true});
    if (fs.realpathSync(path.dirname(destination)) !== path.dirname(destination)) throw Error("archive path escapes the checkout");
    fs.renameSync(source, destination);
  }
  if (hash(JSON.stringify(snapshot(destination))) !== existing.treeId) throw Error("confirmed archive artifacts have drifted");
  const completed = {...existing, state: "superseded"};
  write(path.join(destination, MARKER), completed);
  restoreTracking(where, completed);
  write(file, completed);
  return completed;
}

function run(args) {
  try {
    const [action, ...rest] = args;
    if (!action || action === "--help") { console.log(USAGE); return 0; }
    if (!["status", "retire"].includes(action)) throw Error(USAGE);
    const flags = action === "retire" ? ["by", "authority", "scope", "reason", "evidence", "confirm"] : [];
    const {values} = parseArgs({args: rest, options: {
      repo: {type: "string", default: process.cwd()}, change: {type: "string"}, json: {type: "boolean"},
      ...Object.fromEntries(flags.map(flag => [flag, {type: "string"}])),
    }});
    if (values.change !== undefined && (!VALID_NAME.test(values.change) || values.change === "archive")) {
      throw Error("invalid change name");
    }
    const where = store.requireLocation(path.resolve(values.repo));
    let result;
    if (action === "retire") {
      if (values.confirm && !/^[a-f0-9]{64}$/.test(values.confirm)) throw Error("invalid confirmation digest");
      result = retire(where, required(values, "change"), values);
    } else {
      const records = decisions(where.worktree, where);
      const active = entries(activeRoot(where.worktree))
        .filter(entry => entry.isDirectory() && entry.name !== "archive" && !records.has(entry.name))
        .map(entry => ({change: entry.name, state: "active"}));
      result = {changes: [...active, ...records.values()]
        .filter(row => !values.change || row.change === values.change)
        .sort((a, b) => a.change.localeCompare(b.change))};
    }
    console.log(JSON.stringify(result, null, values.json ? 0 : 2));
    return 0;
  } catch (error) {
    console.error("keel change: " + error.message);
    return 1;
  }
}

module.exports = {run, decisions, disposition};
