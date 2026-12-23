// Puts the GitHub Pages site together: main at the root and every other branch under /preview/<branch>/.
// GitHub Pages gives a repository one site and each deployment replaces all of it, so every deployment has to include them all.
//
//   node scripts/pages-site.mjs path <branch> <default-branch>   where a branch is served, e.g. "/preview/new-header"
//   node scripts/pages-site.mjs assemble <folder>                downloads each branch's newest build into <folder>
//
// Used by .github/workflows/build-pages.yml and deploy-pages.yml. "assemble" needs the GitHub CLI and GH_TOKEN.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const ARTIFACT = "pages-site";

/** A build is about 33 MB and a Pages site may be 1 GB at most. */
export const MAX_PREVIEWS = 20;

/** @param {string} branch @param {string} defaultBranch */
export function sitePath(branch, defaultBranch) {
  if (branch === defaultBranch) return "";
  const slug = branch.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  // "feature/a" and "feature-a" would share an address, so a changed name also gets a short hash.
  const hash = slug === branch ? "" : createHash("sha256").update(branch).digest("hex").slice(0, 6);
  return `/preview/${[slug, hash].filter(Boolean).join("-")}`;
}

/**
 * @typedef {{ created_at: string, expired: boolean, workflow_run: { id: number, repository_id: number, head_repository_id: number, head_branch: string, head_sha: string } }} Artifact
 * @typedef {{ branch: string, path: string, runId: number, sha: string }} Build
 */

/**
 * The newest build of each branch that still exists: the default branch first, then the latest previews.
 * Builds from forks are left out: anyone can open a pull request, and a fork's branch can be called "main" too.
 * @param {{ branches: string[], artifacts: Artifact[], defaultBranch: string }} input
 * @returns {Build[]}
 */
export function chooseBuilds({ branches, artifacts, defaultBranch }) {
  /** @type {Map<string, Build>} */
  const newest = new Map();
  const usable = artifacts.filter((a) => !a.expired && a.workflow_run.head_repository_id === a.workflow_run.repository_id);
  for (const { workflow_run: run } of usable.sort((a, b) => b.created_at.localeCompare(a.created_at))) {
    const branch = run.head_branch;
    if (!branches.includes(branch) || newest.has(branch)) continue;
    newest.set(branch, { branch, path: sitePath(branch, defaultBranch), runId: run.id, sha: run.head_sha });
  }
  const main = newest.get(defaultBranch);
  // Publishing without it would replace the live site with previews only.
  if (!main) throw new Error(`No build of ${defaultBranch} to publish. Run "Build for GitHub Pages" on ${defaultBranch} first.`);
  newest.delete(defaultBranch);
  return [main, ...[...newest.values()].slice(0, MAX_PREVIEWS)];
}

/**
 * @param {Build[]} builds
 * @param {string} folder
 * @param {(build: Build, target: string) => void} download
 * @returns {Build[]} the builds that are in the folder
 */
export function assemble(builds, folder, download) {
  return builds.filter((build) => {
    const target = join(folder, build.path);
    mkdirSync(target, { recursive: true });
    try {
      download(build, target);
      if (!existsSync(join(target, "index.html"))) throw new Error("the build has no index.html");
      return true;
    } catch (error) {
      if (build.path === "") throw error;
      console.log(`::warning::Left out the preview of ${build.branch}: ${error instanceof Error ? error.message : error}`);
      return false;
    }
  });
}

/** @param {string[]} args */
const gh = (...args) => execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).trim();
/** @param {string} text */
const lines = (text) => text.split("\n").filter(Boolean);

function main() {
  const [command, first, second] = process.argv.slice(2);
  if (command === "path" && first && second) {
    console.log(sitePath(first, second));
    return;
  }
  if (command !== "assemble" || !first) throw new Error("Usage: pages-site.mjs path <branch> <default-branch> | assemble <folder>");

  const repo = process.env.GITHUB_REPOSITORY ?? "";
  const builds = chooseBuilds({
    defaultBranch: gh("api", `repos/${repo}`, "--jq", ".default_branch"),
    branches: lines(gh("api", "--paginate", `repos/${repo}/branches?per_page=100`, "--jq", ".[].name")),
    artifacts: lines(gh("api", "--paginate", `repos/${repo}/actions/artifacts?name=${ARTIFACT}&per_page=100`, "--jq", ".artifacts[] | @json")).map(
      (line) => JSON.parse(line),
    ),
  });
  const published = assemble(builds, first, (build, target) => {
    gh("run", "download", String(build.runId), "--repo", repo, "--name", ARTIFACT, "--dir", target);
  });

  const table = ["| Branch | Address | Commit |", "| --- | --- | --- |"];
  for (const { branch, path, sha } of published) {
    table.push(`| ${branch.replaceAll("|", "\\|")} | ${process.env.BASE_URL ?? ""}${path}/ | ${sha.slice(0, 7)} |`);
  }
  console.log(table.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table.join("\n")}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
