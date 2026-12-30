import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
assert.doesNotMatch(src, /data-promo-bar|data-promo-msg|data-promo-sep|aria-label="Promotion"/, "top promo bar markup is gone from SiteChrome");
assert.doesNotMatch(src, /bg-\[#1a2a44\]/, "top promo bar background is gone from SiteChrome");
assert.doesNotMatch(src, /Download the[\s\S]*FFL Filters[\s\S]*plugin for WooCommerce/, "top promo bar FFL Filters line is gone");
const html = fs.existsSync("dist/index.html") ? fs.readFileSync("dist/index.html", "utf8") : "";
if (html) {
  assert.doesNotMatch(html, /data-promo-bar|data-promo-msg|data-promo-sep|aria-label="Promotion"/, "built home has no promo bar");
  assert.match(html, /<body\b[^>]*>\s*(?:<script\b[^>]*>[\s\S]*?<\/script>\s*)?(?:<aside\b[^>]*\bdata-threat-desk-ticker[^>]*>[\s\S]*?<\/aside>\s*(?:<script\b[^>]*>[\s\S]*?<\/script>\s*)?)?<header\b/, "only the Threat Desk ticker may precede the header in the built home body");
}
console.log("ok  ca-topbar: promo bar removed; header is first in the built body");
