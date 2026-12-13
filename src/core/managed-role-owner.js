"use strict";

const fs = require("node:fs");
const path = require("node:path");
const store = require("./role-state");

const HOST_NAMES = { codex: "Codex", agy: "AGY" };
const ROLE_NAME = new RegExp(store.NAME_PATTERN_TEXT);

function registrationExists(file) {
  try {
    fs.lstatSync(file);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function roleNames(where, role) {
  const renames = store.readRenames(where.root);
  const current = store.canonicalRole(where.root, role, renames);
  const former = Object.keys(renames).filter(name => name !== current && ROLE_NAME.test(name)
    && store.canonicalRole(where.root, name, renames) === current);
  return [current, ...former];
}

function findRegistration(where, host, names) {
  const directory = path.join(where.root, `${host}-roles`);
  return names.find(name => registrationExists(path.join(directory, `${name}.json`)));
}

function registeredHosts(where, role) {
  const names = roleNames(where, role);
  return Object.keys(HOST_NAMES).filter(host => findRegistration(where, host, names));
}

function assertNoCompetingRegistration(where, role, host, names = roleNames(where, role)) {
  const other = host === "codex" ? "agy" : "codex";
  const registered = findRegistration(where, other, names);
  if (registered) {
    throw Error(`managed role ownership conflict for ${role}: ${HOST_NAMES[other]} has a registration for ${registered}; refusing ${HOST_NAMES[host]} operation`);
  }
}

function acquireRegistration(where, role, host) {
  store.requireExclusive(where);
  const directory = path.join(where.root, "managed-role-registrations");
  fs.mkdirSync(directory, { recursive: true });
  const lock = path.join(directory, `${role}.lock`);
  try {
    fs.closeSync(fs.openSync(lock, "wx"));
  } catch (error) {
    if (error.code === "EEXIST") {
      throw Error(`managed role registration in progress for ${role}`);
    }
    throw error;
  }
  try {
    // A rename can change the active name while an older registration holds
    // its lock. Re-resolve after taking the requested name's lock.
    const [current, ...former] = roleNames(where, role);
    if (current !== role) throw Error(`managed role ${role} was renamed to ${current}`);
    const registering = former.find(name => registrationExists(path.join(directory, `${name}.lock`)));
    if (registering) throw Error(`managed role registration in progress for ${role} under ${registering}`);
    assertNoCompetingRegistration(where, role, host, [current, ...former]);
    return lock;
  } catch (error) {
    fs.rmSync(lock, { force: true });
    throw error;
  }
}

module.exports = { assertNoCompetingRegistration, acquireRegistration, registeredHosts };
