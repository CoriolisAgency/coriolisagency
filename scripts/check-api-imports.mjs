// Build guard: Vercel runs api/*.js as Node ESM, which fails at runtime
// (ERR_MODULE_NOT_FOUND, HTTP 500) on extensionless or unresolved relative imports.
// Fail the build instead of shipping a broken function.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.join(root, "api");

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else if (/\.(ts|js|mjs)$/.test(ent.name)) out.push(p);
  }
  return out;
}

const importRe =
  /(?:^|\n)\s*(?:import|export)\b[^;'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
const problems = [];
for (const file of walk(apiDir)) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(importRe)) {
    const spec = m[1] ?? m[2];
    if (!spec || !spec.startsWith(".")) continue;
    const rel = path.relative(root, file);
    if (!/\.(js|mjs|cjs|json)$/.test(spec)) {
      problems.push(rel + ": relative import '" + spec + "' needs an explicit .js extension (TS2835)");
      continue;
    }
    const base = path.resolve(path.dirname(file), spec);
    const candidates = [base, base.replace(/\.js$/, ".ts"), base.replace(/\.js$/, ".mjs")];
    if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
      problems.push(rel + ": relative import '" + spec + "' does not resolve to a file");
    }
  }
}
if (problems.length) {
  console.error("check-api-imports: failed");
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log("check-api-imports: ok");
