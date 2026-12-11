#!/usr/bin/env node
"use strict";

// One-shot version bump across every place Keel pins its version.
//
// The Keel validation suite requires the same version in package.json,
// npm-shrinkwrap.json, the native plugin manifests, the Claude marketplace
// entry and the release tag it installs, the validator constants, the
// protocol docs, and the changelog. This script updates all of them together
// so a release never ships half-aligned.
//
// Usage:
//   node scripts/bump_version.js <patch|minor|major|explicit-version>
//
// After running, follow the steps it prints: the release lands through a pull
// request, and nothing is tagged by hand (#162).

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PKG_PATH = path.join(ROOT, "package.json");
const LOCK_PATH = path.join(ROOT, "npm-shrinkwrap.json");
const CHANGELOG_PATH = path.join(ROOT, "keel", "CHANGELOG.md");
const CHANGELOG_HEADER = "# Keel Changelog\n\n";
const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

function fail(message) {
  process.stderr.write(`bump-version: ${message}\n`);
  process.exit(1);
}

function resolveNewVersion(current, target) {
  if (target === "patch" || target === "minor" || target === "major") {
    const [, major, minor, patch] = current.match(SEMVER_RE).map(Number);
    if (target === "major") return `${major + 1}.0.0`;
    if (target === "minor") return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
  }
  if (!SEMVER_RE.test(target)) {
    fail(`not a patch|minor|major keyword or an explicit release version: ${target}`);
  }
  return target;
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function bumpPackageFiles(newVersion) {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
  pkg.version = newVersion;
  writeJson(PKG_PATH, pkg);
  process.stdout.write("  updated package.json\n");

  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
  lock.version = newVersion;
  if (lock.packages && lock.packages[""]) {
    lock.packages[""].version = newVersion;
  }
  writeJson(LOCK_PATH, lock);
  process.stdout.write("  updated npm-shrinkwrap.json\n");
}

// On Claude the plugin is the npm package (#337). Its root manifest carries the
// release version, and Keel's marketplace entry names that version and the
// package version it installs. All three move, or a refresh installs the old one.
function bumpClaudeMarketplace(newVersion) {
  const manifestRel = ".claude-plugin/plugin.json";
  const manifestPath = path.join(ROOT, manifestRel);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.version = newVersion;
  writeJson(manifestPath, manifest);
  process.stdout.write(`  updated ${manifestRel}\n`);

  const relPath = ".claude-plugin/marketplace.json";
  const filePath = path.join(ROOT, relPath);
  const market = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const entry = (market.plugins || []).find((plugin) => plugin.name === "keel");
  if (
    !entry
    || !entry.source
    || typeof entry.source !== "object"
    || entry.source.source !== "npm"
  ) {
    fail(`expected an npm-sourced keel entry in ${relPath}`);
  }
  entry.version = newVersion;
  entry.source.version = newVersion;
  writeJson(filePath, market);
  process.stdout.write(`  updated ${relPath}\n`);
}

function replaceInFile(relPath, replacements) {
  const filePath = path.join(ROOT, relPath);
  let content = fs.readFileSync(filePath, "utf8");
  for (const [from, to] of replacements) {
    if (!content.includes(from)) {
      fail(`expected to find ${JSON.stringify(from)} in ${relPath}`);
    }
    content = content.split(from).join(to);
  }
  fs.writeFileSync(filePath, content);
  process.stdout.write(`  updated ${relPath}\n`);
}

// Every Keel marker carrying `version=` is a shipped claim about which version
// this is, and they must all move together. Sweeping for the markers that exist
// is what keeps a target from falling behind: the `.codex/` overlays sat four
// versions back because only the surfaces something happened to touch got
// refreshed, and nothing failed while they drifted.
const MARKER_SKIP_PREFIXES = [
  "node_modules",
  ".git",
  path.join("openspec", "changes", "archive"),
  path.join("keel", "archive"),
];

function sweepVersionMarkers(dir, oldVersion, newVersion, touched) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const relative = path.relative(ROOT, full);
    if (MARKER_SKIP_PREFIXES.some((prefix) => relative.startsWith(prefix))) continue;
    if (entry.isDirectory()) {
      // A linked worktree or nested clone owns its own release markers.
      if (fs.existsSync(path.join(full, ".git"))) continue;
      sweepVersionMarkers(full, oldVersion, newVersion, touched);
      continue;
    }
    if (!/\.(md|json)$/.test(entry.name)) continue;
    const content = fs.readFileSync(full, "utf8");
    const updated = content.replace(
      new RegExp(`(keel:[a-z-]+(?::end)?\\s+version=)${oldVersion.replace(/\./g, "\\.")}\\b`, "g"),
      `$1${newVersion}`
    );
    if (updated !== content) {
      fs.writeFileSync(full, updated);
      touched.push(relative.split(path.sep).join("/"));
    }
  }
}

function prependChangelogEntry(newVersion) {
  // Read line endings as the file has them: a CRLF checkout made the header
  // comparison below fail after every version marker had already been written,
  // leaving the repository half-bumped.
  let content = fs.readFileSync(CHANGELOG_PATH, "utf8").replace(/\r\n/g, "\n");
  if (content.includes(`## ${newVersion} `) || content.includes(`## ${newVersion}\n`)) {
    process.stdout.write(`  keel/CHANGELOG.md already has a ${newVersion} entry\n`);
    return;
  }
  if (!content.startsWith(CHANGELOG_HEADER)) {
    fail("keel/CHANGELOG.md does not start with the expected header");
  }
  const openspecPin = JSON.parse(fs.readFileSync(PKG_PATH, "utf8")).dependencies["@fission-ai/openspec"];
  const entry =
    `## ${newVersion} - TODO: summarize this release\n\n` +
    "- TODO: describe the change.\n" +
    "- Version alignment: the npm package, both native plugin manifests, " +
    `protocol docs, and this changelog share Keel ${newVersion}; the OpenSpec ` +
    `dependency pin stays \`${openspecPin}\`.\n\n`;
  content = CHANGELOG_HEADER + entry + content.slice(CHANGELOG_HEADER.length);
  fs.writeFileSync(CHANGELOG_PATH, content);
  process.stdout.write("  updated keel/CHANGELOG.md (fill in the TODO lines)\n");
}

function main() {
  const target = process.argv[2];
  if (!target) {
    fail("usage: node scripts/bump_version.js <patch|minor|major|explicit-version>");
  }

  const oldVersion = JSON.parse(fs.readFileSync(PKG_PATH, "utf8")).version;
  if (!SEMVER_RE.test(oldVersion)) {
    fail(`current package.json version is invalid: ${oldVersion}`);
  }
  const newVersion = resolveNewVersion(oldVersion, target);
  process.stdout.write(`Bumping ${oldVersion} -> ${newVersion}\n`);

  bumpPackageFiles(newVersion);
  bumpClaudeMarketplace(newVersion);
  replaceInFile("plugins/keel/plugin.json", [
    [`"version": "${oldVersion}"`, `"version": "${newVersion}"`],
  ]);
  replaceInFile("plugins/keel/.claude-plugin/plugin.json", [
    [`"version": "${oldVersion}"`, `"version": "${newVersion}"`],
  ]);
  replaceInFile("plugins/keel/.codex-plugin/plugin.json", [
    [`"version": "${oldVersion}"`, `"version": "${newVersion}"`],
  ]);
  replaceInFile("scripts/validation/common.py", [
    [`PACKAGE_VERSION = "${oldVersion}"`, `PACKAGE_VERSION = "${newVersion}"`],
    [`PROTOCOL_VERSION = "${oldVersion}"`, `PROTOCOL_VERSION = "${newVersion}"`],
  ]);
  replaceInFile("AGENTS.md", [[`v${oldVersion}`, `v${newVersion}`]]);

  const touched = [];
  sweepVersionMarkers(ROOT, oldVersion, newVersion, touched);
  for (const relative of touched) {
    process.stdout.write(`  updated marker ${relative}\n`);
  }

  prependChangelogEntry(newVersion);

  // A version is released by landing its pull request: publish.yml's `land`
  // job merges it once full-gate passes, then publishes, tags, and releases in
  // the same run. It skips a version whose tag already exists, so a tag pushed
  // by hand with no release means nothing publishes it at all (#162).
  process.stdout.write(
    `\nDone. Next:\n` +
      `  1. Write the ${newVersion} entry into its stub in keel/CHANGELOG.md.\n` +
      `  2. npm test\n` +
      `  3. Commit on a branch (git add -A, so an archived change is included),\n` +
      `     push it, and open a pull request into main.\n` +
      `  When full-gate passes, the land job merges it, publishes ${newVersion} to npm,\n` +
      `  and creates tag v${newVersion} with its release. Do not tag by hand: the job\n` +
      `  skips a version whose tag exists, and a pushed tag alone publishes nothing.\n`
  );
}

main();
