"use strict";

const path = require("node:path");
const {parseArgs} = require("node:util");
const store = require("./role-state");
const {registeredHosts} = require("./managed-role-owner");
const USAGE = [
  "Usage: keel workflow result [--repo <path>] --role <role> --record <attempt-id> [--observe] [--json]",
  "       keel workflow deliver [--repo <path>] --role <role> --record <attempt-id> --text <prompt> [--generation <n>] [--json]",
  "       keel workflow goal --help",
  "       keel workflow closeout --help",
].join("\n");

function route(where, role) {
  try {
    const hosts = registeredHosts(where, role);
    if (hosts.length === 1) return {host: hosts[0]};
    return {reason: hosts.length ? "ownership-conflict" : "no-managed-role"};
  } catch {
    return {reason: "ownership-unverified"};
  }
}

async function deliver(where, role, record, text, generation) {
  const report = (state, reason) => ({
    record, role, submission: {state, ...(reason ? {reason} : {})},
  });
  const {host, reason} = route(where, role);
  if (!host) return report(reason === "ownership-unverified" ? "unknown" : "refused", reason);
  const adapter = host === "codex" ? require("./codex-host") : require("./agy-host");
  if (host === "codex") {
    const refusal = adapter.generationRefusal(where, role, record, generation);
    if (refusal) return report("refused", refusal);
  } else if (generation !== undefined) return report("refused", "generation-unsupported");
  if (host === "codex" && adapter.hasWorkflowAcknowledgement(where, role, record)) {
    return report("acknowledged");
  }
  const response = await adapter.deliverRecord(where.worktree, role, record, text, {expectResult: true, generation});
  switch (response.state) {
    case "delivered":
    case "already-delivered":
      return report("acknowledged");
    case "waiting":
      return report("waiting");
    case "permission-blocked":
      return report("blocked", "permission-blocked");
    default:
      return report("unknown", "submission-unverified");
  }
}

async function observe(where, role, record, observeNative, expectedHost) {
  const identity = {record, role};
  const nativeEvidence = (receipt = {}) => observeNative ? {
    backgroundTerminals: receipt.backgroundTerminals ?? "unknown",
    approval: receipt.approval ?? "unknown",
  } : {};
  const unknownExecution = {state: "unknown"};
  const unresolved = (state, reason, delivery = "unknown") => ({
    ...identity, delivery: {state: delivery}, execution: unknownExecution,
    result: {state, reason},
    ...nativeEvidence(),
  });

  const {host, reason} = route(where, role);
  if (reason === "no-managed-role") return unresolved("unavailable", "no-result-enabled-receipt", "unobserved");
  if (reason) return unresolved("unknown", reason);
  if (expectedHost && expectedHost !== host) return unresolved("unknown", "original-host-unavailable");

  const codex = host === "codex";
  const receipt = codex
    ? await require("./codex-host").observeWorkflowResult(where, role, record, 5000, {observeNative})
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
  return {...identity, delivery, execution, result, ...nativeEvidence(receipt)};
}

async function run(args) {
  try {
    const [action, ...options] = args;
    if (action === "goal") return require("./delivery-goals").run(options, {observe, route});
    if (action === "closeout") return await require("./delivery-closeout").run(options, {observe});
    const submit = action === "deliver";
    if (action === "--help" || ((submit || action === "result") && options.length === 1 && options[0] === "--help")) {
      process.stdout.write(USAGE + "\n");
      return 0;
    }
    if (!submit && action !== "result") throw Error(USAGE);
    const {values} = parseArgs({args: options, options: {
      repo: {type: "string", default: process.cwd()},
      role: {type: "string"},
      record: {type: "string"},
      json: {type: "boolean"},
      ...(submit ? {text: {type: "string"}, generation: {type: "string"}} : {observe: {type: "boolean"}}),
    }});
    if (!values.role || !values.record?.trim() || (submit && !values.text?.trim())) throw Error(USAGE);
    store.checkName(values.role, "Role");
    const where = store.locate(path.resolve(values.repo));
    if (!where) throw Error(`workflow ${action} needs a Git worktree`);
    store.requireExclusive(where);
    if (submit) {
      if (/[\\/]/.test(values.record)) throw Error("workflow attempt ID must not contain path separators");
      const generation = require("./codex-generation").parseGeneration(values.generation);
      const response = await deliver(where, values.role, values.record, values.text, generation);
      const {state, reason} = response.submission;
      const detail = reason ? ` (${reason})` : "";
      process.stdout.write((values.json ? JSON.stringify(response)
        : `Workflow delivery ${response.record}: ${state}${detail}`) + "\n");
      return 0;
    }
    const response = await observe(where, values.role, values.record, values.observe);
    const {delivery, execution, result} = response;
    const detail = result.text ? `\n${result.text}` : result.reason ? ` (${result.reason})` : "";
    const reason = execution.reason ? ` (${execution.reason})` : "";
    const advice = result.state === "available" ? ""
      : "\nCheck the original receipt and external effects with the owner before retrying. No work was resubmitted.";
    const native = values.observe ? `, background terminals ${response.backgroundTerminals}, approval ${response.approval}` : "";
    process.stdout.write((values.json ? JSON.stringify(response)
      : `Workflow result ${response.record} (role ${response.role}): delivery ${delivery.state}, execution ${execution.state}${reason}, result ${result.state}${native}${detail}${advice}`) + "\n");
    return 0;
  } catch (error) {
    process.stderr.write(`keel workflow: ${error.message}\n`);
    return 1;
  }
}

module.exports = {run};
