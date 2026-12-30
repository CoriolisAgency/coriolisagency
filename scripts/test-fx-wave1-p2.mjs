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
  "Stop renting a cookie-cutter gun store you don't own and waiting on a vendor every time you want a page changed. Coriolis builds self-hosted WooCommerce websites for independent brick-and-mortar gun shops, ranges, and gunsmiths on your own domain, wired to [FFL Cockpit](/ffl-cockpit) distributor feeds and the POS register already on your counter. If you're moving off a template platform, we build and test the new site first so you never go dark.",
  "The brick-and-mortar gun shops, ranges, and brands we build for",
  "Brick-and-mortar shops that dropship",
  "Stream 21 wholesale distributor catalogs onto your store so buyers can order guns and ammo you don't have to stock on the wall.",
  "Your shop owns the domain, the WordPress and WooCommerce site files, the product database, and the entire customer list. Coriolis builds, hosts, and supports it month to month, and you can export the whole site whenever you want.",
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
assert.doesNotMatch(best, /<TeardownOffer band \/>/);
assert.match(best, /Minute Man \$169/);
assert.match(best, /Militia \(\$269\/mo\)/);
ok("best-ffl-ecommerce-website P2 links, teardown, title/H1/prices kept");

const seo = read("src/pages/ffl-seo.astro");
assert.match(seo, /FFL SEO: Free SEO Tools for Gun Stores \| Coriolis/);
assert.match(seo, /What FFL SEO actually is, which terms are worth the work, and the free Search Console tools that come with a GSE dealer account\./);
assert.match(seo, /FFL SEO: free SEO tools for gun stores and FFL dealers/);
assert.match(seo, /If a template platform is holding back your titles and slugs, read the \[AmmoReady alternative\]\(\/ammoready-alternative\) or the \[Gearfire alternative\]\(\/gearfire-alternative\) before you decide to move\. Stores leaving Coreware or BigCommerce can start with the \[Coreware alternative\]\(\/coreware-alternative\) or the \[BigCommerce alternative\]\(\/bigcommerce-alternative\)\./);
assert.match(seo, /Pages for the products you carry need a clean catalog behind them, and a brick-and-mortar store that dropships can list distributor stock it doesn't keep on the shelf\. See \[FFL Cockpit setup and hosting\]\(\/ffl-cockpit\) and \[FFL dropshipping for gun stores\]\(\/firearms-dropshipping\) for how we set that up\./);
assert.doesNotMatch(seo, /<TeardownOffer band \/>/);
assert.match(seo, /utm_campaign=ffl-seo/);
ok("ffl-seo P2 links, teardown, title/H1/GSE UTMs kept");

const home = read("src/pages/index.astro");
assert.match(home, /FFL Ecommerce Websites for Gun Stores \| Coriolis, LLC/);
assert.match(home, /Coriolis Builds and Manages Ecommerce Websites for FFLs, Gun Stores, and Shooting Ranges/);
assert.match(home, /Coriolis builds self-hosted WooCommerce websites for independent brick-and-mortar gun shops, ranges, and gunsmiths on your own domain/);
const homeLower = read("src/components/HomeLowerSections.astro");
assert.match(homeLower, /The brick-and-mortar gun shops, ranges, and brands we build for/);
assert.match(homeLower, /List 21 wholesale distributor catalogs on your store so buyers can order guns and ammo you do not keep on the wall\./);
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
assert.match(eco, /\$169 to \$569/);
assert.match(eco, /\$500 or \$2,500/);
ok("ecommerce online-only scrub, Militia price kept");

const faq = read("src/lib/faq.ts");
assert.match(faq, /faqMd\("What does Coriolis actually own vs\. what does my shop own\?", "Your shop owns the domain, the WordPress and WooCommerce site files, the product database, and the entire customer list\. Coriolis builds, hosts, and supports it month to month, and you can export the whole site whenever you want\."\)/);
assert.match(faq, /faqMd\("I'm a brick-and-mortar gun store that wants to sell online\. Can you build the store\?", "Yes, if you have a valid FFL\. We build WooCommerce on your domain, and FFL dropshipping can add distributor stock you don't keep on the shelf\."\)/);
assert.doesNotMatch(faq, /I'm an online-only FFL\. Can you build the store\?/);
assert.doesNotMatch(faq, /including gun shops, online-only FFLs, ranges, and gunsmiths/);
ok("FAQ source matches C4 and C6, schema source updated");

const teardown = read("src/lib/teardown.ts");
assert.doesNotMatch(teardown, /See what's slowing down your gun store's website/);
assert.doesNotMatch(teardown, /Drop in your store URL and our team will record a free 10-minute video showing how fast your pages load, where mobile checkout stalls, and how much bot traffic is hammering your catalog\. You get the recording and a one-page list of the top three fixes with zero obligation to hire us\./);
assert.doesNotMatch(teardown, /Get my free ecommerce audit/);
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
  assert.match(homeHtml, /Coriolis Builds and Manages Ecommerce Websites for FFLs, Gun Stores, and Shooting Ranges/);
  assert.match(homeHtml, /The brick-and-mortar gun shops, ranges, and brands we build for/);
  assert.match(homeHtml, /Brick-and-mortar shops that dropship/);
  assert.match(homeHtml, /href="\/firearms-dropshipping"/);
  assert.match(homeHtml, /Your shop owns the domain, the WordPress and WooCommerce site files, the product database, and the entire customer list/);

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
  assert.doesNotMatch(bestHtml, /See what(?:'|&#39;)s slowing down your gun store(?:'|&#39;)s website/);
  assert.doesNotMatch(bestHtml, /href="\/contact\?offer=ecommerce-audit"/);
  assert.doesNotMatch(bestHtml, /Get my free ecommerce audit/);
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
  assert.doesNotMatch(seoHtml, /See what(?:'|&#39;)s slowing down your gun store(?:'|&#39;)s website/);
  assert.doesNotMatch(seoHtml, /href="\/contact\?offer=ecommerce-audit"/);
  assert.doesNotMatch(seoHtml, /href="\/(?:ffl-cockpit|firearms-dropshipping|ammoready-alternative|gearfire-alternative|coreware-alternative|bigcommerce-alternative)\?[^"]*utm_/);
  ok("built HTML and JSON-LD carry P2 copy, owner links, teardown, and scrub");
}

console.log("test-fx-wave1-p2: ok");
