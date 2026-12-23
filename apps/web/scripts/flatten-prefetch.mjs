// After a static export (`output: "export"`), Next.js 16.5 writes per-segment prefetch files in
// nested folders (login/__next.login/__PAGE__.txt) but the browser requests them by a flat name
// (login/__next.login.__PAGE__.txt). Static hosts like GitHub Pages then answer 404 and prefetching
// is lost (navigation still works). This copies each nested file to the flat name the client asks for.
// Safe to keep after Next fixes it: it only adds files that are missing.
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const out = process.argv[2] ?? "out";
let copied = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) flatten(p, dir);
    else if (name !== "_next") walk(p);
  }
}

/** root = .../login/__next.login ; every file below it becomes .../login/__next.login.<a>.<b>.txt */
function flatten(root, parent) {
  (function visit(d) {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) visit(p);
      else {
        const flat = join(parent, [root.slice(parent.length + 1), ...relative(root, p).split(/[\\/]/)].join("."));
        if (!existsSync(flat)) {
          copyFileSync(p, flat);
          copied++;
        }
      }
    }
  })(root);
}

walk(out);
console.log(`flatten-prefetch: added ${copied} file(s) in ${out}`);
