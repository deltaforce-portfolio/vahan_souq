import { mkdtempSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assemble, chooseBuilds, MAX_PREVIEWS, sitePath } from "../../scripts/pages-site.mjs";

const REPO = 1;
const FORK = 2;

function artifact(branch: string, runId: number, over: { expired?: boolean; from?: number; day?: number } = {}) {
  const { expired = false, from = REPO, day = runId } = over;
  return {
    created_at: new Date(Date.UTC(2026, 0, day)).toISOString(),
    expired,
    workflow_run: { id: runId, repository_id: REPO, head_repository_id: from, head_branch: branch, head_sha: `sha${runId}` },
  };
}

describe("sitePath", () => {
  it("serves the default branch at the root and others under /preview", () => {
    expect(sitePath("main", "main")).toBe("");
    expect(sitePath("vahan_souq", "main")).toBe("/preview/vahan_souq");
  });

  it("makes any branch name safe for an address and keeps similar names apart", () => {
    const names = ["feature/login", "feature-login", "Feature/Login", "fix/a b", "புதிய", "a..b"];
    const paths = names.map((name) => sitePath(name, "main"));
    for (const path of paths) expect(path).toMatch(/^\/preview\/[a-z0-9_-]+$/);
    expect(new Set(paths).size).toBe(names.length);
  });
});

describe("chooseBuilds", () => {
  const choose = (branches: string[], artifacts: ReturnType<typeof artifact>[]) =>
    chooseBuilds({ branches, artifacts, defaultBranch: "main" }).map((build) => [build.branch, build.runId]);

  it("takes each branch's newest build, the default branch first", () => {
    expect(choose(["a", "main"], [artifact("main", 1), artifact("a", 2), artifact("a", 5), artifact("main", 3)])).toEqual([["main", 3], ["a", 5]]);
  });

  it("leaves out deleted branches, expired builds and builds from forks", () => {
    const artifacts = [artifact("main", 1), artifact("main", 9, { from: FORK }), artifact("a", 8, { expired: true }), artifact("gone", 7)];
    expect(choose(["main", "a"], artifacts)).toEqual([["main", 1]]);
  });

  it("refuses to publish without the default branch", () => {
    expect(() => choose(["main", "a"], [artifact("a", 1), artifact("main", 2, { from: FORK })])).toThrow(/No build of main/);
  });

  it("keeps only the newest previews, so the site stays under the size limit", () => {
    const branches = Array.from({ length: MAX_PREVIEWS + 5 }, (_, i) => `b${i + 1}`);
    const chosen = choose(["main", ...branches], [artifact("main", 1), ...branches.map((name, i) => artifact(name, i + 2))]);
    expect(chosen).toHaveLength(MAX_PREVIEWS + 1);
    expect(chosen[1][0]).toBe(branches.at(-1));
  });
});

describe("assemble", () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "pages-site-"));
    vi.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  const builds = chooseBuilds({ branches: ["main", "a", "b"], artifacts: [artifact("main", 1), artifact("a", 2), artifact("b", 3)], defaultBranch: "main" });
  const save = (build: { branch: string }, target: string) => writeFileSync(join(target, "index.html"), build.branch);

  it("puts each build at its address", () => {
    expect(assemble(builds, folder, save)).toHaveLength(3);
    expect(readFileSync(join(folder, "index.html"), "utf8")).toBe("main");
    expect(readFileSync(join(folder, "preview/a/index.html"), "utf8")).toBe("a");
  });

  it("skips a preview that can't be downloaded but fails if the default branch can't", () => {
    const failing = (name: string) => (build: { branch: string }, target: string) => {
      if (build.branch === name) throw new Error("expired");
      save(build, target);
    };
    expect(assemble(builds, folder, failing("a")).map((build) => build.branch)).toEqual(["main", "b"]);
    expect(existsSync(join(folder, "preview/a/index.html"))).toBe(false);
    expect(() => assemble(builds, folder, failing("main"))).toThrow("expired");
  });
});
