"use strict";

// Keel 4.1.0 capability contract.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { guardStatus } = require("./guard");

const CAPABILITY_COMMANDS = {
  "continuity.start": "keel project --target <target> --event startup --json",
  "continuity.reinject":
    "keel project --target <target> --event resume --json",
  "gate.task-start": "keel gate task-start --change <change> --task <task> --json",
  "gate.task-complete":
    "keel gate task-complete --change <change> --task <task> --json",
  "gate.change-close":
    "keel gate change-close --change <change> --action <sync|archive> --json",
  "execution.worktree":
    "keel project --target <target> --event worktree --expected-owner <owner> --json",
};

const SUPPORTED_TARGETS = new Set(["claude", "codex", "opencode", "dsh", "agy"]);

function codexHome() {
  const configured = (process.env.CODEX_HOME || "").trim();
  return path.resolve(configured || path.join(os.homedir(), ".codex"));
}

function agyConfigDir() {
  const configured = (process.env.KEEL_AGY_CONFIG_DIR || "").trim();
  return path.resolve(configured || path.join(os.homedir(), ".gemini", "config"));
}

// Keel's own repository ships the plugin source under plugins/keel/. A project
// that consumes Keel never has it, and `keel --init` never creates it, so any
// check reading that path is a development-only check. Require both signals so
// a project that merely vendors a plugins/keel/ directory is not misread as
// Keel's own source.
function isKeelSourceRepo(repo) {
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(repo, "package.json"), "utf8")
    );
    if (manifest.name !== "@christang/keel") return false;
  } catch {
    return false;
  }
  return fs.existsSync(path.join(repo, "plugins", "keel"));
}

const PLUGIN_RUNTIME_OBSERVATION =
  "installed/enabled/trusted/active/behavior-verified plugin states need "
  + "native runtime evidence and remain advisory or manual until probed";

function pluginObservation(repo, target) {
  if (target === "dsh") {
    return "DSH takes no Keel plugin; it reads the repository's AGENTS.md and .agents/skills";
  }
  if (target === "opencode") {
    return "OpenCode has no v4 native plugin surface; manual CLI compatibility only";
  }
  // The plugin source path is meaningful only in Keel's own repository.
  if (!isKeelSourceRepo(repo)) return PLUGIN_RUNTIME_OBSERVATION;
  const manifestRelative = target === "agy"
    ? path.join("plugins", "keel", "plugin.json")
    : path.join(
      "plugins",
      "keel",
      target === "codex" ? ".codex-plugin" : ".claude-plugin",
      "plugin.json"
    );
  const manifestPath = path.join(repo, manifestRelative);
  let sourceState = `plugin source absent at ${manifestRelative}`;
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      sourceState =
        manifest.name === "keel" && manifest.version
          ? `plugin source valid at ${manifestRelative} (version ${manifest.version})`
          : `plugin source invalid at ${manifestRelative}`;
    } catch {
      sourceState = `plugin source unreadable at ${manifestRelative}`;
    }
  }
  return `${sourceState}; ${PLUGIN_RUNTIME_OBSERVATION}`;
}

function targetObservation(repo, target) {
  const observations = [];
  observations.push(pluginObservation(repo, target));

  if (target === "claude") {
    const hook = path.join(
      repo,
      ".claude",
      "hooks",
      "keel-gate",
      "keel-gate.js"
    );
    const settings = path.join(repo, ".claude", "settings.json");
    if (fs.existsSync(hook) && fs.existsSync(settings)) {
      observations.push(
        "Claude hook files and project settings are present; runtime trust, "
          + "activation, and reliable blocking are not verifiable"
      );
    } else {
      observations.push("Claude hook activation evidence is incomplete");
    }
  } else if (target === "dsh") {
    observations.push(
      "DSH reads AGENTS.md and .agents/skills, and its factory profiles carry "
        + "no session-start, resume or compaction hook (probed with DSH "
        + "0.2.2-rc.1, 2026-11-08), so the AGENTS.md bootstrap is the entry; "
        + "installation, trust and behavior are not verifiable from Keel"
    );
  } else if (target === "agy") {
    const configDir = agyConfigDir();
    const globalPluginsJson = path.join(configDir, "plugins.json");
    const globalPluginsDir = path.join(configDir, "plugins", "keel", "plugin.json");
    const wsPluginsDir = path.join(repo, ".agents", "plugins", "keel", "plugin.json");
    const wsPluginsJson = path.join(repo, ".agents", "plugins.json");
    const hasConfig = [globalPluginsJson, globalPluginsDir, wsPluginsDir, wsPluginsJson]
      .some((candidate) => fs.existsSync(candidate));
    observations.push(
      hasConfig
        ? "AGY plugin configuration exists but enablement, trust, version, and "
            + "blocking behavior are unverified"
        : "AGY activation evidence is unavailable"
    );
  } else if (target === "codex") {
    const hooks = path.join(codexHome(), "hooks.json");
    observations.push(
      fs.existsSync(hooks)
        ? "Codex hook-like state exists but enablement, trust, version, and "
            + "blocking behavior are unverified"
        : "Codex activation evidence is unavailable"
    );
  } else {
    const plugins = path.join(repo, ".opencode", "plugins");
    observations.push(
      fs.existsSync(plugins)
        ? "OpenCode plugin state exists but enablement, version, and blocking "
            + "behavior are unverified"
        : "OpenCode activation evidence is unavailable"
    );
  }
  return observations.join("; ");
}

function probeCapabilities(repo, target) {
  if (!SUPPORTED_TARGETS.has(target)) {
    throw new Error(`unsupported target: ${target}`);
  }
  const observation = targetObservation(repo, target);
  const capabilities = {};
  for (const [key, command] of Object.entries(CAPABILITY_COMMANDS)) {
    capabilities[key] = {
      level: "manual",
      surface: "explicit Keel Core command",
      evidence: observation,
      command,
    };
  }
  return {
    schemaVersion: 1,
    target,
    capabilities,
    ...(target === "codex" ? {host: {managedRoles: {
      level: "manual",
      evidence: "Managed role commands require an explicit verified endpoint and recorded worktree/thread ownership; source tests and dated real-host evidence do not establish this installation's connectivity or trust.",
      command: "keel codex status|start|deliver|handover|drain --repo <path> --json",
    }}} : target === "agy" ? {host: {managedRoles: {
      level: "manual",
      evidence: "Managed AGY role commands spawn on-demand `agy acp --stdio` child processes with recorded worktree/session ownership and conservative mode persistence; source tests and dated real-host probes do not establish this installation's runtime connectivity or trust.",
      command: "keel agy list|status|start|deliver|handover|drain --repo <path> --json",
    }}} : {}),
    guard: guardDiagnostics(repo, target),
    compaction: compactionDiagnostics(target),
    warnings: [
      "No capability is promoted above manual without verifiable runtime "
        + "activation, trust, version, and behavior evidence.",
    ],
  };
}

function guardDiagnostics(repo, target) {
  // The write guard ships native PreToolUse hooks for Claude and AGY: the
  // plugin ships deterministic manifest-gated PreToolUse denial, but runtime
  // activation, trust, and reliable blocking cannot be verified from Keel Core,
  // so the shipped level stays advisory until behaviorally probed. Other
  // targets have no verified guard hook surface and stay manual.
  if (target !== "claude" && target !== "agy") {
    return {
      enforcement: {
        level: "manual",
        evidence:
          `${target} has no verified native guard hook surface; the Touch `
          + "write boundary stays disciplinary via the resident protocol.",
      },
    };
  }
  const manifestState = guardStatus(repo).status;
  if (target === "agy") {
    return {
      hookDelivery: {
        level: "advisory",
        evidence:
          "The keel plugin ships an AGY root hooks.json PreToolUse hook; "
          + "runtime activation, trust, and enablement need native runtime evidence.",
      },
      manifest: {
        level: "advisory",
        evidence: `keel/guard.json state observed as ${manifestState}.`,
      },
      enforcement: {
        level: "advisory",
        evidence:
          "Out-of-Touch denial is deterministic in the shipped hook; promotion "
          + "above advisory requires behavioral runtime probe evidence of an "
          + "actual blocked call.",
      },
      boundary: {
        level: "advisory",
        evidence:
          "The guard covers AGY file-edit tools (edit_file, write_file), and on "
          + "run_command only `git push` while keel/config.yaml declares "
          + "`push:<branch glob>`, `push-protected:<branch glob>`, or "
          + "`push-tag:<tag glob>`; pass-through emits empty stdout so AGY's "
          + "own permission policy stays authoritative, and paths outside the "
          + "repository are not product writes.",
      },
    };
  }
  return {
    hookDelivery: {
      level: "advisory",
      evidence:
        "The keel plugin ships a manifest-gated PreToolUse hook; runtime "
        + "activation, trust, and enablement need native runtime evidence.",
    },
    manifest: {
      level: "advisory",
      evidence: `keel/guard.json state observed as ${manifestState}.`,
    },
    enforcement: {
      level: "advisory",
      evidence:
        "Out-of-Touch denial is deterministic in the shipped hook; promotion "
        + "above advisory requires behavioral runtime probe evidence of an "
        + "actual blocked call.",
    },
    boundary: {
      level: "advisory",
      evidence:
        "The guard covers file-edit tools (Edit, Write, NotebookEdit), and on "
        + "Bash only `git push` while keel/config.yaml declares `push:<branch "
        + "glob>`; every other Bash command and indirect write stays "
        + "disciplinary, and paths outside the repository are not product writes.",
    },
  };
}

function compactionDiagnostics(target) {
  // Pre-compaction preservation is probed, not assumed: no pre-compaction
  // hook is registered anywhere until a behavioral probe proves the contract,
  // so the shipped behavior is post-compact reinjection on Claude and the
  // manual `keel project --event compaction` command elsewhere.
  if (target === "claude") {
    return {
      postCompactReinjection: {
        level: "advisory",
        evidence:
          "The plugin SessionStart hook reinjects the recomputed task pointer "
          + "after a compact-source start; delivery of the compact source "
          + "needs native runtime evidence.",
      },
      preCompaction: {
        level: "manual",
        evidence:
          "No pre-compaction hook is registered; the pre-compaction "
          + "preservation contract stays unverified until behaviorally "
          + "probed, and post-compact reinjection is the shipped fallback.",
      },
    };
  }
  return {
    postCompactReinjection: {
      level: "manual",
      evidence:
        `${target} has no verified compaction hook surface; reinject manually `
        + `with keel project --target ${target} --event compaction --json.`,
    },
    preCompaction: {
      level: "manual",
      evidence:
        "No verified pre-compaction surface; manual post-compaction "
        + "reinjection is the declared fallback.",
    },
  };
}

function renderCapabilities(result) {
  const lines = [`Target capabilities (${result.target}):`];
  for (const [key, capability] of Object.entries(result.capabilities)) {
    lines.push(
      `${key}: ${capability.level} - ${capability.evidence}; `
        + `command: ${capability.command}`
    );
  }
  if (result.host) {
    for (const [dimension, entry] of Object.entries(result.host)) {
      lines.push(`host ${dimension}: ${entry.level} - ${entry.evidence}; command: ${entry.command}`);
    }
  }
  if (result.guard) {
    for (const [dimension, entry] of Object.entries(result.guard)) {
      lines.push(`guard ${dimension}: ${entry.level} - ${entry.evidence}`);
    }
  }
  if (result.compaction) {
    for (const [dimension, entry] of Object.entries(result.compaction)) {
      lines.push(`compaction ${dimension}: ${entry.level} - ${entry.evidence}`);
    }
  }
  for (const warning of result.warnings) lines.push(`capability warning: ${warning}`);
  return `${lines.join("\n")}\n`;
}

module.exports = {
  CAPABILITY_COMMANDS,
  isKeelSourceRepo,
  probeCapabilities,
  renderCapabilities,
};
