// FX-15: Wave 1 P2 refresh on /best-ffl-ecommerce-website, /ffl-seo, and online-only scrub.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const added = [
  "If your store runs on BigCommerce today, the [BigCommerce alternative for gun stores](/bigcommerce-alternative) page covers moving it to WooCommerce you own.",
  "Leaving a different platform? Start with the [AmmoReady alternative](/ammoready-alternative), the [Gearfire alternative](/gearfire-alternative), the [Coreware alternative](/coreware-alternative) or the [BigCommerce alternative](/bigcommerce-alternative), depending on what you run today.",
  "If a template platform is holding back your titles and slugs, read the [AmmoReady alternative](/ammoready-alternative) or the [Gearfire alternative](/gearfire-alternative) before you decide to move. Stores leaving Coreware or BigCommerce can start with the [Coreware alternative](/coreware-alternative) or the [BigCommerce alternative](/bigcommerce-alternative).",
  "Pages for the products you carry need a clean catalog behind them, and a brick-and-mortar store that dropships can list distributor stock it doesn't keep on the shelf. See [FFL Cockpit setup and hosting](/ffl-cockpit) and [FFL dropshipping for gun stores](/firearms-dropshipping) for how we set that up.",
  "Coriolis builds WooCommerce websites for independent brick-and-mortar gun shops, ranges, and gunsmiths, on a domain you own.",
  "The brick-and-mortar gun shops, ranges, and brands we build for",
  "Brick-and-mortar shops that dropship",
  "Your store can list 21 distributor catalogs and dropship to buyers, so the website sells past what's on the shelf.",
  "We build and host WooCommerce websites for independent brick-and-mortar FFL dealers, including gun shops, ranges, and gunsmiths. The store lives on your domain, and you own it.",
  "Brick-and-mortar gun stores need a valid FFL and a store; Militia ($269/mo) adds 21 distributor catalogs, firearm orders ship to a receiving FFL, and you can start with [FFL dropshipping](/firearms-dropshipping).",
  "I'm a brick-and-mortar gun store that wants to sell online. Can you build the store?",
  "Yes, if you have a valid FFL. We build WooCommerce on your domain, and FFL dropshipping can add distributor stock you don't keep on the shelf.",
];
for (const s of added) {
  assert.doesNotMatch(s, /[—–]/, `added copy has no em or en dashes: ${s}`);
  assert.doesNotMatch(s, /utm_/, `added copy has no UTM: ${s}`);
}
ok("added copy has no em/en dashes or UTMs");

const best = read("src/pages/best-ffl-ecommerce-website.astro");
assert.match(best, /Best FFL Ecommerce Platforms \(2026\): 9 Compared \| Coriolis/);
assert.match(best, /Compare nine FFL ecommerce platforms side by side: who owns the site, catalogs, listed 2026 prices, and exit terms\. See which option fits a gun dealer\./);
assert.match(best, /Best FFL ecommerce platforms \(2026\): 9 compared/);
assert.match(best, /If your store runs on BigCommerce today, the \[BigCommerce alternative for gun stores\]\(\/bigcommerce-alternative\) page covers moving it to WooCommerce you own\./);
assert.match(best, /Step by step: \[how to leave AmmoReady\]\(\/leave-ammoready\) · \[how to leave Gearfire\]\(\/leave-gearfire\)\./);
assert.match(best, /Leaving a different platform\? Start with the \[AmmoReady alternative\]\(\/ammoready-alternative\), the \[Gearfire alternative\]\(\/gearfire-alternative\), the \[Coreware alternative\]\(\/coreware-alternative\) or the \[BigCommerce alternative\]\(\/bigcommerce-alternative\), depending on what you run today\./);
assert.match(best, /<TeardownOffer band \/>/);
assert.match(best, /Minute Man \$169/);
assert.match(best, /Militia \(\$269\/mo\)/);
ok("best-ffl-ecommerce-website P2 links, teardown, title/H1/prices kept");

const seo = read("src/pages/ffl-seo.astro");
assert.match(seo, /FFL SEO: Free SEO Tools for Gun Stores \| Coriolis/);
assert.match(seo, /What FFL SEO actually is, which terms are worth the work, and the free Search Console tools that come with a GSE dealer account\./);
assert.match(seo, /FFL SEO: free SEO tools for gun stores and FFL dealers/);
assert.match(seo, /If a template platform is holding back your titles and slugs, read the \[AmmoReady alternative\]\(\/ammoready-alternative\) or the \[Gearfire alternative\]\(\/gearfire-alternative\) before you decide to move\. Stores leaving Coreware or BigCommerce can start with the \[Coreware alternative\]\(\/coreware-alternative\) or the \[BigCommerce alternative\]\(\/bigcommerce-alternative\)\./);
assert.match(seo, /Pages for the products you carry need a clean catalog behind them, and a brick-and-mortar store that dropships can list distributor stock it doesn't keep on the shelf\. See \[FFL Cockpit setup and hosting\]\(\/ffl-cockpit\) and \[FFL dropshipping for gun stores\]\(\/firearms-dropshipping\) for how we set that up\./);
assert.match(seo, /<TeardownOffer band \/>/);
assert.match(seo, /utm_campaign=ffl-seo/);
ok("ffl-seo P2 links, teardown, title/H1/GSE UTMs kept");

const home = read("src/pages/index.astro");
assert.match(home, /FFL Ecommerce Websites for Gun Stores \| Coriolis, LLC/);
assert.match(home, /Coriolis Builds and Manages Ecommerce Websites for FFLs, Retailers, and Brands/);
assert.match(home, /Coriolis builds WooCommerce websites for independent brick-and-mortar gun shops, ranges, and gunsmiths, on a domain you own\./);
assert.match(home, /The brick-and-mortar gun shops, ranges, and brands we build for/);
assert.match(home, /\*\*Brick-and-mortar shops that dropship\.\*\* Your store can list 21 distributor catalogs and dropship to buyers, so the website sells past what's on the shelf\. \[See FFL dropshipping\]\(\/firearms-dropshipping\)/);
assert.doesNotMatch(home, /online-only/i);
assert.doesNotMatch(home, /online FFLs/);
assert.doesNotMatch(home, /home-based/i);
ok("home online-only scrub, title/H1 kept");

const eco = read("src/pages/ecommerce.astro");
assert.match(eco, /FFL Website Design and Ecommerce for Gun Stores \| Coriolis/);
assert.match(eco, /FFL Website Design and Ecommerce for Gun Stores/);
assert.match(eco, /Brick-and-mortar gun stores need a valid FFL and a store; Militia \(\$269\/mo\) adds 21 distributor catalogs, firearm orders ship to a receiving FFL, and you can start with \[FFL dropshipping\]\(\/firearms-dropshipping\)\./);
assert.match(eco, /id="dropshipping-stores"/);
assert.doesNotMatch(eco, /online-only/i);
assert.doesNotMatch(eco, /online FFLs/);
assert.doesNotMatch(eco, /home-based/i);
assert.match(eco, /Minute Man/);
ok("ecommerce online-only scrub, Militia price kept");

const faq = read("src/lib/faq.ts");
assert.match(faq, /faqMd\("What does Coriolis do\?", "We build and host WooCommerce websites for independent brick-and-mortar FFL dealers, including gun shops, ranges, and gunsmiths\. The store lives on your domain, and you own it\."\)/);
assert.match(faq, /faqMd\("I'm a brick-and-mortar gun store that wants to sell online\. Can you build the store\?", "Yes, if you have a valid FFL\. We build WooCommerce on your domain, and FFL dropshipping can add distributor stock you don't keep on the shelf\."\)/);
assert.doesNotMatch(faq, /I'm an online-only FFL\. Can you build the store\?/);
assert.doesNotMatch(faq, /including gun shops, online-only FFLs, ranges, and gunsmiths/);
ok("FAQ source matches C4 and C6, schema source updated");

const teardown = read("src/lib/teardown.ts");
assert.match(teardown, /A second set of eyes on your store/);
assert.match(teardown, /Send us your store's web address, and we'll record a free 10-minute video on how fast your site loads, how checkout works on a phone, and how much bot traffic is hitting it\. You'll get the video and a one-page score sheet with the top three fixes, and there's no obligation to hire us\./);
assert.match(teardown, /Get my free teardown/);
ok("shared teardown CTA strings unchanged");

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const banned = [/online-only/i, /online FFLs/i, /home-based/i];
  for (const slug of ["index.html", "ecommerce/index.html"]) {
    const html = fs.readFileSync(path.join(dist, slug), "utf8");
    for (const re of banned) {
      assert.doesNotMatch(html, re, `${slug} has zero hits for ${re}`);
    }
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ld, `${slug} json-ld`);
    for (const re of banned) {
      assert.doesNotMatch(ld[1], re, `${slug} JSON-LD has zero hits for ${re}`);
    }
  }

  const homeHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.match(homeHtml, /<title>FFL Ecommerce Websites for Gun Stores \| Coriolis, LLC<\/title>/);
  assert.match(homeHtml, /Coriolis Builds and Manages Ecommerce Websites for FFLs, Retailers, and Brands/);
  assert.match(homeHtml, /The brick-and-mortar gun shops, ranges, and brands we build for/);
  assert.match(homeHtml, /Brick-and-mortar shops that dropship/);
  assert.match(homeHtml, /href="\/firearms-dropshipping"/);
  assert.match(homeHtml, /We build and host WooCommerce websites for independent brick-and-mortar FFL dealers, including gun shops, ranges, and gunsmiths/);

  const ecoHtml = fs.readFileSync(path.join(dist, "ecommerce/index.html"), "utf8");
  assert.match(ecoHtml, /<title>FFL Website Design and Ecommerce for Gun Stores \| Coriolis<\/title>/);
  assert.match(ecoHtml, /id="dropshipping-stores"/);
  assert.match(ecoHtml, /Militia \(\$269\/mo\)/);
  assert.match(ecoHtml, /I'm a brick-and-mortar gun store that wants to sell online\. Can you build the store\?/);
  assert.match(ecoHtml, /FFL dropshipping can add distributor stock you don't keep on the shelf/);
  assert.match(ecoHtml, /href="\/firearms-dropshipping"/);

  const bestHtml = fs.readFileSync(path.join(dist, "best-ffl-ecommerce-website/index.html"), "utf8");
  assert.match(bestHtml, /<title>Best FFL Ecommerce Platforms \(2026\): 9 Compared \| Coriolis<\/title>/);
  assert.match(bestHtml, /Best FFL ecommerce platforms \(2026\): 9 compared/);
  assert.match(bestHtml, /href="\/bigcommerce-alternative"/);
  assert.match(bestHtml, /href="\/ammoready-alternative"/);
  assert.match(bestHtml, /href="\/gearfire-alternative"/);
  assert.match(bestHtml, /href="\/coreware-alternative"/);
  assert.match(bestHtml, /href="\/ffl-cockpit"/);
  assert.match(bestHtml, /href="\/firearms-dropshipping"/);
  assert.match(bestHtml, /href="\/leave-ammoready"/);
  assert.match(bestHtml, /href="\/leave-gearfire"/);
  assert.match(bestHtml, /A second set of eyes on your store/);
  assert.match(bestHtml, /href="\/contact\?offer=teardown"/);
  assert.match(bestHtml, /Get my free teardown/);
  assert.doesNotMatch(bestHtml, /href="\/(?:ffl-cockpit|firearms-dropshipping|ammoready-alternative|gearfire-alternative|coreware-alternative|bigcommerce-alternative)\?[^"]*utm_/);

  const seoHtml = fs.readFileSync(path.join(dist, "ffl-seo/index.html"), "utf8");
  assert.match(seoHtml, /<title>FFL SEO: Free SEO Tools for Gun Stores \| Coriolis<\/title>/);
  assert.match(seoHtml, /FFL SEO: free SEO tools for gun stores and FFL dealers/);
  assert.match(seoHtml, /href="\/ammoready-alternative"/);
  assert.match(seoHtml, /href="\/gearfire-alternative"/);
  assert.match(seoHtml, /href="\/coreware-alternative"/);
  assert.match(seoHtml, /href="\/bigcommerce-alternative"/);
  assert.match(seoHtml, /href="\/ffl-cockpit"/);
  assert.match(seoHtml, /href="\/firearms-dropshipping"/);
  assert.match(seoHtml, /A second set of eyes on your store/);
  assert.match(seoHtml, /href="\/contact\?offer=teardown"/);
  assert.doesNotMatch(seoHtml, /href="\/(?:ffl-cockpit|firearms-dropshipping|ammoready-alternative|gearfire-alternative|coreware-alternative|bigcommerce-alternative)\?[^"]*utm_/);
  ok("built HTML and JSON-LD carry P2 copy, owner links, teardown, and scrub");
}

console.log("test-fx-wave1-p2: ok");
