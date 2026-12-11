"use strict";

const os = require("os");
const path = require("path");
const store = require("./role-state");
const { stableNode, launchdPath } = require("./launchd");

const USAGE = "keel tick [--repo <path>] [--json]   renew authorized Git branch locks\n"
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

// What `tick/state.json` says about whether the tick runs (#510). Only that
// file is read: a tick that does not run cannot report it, so the report comes
// from the trace it left, and Keel asks the host nothing (D6). `state` is
// `ok`, `stale`, `never` (a declared tick with no run recorded), or null when
// nothing here uses a tick.
function heartbeat(where, now = new Date()) {
  const at = readState(where).last_tick;
  if (at === undefined || at === null) {
    const declared = require("./config").readSyncDeclaration(where.worktree).lock;
    return declared
      ? { state: "never", at: null, text: "has never run here although keel/config.yaml declares `sync: lock: true`; run the install commands `keel tick task` prints" }
      : { state: null, at: null, text: "" };
  }
  const age = now.getTime() - Date.parse(at);
  const repair = "run the install commands `keel tick task` prints again, or the machine was asleep";
  if (Number.isNaN(age)) return { state: "stale", at, text: `has a last_tick that is not a date (${JSON.stringify(at)}); ${repair}` };
  if (age > STALE_MS) return { state: "stale", at, text: `has not run since ${at} (${Math.round(age / 60000)} min ago); ${repair}` };
  return { state: "ok", at, text: `last ran ${at}` };
}

function tick(where, now = new Date()) {
  store.writeJsonAtomic(where, stateFile(where), { ...readState(where), last_tick: now.toISOString() });
  return {sync: require("./lock").renewHeld(where)};
}

function render(result) {
  return result.sync.length ? result.sync.join("\n") : "keel tick: no branch locks to renew";
}

function xml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function task(where) {
  const label = `dev.keel.tick.${where.project.replace(/[^A-Za-z0-9.-]/g, "-")}`;
  const logs = path.join(where.root, "tick");
  const stable = path.basename(where.common) === ".git";
  const repo = stable ? path.dirname(where.common) : where.worktree;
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
  return { label, interval: INTERVAL_SECONDS, repo, stable, plist, target,
    install: [`mkdir -p ${path.dirname(target)} && cat > ${target} <<'PLIST'\n${plist}\nPLIST`, `launchctl bootstrap gui/${process.getuid ? process.getuid() : "<uid>"} ${target}`] };
}

function renderTask(job) {
  const where = `for ${job.stable ? "the main checkout" : "the worktree"} ${job.repo}`;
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
    if (error instanceof TickError || error instanceof store.RoleStateError) {
      process.stderr.write(`keel tick: ${error.message}\n`);
      return 1;
    }
    throw error;
  }
}

module.exports = { runTick, tick, heartbeat, TickError };
