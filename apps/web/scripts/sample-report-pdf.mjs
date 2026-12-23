// Saves /sample-report as the PDF behind its "Download PDF" buttons, using the page's own print styles.
// Run it after changing the sample report, with the site running: npm run report:pdf [-- <url>]
// Needs Chrome or Edge on this machine (set CHROME_PATH if it is not found); no npm packages.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, renameSync, rmSync, statSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/sample-report";
const out = resolve(import.meta.dirname, "../public/vahan-souq-sample-report.pdf");

const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to a Chrome or Edge executable.");

// Chrome prints its own error page without failing, so check the page first.
const res = await fetch(url).catch(() => null);
if (!res?.ok) throw new Error(`${url} did not load (${res?.status ?? "no answer"}). Start the site first: npm run dev`);

const tmp = mkdtempSync(join(tmpdir(), "report-pdf-"));
try {
  const file = join(tmp, "report.pdf");
  spawnSync(
    chrome,
    ["--headless", "--disable-gpu", "--no-first-run", `--user-data-dir=${join(tmp, "profile")}`, "--force-prefers-reduced-motion", "--virtual-time-budget=10000", "--no-pdf-header-footer", "--generate-pdf-document-outline", `--print-to-pdf=${file}`, url],
    { stdio: "ignore", timeout: 60_000 },
  );
  if (!existsSync(file)) throw new Error("Chrome did not write a PDF.");
  copyFileSync(file, `${out}.tmp`);
  renameSync(`${out}.tmp`, out);
  console.log(`Saved ${out} (${Math.round(statSync(out).size / 1024)} KB)`);
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
