// Evergreen /shot-show landing: built HTML, sitemap, locked copy, shared lead form,
// Calendly/banner helpers, and banned-term scan.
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
assert.match(src, /shotshow-logo-main-white-1\.png/, "source uses the white-on-navy SHOT Show logo");
assert.match(src, /ammoseek-knockout\.png/, "source uses the staged AmmoSeek knockout");
assert.doesNotMatch(read("src/components/PartnerLogos.astro"), /ammoseek-knockout/, "homepage PartnerLogos stays unchanged");
assert.doesNotMatch(src, /shot-show-2027-official-exhibitor\.png/, "source does not use the exhibitor sticker logo");
assert.match(src, /data-shot-show-banner/, "source has the auto-hiding top plate");
const bannerChunk = src.slice(src.indexOf("data-shot-show-banner"), src.indexOf("shot-show-page"));
assert.match(bannerChunk, /shotshow-logo-main-white-1\.png/, "SHOT Show logo lives inside the top plate");
assert.equal(
  [...src.matchAll(/shotshow-logo-main-white-1\.png/g)].length,
  1,
  "SHOT Show logo is used once, inside the top plate",
);
assert.match(src, /LeadForm site="coriolisagency"/, "page reuses the shared LeadForm");
assert.match(src, /SHOT_SHOW_LEAD_TAG/, "page uses the shared lead tag constant");
assert.match(helpers, /shot-show-2027/, "lead tag includes shot-show-2027");
assert.match(helpers, /booth-qr/, "lead tag includes booth-qr");
assert.doesNotMatch(nav, /shot-show/, "header nav stays untouched");
assert.doesNotMatch(chrome, /data-promo-bar/, "SiteChrome still has no top promo bar");
ok("source: route, logo, form, nav, and promo-bar locks");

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
const stripPlaceholders = (html) => html.replace(/\splaceholder="[^"]*"/g, "");
for (const [label, text] of [
  ["source", src + "\n" + helpers],
]) {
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
assert.match(html, /SHOT Show® 2027/, "built first-mention trademark form");
assert.match(html, /shotshow-logo-main-white-1\.png/, "built white-on-navy SHOT Show logo");
assert.doesNotMatch(html, /shot-show-2027-official-exhibitor\.png/, "built page omits exhibitor sticker logo");
const builtBanner = html.slice(html.indexOf("data-shot-show-banner"), html.indexOf("shot-show-page"));
assert.match(builtBanner, /shotshow-logo-main-white-1\.png/, "built logo is inside the top plate");
assert.match(html, /ffl-accelerator-lockup-dark\.png/, "built Accelerator lockup");
assert.match(html, /ffl-point-of-sale-lockup-dark\.png/, "built Point of Sale lockup");
assert.match(html, /ffl-firewall-lockup-dark\.png/, "built Firewall lockup");
assert.match(html, /ffl-messenger-lockup-dark\.png/, "built Messenger lockup");
assert.match(html, /ammoseek-knockout\.png/, "built AmmoSeek partner logo");
assert.match(html, /alt="AmmoSeek"/, "AmmoSeek alt text");
for (const partner of ["Orchid", "AIM", "MicroBiz", "OtterText", "UNUM", "FastBound", "FFL Cockpit", "AmmoSeek"]) {
  assert.match(src, new RegExp(`name: "${partner}"`), `source lists partner ${partner}`);
}
assert.doesNotMatch(html, /toGun Runner/, "promo tier keeps a space before Gun Runner");
assert.doesNotMatch(html, /toFFL Accelerator/, "promo tier keeps a space before FFL Accelerator");
assert.match(html, /subscription to(?:\s|<!-- -->)*\s*<strong[^>]*>Gun Runner \(\$369\/mo\)/, "built Basic tier reads to Gun Runner");
assert.match(html, /subscription to(?:\s|<!-- -->)*\s*<strong[^>]*>FFL Accelerator \(\$569\/mo\)/, "built Retail tier reads to FFL Accelerator");
assert.doesNotMatch(html, /5\.0 out of 5 stars on Google/, "duplicate Google rating line is gone");
assert.doesNotMatch(src, /shot-show-trust/, "source drops the Google rating and FFL Law row");
assert.doesNotMatch(html, /shot-show-trust/, "built page drops the Google rating and FFL Law row");
assert.doesNotMatch(html, /5-star Google rating/, "built page omits the Google rating badge");
assert.doesNotMatch(html, /alt="FFL Law"/, "built page omits the FFL Law badge");
assert.doesNotMatch(src, /GOOGLE_REVIEW_RATING|TRUSTINDEX_REVIEWS_HREF/, "source drops unused Google review imports");
assert.match(html, /Free Basic Setup \(\$500\)/, "built Basic Setup tier");
assert.match(html, /Gun Runner \(\$369\/mo\)/, "built Gun Runner price");
assert.match(html, /Warlord \(\$469\/mo\)/, "built Warlord price");
assert.match(html, /Free Retail Setup \(\$2,500\)/, "built Retail Setup tier");
assert.match(html, /FFL Accelerator \(\$569\/mo\)/, "built Accelerator price");
assert.match(html, /Jan 1 to 31, 2027 · Cancel any time\./, "built promo window and cancel line");
assert.doesNotMatch(html, /FFL X Platform/, "FFL X Platform heading is gone");
assert.doesNotMatch(src, /FFL X Platform/, "source drops the FFL X Platform heading");
assert.equal((html.match(/<h1[ >]/g) ?? []).length, 0, "no H1 remains after removing FFL X Platform");
assert.doesNotMatch(builtBanner, /<h1[ >]/, "pre-show banner does not use an H1");
assert.match(html, /<h2[^>]*id="shot-show-contact-heading"[^>]*>Talk to Coriolis<\/h2>/, "Talk to Coriolis stays an H2");
assert.match(html, /<h2[^>]*id="shot-show-partners-heading"[^>]*>Trusted By Industry Partners<\/h2>/, "partners heading stays an H2");
assert.match(html, /<h2[^>]*id="shot-show-promo-heading"[^>]*>SHOT Show Promo<\/h2>/, "promo heading stays an H2");
const visibleCopy = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ");
const altText = [...html.matchAll(/\salt="([^"]*)"/g)].map((m) => m[1]).join("\n");
for (const [label, text] of [
  ["visible copy", visibleCopy],
  ["alt text", altText],
]) {
  assert.doesNotMatch(text, /—/, `${label} has no em dash`);
  assert.doesNotMatch(text, /–/, `${label} has no en dash`);
  assert.doesNotMatch(text, /--/, `${label} has no double hyphen`);
}
assert.doesNotMatch(html, /Managed Ecommerce as a Service/, "redundant body sub-header is gone");
assert.match(html, /Book a 15-minute appointment at Booth 75223, Tuesday through Friday, January 19 to 22, 2027, between 10:00 AM and 4:00 PM Pacific\./, "built appointment line");
assert.doesNotMatch(html, /Coriolis puts experienced people in charge of a stack built around your store, covering your ecommerce, your store counter synced online, your site security, and your team operations\./, "built FFL X intro is gone");
assert.doesNotMatch(src, /Coriolis puts experienced people in charge of a stack built around your store/, "source drops the FFL X intro");
assert.match(html, /Your store counter, synced online: FFL Point of Sale is free POS integration managed by Coriolis at no added cost, connecting WooCommerce to any supported POS system, so you keep the register you already run\./, "built POS sync note");
assert.match(html, /Free POS Integration<span[^>]*> \(Warlord\+\)<\/span>: managed by Coriolis at no added cost/, "built POS promo bullet");
const body = html.slice(html.indexOf("shot-show-page"));
assert.ok(body.indexOf("ffl-accelerator-lockup-dark.png") < body.indexOf("Trusted By Industry Partners"), "partners follow the FFL X lockup grid");
assert.ok(body.indexOf("Trusted By Industry Partners") < body.indexOf('id="shot-show-contact-heading"'), "partners sit with the lockups before the contact form in DOM order");
assert.match(html, /ffl-accelerator-lockup-dark\.png/, "built Accelerator lockup remains");
assert.match(html, /ffl-point-of-sale-lockup-dark\.png/, "built Point of Sale lockup remains");
assert.match(html, /ffl-firewall-lockup-dark\.png/, "built Firewall lockup remains");
assert.match(html, /ffl-messenger-lockup-dark\.png/, "built Messenger lockup remains");
assert.ok(body.indexOf('id="shot-show-contact-heading"') < body.indexOf("SHOT Show Promo"), "promo follows the two-column block");
assert.match(
  html,
  /If you cancel before cumulative payments reach the waived setup value, you pay the remaining difference on cancellation\./,
  "built cancellation terms",
);
assert.match(html, /free POS integration managed by Coriolis at no added cost/, "built POS definition");
assert.match(html, /form[^>]*data-lf-form/, "built shared lead form");
assert.match(html, /data-lf-action="\/api\/lead"|action="\/api\/lead"/, "form posts to /api/lead");
assert.match(html, /shot-show-2027/, "built lead tag shot-show-2027");
assert.match(html, /booth-qr/, "built lead tag booth-qr");
assert.doesNotMatch(html, /href="#"/, "no hash hrefs");
if (!calendlyShotUrl(process.env.CALENDLY_SHOT_URL)) {
  assert.doesNotMatch(html, /data-shot-show-calendly/, "Calendly button stays hidden when CALENDLY_SHOT_URL is unset");
}

const sitemapFiles = fs.readdirSync(path.join(root, "dist")).filter((f) => /^sitemap-\d+\.xml$/.test(f));
assert.ok(sitemapFiles.length > 0, "sitemap files exist");
const sitemap = sitemapFiles.map((f) => fs.readFileSync(path.join(root, "dist", f), "utf8")).join("\n");
assert.match(sitemap, /https:\/\/www\.coriolisagency\.com\/shot-show/, "sitemap includes /shot-show");

const builtScan = stripPlaceholders(html);
for (const re of banned) assert.doesNotMatch(builtScan, re, `built HTML has no ${re}`);
assert.doesNotMatch(builtScan, /placeholder/i, "built HTML has no placeholder outside form attributes");
ok("built HTML: SEO, locked copy, form, sitemap, and banned-term scan");

if (process.env.CALENDLY_SHOT_URL) {
  const href = calendlyShotUrl(process.env.CALENDLY_SHOT_URL);
  if (href) {
    assert.match(html, /data-shot-show-calendly/, "Calendly button renders when the env URL is set");
    assert.match(html, /target="_blank"/, "Calendly link opens in a new tab");
    assert.match(html, /rel="noopener noreferrer"/, "Calendly link uses noopener noreferrer");
    assert.match(html, new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), "Calendly href matches the env URL");
    ok("Calendly button rendered from env");
  }
}

if (String(process.env.SHOT_SHOW_BANNER_OVERRIDE || "").trim().toLowerCase() === "hide") {
  assert.match(html, /data-shot-show-banner[^>]*\shidden/, "banner is hidden when SHOT_SHOW_BANNER_OVERRIDE=hide");
  ok("banner hidden from env override");
}

console.log("ok  shot-show");
