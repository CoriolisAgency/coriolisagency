// /shot-show v3 (Paul, 2026-12-29 3:07 PM ET, "Ship it"): Vegas at night hero,
// official SHOT Show logo linked to shotshow.org, no forms, $500 Retail setup
// offer, booking buttons to the SHOT Show Calendly in a new tab (3:13 PM ET).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  calendlyShotUrl,
  shotShowBannerHidden,
  SHOT_SHOW_LEAD_TAG,
} from "../src/lib/shot-show.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const src = read("src/pages/shot-show.astro");
const helpers = read("src/lib/shot-show.mjs");
const nav = read("src/lib/nav.ts");
const chrome = read("src/components/SiteChrome.astro");

assert.match(src, /path="\/shot-show"/, "page path is /shot-show");
assert.doesNotMatch(src, /noindex/, "source does not set noindex");
assert.match(src, /shotshow-logo-main-white-1\.png/, "source uses the official white SHOT Show logo");
assert.match(src, /class="shot-logo" href="https:\/\/shotshow\.org"/, "SHOT Show logo links to shotshow.org");
assert.doesNotMatch(src, /<form[\s>]/, "source has no form");
assert.doesNotMatch(src, /LeadForm|ShotShowFollowUp/, "source embeds no lead or appointment form");
assert.doesNotMatch(nav, /shot-show/, "header nav stays untouched");
assert.doesNotMatch(chrome, /data-promo-bar/, "SiteChrome still has no top promo bar");
ok("source: route, logo, no forms, nav, and promo-bar locks");

assert.equal(calendlyShotUrl(""), "");
assert.equal(calendlyShotUrl("http://calendly.com/example"), "");
assert.equal(calendlyShotUrl("#"), "");
assert.equal(
  calendlyShotUrl("https://calendly.com/example/shot-show-15min"),
  "https://calendly.com/example/shot-show-15min",
);
assert.equal(shotShowBannerHidden("hide", Date.parse("2026-12-23T00:00:00Z")), true);
assert.equal(shotShowBannerHidden("show", Date.parse("2027-02-01T00:00:00Z")), false);
assert.equal(shotShowBannerHidden("", Date.parse("2027-01-19T08:00:00Z")), true);
assert.equal(shotShowBannerHidden("", Date.parse("2026-12-23T00:00:00Z")), false);
assert.equal(SHOT_SHOW_LEAD_TAG, "shot-show-2027 / booth-qr");
ok("helpers: Calendly https-only and banner override/date rules");

const banned = [
  /gun runner pos/i,
  /manhattan/i,
  /warehouse/i,
  /lipsey/i,
  /data-promo-bar/,
  /—/,
  /–/,
  /back to back/i,
  /\bcoming\b/i,
  /\bsoon\b/i,
  /slack-like/i,
  /compliant/i,
  /compliance/i,
];
for (const [label, text] of [["source", src + "\n" + helpers]]) {
  for (const re of banned) assert.doesNotMatch(text, re, `${label} has no ${re}`);
  assert.doesNotMatch(text, /placeholder/i, `${label} has no placeholder`);
}
ok("source has none of the banned terms");

const distHtmlPath = path.join(root, "dist/shot-show/index.html");
assert.ok(fs.existsSync(distHtmlPath), "built dist/shot-show/index.html exists");
const html = fs.readFileSync(distHtmlPath, "utf8");
assert.match(html, /<link rel="canonical" href="https:\/\/www\.coriolisagency\.com\/shot-show"/, "built canonical");
assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, "built page is indexable");
assert.match(html, /Booth 75223/, "built booth number");
assert.match(html, /SHOT Show(?:®|&reg;) 2027/, "built first-mention trademark form");
assert.match(html, /shotshow-logo-main-white-1\.png/, "built official SHOT Show logo");
assert.match(html, /href="https:\/\/shotshow\.org"/, "built logo link to shotshow.org");
const css = fs.readdirSync(path.join(root, "dist/_astro")).filter((f) => /^shot-show\..*\.css$/.test(f)).map((f) => read(`dist/_astro/${f}`)).join("\n");
assert.match(css, /hero-vegas-night-desktop\.avif/, "built hi-res Vegas hero (AVIF)");
assert.match(css, /hero-vegas-night-desktop\.webp/, "built hi-res Vegas hero (WebP)");
assert.match(html, /Save \$500<\/em> on Retail setup if you sign up at SHOT Show/, "built $500 Retail setup offer");
assert.doesNotMatch(html, /<form[\s>]/, "built page has no form");
assert.doesNotMatch(html, /data-lf-form/, "built page has no lead form");
assert.doesNotMatch(html, /Free (Basic|Retail) Setup|Promotion Terms|promo=shot-show/i, "retired free setup offer is gone and default page has no promo link");
const offerNotice = "The $500 Retail setup savings applies to sign-ups from January 1 to January 31, 2027, and the offer is subject to change.";
assert.ok(html.includes(offerNotice), "approved offer notice is always present");
assert.match(html, /on Retail setup if you sign up at SHOT Show<\/h2>\s*<p class="offer-terms"[^>]*>The \$500 Retail setup savings/, "offer notice is directly under the offer");
assert.doesNotMatch(html.replace(offerNotice, ""), /subject to change/i, "only the approved subject-to-change notice remains");
const booking = html.match(/<a class="btn"[^>]*>/g) ?? [];
assert.equal(booking.length, 2, "two booking buttons");
for (const a of booking) {
  assert.match(a, /href="https:\/\/calendly\.com\/coriolisagency\/shot-show-meeting"/, "booking button goes to the SHOT Show Calendly");
  assert.match(a, /target="_blank"/, "booking button opens in a new tab");
  assert.match(a, /rel="noopener"/, "booking button uses noopener");
}
assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, "exactly one H1");
assert.match(html, /Meet Coriolis at/, "built H1");
assert.doesNotMatch(html, /href="#"/, "no hash hrefs");

const sitemapFiles = fs.readdirSync(path.join(root, "dist")).filter((f) => /^sitemap-\d+\.xml$/.test(f));
assert.ok(sitemapFiles.length > 0, "sitemap files exist");
const sitemap = sitemapFiles.map((f) => fs.readFileSync(path.join(root, "dist", f), "utf8")).join("\n");
assert.match(sitemap, /https:\/\/www\.coriolisagency\.com\/shot-show/, "sitemap includes /shot-show");

for (const re of banned) assert.doesNotMatch(html, re, `built HTML has no ${re}`);
assert.doesNotMatch(html, /placeholder/i, "built HTML has no placeholder");
ok("built HTML: SEO, v3 copy, no forms, Calendly buttons, sitemap, and banned-term scan");

console.log("ok  shot-show");
