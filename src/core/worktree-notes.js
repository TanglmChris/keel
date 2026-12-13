"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { parseArgs } = require("node:util");
const store = require("./role-state");
const { git } = require("./worktrees");

const usage = "keel note check | save --title <title> | list | show <id> | clear <id> [--json]";
const valid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

function snapshot(where) {
  return {
    worktree: where.worktree,
    role: store.boundRole(where),
    branch: git(where.worktree, ["symbolic-ref", "-q", "--short", "HEAD"], true),
    base: git(where.worktree, ["rev-parse", "--verify", "HEAD"], true),
  };
}

function check(where) {
  const root = where.worktree;
  const upstream = git(root, ["rev-parse", "--abbrev-ref", "@{upstream}"], true);
  const ahead = upstream && git(root, ["rev-list", "--count", "@{upstream}..HEAD"], true);
  const {status, selection, reasons, read} = require("./context").resolveContext(root, {});
  return {...snapshot(where), dirty: git(root, ["status", "--porcelain"]),
    upstream, ahead: ahead === null ? null : Number(ahead), status, selection, reasons, read};
}

function directory(where, create = false) {
  const folder = path.join(where.gitDir, "keel-notes");
  if (create) fs.mkdirSync(folder, {recursive: true, mode: 0o700});
  const stat = fs.lstatSync(folder, {throwIfNoEntry: false});
  if (stat && !stat.isDirectory()) throw Error("Invalid worktree note directory");
  return stat ? folder : null;
}

function save(where, title) {
  if (!title?.trim() || /[\x00-\x1f]/.test(title)) throw Error(usage);
  const body = fs.readFileSync(0, "utf8");
  if (!body.trim()) throw Error("Provide a note on standard input");
  const note = {...snapshot(where), id: randomUUID(), title, created: new Date().toISOString()};
  const folder = directory(where, true);
  const temp = path.join(folder, "." + note.id + ".tmp");
  const fd = fs.openSync(temp, "wx", 0o600);
  try {
    fs.writeFileSync(fd, JSON.stringify({...note, body}, null, 2) + "\n");
    fs.fsyncSync(fd);
    // Publish without replacing a concurrent writer's file.
    fs.linkSync(temp, path.join(folder, note.id + ".json"));
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(temp);
  }
  return note;
}

function readNote(folder, id, current) {
  if (!folder || !valid.test(id)) throw Error("Unknown note ID");
  const file = path.join(folder, id + ".json");
  if (!fs.lstatSync(file, {throwIfNoEntry: false})?.isFile()) throw Error("Invalid note");
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  let note;
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.nlink !== 1) throw Error("Invalid note");
    note = JSON.parse(fs.readFileSync(fd, "utf8"));
  } catch {
    throw Error("Unreadable note");
  } finally {
    fs.closeSync(fd);
  }
  if (note?.id !== id || note.worktree !== current.worktree ||
      typeof note.title !== "string" || typeof note.body !== "string") throw Error("Invalid local note");
  return {...note, drift: Object.keys(current).filter(key => current[key] !== note[key])};
}

function warning(note) {
  return note.drift.length ? " [review changes: " + note.drift.join(", ") + "]" : "";
}

function list(where) {
  const folder = directory(where);
  if (!folder) return [];
  const current = snapshot(where);
  const rows = [];
  for (const name of fs.readdirSync(folder)) {
    if (!name.endsWith(".json")) continue;
    try {
      const {body, ...summary} = readNote(folder, name.slice(0, -5), current);
      rows.push(summary);
    } catch { /* Incomplete or unrelated files are never projected. */ }
  }
  return rows.sort((a, b) => String(a.created).localeCompare(String(b.created)));
}

function run(args) {
  try {
    const {values, positionals} = parseArgs({args, allowPositionals: true, options: {
      title: {type: "string"}, json: {type: "boolean"}, help: {type: "boolean"},
    }});
    if (values.help) { console.log(usage); return 0; }
    const [action, id] = positionals;
    const byId = ["show", "clear"].includes(action);
    if (positionals.length !== (byId ? 2 : 1) || (action !== "save" && values.title !== undefined)) throw Error(usage);
    const where = store.requireLocation(process.cwd());
    let result;
    if (action === "check") result = check(where);
    else if (action === "save") result = save(where, values.title);
    else if (action === "list") result = list(where);
    else if (byId) {
      const folder = directory(where);
      result = readNote(folder, id, snapshot(where));
      if (action === "clear") {
        fs.unlinkSync(path.join(folder, id + ".json"));
        result = {cleared: id};
      }
    }
    else throw Error(usage);
    if (values.json) console.log(JSON.stringify(result));
    else if (action === "list") console.log(result.map(n => `${n.id}  ${n.created}  ${n.title}${warning(n)}`).join("\n") || "No notes.");
    else if (action === "show") console.log(`${result.title}${warning(result)}\n${result.body}`);
    else if (action === "save") console.log(`Saved local note ${result.id}`);
    else if (action === "clear") console.log(`Cleared ${id}`);
    else console.log(JSON.stringify(result, null, 2) + (result.upstream ? "" : "\nUpstream unknown."));
    return 0;
  } catch (error) {
    console.error("keel note: " + error.message);
    return 1;
  }
}

module.exports = {run, list};
