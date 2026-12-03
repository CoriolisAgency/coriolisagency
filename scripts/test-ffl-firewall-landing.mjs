#!/usr/bin/env node
/**
 * FFLFW-LANDING / FFLF-FIREWALL-V1-S3B-BUY guard: /ffl-firewall is a noindex
 * buy page. Checks Brandy's copy and art, the live Stripe buy buttons, that the
 * early-access lead form is gone, launch noindex + nav order, sitemap/lastmod/
 * IndexNow/vercel exclusions, published terms, and banned words. If dist/
 * exists (after `npm run build`), also checks the built page, sitemap, OG/hero
 * bytes, and header nav order.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { FFLFW_V1_LIVE, FFLFW_ZIP_CURRENT, FFLFW_ZIP_V1, FFLFW_ZIP_V1_SHA256, fflfwZip, fflfwLandingNoindex } from "../src/lib/ffl-firewall-release.mjs";
import { PENDING_COPY } from "../src/lib/ffl-firewall-pending-copy.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const pageRel = "src/pages/ffl-firewall/index.astro";
const termsRel = "src/pages/ffl-firewall/terms.astro";
const page = read(pageRel);
const terms = read(termsRel);

const allowedFree = /(<FflFwName n="Bot Defense" \/> is free\.?|Bot Defense is free\.?|Threat Intelligence is free with Bot Defense|the free features|Free features|is free)/gi;
const withoutApprovedFree = (s) => s.replace(allowedFree, "");

const banned = /Orchid|eState/i;
assert.doesNotMatch(page, banned, `${pageRel} has a banned word`);
assert.ok(page.includes('<span class="svc-tag">CART MONITOR</span>'), "State Compliance badge reads CART MONITOR");
assert.doesNotMatch(terms, banned, `${termsRel} has a banned word`);

// 1. Page: noindex, title, meta, path, buy CTAs, contact, no download/file.
assert.match(page, /^\s*noindex=\{fflfwLandingNoindex\(\)\}\s*$/m, "page noindex follows the FFLFW_V1_LIVE switch");
assert.equal(FFLFW_V1_LIVE, true, "FFLFW_V1_LIVE is on for the 1.0.0 launch");
assert.match(
  page,
  /title="FFL Firewall: state shipping checks and managed security for WooCommerce FFL dealers \| Coriolis"/,
);
// CA-FFLFW-PAGE-COPY-3: the meta description is Paul's subhead, verbatim, with no shield (Paul 10:51 AM ET Nov 24, 2026).
assert.ok(page.includes('description="A managed ecommerce security and compliance service that updates itself in real-time and adapts automatically to emergent threats"'), "meta description equals the subhead");
assert.ok(!/description="[^"]*\$79\/month/.test(page), "old $79/month meta description gone");
assert.match(page, /path="\/ffl-firewall"/);
assert.match(page, /withBase\("contact"\)/);
assert.doesNotMatch(page, /const buyLabel/, "pricing card has no buy label (Paul 12:45 PM ET)");
assert.match(page, /const getLabel = "Get FFL Firewall";/);
assert.match(page, /const contactLabel = "Talk to Coriolis";/);
assert.match(page, /const buyHref = "https:\/\/checkout\.coriolisagency\.com\/b\/6oU7sM3obb7c5phf2o1440s";/);
assert.doesNotMatch(page, /data-buy=/, "no Buy a license button on the pricing card (Paul 12:45 PM ET)");
const pricingSec = page.slice(page.indexOf('data-section="pricing"'), page.indexOf('data-section="faq"'));
assert.doesNotMatch(pricingSec, /Buy a license|buyHref|buyLabel/, "pricing card has no Buy a license");
assert.doesNotMatch(page, /data-file=/);
assert.deepEqual([...page.matchAll(/data-download="(hero|pricing|footer)"/g)].map((m) => m[1]), ["hero", "pricing", "footer"], "Get FFL Firewall buttons open the gate");
assert.match(page, /const download = withBase\(fflfwZip\(\)\);/, "zip slot follows the FFLFW_V1_LIVE switch");
assert.doesNotMatch(page, /github\.com\/CoriolisAgency\/ffl-firewall-releases/, "no GitHub release link");
assert.doesNotMatch(page, /href="[^"]*ffl-filters"/, "no body link to the FFL Filters page (CA-NAV-FFLF)");
assert.doesNotMatch(withoutApprovedFree(page), /free/i, "no unapproved use of free on the page source (FFLFW-FREE-COPY allows the cleared free-feature lines)");
assert.match(page, /import FflFiltersDownloadGate from "\.\.\/\.\.\/components\/FflFiltersDownloadGate\.astro";/);
assert.match(page, /<FflFiltersDownloadGate[\s\S]*?href=\{download\}[\s\S]*?buyHref=\{buyHref\}[\s\S]*?\/>/);
for (const s of ["Download FFL Firewall", "Download", "That email doesn't look valid.", "FFL Firewall download", "Buy a license"]) assert.ok(page.includes(s), `gate string missing: ${s}`);
assert.ok(page.includes("Anyone can download and install FFL Firewall with no purchase needed. You can use the free features, Bot Defense and Threat Intelligence, or pay $79 a month to unlock all features. State Compliance checks carts and Fraud Detection screens orders once you add a license. Enter your company name, website URL, and email, and your download starts."));
assert.ok(page.includes("Your download has started, and you can install FFL Firewall without buying anything. You can use the free features, Bot Defense and Threat Intelligence, or pay $79 a month to unlock all features. Without a license, State Compliance does not check carts and Fraud Detection does not screen orders, so those two leave your orders alone until you add a license key. The built-in demo in WooCommerce > FFL Firewall gives you 10 test runs to see each result first. Buy a license whenever you're ready, and we'll email your key. If you need help, "));
assert.doesNotMatch(page, /FflFirewallLeadGate/);
assert.doesNotMatch(page, /data-early-access/);
assert.doesNotMatch(page, /#early-access/);
assert.match(page, /withBase\("ffl-firewall\/terms"\)/);
assert.ok(page.includes("Read the FFL Firewall terms"));
assert.match(read("src/layouts/BaseLayout.astro"), /noindex && <meta name="robots" content="noindex, nofollow" \/>/);

// OVERWATCH-LEAD: Brandy's v3 landing copy, verbatim (service names render through FflFwName as the plain feature name).
for (const section of ["hero", "services", "activation", "pricing", "faq", "download"]) {
  assert.match(page, new RegExp(`data-section="${section}"`), `missing data-section=${section}`);
}
// CA-FFLFW-H1-PEACE: Paul's H1, verbatim (5:35 AM ET Nov 26, 2026).
assert.ok(page.includes("<h1>State Compliance, Fraud Detection, Bot Defense and Threat Intelligence for FFLs</h1>"), "hero H1 verbatim");
assert.ok(!page.includes("<h1>Fraud Prevention, State Shipping Compliance, and Bot Defense for FFLs</h1>"), "previous H1 gone");
assert.ok(!/fraud prevention/i.test(page), "Fraud Prevention renamed to Fraud Detection on the page source");
assert.ok(/Fraud Detection/.test(page), "Fraud Detection present");
assert.ok(!page.includes("It will screen"), "PICKET card body is present tense (STRINGS-FINAL pair 2)");
assert.ok(!/\bis coming\b|coming and not in the plugin|not in the plugin yet|which is coming/i.test(page), "PICKET is not described as coming on the page source");
assert.ok(!/class="cc soon"|\.cc\.soon/.test(page), "the hero fraud card has no soon (dashed coming) style");
assert.ok(!page.includes("Shipping Compliance, Bot Defense, and Site Hardening for FFLs"), "older H1 gone");
// CA-FFLFW-PAGE-COPY-2: the pricing card carries the same subhead (Paul 10:44 AM ET Nov 24, 2026); the old $79 line is gone.
assert.ok(page.includes('<p class="pos pos-sm">A managed ecommerce security and compliance service that updates itself in real-time and adapts automatically to emergent threats <span class="shield" aria-hidden="true">🛡️</span></p>'), "pricing line verbatim, no trailing period");
assert.ok(!page.includes("delivered as a plugin, that adds new features over time"), "old $79 positioning line gone");
// CA-FFLFW-PAGE-COPY-3: a decorative shield ends both subheads, hidden from screen readers.
assert.equal(page.split('<span class="shield" aria-hidden="true">🛡️</span>').length - 1, 2, "two aria-hidden shields, hero and pricing");
assert.ok(page.includes('<p class="pos">A managed ecommerce security and compliance service that updates itself in real-time and adapts automatically to emergent threats <span class="shield" aria-hidden="true">🛡️</span></p>'), "hero subhead verbatim, no trailing period");
{
  const sub = '<p class="pos">A managed ecommerce security and compliance service that updates itself in real-time and adapts automatically to emergent threats <span class="shield" aria-hidden="true">🛡️</span></p>';
  const after = page.slice(page.indexOf(sub) + sub.length).trimStart();
  assert.ok(after.startsWith('<div class="console" data-console>'), "feature-cards plate sits directly below the hero subheader");
}
const landingBody = page.split(/^---$/m).slice(2).join("---");
assert.ok(!landingBody.includes("ACTIVE DEFENSE"), "landing source body has 0 hits for ACTIVE DEFENSE");
assert.ok(landingBody.includes("Bot Defense"), "landing source names Bot Defense");
assert.ok(landingBody.includes("State Compliance"), "State Compliance card label is State Compliance");
// CA-FFLFW-FEATURE-NAMES: no old proper name anywhere in the landing body.
{
  const left = landingBody;
  assert.ok(!/OVERWATCH|PICKET|DEFENDER|ACTIVE DEFENSE|RECON|Site Hardening|State Law Compliance|Bot &amp; AI Defense/.test(left), "landing body has no old proper name");
}
assert.ok(landingBody.includes("Bot Defense"), "landing source names Bot Defense");
for (const n of ["Bot Defense", "State Compliance", "Fraud Detection"]) assert.ok(page.includes(`<FflFwName n="${n}" />`), `service name ${n}`);
{
  const fwn = read("src/components/FflFwName.astro");
  assert.ok(fwn.includes("<b>FFL</b>&nbsp;Firewall") && !fwn.includes("&nbsp;·&nbsp;"), "name renders the feature name only, no FFL Firewall prefix (QC drop-fflfw-chip)");
  assert.ok(fwn.includes('n.replace(/ /g, "\\u00A0")') && /\.fwn \{ white-space: nowrap; \}/.test(fwn), "service name never wraps");
}
// CA-FFLFW-H1-PEACE follow-up: hero console is State Law Compliance (OVERWATCH), Fraud Detection (PICKET), Bot & AI Defense (DEFENDER).
{
  const plates = page.slice(page.indexOf('<div class="console"'), page.indexOf('data-section="services"'));
  assert.ok(plates.includes('<div class="nm">Fraud Detection</div>'), "card heading Fraud Detection");
  assert.ok(plates.includes('<div class="nm">State Compliance</div>'), "card heading State Compliance");
  assert.ok(plates.includes('<div class="nm">Bot Defense</div>'), "card heading Bot Defense");
  assert.ok(plates.includes('<FflFwName n="Fraud Detection" />'), "Fraud Detection secondary heading");
  assert.ok(plates.includes('<FflFwName n="State Compliance" />'), "State Compliance secondary heading");
  assert.ok(plates.includes('<FflFwName n="Bot Defense" />'), "Bot Defense secondary heading");
  assert.ok(plates.includes('<span class="svc-tag">Transaction Security</span>'), "Fraud Detection badge");
  assert.ok(plates.includes('<span class="svc-tag">CART MONITOR</span>'), "State Compliance badge");
  assert.ok(plates.includes('<span class="svc-tag">Adaptive Protection</span>'), "Bot Defense badge");
  assert.ok(!plates.includes("Coming"), "no Coming badge text on the cards");
  assert.ok(!plates.includes("In the plugin"), "no In the plugin badge text on the cards");
  assert.ok(!plates.includes("COMING"), "no COMING badge text on the cards");
  assert.ok(!plates.includes("IN THE PLUGIN"), "no IN THE PLUGIN badge text on the cards");
  assert.ok(!plates.includes("RECON"), "RECON card gone");
  assert.ok(!plates.includes("ZERO DAY DEFENSE"), "ZERO DAY DEFENSE tag gone");
  assert.ok(/\.cc \.hd \{ display: flex; align-items: center;/.test(page) && /\.cc \.nm \{[^}]*white-space: nowrap;/.test(page), "plate name sits inline and never wraps");
}
// CA-FFLFW-PAGE-TRUTH: services section keeps OVERWATCH then DEFENDER; RECON is gone.
{
  assert.ok(page.indexOf('data-section="services"') < page.indexOf('<h3><FflFwName n="State Compliance" /></h3>') && page.indexOf('<h3><FflFwName n="State Compliance" /></h3>') < page.indexOf('<h3><FflFwName n="Bot Defense" /></h3>'), "services order State Compliance, Bot Defense");
  assert.ok(!page.includes('<h3><FflFwName n="RECON" /></h3>'), "RECON services heading gone");
  assert.equal(page.split('<span class="svc-tag">SHIPPING COMPLIANCE</span>').length - 1, 1, "SHIPPING COMPLIANCE remains on the OVERWATCH services plate only");
  assert.equal(page.split('<span class="svc-tag">BOT MITIGATION</span>').length - 1, 1, "BOT MITIGATION remains on the DEFENDER services plate only");
  assert.ok(!page.includes("ZERO DAY DEFENSE"), "ZERO DAY DEFENSE gone");
  assert.ok(!/>\s*Included bonus\s*</i.test(page), "Included bonus badge renamed");
  assert.ok(/\.svc-tag \{[^}]*color: var\(--color-gold\);/.test(page), "services badges use the brand gold token");
  assert.ok(/\.cc \.svc-tag \{[^}]*color: var\(--color-green-500\);/.test(page), "card badges use the site green token");
  assert.ok(/\.console \{[^}]*margin-bottom: 40px;/.test(page), "space below the feature-card plate uses the existing 40px token");
  assert.ok(/\.fwl p\.hero-lede \{ margin: 0 0 26px; \}/.test(page), "space below the lede uses the existing 26px token");
}
const copyStrings = [
  "checks each cart item's UPC against the shipping ZIP at checkout and removes or flags restricted items.",
  "is bot and scraper mitigation powered by network sensors and automatic updates, and it runs once you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab, switch it on, and your dealer embed script is checking in with Coriolis.",
  " screens checkout orders and holds the risky ones for you to review.",
  "For FFL dealers running WooCommerce. You can install the plugin and use the free features, ",
  "Scores every checkout order against the fraud rules and puts the risky ones on hold with the reasons spelled out, so you approve or mark each one as fraud.",
  "Checks each cart item's UPC against the shipping ZIP at checkout. Restricted items come out of the cart with a note to the shopper, or get flagged for your review.",
  "Monitors, detects, and blocks abusive bots, scrapers, and AI agents on your store with rate limits, header checks, honeypots, and card-testing checks.",
  "Bot and scraper control",
  "What's in the plugin",
  "Shipping checks first, then a security layer",
  "State shipping checks",
  "On both the classic and Blocks checkout, it matches each item's UPC to the shipping ZIP to help you catch items that can't ship there. Those items come out of the cart with a note to the shopper, items that need a permit or age check get a required acknowledgement checkbox, and orders that need a second look get an order note and a Flagged label.",
  "If the check can't run, checkout carries on and the order is flagged for you to review.",
  "It spots bots and scrapers and blocks or throttles them before they reach checkout, using rate limits, user agent and header checks, honeypot form fields that only bots fill in, checkout velocity and card-testing checks, and an optional datacenter IP list.",
  "Each check runs on your own site, where a request it catches is blocked or slowed down. The shared reputation feed adds what other FFL Firewall stores have seen: your store reports the bots its checks catch as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and receives a list of bots those stores have reported. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.</p>",
  "<FflFwName n=\"Bot Defense\" /> is free. It stays off until you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab and switch it on. The plugin then connects your site key to your store and adds the dealer embed script for you, and from then on it keeps watching the traffic to your store. It blocks only while your dealer embed script has checked in with Coriolis in the last 24 hours.",
  "You're still responsible for what you ship, and this is not legal advice.",
  "Switch on <FflFwName n=\"Bot Defense\" />",
  "<FflFwName n=\"Bot Defense\" /> stays off until you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab and switch it on. It stays off when you install the plugin, when you activate it, and when you enter a license.",
  "Open the <FflFwName n=\"Bot Defense\" /> tab",
  "Go to WooCommerce &gt; FFL Firewall and open the <FflFwName n=\"Bot Defense\" /> tab. If you have not yet agreed, <FflFwName n=\"Bot Defense\" /> is marked off, and a prompt explains that it stays off until you agree.",
  "Agree to the data notice and switch it on",
  "On the <FflFwName n=\"Bot Defense\" /> tab, tick the box to agree to the data notice, then switch <FflFwName n=\"Bot Defense\" /> on. If you turn the switch on without ticking the box, you get an error and <FflFwName n=\"Bot Defense\" /> stays off. Once you have agreed, the tab shows the date you agreed, recorded against the current notice version.",
  "After you agree and switch it on",
  "The plugin then connects the site key and adds the dealer embed script for you, and it starts keeping bots and scrapers off your store once that script has checked in within the past day. Your plugin dashboard marks it active while its dealer embed check-in is current. On the <FflFwName n=\"Bot Defense\" /> tab you can then save an IP allow list and trusted proxies, add protected paths, and use a month picker for past monthly counts. Recent activity on that tab shows the 5 most recent times <FflFwName n=\"Bot Defense\" /> blocked, slowed or challenged a request, with a View full log button under the table. You also get a Log screen that keeps events for 30 days, up to 5,000, and the daily traffic view on the Bot Defense tab. Blocked shoppers see a 403 or 429 page.",
  "If you update from a version before 1.0.7, <FflFwName n=\"Bot Defense\" /> is switched off once, and you then follow the same agree step. The 1.0.8 update leaves your <FflFwName n=\"Bot Defense\" /> setting as it is. Your bill doesn't change either way, because Threat Intelligence is free with Bot Defense.",
  "You can install the plugin and use the free features, or pay $79 a month to unlock all features",
  "detects and blocks abusive bots, scrapers, and AI agents",
  "All four protections",
  "<FflFwName n=\"Fraud Detection\" />",
  "Every future feature we add",
  "Billing runs monthly in advance through Stripe Checkout, and you can cancel at any time.",
  "The questions dealers ask about FFL Firewall",
  "What do I get for $79 a month?",
  "stays off until you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab and switch it on, then starts once your dealer embed script checks in.",
  "Without the license, the <FflFwName n=\"State Compliance\" /> test panel, <FflFwName n=\"Bot Defense\" /> and <FflFwName n=\"Threat Intelligence\" /> are the parts that work.",
  "every feature we add later is included at the same price.",
  "<FflFwName n=\"Bot Defense\" /> stays off until you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab and switch it on. Your plugin dashboard marks it active while its dealer embed check-in is current.",
  "The request is blocked or slowed down, whether it was caught by a rate limit, a honeypot form field or one of the other checks. Those checks run on your own site; while your store is in the shared reputation feed, it also reports the bots it catches as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details. Checkout, login, the cart, My Account and wp-admin are never touched by the feed.",
  "It looks at items that carry a UPC when the shopper reaches checkout. Items with no UPC pass through, and when the check can't finish, the order goes through with a Flagged label so you can review it yourself.",
  "Is FFL Firewall legal advice?",
  "No. FFL Firewall is a tool that helps you catch restricted items at checkout, and every shipping decision stays with you and your own counsel.",
  "Put FFL Firewall on your WooCommerce store",
  "This is a Coriolis plugin for FFL dealers who already run WooCommerce. You can install it and use the free features, Bot Defense and Threat Intelligence, or pay $79 a month to unlock all features. If you'd like a hand with your store first, talk to Coriolis.",
  "FFL Firewall helps you protect your store and catch restricted items at checkout. You're still responsible for what you ship, and this is not legal advice.",
  "support@coriolisagency.com",
];
for (const s of copyStrings) assert.ok(page.includes(s), `Brandy v3 copy missing: ${s}`);
// FFLFW-TERMS-DEFAULT-SHARE-LANDING: the feed is default-on for new installs only; the old opt-in line is gone.
assert.doesNotMatch(page, /off by default|separate opt-in|datacenter IP block list/, "old feed and datacenter lines are gone");
// Locks: no vulnerability, compliance or vendor claims (Paul 11:16 AM ET, Chief 12:20 PM ET).
// CA-FFLFW-PAGE-COPY: Paul's own heading, subhead and SHIPPING COMPLIANCE badge (10:32 AM ET Nov 24, 2026) are the only exemptions; the H1 exemption is now Paul's 10:45 AM ET H1.
// CA-FFLFW-PAGE-COPY-2: plus Paul's RECON hero sentence naming Wordfence (10:44 AM ET Nov 24, 2026), verbatim.
// CA-FFLFW-PAGE-COPY-4: plus the RECON card's Wordfence sentence (Karp-cleared 11:17 AM ET Nov 24, 2026), verbatim.
assert.ok(!page.includes("bonus that comes with your plan"), "old RECON bonus paragraph gone");
// CA-FFLFW-PAGE-COPY-5: Brandy's bonus rewrites and image alt, Karp-cleared 11:28 AM ET (Paul 11:20 AM ET Nov 24, 2026); those three Wordfence strings are the only new exemptions.
// CA-FFLFW-TERMS-BEACON-TRUTH: Karp-cleared 8:36 AM ET Nov 25, 2026; H-IDX69 and H-SET18 name gunsearchengine.com, so they are also exempted from the vendor-name lock.
assert.doesNotMatch(page, /bonus/i, "no bonus wording or class left in the /ffl-firewall source");
assert.ok(!page.includes("<p><FflFwName n=\"RECON\" /> is a store hardening report powered by Wordfence"), "What is RECON? answer gone");
assert.ok(page.includes("Pay $79 a month to unlock all features. That includes unlimited <FflFwName n=\"State Compliance\" /> checks and <FflFwName n=\"Fraud Detection\" />, and every feature we add later is included at the same price. You can also install the plugin and use the free features without paying. Threat Intelligence is free with Bot Defense. <FflFwName n=\"Bot Defense\" /> stays off until you agree to the data notice on the <FflFwName n=\"Bot Defense\" /> tab and switch it on, then starts once your dealer embed script checks in. Without the license, the <FflFwName n=\"State Compliance\" /> test panel, <FflFwName n=\"Bot Defense\" /> and <FflFwName n=\"Threat Intelligence\" /> are the parts that work."), "What do I get answer verbatim");
const paulCompliance = (s) => s.split("While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("").split("Each check runs on your own site, where a request it catches is blocked or slowed down. The shared reputation feed adds what other FFL Firewall stores have seen: your store reports the bots its checks catch as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and receives a list of bots those stores have reported. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("").split("The shared reputation feed lets FFL Firewall stores warn each other about bots: your store reports the bots it catches as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and gets back a list of bots other stores have reported. On a new install the feed turns on with Bot Defense. Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. A store that already had FFL Firewall keeps its saved choice, and if it never made one, the feed stays off until you switch it on. You can switch it on or off any time in the Shared reputation feed section. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("").split("Fraud Prevention, State Shipping Compliance, and Bot Defense for FFLs").join("").split("State Compliance").join("").split("State Compliance").join("").split("A managed ecommerce security and compliance service that updates itself in real-time and adapts automatically to emergent threats").join("").split("SHIPPING COMPLIANCE").join("").split("weekly and on-demand reports, powered by Wordfence").join("").split("Shipping checks first, then a security layer and a hardening report powered by Wordfence").join("").split(" is a store hardening report powered by Wordfence, and it runs weekly and on demand. It matches your plugins against the vulnerabilities Wordfence has published, checks your plugins, themes and WordPress core against the current WordPress.org releases and flags configuration gaps.").join("").split(" is powered by Wordfence: every week, and again whenever you press Run scan, it matches your plugins against the vulnerabilities Wordfence has published and compares the versions of your plugins, themes and WordPress core with the current releases on WordPress.org.").join("").split("delivers weekly and on-demand website security reports powered by Wordfence.").join("");
assert.doesNotMatch(paulCompliance(page), /known plugin issues|vulnerab|compliant|compliance|guarantee|GunSearch|\bGSE\b|Wordfence|Patchstack|WPScan/i, "no vulnerability, compliance or vendor claims");
assert.doesNotMatch(withoutApprovedFree(page), /free/i, "no unapproved use of free on the page source");
// RECON is live (Paul 12:42 PM ET): no planned / ships wording anywhere on the page.
assert.doesNotMatch(page, /reputation feed is coming later|isn't part of this version/i, "the shared feed is not described as coming later");
assert.doesNotMatch(page, /Planned|when it ships|planning|isn't built|not built/i, "no planned / ships wording");
// CA-FFLFW-PAGE-TRUTH: removed strings are gone from the page body (frontmatter comments excluded).
{
  const body = page.split(/^---$/m).slice(2).join("---");
  for (const [re, label] of [
    [/RECON/i, "RECON"],
    [/Wordfence/i, "Wordfence"],
    [/hardening/i, "hardening"],
    [/switches on/i, "switches on"],
    [/install notice/i, "install notice"],
  ]) {
    const m = body.match(re);
    assert.equal(m, null, `page body still has ${label}`);
  }
}
assert.doesNotMatch(page, /class="sv plan"|cc dim/, "no planned-tag markup left");

// FFLFW-LANDING-1-0: Brandy placeholders come only from src/lib/ffl-firewall-pending-copy.mjs (checked in 6b; none may remain
// once FFLFW_V1_LIVE flips); no other PENDING marker may appear.
assert.doesNotMatch(page.replace('import { PENDING_COPY as P } from "../../lib/ffl-firewall-pending-copy.mjs";', ""), /PENDING/, "no placeholders left outside the Brandy placeholder list");
assert.ok(page.includes("You're still responsible for what you ship, and this is not legal advice."));
assert.doesNotMatch(page, /California|Colorado|Illinois|Massachusetts|New York|Washington,?\s*D\.?C/i);

// 2. OG image: Brandy's PNG (12:46 PM ET), page-only props, alt verbatim.
const ogRel = "public/og/ffl-firewall-og.png";
const ogBuf = fs.readFileSync(path.join(root, ogRel));
assert.equal(ogBuf.length, 144510, "og image size");
assert.equal(
  crypto.createHash("sha256").update(ogBuf).digest("hex"),
  "226fa3d841dbf406a732dc6744e2853b75beef2aecaee0d85de6de92972308f9",
  "og image sha256",
);
assert.equal(ogBuf.subarray(0, 4).toString("hex"), "89504e47", "png magic");
assert.equal(ogBuf.readUInt32BE(16), 1200, "og image width");
assert.equal(ogBuf.readUInt32BE(20), 630, "og image height");
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    }
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("no JPEG SOF");
}

const ogAbs = "https://www.coriolisagency.com/og/ffl-firewall-og.png";
const ogAlt =
  "FFL Firewall: state shipping checks, fraud detection, and bot and AI defense for WooCommerce in one managed service.";
assert.match(page, /const ogImage = "og\/ffl-firewall-og\.png";/);
assert.match(page, /ogImagePath=\{ogImage\}/);
assert.match(page, /ogImageWidth=\{1200\}/);
assert.match(page, /ogImageHeight=\{630\}/);
assert.match(page, /ogImageAlt=\{ogImageAlt\}/);
assert.ok(page.includes(ogAlt), "page ships Brandy OG alt verbatim");

// 3. Hero art + lockup.
const heroAlt =
  "Stop selling guns and ammo into states and ZIP codes where they can't ship";
const heroFiles = [
  { rel: "public/brand/ffl-firewall/hero/ffl-firewall-hero-desktop-1440x1152.webp", sha: "a679ce800e5695add5f11e1fa4ded012003ab830ae160fc24940351a4cb4da0d", w: 1440, h: 1152, magic: "52494646", kind: "webp" },
  { rel: "public/brand/ffl-firewall/hero/ffl-firewall-hero-desktop-1440x1152.jpg", sha: "5926bff3b0e77cffa36458ab6c9ff9ca60ac0e7dcc27a06dd229006e740c3d22", w: 1440, h: 1152, magic: "ffd8ff", kind: "jpeg" },
  { rel: "public/brand/ffl-firewall/hero/ffl-firewall-hero-mobile-750x1200.webp", sha: "590ae2f6a20bd849dffbca8299d2fbfb7cefdcf732549a041a1ec5f216e04d2f", w: 750, h: 1200, magic: "52494646", kind: "webp" },
  { rel: "public/brand/ffl-firewall/hero/ffl-firewall-hero-mobile-750x1200.jpg", sha: "d2d148f33bb7c180af825734094428dae146c217ea858c827ced8af41bb5b463", w: 750, h: 1200, magic: "ffd8ff", kind: "jpeg" },
];
function webpSize(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") throw new Error("not webp");
  if (buf.toString("ascii", 12, 16) === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (buf.toString("ascii", 12, 16) === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (buf.toString("ascii", 12, 16) === "VP8 ") {
    return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  }
  throw new Error("no webp size");
}
for (const f of heroFiles) {
  const buf = fs.readFileSync(path.join(root, f.rel));
  assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), f.sha, f.rel + " sha256");
  assert.equal(buf.subarray(0, f.magic.length / 2).toString("hex"), f.magic, f.rel + " magic");
  const dim = f.kind === "jpeg" ? jpegSize(buf) : webpSize(buf);
  assert.equal(dim.w, f.w, f.rel + " width");
  assert.equal(dim.h, f.h, f.rel + " height");
}
const lockupDark = fs.readFileSync(path.join(root, "public/brand/ffl-firewall/ffl-firewall-lockup-on-dark.svg"));
assert.equal(
  crypto.createHash("sha256").update(lockupDark).digest("hex"),
  "0ec20cc813d46eb74c9444c42553e87aa25dfe239890e169f813243b025e41dc",
  "lockup-on-dark sha256",
);
assert.ok(fs.existsSync(path.join(root, "public/brand/ffl-firewall/ffl-firewall-lockup-on-light.svg")));
assert.ok(fs.existsSync(path.join(root, "public/brand/ffl-firewall/icon/ffl-firewall-icon.svg")));
assert.ok(fs.existsSync(path.join(root, "public/brand/ffl-firewall/icon/ffl-firewall-icon-512.png")));
assert.ok(fs.existsSync(path.join(root, "public/brand/ffl-firewall/icon/ffl-firewall-icon-small.svg")));
assert.ok(fs.existsSync(path.join(root, "public/brand/ffl-firewall/icon/ffl-firewall-icon-32.png")));
assert.match(page, /width="278"/);
assert.match(page, /height="80"/);
assert.match(page, /withBase\("brand\/ffl-firewall\/ffl-firewall-lockup-on-dark\.svg"\)/);
assert.doesNotMatch(page, /<picture>/, "S5F: hero picture replaced by the three-service panel");

// CA-FFLFW-FFL-LAW-BADGE: white Endorsed By badge, unaltered, next to the lockup.
const endorseBadgeRel = "public/brand/ffl-firewall/ffl-law-endorsed-by-badge-white.png";
const endorseBadgeSha = "7005df2ee397a79073cfdc84ff5e3c2ddfec87c293f4c3d248bbfede9f02bc7c";
const endorseBadge = fs.readFileSync(path.join(root, endorseBadgeRel));
assert.equal(crypto.createHash("sha256").update(endorseBadge).digest("hex"), endorseBadgeSha, "endorse badge sha256 (unaltered white PNG)");
assert.equal(endorseBadge.readUInt32BE(16), 1600, "endorse badge width");
assert.equal(endorseBadge.readUInt32BE(20), 535, "endorse badge height");
assert.match(page, /const endorseLogo = withBase\("brand\/ffl-firewall\/ffl-law-endorsed-by-badge-white\.png"\);/);
assert.match(page, /\.endorse img \{[\s\S]*?height: 72px;/, "FFL Law logo is 1.2x the prior 60px rendered height");
assert.doesNotMatch(page, /\.endorse img \{[\s\S]*?height: 60px;/, "prior 60px FFL Law logo height is gone");
assert.match(page, /class="hero-marks"/);
assert.match(page, /<a class="endorse" href="https:\/\/ffllaw\.com" target="_blank" rel="noopener noreferrer">/);
assert.match(page, /alt="Endorsed by FFL Law"/);
assert.equal((page.match(/Endorsed by FFL Law/g) || []).length, 1, "alt is the only 'Endorsed by FFL Law' string; no second visible label");
assert.doesNotMatch(page, />Endorsed by</);

// 4. Terms page: Brandy's final terms verbatim, published, not noindex.
assert.match(terms, /path="\/ffl-firewall\/terms"/);
assert.doesNotMatch(terms, /^\s*noindex\s*$/m, "terms page must not pass noindex");
assert.ok(terms.includes("FFL Firewall terms"));
assert.ok(terms.includes("Effective the day FFL Firewall billing launches."));
assert.ok(terms.includes("Who provides FFL Firewall"));
assert.ok(terms.includes("FFL Firewall is a managed security service for FFL dealers, provided by Coriolis, LLC and delivered as a WooCommerce plugin. It includes three services: State Compliance, Fraud Detection and Bot Defense. If you have a question about these terms or about the plugin, write to Coriolis support at support@coriolisagency.com."));
assert.ok(terms.includes("a managed security service for FFL dealers, provided by Coriolis, LLC and delivered as a WooCommerce plugin. It includes three services:"), "terms carry the locked positioning");
assert.doesNotMatch(terms, /checkout plugin/i, "terms do not call it a checkout plugin");
assert.doesNotMatch(terms.split("State Compliance").join(""), /forever|compliance|compliant/i, "terms positioning has no forever/compliance (the State Compliance name is the only allowed hit)");
assert.ok(terms.includes("You can install the plugin and use the free features, Bot Defense and Threat Intelligence, or pay $79 a month to unlock all features. Your first month is charged the day you sign up, with no trial period."));
assert.ok(terms.includes("and then State Compliance and Fraud Detection stop, so carts go through checkout without the product check from that point on. We don't refund partial months."));
assert.ok(terms.includes("When the dealer turns on Bot Defense and agrees, a free site key is created automatically with the dealer's email, with no payment, and that request sends the same data as a paid site key request."));
assert.ok(terms.includes("If you paid no fees in that period, the cap is $0."));
assert.ok(terms.includes("we'll email you at the address on your key at least 30 days before the change takes effect, and we'll post a notice in the plugin."));

// FFLFW-CRAWLER-GRACE: Brandy's grace sentence (Karp, 2026-11-23 12:18 PM ET), before the cancel sentence, which stays.
assert.ok(terms.includes("You're charged monthly in advance, by card, through Stripe Checkout. If a monthly payment fails, the checks keep running for 7 days from the day it failed; if it's still unpaid after that, they stop until you pay, and they start again once you do. You can cancel at any time; when you do, the checks keep running until the end of the month you've already paid for"));
assert.ok(!page.includes("never blocked from your pages"), "the old crawler line is retired (FFLFW-CRAWLER-GRACE)");
assert.doesNotMatch(terms, /no free trial/, "the no-trial line never says free (FFLFW-TERMS-DEFAULT-SHARE)");
assert.ok(terms.includes("These terms are governed by the laws of the State of South Carolina, and any dispute will be heard in Greenville County, South Carolina."));
assert.match(read("public/robots.txt"), /^Allow: \/ffl-firewall\/terms$/m);

// 4b. FFLF-FIREWALL-V1-S6-REPUTATION-FEED (S6E): Brandy's shared reputation feed terms lines, verbatim,
// in their own section right after "What the plugin sends to Coriolis", whose last line stays as it is.
{
  const feedParas = [
      "Stores that install FFL Firewall from now on are in the shared reputation feed by default while Bot Defense is switched on; stores that already had FFL Firewall installed keep the feed setting they had, and if you never made a choice, the feed stays off until you switch it on. Either way, you can switch the feed on or off at any time. One switch covers both directions, so being in the feed means your store reports the bots its checks catch and receives a list of bots that other FFL Firewall stores have reported. The feed only works while Bot Defense is on. Stores that use Bot Defense without a paid license can be in the feed too. The feed sets limits on how much a store can send and receive, and it gives less weight to a report from one store until other stores report the same thing.",
      "While your store is in the feed, the plugin sends Coriolis, LLC signals about the bots your store catches. The signals are hashes of the IP addresses and IPv6 networks the bots came from and, when a request fails the user agent check, of the bot's user agent, all made with one salt shared by every FFL Firewall store, plus the type of pattern caught, such as a honeypot form field or a run of failed payments. The plugin's feed reports carry no raw IP addresses, because the plugin hashes them before anything is sent. Rate-limit hits stay on your store too and are never sent to the feed. Each signal shared on the blocklist is a hash, not a shopper's identity, and the plugin sends no names, emails, addresses, orders, cart contents or payment details to the feed.",
      "Coriolis, LLC uses feed signals to build the shared list. Your store's reports are deleted 30 days after each one was last seen, a record on the shared list is kept about 37 days and a reviewed record 180 days; deletion runs only when new reports come in, so records can stay longer when reports are quiet. To leave the feed, untick &quot;Join the shared reputation feed&quot; in the Shared reputation feed section of the Bot Defense tab and click &quot;Save feed setting&quot;; once the feed is off, your store stops sending signals and stops using the shared list.",
      "If the feed stops a real visitor on your store, you can mark that visitor as Not a bot from the plugin. The visitor is unblocked on your store right away, and Coriolis reviews whether to take them off the network list. Coriolis decides the result of each review and doesn't commit to a particular result or a time for it."
  ];
  const sends = terms.indexOf("What the plugin sends to Coriolis</h2>");
  const head = terms.indexOf(">The shared reputation feed</h2>");
  const next = terms.indexOf("When the check can't run</h2>");
  assert.ok(sends !== -1 && head > sends && next > head, "feed section sits after What the plugin sends to Coriolis");
  assert.ok(terms.includes("It never sends the shopper's name.</p>"), "the sends section's original last line is unchanged");
  // FFLFW-TERMS-DEFAULT-SHARE: T0 sits right after it, still inside the sends section.
  const t0 = terms.indexOf("<p class=\"mt-2\">" + "When Bot Defense is on, the dealer embed script loads from gunsearchengine.com, which is operated by Coriolis, LLC. Each visitor's browser connects to gunsearchengine.com directly, so it receives the visitor's IP address, and the script sends the full address of each page viewed, including any query string, the page title, the page that first referred the visitor, campaign tags and ad click identifiers, and the name, brand, SKU and GTIN of products on the page. gunsearchengine.com keeps this in a visitor record without hashing it: the page paths, search terms and titles, the full address of product pages, the referring site and path, campaign tags and ad click identifiers, the products viewed, an order number when one appears in a page address, any email address the shopper enters in the dealer search, such as to get results by email, set a watch or sign in, the browser, operating system, language and time zone, the device type and whether it has a touch screen, whether the visitor interacted with the page and the longest time they spent on a page, the approximate city, and other technical signals about the browser and the visit. Visitor records, including that email address, are kept with no set deletion period. A shopper's details go only to the store they contacted and are never sold or shared with third parties. gunsearchengine.com also keeps hashes of the IP address, network and browser fingerprint, made with a salt specific to your store, and an unsalted hash of the user agent; it does not keep the raw IP address or the full user agent. The shared reputation feed section below covers what your store reports to the feed." + "</p>");
  assert.ok(t0 > sends && t0 < head && t0 > terms.indexOf("It never sends the shopper's name.</p>"), "T0 verbatim at the end of What the plugin sends to Coriolis");
  let at = head;
  for (const p of feedParas) {
    const i = terms.indexOf("<p class=\"mt-2\">" + p + "</p>", at);
    assert.ok(i > at && i < next, "feed terms paragraph verbatim and in order: " + p.slice(0, 40));
    at = i;
  }
  assert.doesNotMatch(terms.slice(head, next), /anonymi[sz]ed/i, "feed terms never say anonymized");
  assert.doesNotMatch(terms, /anonymized, aggregate|Raw IP addresses stay|only for the shared list|deleted after 30 days/, "CA-FFLFW-PRIVACY-COPY-TRUTH: the refuted privacy claims are gone from the terms");
}

// 5. Nav: no FFL Firewall in the header; FFL Plugins left the header (CA-HEADER-NAV-CTA, Paul 5:50 PM ET).
const navRel = "src/lib/nav.ts";
const nav = read(navRel);
assert.doesNotMatch(nav, /ffl-firewall/i, "FFL Firewall is hidden from the header nav (Paul 11:22 AM ET)");
assert.doesNotMatch(nav, /FFL Plugins|FFL Filters|ffl-filters/, "header nav has no FFL Plugins or FFL Filters item");
{
  assert.match(nav, /label:\s*"FFL Dropshipping",\s*children:\s*\[[\s\S]*?href:\s*"firearms-dropshipping",\s*label:\s*"FFL Dropshipping"[\s\S]*?href:\s*"ffl-cockpit",\s*label:\s*"FFL Cockpit"/, "FFL Dropshipping dropdown keeps firearms-dropshipping and includes FFL Cockpit");
  const drop = nav.indexOf('{ href: "firearms-dropshipping", label: "FFL Dropshipping" }');
  const cockpitAt = nav.indexOf('{ href: "ffl-cockpit", label: "FFL Cockpit" }');
  const pos = nav.indexOf('href: "gun-store-pos"');
  assert.ok(drop !== -1 && cockpitAt !== -1 && pos !== -1, "header nav missing Dropshipping, FFL Cockpit, or POS");
  assert.ok(drop < cockpitAt && cockpitAt < pos, "nav order should be FFL Dropshipping dropdown (with FFL Cockpit), Gun Store POS");
}

// 6. Sitemap + lastmod + robots + vercel + IndexNow.
const cfg = read("astro.config.mjs");
assert.ok(cfg.includes("!/^\\/ffl-firewall\\/.+$/.test(new URL(page).pathname)"), "sitemap filter excludes /ffl-firewall/*");
assert.ok(cfg.includes("!(fflfwLandingNoindex() && /^\\/ffl-firewall\\/?$/.test(new URL(page).pathname))"), "sitemap filter excludes /ffl-firewall while noindex");
const lastmodSrc = read("scripts/gen-lastmod.mjs");
assert.ok(lastmodSrc.includes('...(fflfwLandingNoindex() ? ["/ffl-firewall"] : []),'), "lastmod skips /ffl-firewall while noindex");
assert.match(lastmodSrc, /"\/ffl-firewall\/terms",/);
assert.match(lastmodSrc, /"\/ffl-firewall\/setup",/);
if (fflfwLandingNoindex()) assert.equal(JSON.parse(read("lastmod.json"))["/ffl-firewall"], undefined, "not in lastmod.json");
assert.equal(JSON.parse(read("lastmod.json"))["/ffl-firewall/setup"], undefined, "setup guide not in lastmod.json");
// FFLFW-LANDING-1-0: the two static companions of FFLFW_V1_LIVE must agree with it.
assert.equal(/^Disallow: \/ffl-firewall$/m.test(read("public/robots.txt")), fflfwLandingNoindex(), "robots.txt Disallow: /ffl-firewall matches FFLFW_V1_LIVE");

const vercel = JSON.parse(read("vercel.json"));
const hdr = (src) => Object.fromEntries((vercel.headers.find((h) => h.source === src)?.headers ?? []).map((h) => [h.key, h.value]));
assert.equal(hdr("/ffl-firewall")["X-Robots-Tag"], fflfwLandingNoindex() ? "noindex, nofollow" : undefined, "vercel.json /ffl-firewall X-Robots-Tag matches FFLFW_V1_LIVE");

for (const u of [...(fflfwLandingNoindex() ? ["https://www.coriolisagency.com/ffl-firewall", "https://www.coriolisagency.com/ffl-firewall/"] : []), "https://www.coriolisagency.com/ffl-firewall/setup"]) {
  let code = 0;
  try {
    execFileSync(process.execPath, [path.join(root, "scripts/indexnow-submit.mjs"), u], { stdio: "pipe", env: { ...process.env, INDEXNOW_KEY: "test-key-not-used" } });
  } catch (e) {
    code = e.status;
  }
  assert.equal(code, 2, `indexnow refuses ${u}`);
}

// 6b. FFLFW-LANDING-1-0: launch switch, setup guide and Brandy placeholders.
assert.equal(FFLFW_ZIP_CURRENT, "downloads/ffl-firewall-0.1.3.zip", "current zip is 0.1.3 until the swap");
assert.equal(FFLFW_ZIP_V1, "downloads/ffl-firewall-1.0.13.zip");
assert.ok(fs.existsSync(path.join(root, "public", FFLFW_ZIP_CURRENT)), "current zip ships");
if (FFLFW_V1_LIVE) {
  const v1 = path.join(root, "public", FFLFW_ZIP_V1);
  assert.ok(fs.existsSync(v1), "FFLFW_V1_LIVE needs public/downloads/ffl-firewall-1.0.13.zip");
  assert.match(FFLFW_ZIP_V1_SHA256, /^[a-f0-9]{64}$/, "FFLFW_V1_LIVE needs FFLFW_ZIP_V1_SHA256");
  assert.equal(crypto.createHash("sha256").update(fs.readFileSync(v1)).digest("hex"), FFLFW_ZIP_V1_SHA256, "1.0.13 zip sha256");
  assert.equal(Object.keys(PENDING_COPY).length, 0, "no placeholders may remain at launch");
}
const setupRel = "src/pages/ffl-firewall/setup.astro";
const setupSrc = read(setupRel);
assert.match(setupSrc, /^\s*noindex\s*$/m, "setup guide is noindex");
assert.match(setupSrc, /path="\/ffl-firewall\/setup"/);
assert.doesNotMatch(setupSrc, banned, `${setupRel} has a banned word`);
assert.match(page, /<a href=\{setup\} class="lnk" data-setup-link>/, "landing links the setup guide");
// Every placeholder used is defined, every one defined is used, and each is listed for Brandy in the doc.
const used = new Set([...(page + setupSrc).matchAll(/P\.([A-Z0-9_]+)/g)].map((m) => m[1]));
const defined = Object.keys(PENDING_COPY);
for (const k of used) assert.ok(defined.includes(k), `placeholder ${k} is not defined`);
for (const k of defined) {
  assert.ok(used.has(k), `placeholder ${k} is defined but unused`);
  assert.equal(PENDING_COPY[k], `[[${k}]]`, `placeholder ${k} renders as its name`);
}
const doc = read("docs/ffl-firewall-landing-1-0.md");
for (const k of defined) assert.ok(doc.includes("`" + k + "`"), `docs/ffl-firewall-landing-1-0.md lists ${k}`);
// Facts the 1.0.0 copy must not get ahead of. FFLFW-CRAWLER-GRACE merged (ffl-firewall #42), so the SEO-crawler line is allowed; the past-due grace lives on the terms page only.
for (const [rel, src] of [[pageRel, page], [setupRel, setupSrc]]) {
  const aheadSrc = src.split("While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("").split("Each check runs on your own site, where a request it catches is blocked or slowed down. The shared reputation feed adds what other FFL Firewall stores have seen: your store reports the bots its checks catch as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and receives a list of bots those stores have reported. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("").split("The shared reputation feed lets FFL Firewall stores warn each other about bots: your store reports the bots it catches as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and gets back a list of bots other stores have reported. On a new install the feed turns on with Bot Defense. Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. A store that already had FFL Firewall keeps its saved choice, and if it never made one, the feed stays off until you switch it on. You can switch it on or off any time in the Shared reputation feed section. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join("");
  assert.doesNotMatch(aheadSrc, /7-day|seven-day|grace period|GunSearch|\bGSE\b/i, `${rel} gets ahead of what shipped`);
}
if (defined.length) console.log(`test-ffl-firewall-landing: ${defined.length} Brandy placeholders remain (not launch-ready)`);

// FFLFW-LANDING-1-0: Brandy's FINAL strings (Karp-cleared 11:58 AM ET Nov 23, 2026), verbatim. Service names on
// /ffl-firewall render through FflFwName (nbsp in the built page; compared with spaces).
const FINAL_LANDING = {
  "FFLFW_L10_AD_SERVICE_ON": "Bot Defense is free. It stays off until you agree to the data notice on the Bot Defense tab and switch it on. The plugin then connects your site key to your store and adds the dealer embed script for you, and from then on it keeps watching the traffic to your store. It blocks only while your dealer embed script has checked in with Coriolis in the last 24 hours.",
  "FFLFW_L10_ACTIVATION_INTRO": "Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. It stays off when you install the plugin, when you activate it, and when you enter a license.",
  "FFLFW_L10_STEP2_TITLE": "Agree to the data notice and switch it on",
  "FFLFW_L10_STEP2_BODY": "On the Bot Defense tab, tick the box to agree to the data notice, then switch Bot Defense on. If you turn the switch on without ticking the box, you get an error and Bot Defense stays off. Once you have agreed, the tab shows the date you agreed, recorded against the current notice version.",
  "FFLFW_L10_FAQ_AD_OFF_LEAD": "Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. Your plugin dashboard marks it active while its dealer embed check-in is current.",
  "FFLFW_L10_SETUP_LINK": "Read the setup guide"
};
const FINAL_SETUP = {
  "FFLFW_SETUP_META_TITLE": "FFL Firewall setup guide | Coriolis Agency",
  "FFLFW_SETUP_META_DESCRIPTION": "How to install FFL Firewall on a WooCommerce gun store, add your license and switch on each service, step by step.",
  "FFLFW_SETUP_EYEBROW": "FFL Firewall 1.0.13", // FFLFW-RELEASE-SIGNING: the CA setup page points at 1.0.13
  "FFLFW_SETUP_H1": "Set up FFL Firewall on your WooCommerce store",
  "FFLFW_SETUP_INTRO": "This guide is for FFL dealers who sell on WooCommerce. Setup is five short steps in your WordPress dashboard: install the plugin, add your license, then switch on each service and choose your settings.",
  "FFLFW_SETUP_S1_TITLE": "Install the plugin",
  "FFLFW_SETUP_S1_BODY": "Download the FFL Firewall zip from the FFL Firewall page, then in WordPress go to Plugins > Add New > Upload Plugin, choose the zip, install it and click Activate. Until you add a license the plugin doesn't check real carts, but the built-in demo lets you run 10 test checks on a UPC and zip so you can see how it works. Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on.",
  "FFLFW_SETUP_S2_TITLE": "Add your license",
  "FFLFW_SETUP_S2_BODY": "You can install the plugin and use the free features, or pay $79 a month to unlock all features. A paid license includes unlimited State Compliance checks. Threat Intelligence is free with Bot Defense, and neither needs a license. After you buy, your license key arrives by email; in WordPress, go to WooCommerce > FFL Firewall, open the License tab, paste the key and click Check key.",
  "FFLFW_SETUP_S3_TITLE": "Switch on State Compliance",
  "FFLFW_SETUP_S3_BODY": "On the State Compliance tab, switch the check on and choose your roster setting, which starts as allow and flag. From then on every order is checked at checkout, on both the classic checkout and the WooCommerce Blocks checkout, and the results show up in the cart and on the order.",
  "FFLFW_SETUP_S4_TITLE": "Switch on Bot Defense",
  "FFLFW_SETUP_S4_BODY": "Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. When you do, a free site key is created automatically with your email, with no payment. The plugin then connects that key to this store and adds the dealer embed script, so you don't have to copy anything (a site key you paste in yourself still works and takes priority). Click Check for script to confirm it's on your pages; the dashboard shows the service as active once the dealer embed script has been seen in the last 24 hours.",
  "FFLFW_SETUP_S5_TITLE": "Choose your shared reputation feed setting",
  "FFLFW_SETUP_S5_BODY": "The shared reputation feed lets FFL Firewall stores warn each other about bots: your store reports the bots it catches as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and gets back a list of bots other stores have reported. On a new install the feed turns on with Bot Defense. Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. A store that already had FFL Firewall keeps its saved choice, and if it never made one, the feed stays off until you switch it on. You can switch it on or off any time in the Shared reputation feed section. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.",
  "FFLFW_SETUP_UPDATES_TITLE": "Keep it up to date",
  "FFLFW_SETUP_UPDATES_BODY": "New FFL Firewall versions show up on the WordPress Plugins screen like any other plugin update, so you can update with one click.",
  "FFLFW_SETUP_HELP_TITLE": "Help with setup",
  "FFLFW_SETUP_HELP_BODY": "If a step doesn't look the way this guide describes, or you'd like us to walk through setup with you, email support@coriolisagency.com and a person on our team will get back to you.",
  "FFLFW_SETUP_BACK_LINK": "Back to FFL Firewall"
};
assert.equal(Object.keys(FINAL_LANDING).length + Object.keys(FINAL_SETUP).length, 26, "all 26 cleared strings are tracked");
assert.equal(defined.length, 0, "no Brandy placeholders remain");
for (const [k, v] of Object.entries(FINAL_SETUP)) assert.ok(setupSrc.includes(JSON.stringify(v)) || setupSrc.includes(v), `setup guide ships ${k} verbatim`);
assert.match(FINAL_SETUP.FFLFW_SETUP_S3_BODY, /which starts as allow and flag/, "S3 keeps the roster default (Defaults.php: roster_rule => ROSTER_FLAG)");

// 7. package.json test:ci includes this script.
assert.match(read("package.json"), /scripts\/test-ffl-firewall-landing\.mjs/);

// 8. Built output, when present.
// CA-FFLFW-NETWORK-MAP: the cleared network map sits in its own section directly below the hero. Visual
// only (no text, caption, image, script or JS), the aria-label is the row's exact string, motion honors
// prefers-reduced-motion, and the ported block is pinned by sha256 so it can only change on purpose.
{
  const mapRel = "src/components/FflFwNetworkMap.astro";
  const comp = read(mapRel);
  const mapBody = comp.slice(comp.indexOf("\n---\n", 4) + 5);
  assert.equal(crypto.createHash("sha256").update(mapBody).digest("hex"), "182cd68d6ef272d17fca5970d4bd50eeb33e2459c6661f30b36a9fec3f52a3a9", "network map block matches the cleared port");
  assert.ok(comp.includes('aria-label="Illustration of FFL Firewall stores connected across the US"'), "map aria-label exact");
  assert.ok(comp.includes('<svg viewBox="4 -16 970 630" aria-hidden="true" focusable="false"'), "map svg is aria-hidden");
  assert.ok(/@media \(prefers-reduced-motion:reduce\)\{\s*\.fflfw-netmap \*\{animation:none!important\}/.test(mapBody), "map honors prefers-reduced-motion");
  for (const bad of ["<img", "<script", "<text", "<title", "<desc", "<foreignObject", "<image", "<animate", "filter="]) assert.ok(!mapBody.includes(bad), "map has no " + bad);
  assert.ok(!/<figcaption/.test(mapBody), "map has no caption");
  assert.ok(page.includes('import FflFwNetworkMap from "../../components/FflFwNetworkMap.astro";'), "page imports the map");
  const heroAt = page.indexOf('data-section="hero"');
  const mapAt = page.indexOf('<FflFwNetworkMap />');
  const svcAt = page.indexOf('data-section="services"');
  assert.ok(heroAt > 0 && heroAt < mapAt && mapAt < svcAt, "map is directly below the hero, above What's in the plugin");
  assert.match(page, /<section class="fwl-sec" data-section="network-map"><div class="col"><FflFwNetworkMap \/><\/div><\/section>/, "map sits inside .col in its own section");
  assert.equal(page.split("<FflFwNetworkMap />").length - 1, 1, "map is placed once");
  console.log("  ok  CA-FFLFW-NETWORK-MAP: map block pinned, aria-label exact, reduced motion, no text or media");
}
const dist = path.join(root, "dist");
// Built HTML as the source writes it: drop Astro's scoped-style attribute (data-astro-cid-*) and decode the escaped apostrophe (&#39;).
const readBuilt = (...p) => fs.readFileSync(path.join(...p), "utf8").replace(/ data-astro-cid-[a-z0-9]+(?:="[^"]*")?/g, "").replace(/&#(?:39|x27);/g, "'");
if (fs.existsSync(dist)) {
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  assert.ok(maps.length > 0, "built sitemap present");
  for (const m of maps) {
    const xml = fs.readFileSync(path.join(dist, m), "utf8");
    if (fflfwLandingNoindex()) assert.doesNotMatch(xml, /\/ffl-firewall</, `${m} lists /ffl-firewall`);
    assert.doesNotMatch(xml, /\/ffl-firewall\/setup</, `${m} lists /ffl-firewall/setup`);
  }
  // FFLFW-LANDING-1-0: setup guide built, noindex, no vendor names.
  const setupHtml = readBuilt(dist, "ffl-firewall", "setup", "index.html");
  assert.match(setupHtml, /<meta name="robots" content="noindex, nofollow"/);
  const setupBody = setupHtml.slice(setupHtml.indexOf("data-fflfw-setup"), setupHtml.indexOf("</article>", setupHtml.indexOf("data-fflfw-setup")));
  assert.ok(setupBody.length > 0, "setup guide body found");
  assert.doesNotMatch(setupBody.split("The shared reputation feed lets FFL Firewall stores warn each other about bots: your store reports the bots it catches as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and gets back a list of bots other stores have reported. On a new install the feed turns on with Bot Defense. Bot Defense stays off until you agree to the data notice on the Bot Defense tab and switch it on. A store that already had FFL Firewall keeps its saved choice, and if it never made one, the feed stays off until you switch it on. You can switch it on or off any time in the Shared reputation feed section. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps.").join(""), /GunSearch|\bGSE\b|Orchid|eState/i, "setup guide body names no vendor (site chrome excluded)");
  assert.equal((readBuilt(dist, "ffl-firewall", "index.html").match(/data-setup-link/g) ?? []).length, 1, "landing links the setup guide once");
  const html = readBuilt(dist, "ffl-firewall", "index.html");
  if (fflfwLandingNoindex()) assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  else assert.doesNotMatch(html, /<meta name="robots"/);
  assert.match(html, /<title>FFL Firewall: state shipping checks and managed security for WooCommerce FFL dealers \| Coriolis<\/title>/);
  // Download gate (FFL Filters component, reworded) mounted once, hidden until a download button opens it.
  assert.equal((html.match(/<div[^>]*\sdata-fflf-dl-gate[\s>=]/g) ?? []).length, 1);
  assert.equal((html.match(/data-download="(hero|pricing|footer)"/g) ?? []).length, 3);
  assert.ok(html.includes(`data-file="/${fflfwZip()}"`), "gate serves the zip FFLFW_V1_LIVE picks");
  assert.doesNotMatch(html, /data-fflfw-ea-gate/);
  assert.doesNotMatch(html, /data-early-access/);
  assert.doesNotMatch(withoutApprovedFree(html.replace(/<aside[^>]*data-promo-bar[\s\S]*?<\/aside>/, "")), /free/i, "no unapproved use of free on the built /ffl-firewall page (promo bar exempt; FFLFW-FREE-COPY allows the cleared free-feature lines)");
  assert.doesNotMatch(html, /github\.com\/CoriolisAgency\/ffl-firewall/);
  // The zip ships with the site, byte for byte (sha256 of ffl-firewall 0.1.3).
  const fwZip = fs.readFileSync(path.join(dist, "downloads", "ffl-firewall-0.1.3.zip"));
  assert.equal(crypto.createHash("sha256").update(fwZip).digest("hex"), "2bbd483906a76b660fe47ef1dc10712ddb8198b9cf926b59c6701c42a9641358", "ffl-firewall-0.1.3.zip sha256");
  assert.equal((html.match(/data-buy="pricing"/g) ?? []).length, 0, "no Buy a license button on the built pricing card");
  const builtPricing = html.slice(html.indexOf('data-section="pricing"'), html.indexOf('data-section="faq"'));
  assert.doesNotMatch(builtPricing, /Buy a license/, "built pricing card has no Buy a license");
  assert.doesNotMatch(html, /Planned|when it ships/, "built page has no Planned / when it ships");
  assert.match(html, /Shipping checks first, then a security layer/);
  assert.doesNotMatch(html, /weekly and on-demand reports|hardening report powered by Wordfence/);
  // CA-POPUP-FFL-FILTERS: after PLATES-INLINE (#225) the only "FFL Firewall · NAME" on the built page was the Firewall pop-up,
  // which is now unmounted (the FFL Filters pop-up is the active one and is suppressed here). Any that remain must use nbsp (next line).
  assert.doesNotMatch(html, /ACTIVE DEFENSE/, "built page has 0 hits for ACTIVE DEFENSE");
    assert.match(html, /Bot Defense/, "built page names Bot Defense");
    assert.match(html, /State Compliance/, "built page names State Compliance");
    assert.match(html, /<h1>State Compliance, Fraud Detection, Bot Defense and Threat Intelligence for FFLs<\/h1>/, "built H1 verbatim");
    assert.match(html, /Transaction Security/, "built Fraud Detection badge");
    assert.match(html, /<span class="svc-tag">CART MONITOR<\/span>/, "built State Compliance badge");
    assert.match(html, /Adaptive Protection/, "built Bot Defense badge");
    assert.doesNotMatch(html, /fraud prevention/i, "built page has 0 Fraud Prevention");
    assert.match(html, /Fraud Detection/, "built page says Fraud Detection");
    assert.doesNotMatch(html, /\bis coming\b|coming and not in the plugin|not in the plugin yet/i, "built page has no coming wording for PICKET");
    assert.doesNotMatch(html, /It will screen/, "built page has no future-tense PICKET card body");
    assert.doesNotMatch(html, /Monitors, detects, and blocks abusive automated traffic/, "built page has no DEFENDER rev 3 card body");
    assert.match(html, /Monitors, detects, and blocks abusive bots, scrapers, and AI agents on your store with rate limits, header checks, honeypots, and card-testing checks\./, "built page has the Bot Defense rev 5 card body");
    assert.match(html, /<span class="fwn"[^>]*>Bot\u00A0Defense<\/span> detects and blocks abusive bots, scrapers, and AI agents<\/p>/, "built page has the Bot Defense rev 3 pricing line (rendered as a paragraph)");
    assert.doesNotMatch(html, /Keep it on at first open, with an active license/, "built page has no DEFENDER rev 2 card body");
    assert.doesNotMatch(html, /bot and scraper control that runs while/, "built page has no old DEFENDER pricing bullet");
    assert.doesNotMatch(html, /Runs once you keep it on at first open/, "built page has no old 34-word DEFENDER body");
    assert.match(html, /Bot Defense/, "built card title Bot Defense");
    assert.doesNotMatch(html, /<span class="svc-tag">Coming<\/span>/, "built page has no Coming badge");
    assert.doesNotMatch(html, /In the plugin/, "built page has no In the plugin badge text");
    assert.doesNotMatch(html, /IN THE PLUGIN/, "built page has no IN THE PLUGIN badge text");
    assert.match(html, /class="hero-lede"/, "built lede has spacing class");

  // The one approved compliance sentence keeps a plain-space "FFL Firewall · DEFENDER" (see paulCompliance above); drop only that opener.
  const plainSpaceExempt = "While Bot Defense is on, the dealer embed script also sends";
  assert.equal(html.split(plainSpaceExempt).length - 1, 1, "the compliance sentence is on the built page once");
  assert.doesNotMatch(html.split(plainSpaceExempt).join(""), /FFL Firewall · (DEFENDER|OVERWATCH|RECON|PICKET)/, "no plain-space service name on the built page");
  assert.match(html, /https:\/\/checkout\.coriolisagency\.com\/b\/6oU7sM3obb7c5phf2o1440s/);
  assert.match(html, />Buy a license</);
  assert.match(html, />Get FFL Firewall</);
  const mainStart = html.indexOf('class="fwl');
  const mainEnd = html.indexOf("data-fflf-dl-gate", mainStart);
  assert.ok(mainStart !== -1 && mainEnd > mainStart, "landing body found");
  const text = html.slice(mainStart, mainEnd).replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&#39;|&#x27;/g, "'").replace(/\s+/g, " ");
  for (const n of ["Bot Defense", "State Compliance", "Fraud Detection"]) assert.ok(text.includes(n), `built page names ${n}`);
  for (const [k, v] of Object.entries(FINAL_LANDING)) assert.ok(text.includes(v), `built /ffl-firewall ships ${k} verbatim`);
  const setupText = setupBody.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&#39;|&#x27;/g, "'").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  for (const [k, v] of Object.entries(FINAL_SETUP)) {
    if (k === "FFLFW_SETUP_META_TITLE") assert.ok(setupHtml.includes(`<title>${v.replace(/&/g, "&amp;")}</title>`), "setup title verbatim");
    else if (k === "FFLFW_SETUP_META_DESCRIPTION") assert.ok(setupHtml.includes(`<meta name="description" content="${v}">`), "setup description verbatim");
    else assert.ok(setupText.includes(v), `built setup guide ships ${k} verbatim`);
  }
  assert.doesNotMatch(text, /bonus/i, "no visible bonus text on the built /ffl-firewall page (CA-FFLFW-PAGE-COPY-5)");
  assert.doesNotMatch(paulCompliance(text), /known plugin issues|vulnerab|compliant|compliance|guarantee|GunSearch|\bGSE\b/i, "no vulnerability, compliance or vendor claims on the built page");
  assert.match(html, /Read the FFL Firewall terms/);
  const termsHtml = readBuilt(dist, "ffl-firewall", "terms", "index.html");
  assert.doesNotMatch(termsHtml, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(termsHtml, /<title>FFL Firewall terms \| Coriolis, LLC<\/title>/);
  assert.match(termsHtml, /Effective the day FFL Firewall billing launches/);
  const ogAbsRe = ogAbs.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ogAltEsc = ogAlt.replaceAll('"', "&quot;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  assert.match(html, new RegExp(`<meta property="og:image" content="${ogAbsRe}"`));
  assert.match(html, /<meta property="og:image:width" content="1200"/);
  assert.match(html, /<meta property="og:image:height" content="630"/);
  assert.match(html, new RegExp(`<meta property="og:image:alt" content="${ogAltEsc}"`));
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, new RegExp(`<meta name="twitter:image" content="${ogAbsRe}"`));
  const distOg = fs.readFileSync(path.join(dist, "og", "ffl-firewall-og.png"));
  assert.equal(
    crypto.createHash("sha256").update(distOg).digest("hex"),
    "226fa3d841dbf406a732dc6744e2853b75beef2aecaee0d85de6de92972308f9",
    "dist og image sha256",
  );
  assert.doesNotMatch(html, /<picture>/);
  const distEndorse = fs.readFileSync(path.join(dist, "brand/ffl-firewall/ffl-law-endorsed-by-badge-white.png"));
  assert.equal(crypto.createHash("sha256").update(distEndorse).digest("hex"), endorseBadgeSha, "dist endorse badge sha256");
  assert.match(html, /<a class="endorse" href="https:\/\/ffllaw\.com" target="_blank" rel="noopener noreferrer">/);
  assert.match(html, /alt="Endorsed by FFL Law"/);
  assert.match(html, /class="hero-marks"/);
  for (const f of heroFiles) {
    const distHeroBuf = fs.readFileSync(path.join(dist, f.rel.replace(/^public\//, "")));
    assert.equal(crypto.createHash("sha256").update(distHeroBuf).digest("hex"), f.sha, "dist " + f.rel + " sha256");
  }
  const fwHref = /<a\b[^>]*href="\/ffl-firewall\/?"[^>]*>FFL Firewall<\/a>/;
  const fflHref = /<a\b[^>]*>FFL Filters<\/a>/;
  const pluginsHref = /<a\b[^>]*>FFL Plugins<\/a>/;
  const cockpitHref = /<a\b[^>]*>FFL Cockpit<\/a>/;
  const chromeOf = (built) => {
    const header = built.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
    const drawerAt = built.indexOf('id="nav-drawer"');
    const scriptAt = drawerAt === -1 ? -1 : built.indexOf("<script>", drawerAt);
    const drawer =
      drawerAt === -1
        ? ""
        : built.slice(built.lastIndexOf("<div", drawerAt), scriptAt === -1 ? built.length : scriptAt);
    return { header, drawer };
  };
  const assertHeaderNav = (built, rel) => {
    const { header, drawer } = chromeOf(built);
    assert.ok(header, `${rel} missing <header>`);
    assert.ok(drawer.includes('id="nav-drawer"'), `${rel} missing nav-drawer`);
    assert.doesNotMatch(header, fwHref, `${rel} desktop header must not link FFL Firewall`);
    assert.doesNotMatch(drawer, fwHref, `${rel} mobile nav must not link FFL Firewall`);
    assert.doesNotMatch(header, pluginsHref, `${rel} desktop header must not carry FFL Plugins`);
    assert.doesNotMatch(drawer, pluginsHref, `${rel} mobile nav must not carry FFL Plugins`);
    assert.doesNotMatch(header, fflHref, `${rel} desktop header must not carry FFL Filters`);
    assert.doesNotMatch(drawer, fflHref, `${rel} mobile nav must not carry FFL Filters`);
    const orderIn = (chunk, where) => {
      const drop = chunk.search(/<a\b[^>]*>FFL Dropshipping<\/a>/);
      const after = chunk.slice(drop);
      const cockpit = after.search(cockpitHref);
      const pos = chunk.search(/<a\b[^>]*>Gun Store POS<\/a>/);
      assert.ok(drop !== -1 && cockpit !== -1 && pos !== -1, `${rel} ${where} missing Dropshipping, FFL Cockpit, or POS`);
      assert.ok(drop + cockpit < pos, `${rel} ${where} FFL Dropshipping dropdown (with FFL Cockpit) is not before Gun Store POS`);
    };
    orderIn(header, "desktop header");
    orderIn(drawer, "mobile nav");
  };
  assertHeaderNav(html, "ffl-firewall/index.html");
  const home = path.join(dist, "index.html");
  if (fs.existsSync(home)) assertHeaderNav(fs.readFileSync(home, "utf8"), "index.html");
  console.log("test-ffl-firewall-landing: dist checks ok");
}
console.log("test-ffl-firewall-landing: ok");

// CA-FFLFW-FEED-PARA-REMOVE (Paul 11:45 AM ET Nov 24, 2026 via Chief): the feed-default paragraph is gone from /ffl-firewall.
{
  const landing = page;
  for (const gone of [
    "A new install is in the feed by default",
    "keeps its saved choice, and if it never made one, the feed stays off until the store switches it on",
    "You can switch the feed on or off at any time.",
    "The feed never touches checkout, login, the cart, My Account or wp-admin, and search engines",
    "Ahrefs and Semrush",
    "The feed works only while",
    "and the service needs an FFL Firewall license.",
  ]) assert.ok(!landing.includes(gone), `feed paragraph piece removed: ${gone}`);
  assert.ok(landing.includes("Each check runs on your own site, where a request it catches is blocked or slowed down. The shared reputation feed adds what other FFL Firewall stores have seen: your store reports the bots its checks catch as salted hashes of their IP addresses, IPv6 networks and user agents, with no shopper names, emails, orders or payment details, and receives a list of bots those stores have reported. While Bot Defense is on, the dealer embed script also sends gunsearchengine.com, which is operated by Coriolis, LLC, details of each visit, including the pages and products your visitors view and any email address they enter in the dealer search; the FFL Firewall terms explain what it keeps."), "Bot Defense card ends with Karp-cleared H-IDX69 (CA-FFLFW-H1-PEACE name swap)");
  console.log("  ok  CA-FFLFW-FEED-PARA-REMOVE: feed-default paragraph absent");
}

if (fs.existsSync(path.join(root, "dist"))) {
  // CA-FFLFW-NETWORK-MAP, built page: the figure follows the hero section, and carries no text.
  const html = readBuilt(root, "dist", "ffl-firewall", "index.html");
  const mapAt = html.indexOf('data-section="network-map"');
  assert.ok(html.indexOf('data-section="hero"') < mapAt && mapAt < html.indexOf('data-section="services"'), "built: map between hero and services");
  const fig = html.slice(html.indexOf('<figure class="fflfw-netmap"'), html.indexOf("</figure>", mapAt) + 9);
  assert.ok(fig.includes('role="img" aria-label="Illustration of FFL Firewall stores connected across the US"'), "built: aria-label exact");
  assert.equal(fig.replace(/<[^>]*>/g, "").trim(), "", "built: the figure has no visible text");
  assert.equal(html.split('class="fflfw-netmap"').length - 1, 1, "built: one map");
  console.log("  ok  CA-FFLFW-NETWORK-MAP: built page order and no text");
}