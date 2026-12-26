#!/usr/bin/env node
/**
 * FFL Filters pop-up removed (Paul 2026-12-25 5:23 PM ET: "Kill the FFL Filters pop-up on CoriolisAgency.com").
 * Guards that the site-wide FFL Filters promo pop-up stays gone: its files are deleted, BaseLayout
 * does not mount it, and (if dist/ exists) no built page carries its markup or script.
 * The /ffl-filters product page itself is untouched.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

for (const f of [
  "src/lib/ffl-filters-popup.ts",
  "src/components/FflFiltersPopup.astro",
  "public/popup/ffl-filters-popup.js",
  "public/brand/ffl-filters/popup",
]) {
  assert.ok(!fs.existsSync(path.join(root, f)), f + " must stay removed");
}

const layout = read("src/layouts/BaseLayout.astro");
assert.doesNotMatch(layout, /FflFiltersPopup|fff-popup/, "BaseLayout must not mount the FFL Filters pop-up");
assert.doesNotMatch(layout, /<FflFirewallPopup/, "Firewall pop-up stays unmounted");

assert.ok(fs.existsSync(path.join(root, "src/pages/ffl-filters/index.astro")), "/ffl-filters product page kept");

const dist = path.join(root, "dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  let pages = 0;
  for (const f of walk(dist).filter((x) => x.endsWith(".html"))) {
    const rel = path.relative(dist, f).replace(/\\/g, "/");
    pages++;
    const html = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(html, /fff-popup-root|fff-popup-cfg|ffl-filters-popup\.js|data-fff-popup|fff-modal|fff-sheet/, rel + " must not have the FFL Filters pop-up");
  }
  assert.ok(pages > 0, "built pages checked");
  assert.ok(fs.existsSync(path.join(dist, "ffl-filters", "index.html")), "built /ffl-filters kept");
  assert.ok(!fs.existsSync(path.join(dist, "popup", "ffl-filters-popup.js")), "pop-up script not shipped");
}
console.log("test-ffl-filters-popup: ok (pop-up removed)");
