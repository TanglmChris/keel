"use strict";

const {createHash} = require("node:crypto");

function creationDate(createdAt) {
  // Codex reports Unix seconds. Older hosts can omit the field entirely.
  const millis = typeof createdAt === "number" && Number.isFinite(createdAt) && createdAt > 0
    ? createdAt * 1000 : Date.now();
  const date = new Date(millis);
  return Number.isFinite(date.getTime()) ? date : new Date();
}

function newThreadTitle(role, thread, generation) {
  const id = Number.isSafeInteger(generation) && generation >= 0
    ? `G${generation}` : createHash("sha256").update(thread.id).digest("hex").slice(0, 10);
  const [day, time] = creationDate(thread.createdAt).toISOString().split("T");
  return `${role} · ${id} · ${day.replaceAll("-", "")}-${time.slice(0, 5).replace(":", "")} UTC`;
}

module.exports = {newThreadTitle};
