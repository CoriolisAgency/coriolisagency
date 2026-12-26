// SHOT Show Wave 0+1: @coriolis/lead-form v0.1.4 writes the full accepted pillar
// set, including the retired public plates, into data-lf-accepted on every form.
// This build step drops the retired names from that attribute in the generated
// HTML, so no page ships them. ?topic= links for a retired plate then fall back
// to the form default; the server still accepts legacy values if posted.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RETIRED_PLATES = ["AI Studio", "AI Factory", "Grok Bot Setup", "Demand Intelligence"];

export function stripRetiredPlates(html) {
  return html.replace(/data-lf-accepted="([^"]*)"/g, (whole, value) => {
    let decoded;
    try {
      decoded = JSON.parse(value.replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
    } catch {
      return whole;
    }
    if (!Array.isArray(decoded)) return whole;
    const kept = decoded.filter((v) => !RETIRED_PLATES.includes(v));
    if (kept.length === decoded.length) return whole;
    return 'data-lf-accepted="' + JSON.stringify(kept).replace(/"/g, "&quot;") + '"';
  });
}

function walk(dir, files = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, files);
    else if (e.name.endsWith(".html")) files.push(p);
  }
  return files;
}

export default function leadFormPlates() {
  return {
    name: "lead-form-plates",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const files = walk(fileURLToPath(dir));
        let changed = 0;
        for (const f of files) {
          const src = fs.readFileSync(f, "utf8");
          const next = stripRetiredPlates(src);
          if (next !== src) { fs.writeFileSync(f, next); changed++; }
        }
        logger.info("lead-form-plates: cleaned " + changed + " of " + files.length + " HTML files");
      },
    },
  };
}
