"use strict";

const path = require("node:path");
const {parseArgs} = require("node:util");
const store = require("./chat/store");
const {registeredHosts} = require("./managed-role-owner");
const USAGE = "Usage: keel workflow result [--repo <path>] --role <role> --record <attempt-id> [--json]";

async function observe(where, role, record) {
  const identity = {record, role};
  const unknownExecution = {state: "unknown"};
  const unresolved = (state, reason, delivery = "unknown") => ({
    ...identity, delivery: {state: delivery}, execution: unknownExecution,
    result: {state, reason},
  });

  let hosts;
  try {
    hosts = registeredHosts(where, role);
  } catch {
    return unresolved("unknown", "ownership-unverified");
  }
  if (hosts.length > 1) return unresolved("unknown", "ownership-conflict");
  if (!hosts.length) return unresolved("unavailable", "no-result-enabled-receipt", "unobserved");

  const codex = hosts[0] === "codex";
  const receipt = codex
    ? await require("./codex-host").observeWorkflowResult(where, role, record, 5000)
    : require("./agy-host").workflowResult(where, role, record);
  const result = receipt.resultObservation;
  const delivered = receipt.state === "delivered" || receipt.state === "permission-blocked";
  const absent = receipt.state === "unrecorded" || receipt.state === "not-delivered";
  const delivery = {state: delivered ? "acknowledged" : absent ? "unobserved" : "unknown"};

  let execution = receipt.execution ?? unknownExecution;
  if (!codex && delivered) {
    if (result.reason === "permission-blocked") execution = {state: "blocked", reason: result.reason};
    else if (result.state === "available" || result.reason === "no-valid-final-result") {
      execution = {state: "completed"};
    }
  }
  return {...identity, delivery, execution, result};
}

async function run(args) {
  try {
    const [action, ...options] = args;
    if (action === "--help" || action === "result" && options.length === 1 && options[0] === "--help") {
      process.stdout.write(USAGE + "\n");
      return 0;
    }
    if (action !== "result") throw Error(USAGE);
    const {values} = parseArgs({args: options, options: {
      repo: {type: "string", default: process.cwd()},
      role: {type: "string"},
      record: {type: "string"},
      json: {type: "boolean"},
    }});
    if (!values.role || !values.record?.trim()) throw Error(USAGE);
    store.checkName(values.role, "Role");
    const where = store.locate(path.resolve(values.repo));
    if (!where) throw Error("workflow result needs a Git worktree");
    const response = await observe(where, values.role, values.record);
    const {delivery, execution, result} = response;
    const detail = result.text ? `\n${result.text}` : result.reason ? ` (${result.reason})` : "";
    process.stdout.write((values.json ? JSON.stringify(response)
      : `Workflow result ${response.record}: delivery ${delivery.state}, execution ${execution.state}, result ${result.state}${detail}`) + "\n");
    return 0;
  } catch (error) {
    process.stderr.write(`keel workflow: ${error.message}\n`);
    return 1;
  }
}

module.exports = {run};
