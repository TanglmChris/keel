"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {spawnSync} = require("node:child_process");

const NAME_PATTERN_TEXT = "^[a-z0-9][a-z0-9-]{0,31}$";
const NAME_PATTERN = new RegExp(NAME_PATTERN_TEXT);

class RoleStateError extends Error {}

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (result.status !== 0) return null;
  return result.stdout.trim();
}

function locate(cwd) {
  const top = git(cwd, ["rev-parse", "--show-toplevel"]);
  const common = git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  if (!top || !common) return null;
  const commonReal = fs.realpathSync(common);
  // The project is named after the repository's main directory, which every
  // worktree agrees on; a worktree's own directory name would not.
  const project = path.basename(commonReal) === ".git"
    ? path.basename(path.dirname(commonReal))
    : path.basename(commonReal).replace(/\.git$/, "");
  return {
    worktree: fs.realpathSync(top),
    common: commonReal,
    root: path.join(commonReal, "keel-chat"),
    project,
  };
}

function requireLocation(cwd, message = "Keel needs a Git worktree.") {
  const where = locate(cwd);
  if (!where) throw new RoleStateError(message);
  return where;
}

function readJson(file, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeAtomic(root, target, content) {
  const staging = path.join(root, ".tmp");
  fs.mkdirSync(staging, { recursive: true });
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temp = path.join(staging, `${process.pid}-${crypto.randomBytes(6).toString("hex")}`);
  fs.writeFileSync(temp, content);
  fs.renameSync(temp, target);
}

function validName(name) {
  return typeof name === "string" && NAME_PATTERN.test(name);
}

function checkName(name, what) {
  if (!validName(name)) {
    throw new RoleStateError(`${what} ${JSON.stringify(name)} is not a valid name: use ${NAME_PATTERN_TEXT}.`);
  }
}

function readRoles(root) {
  return readJson(path.join(root, "roles.json"), {});
}

// `KEEL_CHAT_ROLE` (or the 5.83 `KEEL_MAIL_ROLE`) wins for one process;
// otherwise the worktree's binding.
function currentRole(where) {
  for (const variable of ["KEEL_CHAT_ROLE", "KEEL_MAIL_ROLE"]) {
    const override = (process.env[variable] || "").trim();
    if (override) {
      checkName(override, variable);
      return canonicalRole(where.root, override);
    }
  }
  return boundRole(where);
}

function boundRole(where) {
  const bound = readRoles(where.root)[where.worktree];
  return validName(bound) ? canonicalRole(where.root, bound) : null;
}

function writeRoles(where, roles) {
  writeAtomic(where.root, path.join(where.root, "roles.json"), `${JSON.stringify(roles, null, 2)}\n`);
}

function setRole(where, name) {
  checkName(name, "Role");
  // `keel` signs the loop guard's system records, so no member may take it.
  if (name === "keel") throw new RoleStateError("Role name keel is reserved for Keel's own system records.");
  const renamed = canonicalRole(where.root, name);
  if (renamed !== name) throw new RoleStateError(`Role ${name} was renamed to ${renamed}; bind ${renamed} instead.`);
  const roles = readRoles(where.root);
  roles[where.worktree] = name;
  writeRoles(where, roles);
  return name;
}

function readRenames(root) {
  const parsed = readJson(path.join(root, "renames.json"), {});
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

// A name's current role, through chains of renames.
function canonicalRole(root, name, renames = readRenames(root)) {
  let role = name;
  for (let hops = 0; hops < 32 && validName(renames[role]); hops += 1) role = renames[role];
  return role;
}

// Every role field a record carries, read through the renames (D2); a direct
// group's members come from its name, so they are given as `direct`.
function bindWorktree(where, name) {
  checkName(name, "Role");
  fs.mkdirSync(where.root, {recursive: true});
  const lock = path.join(where.root, "roles.lock");
  let fd;
  try {
    fd = fs.openSync(lock, "wx");
  } catch (error) {
    if (error.code === "EEXIST") throw new RoleStateError("another role binding is in progress");
    throw error;
  }
  try {
    const roles = readRoles(where.root);
    const current = boundRole(where);
    if (current && current !== name) throw new RoleStateError(`this worktree is already bound to ${current}`);
    const other = Object.entries(roles).find(([worktree, role]) =>
      worktree !== where.worktree && canonicalRole(where.root, role) === name);
    if (other) throw new RoleStateError(`role ${name} is already bound to ${other[0]}`);
    return current ?? setRole(where, name);
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(lock);
  }
}

const USAGE = "keel role [--repo <path>] [--set <name>] [--json]";

function runRole(args) {
  let repo = process.cwd(), requested, json = false;
  try {
    for (let i = 0; i < args.length; i += 1) {
      const flag = args[i];
      if (flag === "--json") json = true;
      else if (flag === "--help" || flag === "-h") {
        process.stdout.write(USAGE + "\n");
        return 0;
      } else if (flag === "--repo" || flag === "--set") {
        const value = args[++i];
        if (!value || value.startsWith("--")) throw new RoleStateError(`${flag} needs a value`);
        if (flag === "--repo") repo = value;
        else requested = value;
      } else throw new RoleStateError(`unknown argument ${flag}`);
    }
    const where = requireLocation(path.resolve(repo));
    const role = requested === undefined ? boundRole(where) : bindWorktree(where, requested);
    process.stdout.write((json ? JSON.stringify({role}) : role ? `Worktree role: ${role}` : "This worktree has no role.") + "\n");
    return 0;
  } catch (error) {
    process.stderr.write(`keel role: ${error.message}\n`);
    return 1;
  }
}

// Interpret the last stored park marker only for existing managed role inventory.
function recordedPark(where, role) {
  const marker = readJson(path.join(where.root, "parked", `${role}.json`), {});
  const at = Date.parse(marker.at || "");
  if (!Number.isFinite(at)) return false;
  const presence = readJson(path.join(where.root, "presence", `${role}.json`), {});
  return !(Date.parse(presence.last_active || "") > at);
}

function historicChatRecordExists(where, record) {
  const root = path.join(where.root, "groups");
  let groups;
  try {
    groups = fs.readdirSync(root, {withFileTypes: true});
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
  // A new explicit attempt cannot repurpose an ID from the retired transport.
  return groups.some(group => group.isDirectory() &&
    fs.existsSync(path.join(root, group.name, "log", `${record}.md`)));
}

module.exports = {
  historicChatRecordExists,
  NAME_PATTERN_TEXT, RoleStateError, locate, requireLocation,
  readJson, readJsonFile: file => readJson(file, {}), writeAtomic,
  writeJsonAtomic: (where, file, value) => writeAtomic(where.root, file, `${JSON.stringify(value, null, 2)}\n`),
  readRoles, writeRoles, currentRole, setRole, readRenames, canonicalRole, validName, checkName, runRole, recordedPark,
};
