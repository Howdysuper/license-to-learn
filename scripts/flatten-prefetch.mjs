// scripts/flatten-prefetch.mjs: runs after `next build`.
// On Windows, Next's static export writes route prefetch files into nested folders
// (__next.garage\__PAGE__.txt), but the browser asks for dotted names (__next.garage.__PAGE__.txt).
// This moves them to the dotted names so page prefetching works. On other systems it finds nothing to do.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
let moved = 0;

function flatten(dir, prefix, dest) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    const name = `${prefix}.${entry.name}`;
    if (entry.isDirectory()) flatten(from, name, dest);
    else {
      fs.renameSync(from, path.join(dest, name));
      moved++;
    }
  }
  fs.rmdirSync(dir);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) flatten(full, entry.name, dir);
    else walk(full);
  }
}

walk(OUT);
console.log(`flatten-prefetch: ${moved} files renamed`);
