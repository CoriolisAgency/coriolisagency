// FX-05..FX-07: teardown offer wiring, owner-page copy, FAQ schema, internal links.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const teardown = read("src/lib/teardown.ts");
assert.doesNotMatch(teardown, /Free 10-Minute FFL Store Speed & Bot Ecommerce Audit/);
assert.doesNotMatch(teardown, /Get my free ecommerce audit/);
assert.doesNotMatch(teardown, /Send my ecommerce audit request/);
assert.doesNotMatch(teardown, /offer=teardown/);
assert.doesNotMatch(teardown, /[—–]/, "teardown copy has no em or en dashes");
ok("teardown copy pack strings");

const lead = read("api/lead.ts");
assert.match(lead, /teardown-lead/, "api/lead wraps the shared handler for offer=teardown");
const wrap = read("api/teardown-lead.ts");
assert.match(wrap, /offer=teardown/);
assert.match(wrap, /Add your store's web address so we know which site to review/);
ok("lead API preserves offer=teardown");

// Vercel runs api/*.js as Node ESM, which does not resolve extensionless relative imports (ERR_MODULE_NOT_FOUND, 500).
for (const rel of ["api/lead.ts", "api/contact.ts"]) {
  const src = read(rel);
  assert.ok(src.includes('teardown-lead.js"'), rel + " imports ./teardown-lead.js with an explicit extension");
  assert.ok(!src.includes('teardown-lead"'), rel + " has no extensionless local import");
}
ok("lead and contact APIs import ./teardown-lead.js");

const contact = read("src/pages/contact.astro");
assert.doesNotMatch(contact, /TeardownLeadScript/);
assert.doesNotMatch(contact, /data-teardown-offer/);
ok("contact wires ?offer=teardown");

const cockpit = read("src/pages/ffl-cockpit.astro");
assert.match(cockpit, /FFL Cockpit Hosting Partner for Gun Stores \| Coriolis/);
assert.match(
  cockpit,
  /Coriolis is the FFL Cockpit hosting partner for brick-and-mortar gun stores\. We build, host and support the WooCommerce store your Cockpit runs on\./,
);
assert.doesNotMatch(cockpit, /<TeardownOffer \/>/);
assert.match(cockpit, /FFL Cockpit websites and WooCommerce hosting/);
ok("ffl-cockpit title, meta, teardown CTA");

const drop = read("src/pages/firearms-dropshipping.astro");
assert.match(drop, /How wholesale firearms dropshipping works in three steps/);
assert.match(drop, /Dropshipping optics, magazines, holsters, and gun parts/);
assert.match(drop, /Wholesale distributor catalogs included on Militia and above/);
assert.match(drop, /What dropshipping guns costs on a store you own/);
assert.match(drop, /How to add FFL dropshipping to your brick-and-mortar website/);
assert.match(drop, /Questions gun stores ask about dropshipping guns and accessories/);
assert.match(drop, /No independent gun store can afford to keep every caliber, optic, and SKU sitting in the glass case/);
assert.doesNotMatch(drop, /online-only FFL sells guns online without inventory/);
assert.doesNotMatch(drop, /Starting an online-only or home-based FFL store/);
assert.doesNotMatch(drop, /I'm a home-based FFL/);
assert.doesNotMatch(drop, /<TeardownOffer \/>/);
assert.match(drop, /\$269\/mo/);
assert.match(drop, /\$84\.99\/mo/);
ok("firearms-dropshipping H2s, brick-and-mortar copy, prices kept");

const faq = read("src/lib/faq.ts");
assert.match(faq, /Who is the FFL Cockpit hosting partner for brick-and-mortar gun stores\?/);
assert.doesNotMatch(faq, /Can I get a free review of my current FFL Cockpit store\?/);
assert.match(faq, /Can a brick-and-mortar gun store dropship guns from a distributor\?/);
assert.match(faq, /How does firearms wholesale dropship work\?/);
assert.doesNotMatch(faq, /I'm a home-based FFL\. Can I dropship without a storefront\?/);
ok("FAQ source matches added and replacement questions");

const home = read("src/pages/index.astro");
assert.match(home, /\[FFL Cockpit\]\(\/ffl-cockpit\)/);
ok("home links /ffl-cockpit");

const eco = read("src/pages/ecommerce.astro");
assert.match(eco, /\[FFL Cockpit setup\]\(\/ffl-cockpit\)/);
assert.match(eco, /\[FFL dropshipping\]\(\/firearms-dropshipping\)/);
ok("ecommerce already links cockpit and dropshipping");

const best = read("src/pages/best-ffl-ecommerce-website.astro");
assert.match(best, /\[FFL dropshipping\]\(\/firearms-dropshipping\)/);
ok("best-ffl-ecommerce-website links /firearms-dropshipping");

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const cockpitHtml = fs.readFileSync(path.join(dist, "ffl-cockpit/index.html"), "utf8");
  assert.match(cockpitHtml, /<title>FFL Cockpit Hosting Partner for Gun Stores \| Coriolis<\/title>/);
  assert.doesNotMatch(cockpitHtml, /id="teardown"/);
  assert.doesNotMatch(cockpitHtml, /See what(?:'|&#39;)s slowing down your gun store(?:'|&#39;)s website/);
  assert.match(cockpitHtml, /Who is the FFL Cockpit hosting partner for brick-and-mortar gun stores\?/);
  assert.match(cockpitHtml, /"@type":"FAQPage"/);
  assert.doesNotMatch(cockpitHtml, /Can I get a free review of my current FFL Cockpit store\?/);

  const dropHtml = fs.readFileSync(path.join(dist, "firearms-dropshipping/index.html"), "utf8");
  assert.match(dropHtml, /How wholesale firearms dropshipping works in three steps/);
  assert.match(dropHtml, /Can a brick-and-mortar gun store dropship guns from a distributor\?/);
  assert.match(dropHtml, /"@type":"FAQPage"/);
  assert.doesNotMatch(dropHtml, /id="teardown"/);
  assert.doesNotMatch(dropHtml, /home-based FFL/);
  assert.match(dropHtml, /"name":"List the catalog"/);

  const homeHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.match(homeHtml, /href="\/ffl-cockpit"/);

  const ecoHtml = fs.readFileSync(path.join(dist, "ecommerce/index.html"), "utf8");
  assert.match(ecoHtml, /href="\/ffl-cockpit"/);
  assert.match(ecoHtml, /href="\/firearms-dropshipping"/);

  const bestHtml = fs.readFileSync(path.join(dist, "best-ffl-ecommerce-website/index.html"), "utf8");
  assert.match(bestHtml, /href="\/firearms-dropshipping"/);

  const contactHtml = fs.readFileSync(path.join(dist, "contact/index.html"), "utf8");
  assert.doesNotMatch(contactHtml, /Free 10-Minute FFL Store Speed &amp; Bot Ecommerce Audit/);
  ok("built pages carry copy, schema, teardown form, and internal links");
}

console.log("test-fx-wave1-teardown: ok");
