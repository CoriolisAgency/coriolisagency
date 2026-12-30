// Generates the January 2027 variants that middleware.ts serves on request.
// The default built pages stay appointment-only / no-discount.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const SHOT_PROMO_MARKER = /(<p class="offer-terms" data-shot-offer-terms) data-shot-get-started="([^"]*)"([^>]*>[\s\S]*?<\/p>)/;

function onlyOne(text, re, label) {
  const matches = text.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) ?? [];
  assert.equal(matches.length, 1, label + " must occur exactly once");
}

export function activeShotShow(html) {
  onlyOne(html, SHOT_PROMO_MARKER, "SHOT promo link marker");
  return html.replace(SHOT_PROMO_MARKER, (_m, start, href, rest) =>
    start + rest + '<p class="offer-promo"><a class="btn offer-promo-link" href="' + href + '?promo=shot-show">Save $500 on Retail setup</a></p>');
}

export function activeGetStarted(html) {
  const re = /<div id="gs-root"([^>]*?) data-shot-promo-open="no"/;
  onlyOne(html, re, "get-started server promo flag");
  return html.replace(re, '<div id="gs-root"$1 data-shot-promo-open="yes"');
}

export function generatePromoVariants(dist) {
  const shotPath = path.join(dist, "shot-show", "index.html");
  const shot = fs.readFileSync(shotPath, "utf8");
  const started = fs.readFileSync(path.join(dist, "get-started", "index.html"), "utf8");
  const variants = { "shot-show": activeShotShow(shot), "get-started": activeGetStarted(started) };
  for (const [name, html] of Object.entries(variants)) {
    const target = path.join(dist, "_shot-promo", name);
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, "index.html"), html);
  }
  fs.writeFileSync(shotPath, shot.replace(SHOT_PROMO_MARKER, (_m, start, _href, rest) => start + rest));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generatePromoVariants(path.join(root, "dist"));
  console.log("shot promo variants: generated");
}
