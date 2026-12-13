"use strict";

const {execFile} = require("node:child_process");
const {promisify} = require("node:util");
const exec = promisify(execFile);
const SHA = /^[0-9a-f]{40}$/;

// Inputs are normalized owner/repo#number references. Force the host even in
// checkouts that use a different hosting provider or gh default.
function destination(reference, kind) {
  const [repo, number] = reference.split("#");
  return `repos/${repo}/${kind}/${number}`;
}

async function api(cwd, ...args) {
  const {stdout} = await exec("gh", ["api", "--hostname", "github.com", ...args], {
    cwd, timeout: 15000, maxBuffer: 4 * 1024 * 1024,
    env: {...process.env, GH_PROMPT_DISABLED: "1"},
  });
  return JSON.parse(stdout);
}

function issueObservation(reference, data) {
  const [repo, number] = reference.split("#");
  if (data?.pull_request || data?.html_url?.toLowerCase() !== `https://github.com/${repo}/issues/${number}` ||
      !["open", "closed"].includes(data.state) || !Number.isFinite(Date.parse(data.updated_at)) ||
      (data.state === "closed" && !Number.isFinite(Date.parse(data.closed_at)))) {
    throw Error("issue identity or state is unverified");
  }
  return {state: data.state, reason: data.state_reason ?? null, updatedAt: data.updated_at,
    closedAt: data.closed_at ?? null, url: data.html_url};
}

async function issue(cwd, reference) {
  return issueObservation(reference, await api(cwd, destination(reference, "issues")));
}

async function branchTip(cwd, repo, branch) {
  const encoded = branch.split("/").map(encodeURIComponent).join("/");
  const ref = await api(cwd, `repos/${repo}/git/ref/heads/${encoded}`);
  if (ref?.ref !== `refs/heads/${branch}` || ref.object?.type !== "commit" || !SHA.test(ref.object?.sha)) {
    throw Error("target ref is unverified");
  }
  return ref.object.sha;
}

async function merge(cwd, {pr, head, target}) {
  const [repo, number] = pr.split("#");
  const data = await api(cwd, destination(pr, "pulls"));
  if (data?.html_url?.toLowerCase() !== `https://github.com/${repo}/pull/${number}` ||
      data.base?.repo?.full_name?.toLowerCase() !== repo || data.base?.ref !== target || data.head?.sha !== head) {
    return {state: "candidate-mismatch", pr, head, target};
  }
  if (data.merged !== true || !SHA.test(data.merge_commit_sha)) return {state: "unmerged", pr, head, target};

  const commit = data.merge_commit_sha;
  const tip = await branchTip(cwd, repo, target);
  const relationship = await api(cwd, `repos/${repo}/compare/${commit}...${tip}?per_page=1`);
  if (relationship?.base_commit?.sha !== commit) throw Error("ancestry comparison is unverified");
  const landed = ["ahead", "identical"].includes(relationship.status) && relationship.merge_base_commit?.sha === commit;
  return {state: landed ? "landed" : "missing-from-target", pr, head, target, commit, tip};
}

async function targetPolicy(cwd, repo) {
  const repository = await api(cwd, `repos/${repo}`);
  const branch = repository?.default_branch;
  if (repository?.full_name?.toLowerCase() !== repo || typeof branch !== "string" || !branch ||
      branch.split("/").some(segment => !segment || segment === "." || segment === "..")) {
    throw Error("target repository or default branch is unverified");
  }
  const tip = await branchTip(cwd, repo, branch);
  const file = await api(cwd, `repos/${repo}/contents/keel/config.yaml?ref=${tip}`);
  if (file?.type !== "file" || file.path !== "keel/config.yaml" || file.encoding !== "base64" ||
      !SHA.test(file.sha) || typeof file.content !== "string" || !/^[A-Za-z0-9+/=\r\n]+$/.test(file.content)) {
    throw Error("target authorization file is unverified");
  }
  const content = Buffer.from(file.content, "base64").toString("utf8");
  if (content.split(/\r?\n/).filter(line => /^authorize\s*:/.test(line)).length !== 1) {
    throw Error("target authorization declaration is missing or ambiguous");
  }
  return {repo, branch, blob: file.sha, content};
}

async function close(cwd, reference) {
  const data = await api(cwd, "--method", "PATCH", destination(reference, "issues"),
    "--raw-field", "state=closed", "--raw-field", "state_reason=completed");
  return issueObservation(reference, data);
}

module.exports = {issue, merge, targetPolicy, close};
