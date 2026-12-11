"use strict";
const fs = require("node:fs");
const path = require("node:path");
const store = require("./chat/store");

// Eligibility is derived from durable state. A text argument, role environment
// variable or model-supplied identity cannot designate a different assignment.
function currentTodo(where, role, id) {
  if (!id || path.basename(id) !== id) return false;
  const todo = store.findRecord(where, id);
  if (!todo || todo.id !== id || todo.kind !== "todo" || todo.assignee !== role.role) return false;
  const bindings = Object.entries(store.readRoles(where.root)).filter(([, name]) => name === role.role);
  if (bindings.length !== 1 || bindings[0][0] !== role.worktree) return false;
  const log = store.readLog(where, todo.group);
  const group = store.groupState(log);
  return !group.archived && group.members.has(role.role) && !group.listeners.has(role.role)
    && !log.some(record => record.supersedes === id ||
      (record.target === id && ["done", "edit", "retract"].includes(record.kind)));
}

function migrationPending(where, role) {
  const dir = path.join(where.root, "codex-transitions");
  if (!fs.existsSync(dir)) return false;
  return fs.readdirSync(dir).filter(name => name.endsWith(".json")).some(name => {
    const journal = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    return journal.plan.role === role && journal.state !== "committed";
  });
}

class InvalidFinalResult extends Error {}

async function readFinalResult(client, receipt, identity = "taskId") {
  const page = await client.call("thread/items/list", {
    threadId: receipt.thread, turnId: receipt.turn, sortDirection: "desc", limit: 1,
  });
  if (!Array.isArray(page?.data)) throw Error("no designated final answer");
  const entry = page.data[0];
  const item = entry?.item;
  if (page.data.length !== 1 || entry?.turnId !== receipt.turn || item?.type !== "agentMessage" ||
      item.phase !== "final_answer" || typeof item.text !== "string") throw new InvalidFinalResult("no designated final answer");
  return parseFinalEnvelope(item, receipt, identity);
}

function parseFinalEnvelope(item, receipt, identity) {
  let envelope;
  try { envelope = JSON.parse(item.text); } catch { throw new InvalidFinalResult("no task result envelope"); }
  if (envelope?.[identity] !== receipt.record || typeof envelope.result !== "string" || !envelope.result.trim()) {
    throw new InvalidFinalResult("result envelope does not match this task");
  }
  return {text: envelope.result, role: receipt.role, thread: receipt.thread, turn: receipt.turn};
}

async function readE1FinalResult(client, receipt, timeout) {
  const deadline = performance.now() + timeout;
  const seen = new Set();
  let cursor;
  let answer;
  do {
    const remaining = Math.ceil(deadline - performance.now());
    if (remaining <= 0) throw Error("native result observation timed out");
    const page = await client.call("thread/items/list", {
      threadId: receipt.thread, turnId: receipt.turn, sortDirection: "desc",
      limit: 50, ...(cursor ? {cursor} : {}),
    }, remaining);
    if (!Array.isArray(page?.data)) throw Error("native item page unavailable");
    for (const entry of page.data) {
      if (entry?.turnId !== receipt.turn) throw new InvalidFinalResult("native item turn mismatch");
      const item = entry.item;
      if (typeof item?.type !== "string" || !item.type) throw Error("native item type unavailable");
      if (item.type !== "agentMessage" || item.phase !== "final_answer") continue;
      if (answer) throw new InvalidFinalResult("multiple native final answers");
      answer = item;
    }
    cursor = page.nextCursor;
    if (cursor == null) break;
    if (typeof cursor !== "string" || !cursor || seen.has(cursor)) throw Error("native item cursor did not advance");
    seen.add(cursor);
  } while (true);

  if (typeof answer?.text !== "string") throw new InvalidFinalResult("no designated final answer");
  return parseFinalEnvelope(answer, receipt, "attemptId");
}

module.exports = {currentTodo, migrationPending, readFinalResult, readE1FinalResult, InvalidFinalResult};
