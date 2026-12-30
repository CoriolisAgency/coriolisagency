// FX-08..FX-11, FX-13: Wave 1 P1 switcher pages, BigCommerce/Shopify, hub CTAs.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const teardown = read("src/lib/teardown.ts");
assert.doesNotMatch(teardown, /Thinking about moving your store\? Send us your current URL before you cancel anything/);
assert.doesNotMatch(teardown, /We'll move your store\. Talk to Coriolis\./);
assert.match(teardown, /Want us to run it for you\?/);
assert.match(teardown, /https:\/\/fflaccelerator\.com\//);
assert.doesNotMatch(teardown, /[—–]/, "teardown and bridge copy has no em or en dashes");
ok("switcher teardown and FFLA bridge strings");

const faq = read("src/lib/faq.ts");
assert.match(faq, /What is a good AmmoReady alternative for a brick-and-mortar gun store\?/);
assert.match(faq, /Can my gun store keep selling while I leave AmmoReady\?/);
assert.doesNotMatch(faq, /Should I get an ecommerce audit of my AmmoReady store before I switch\?/);
assert.match(faq, /What is a good Gearfire alternative for a brick-and-mortar gun store\?/);
assert.doesNotMatch(faq, /Does switching off Gearfire kill RetailBI\?/);
assert.match(faq, /export const FAQ_COREWARE/);
assert.match(faq, /What is a good Coreware alternative for a brick-and-mortar gun store\?/);
assert.match(faq, /export const FAQ_BIGCOMMERCE/);
assert.match(faq, /What is a good BigCommerce alternative for a gun store\?/);
assert.match(faq, /Can you sell guns on Shopify\?/);
assert.match(faq, /What about BigCommerce\?/);
ok("FAQ source matches Wave 1 P1 questions");

const ammo = read("src/pages/ammoready-alternative.astro");
assert.match(ammo, /AmmoReady Alternative: A Gun Store Site You Own \| Coriolis/);
assert.match(ammo, /AmmoReady alternative for brick-and-mortar gun stores/);
assert.match(ammo, /What stays yours when you leave AmmoReady/);
assert.doesNotMatch(ammo, /<TeardownOffer variant="switcher" \/>/);
assert.match(ammo, /\/bigcommerce-alternative/);
assert.match(ammo, /If you're on Coreware, see the \[Coreware alternative\]\(\/coreware-alternative\)/);
ok("ammoready-alternative copy, teardown, BigCommerce and Coreware links");

const leave = read("src/pages/leave-ammoready.astro");
assert.match(leave, /How to Leave AmmoReady Without Going Dark \| Coriolis/);
assert.match(leave, /How to leave AmmoReady in five steps, onto a store you own/);
assert.match(leave, /While we build, your counter, your transfers and your register carry on as usual/);
assert.doesNotMatch(leave, /<TeardownOffer variant="switcher" \/>/);
ok("leave-ammoready title, heading, teardown");

const gear = read("src/pages/gearfire-alternative.astro");
assert.match(gear, /Gearfire Alternative: A Gun Store Website You Own \| Coriolis/);
assert.match(gear, /Gearfire alternative for brick-and-mortar gun stores/);
assert.match(gear, /What stays yours when you leave Gearfire/);
assert.doesNotMatch(gear, /Demand Intelligence/);
assert.doesNotMatch(gear, /demand-intelligence-vs-retailbi/);
assert.match(gear, /\/bigcommerce-alternative/);
assert.match(gear, /If you're on Coreware, see the \[Coreware alternative\]\(\/coreware-alternative\)/);
assert.doesNotMatch(gear, /<TeardownOffer variant="switcher" \/>/);
ok("gearfire-alternative copy, DI mentions removed, Coreware link");

const core = read("src/pages/coreware-alternative.astro");
assert.match(core, /Coreware Alternative: WooCommerce for Gun Stores \| Coriolis/);
assert.match(core, /Coreware alternative for brick-and-mortar gun stores/);
assert.match(core, /FAQ_COREWARE/);
assert.match(core, /HOWTO_SWITCH/);
assert.match(core, /What stays yours when you move off Coreware/);
assert.doesNotMatch(core, /<TeardownOffer variant="switcher" \/>/);
ok("coreware-alternative page");

const big = read("src/pages/bigcommerce-alternative.astro");
assert.match(big, /BigCommerce Alternative for Gun Stores \| Coriolis/);
assert.match(big, /BigCommerce alternative for brick-and-mortar gun stores/);
assert.match(big, /FAQ_BIGCOMMERCE/);
assert.match(big, /HOWTO_SWITCH/);
assert.match(big, /the \[Coreware alternative\]\(\/coreware-alternative\)/);
assert.doesNotMatch(big, /<TeardownOffer variant="switcher" \/>/);
ok("bigcommerce-alternative page, Coreware link");

const best = read("src/pages/best-ffl-ecommerce-website.astro");
assert.match(best, /\[Coreware alternative\]\(\/coreware-alternative\)/);
ok("best-ffl-ecommerce-website links Coreware alternative");

const shop = read("src/pages/woocommerce-vs-shopify-for-gun-stores.astro");
assert.match(shop, /Can you sell guns on Shopify\?/);
assert.match(shop, /How to move your gun store off Shopify to WooCommerce without going dark/);
assert.match(shop, /\/bigcommerce-alternative/);
assert.doesNotMatch(shop, /<TeardownOffer variant="switcher" \/>/);
ok("shopify page expansion");

const eco = read("src/pages/ecommerce.astro");
assert.doesNotMatch(eco, /showTeardown/);
assert.doesNotMatch(eco, /<TeardownOffer band \/>/);
assert.match(eco, /Brick-and-mortar gun stores need a valid FFL and a store/);
ok("ecommerce hero teardown, CTA bands, dropshipping paragraph");

const home = read("src/pages/index.astro");
assert.doesNotMatch(home, /showTeardown/);
assert.doesNotMatch(home, /<TeardownOffer band \/>/);
const homeLower = read("src/components/HomeLowerSections.astro");
assert.match(homeLower, /Monthly hosting from \$169 to \$569, with zero annual contracts\./);
assert.match(home, /independent brick-and-mortar gun shops/);
ok("home hero teardown, FAQ band, FFLA bridge, brick-and-mortar copy");

const wp = read("src/pages/website-plans.astro");
assert.doesNotMatch(wp, /<TeardownOffer band \/>/);
assert.match(wp, /<FflaRunItBridge \/>/);
ok("website-plans teardown band and FFLA bridge");

const plans = read("src/components/HostingPlansSection.astro");
assert.match(plans, /FFLA_RUN_IT_CARD/);
ok("plan card carries the run-it-for-me line");

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const pages = [
    ["ammoready-alternative", "What is a good AmmoReady alternative for a brick-and-mortar gun store?"],
    ["leave-ammoready", "Can my gun store keep selling while I leave AmmoReady?"],
    ["gearfire-alternative", "What is a good Gearfire alternative for a brick-and-mortar gun store?"],
    ["coreware-alternative", "What is a good Coreware alternative for a brick-and-mortar gun store?"],
    ["bigcommerce-alternative", "What is a good BigCommerce alternative for a gun store?"],
    ["woocommerce-vs-shopify-for-gun-stores", "Can you sell guns on Shopify?"],
  ];
  for (const [slug, q] of pages) {
    const html = fs.readFileSync(path.join(dist, slug, "index.html"), "utf8");
    assert.match(html, /"@type":"FAQPage"/, `${slug} FAQPage schema`);
    assert.match(html, new RegExp(q.replace(/[?]/g, "\\?")), `${slug} rendered FAQ`);
    assert.doesNotMatch(html, /See what(?:'|&#39;)s slowing down your gun store(?:'|&#39;)s website/);
    assert.doesNotMatch(html, /We(?:'|&#39;)ll move your store\. Talk to Coriolis\./);
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ld, `${slug} json-ld`);
    const graph = JSON.parse(ld[1])["@graph"];
    const faqPage = graph.find((n) => n["@type"] === "FAQPage");
    assert.ok(faqPage, `${slug} FAQPage node`);
    const decoded = html
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
    for (const item of faqPage.mainEntity) {
      assert.ok(decoded.includes(item.name), `${slug} schema question rendered: ${item.name}`);
      assert.ok(decoded.includes(item.acceptedAnswer.text), `${slug} schema answer rendered: ${item.name}`);
    }
  }
  const gearHtml = fs.readFileSync(path.join(dist, "gearfire-alternative/index.html"), "utf8");
  assert.doesNotMatch(gearHtml, /Does switching off Gearfire kill RetailBI/);
  assert.doesNotMatch(gearHtml, /href="\/demand-intelligence-vs-retailbi"/);
  assert.doesNotMatch(gearHtml, /how Demand Intelligence sits next to RetailBI/);
  const gearBody = gearHtml.replace(/&quot;Demand Intelligence&quot;/g, "");
  assert.doesNotMatch(gearBody, /Demand Intelligence/, "Gearfire page body has no Demand Intelligence mention outside the shared contact topic list");

  const ecoHtml = fs.readFileSync(path.join(dist, "ecommerce/index.html"), "utf8");
  assert.doesNotMatch(ecoHtml, /href="\/contact\?offer=ecommerce-audit"/);
  assert.doesNotMatch(ecoHtml, /Get my free ecommerce audit/);
  assert.match(ecoHtml, /Want our team to run the store for you\? FFL Accelerator is our fully managed ecommerce plan/);
  assert.match(ecoHtml, /Brick-and-mortar gun stores need a valid FFL/);

  const homeHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.doesNotMatch(homeHtml, /href="\/contact\?offer=ecommerce-audit"/);
  assert.match(homeHtml, /Monthly hosting from \$169 to \$569, with zero annual contracts\./);
  assert.doesNotMatch(homeHtml, /fflaccelerator\.com\/\?[^"]*utm_/);
  assert.match(homeHtml, /independent brick-and-mortar gun shops/);

  const wpHtml = fs.readFileSync(path.join(dist, "website-plans/index.html"), "utf8");
  assert.doesNotMatch(wpHtml, /href="\/contact\?offer=ecommerce-audit"/);
  assert.match(wpHtml, /See how FFL Accelerator works/);
  assert.match(wpHtml, /href="https:\/\/fflaccelerator\.com\/"/);

  const sm = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => fs.readFileSync(path.join(dist, f), "utf8")).join("");
  assert.match(sm, /<loc>https:\/\/www\.coriolisagency\.com\/bigcommerce-alternative<\/loc>/);
  assert.match(sm, /<loc>https:\/\/www\.coriolisagency\.com\/coreware-alternative<\/loc>/);
  const ammoHtml = fs.readFileSync(path.join(dist, "ammoready-alternative/index.html"), "utf8");
  assert.match(ammoHtml, /href="\/coreware-alternative"/);
  assert.match(gearHtml, /href="\/coreware-alternative"/);
  const bigHtml = fs.readFileSync(path.join(dist, "bigcommerce-alternative/index.html"), "utf8");
  assert.match(bigHtml, /href="\/coreware-alternative"/);
  const bestHtml = fs.readFileSync(path.join(dist, "best-ffl-ecommerce-website/index.html"), "utf8");
  assert.match(bestHtml, /href="\/coreware-alternative"/);
  ok("built pages carry copy, FAQ schema match, teardown CTAs, sitemap");
}

console.log("test-fx-wave1-p1: ok");
