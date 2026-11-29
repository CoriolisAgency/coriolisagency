import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
assert.ok(!/500REASONS|Save \$500/.test(src), "500REASONS offer is gone from the top bar");
assert.match(src, /bg-\[#1a2a44\]/, "top bar background is lifted off the header background (#1a2a44, 11.3:1 with zinc-200 text)");
const html = fs.existsSync("dist/index.html") ? fs.readFileSync("dist/index.html", "utf8") : "";
if (html) {
  const bar = html.match(/<aside[^>]*data-promo-bar[^>]*>([\s\S]*?)<\/aside>/);
  assert.ok(bar, "promo bar is built");
  const text = bar[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  assert.equal(text, "Download the FFL Filters plugin for WooCommerce (it's free) 🎁", "bar text exact");
  const links = [...bar[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)];
  assert.equal(links.length, 1, "one link in the bar");
  assert.equal(links[0][2].trim(), "FFL Filters");
  assert.match(links[0][1], /\/ffl-filters\/?$/, "links to the FFL Filters plugin page");
}
console.log("ok  ca-topbar: FFL Filters download line, one link, no 500REASONS, bar bg");

