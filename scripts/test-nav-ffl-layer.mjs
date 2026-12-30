import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const navSrc = read("src/lib/nav.ts");
const labels = [...navSrc.matchAll(/label:\s*"([^"]+)"/g)].map((m) => m[1]);
const hrefs = [...navSrc.matchAll(/href:\s*"([^"]+)"/g)].map((m) => m[1]);

assert.deepEqual(labels, [
  "FFL Ecommerce",
  "Case Studies",
  "Hosting Plans",
  "Managed Ecommerce",
  "FFL Dropshipping",
  "FFL Dropshipping",
  "FFL Cockpit",
  "Gun Store POS",
  "WooCommerce for AIM",
  "WooCommerce for Rapid",
  "WooCommerce for MicroBiz",
  "WooCommerce for Trident 1",
  "Website Plans",
  "Get Started",
]);
assert.deepEqual(hrefs, [
  "ecommerce",
  "case-studies",
  "ecommerce#plans",
  "ecommerce",
  "firearms-dropshipping",
  "firearms-dropshipping",
  "ffl-cockpit",
  "gun-store-pos",
  "aim-pos",
  "rapid-gun-systems-pos",
  "microbiz-pos",
  "trident-1-pos",
  "website-plans",
  "get-started",
]);
// Paul 2026-12-23 12:57 PM ET: FFL Ecommerce dropdown keeps three alphabetical children.
assert.match(
  navSrc,
  /label:\s*"FFL Ecommerce",\s*children:\s*\[[\s\S]*?href:\s*"case-studies",\s*label:\s*"Case Studies"[\s\S]*?href:\s*"ecommerce#plans",\s*label:\s*"Hosting Plans"[\s\S]*?href:\s*"ecommerce",\s*label:\s*"Managed Ecommerce"/,
  "FFL Ecommerce dropdown is Case Studies, Hosting Plans, Managed Ecommerce",
);
assert.doesNotMatch(
  navSrc,
  /Bot Defense|FFL Sovereignty|Fraud Detection|State Compliance/,
  "removed FFL Ecommerce dropdown labels stay out of MAIN_NAV",
);
// CA-HEADER-NAV-CTA (Paul 5:50 PM ET): FFL Plugins (the top-level dropdown and the FFL Ecommerce child) and News left the header.
assert.doesNotMatch(navSrc, /FFL Plugins|FFL Filters|ffl-filters/, "no FFL Plugins or FFL Filters item in the header nav");
assert.doesNotMatch(navSrc, /label:\s*"News"|href:\s*"press"/, "no News item in the header nav");
// CA-NAV-DROPSHIP-DROPDOWN: FFL Dropshipping is a dropdown with FFL Cockpit.
assert.match(
  navSrc,
  /label:\s*"FFL Dropshipping",\s*children:\s*\[[\s\S]*?href:\s*"firearms-dropshipping",\s*label:\s*"FFL Dropshipping"[\s\S]*?href:\s*"ffl-cockpit",\s*label:\s*"FFL Cockpit"/,
  "FFL Dropshipping dropdown must keep the firearms-dropshipping href and include FFL Cockpit",
);
// Top-level order: FFL Ecommerce, FFL Dropshipping, Gun Store POS, Website Plans, then Get Started CTA.
assert.match(
  navSrc,
  /label:\s*"FFL Ecommerce",\s*children:[\s\S]*?label:\s*"FFL Dropshipping",\s*children:[\s\S]*?label:\s*"Gun Store POS",\s*children:[\s\S]*?href:\s*"website-plans",\s*label:\s*"Website Plans"[\s\S]*?href:\s*"get-started",\s*label:\s*"Get Started",\s*cta:\s*true[\s\S]*?\];/,
  "header order is FFL Ecommerce, FFL Dropshipping, Gun Store POS, Website Plans, Get Started (cta)",
);
assert.equal([...navSrc.matchAll(/cta:\s*true\s*\}/g)].length, 1, "exactly one header CTA item");
// FFL Filters is not a top-level item after FFL Dropshipping.
assert.doesNotMatch(
  navSrc,
  /href:\s*"firearms-dropshipping",\s*label:\s*"FFL Dropshipping"\s*\},\s*\{\s*href:\s*"ffl-filters",\s*label:\s*"FFL Filters"/,
  "FFL Filters must not stay a top-level item after FFL Dropshipping",
);
assert.doesNotMatch(navSrc, /Gun Search Engine/);
// CA-WEBSITE-PLANS-PAGE: the header has no GunSearchEngine.com item (the footer family links below stay), and Website Plans is a same-tab top-level item.
assert.doesNotMatch(navSrc, /gunsearchengine/i, "no GunSearchEngine.com item in the header nav");
assert.match(navSrc, /\{\s*href:\s*"website-plans",\s*label:\s*"Website Plans"\s*\}/, "Website Plans header item links /website-plans as a normal pill");
assert.doesNotMatch(navSrc, /href:\s*"website-plans",\s*label:\s*"Website Plans",\s*cta:\s*true/, "Website Plans is not the header CTA");
assert.match(navSrc, /\{\s*href:\s*"get-started",\s*label:\s*"Get Started",\s*cta:\s*true\s*\}/, "Get Started header item links /get-started and is the CTA");
assert.doesNotMatch(navSrc, /LINKS\.gsa/);
assert.doesNotMatch(navSrc, /_blank/);

const chrome = read("src/components/SiteChrome.astro");
assert.equal([...chrome.matchAll(/MAIN_NAV\.filter\(/g)].length, 4, "desktop and drawer each render pills then the Get Started CTA");
assert.doesNotMatch(chrome, /const nav = \[/);
// CA-HEADER-NAV-CTA: yellow primary CTA for Website Plans, standard outline for Talk to Coriolis, FFL Plugins in the footer.
assert.match(chrome, /const ctaDesktop =\s*"[^"]*border-\[#8a6a0a\] bg-\[#c8960c\][^"]*"/, "desktop CTA keeps the yellow primary classes");
assert.match(chrome, /const outlineDesktop =\s*"[^"]*border-zinc-500 bg-transparent[^"]*text-zinc-100[^"]*"/, "desktop outline uses the btnSecondary colours");
assert.equal([...chrome.matchAll(/data-nav-cta="primary"/g)].length, 2, "Get Started CTA in desktop and drawer");
assert.equal([...chrome.matchAll(/data-nav-cta="outline"/g)].length, 2, "Talk to Coriolis outline in desktop and drawer");
assert.equal([...chrome.matchAll(/class=\{outline(?:Desktop|Drawer)\}/g)].length, 2, "both Talk to Coriolis links use the outline classes");
// Paul 2026-12-14 11:34 AM ET: the Threat Level slide-out badge is removed. Paul 2026-12-30 5:57 PM ET: standard FFL Firewall badge replaces it.
{
  assert.doesNotMatch(chrome, /threat-level\.js|data-layout="float"|data-layout="inline"|data-threat-badge|FFLFW-BADGE/, "the Threat Level badge script, mounts, and badge-only padding comments are gone");
  assert.doesNotMatch(chrome, /Threat Level/, "no Threat Level badge copy remains in the shared chrome");
  const badge = read("src/components/ProtectedBadge.astro");
  const badgeJs = read("public/assets/protected-badge/badge.js");
  assert.doesNotMatch(badge + badgeJs, /threat-level\.js|data-layout="float"|data-layout="inline"|data-threat-badge/, "the standard badge does not load the old Threat Level script");
  assert.equal([...chrome.matchAll(/<ProtectedBadge \/>/g)].length, 1, "shared chrome mounts the standard badge once");
  assert.ok(chrome.indexOf("<ProtectedBadge />") > chrome.indexOf("</footer>"), "standard badge sits after the footer");
  const badgeLinks = [...badge.matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);
  assert.equal(badgeLinks.length, 3);
  assert.ok(badge.includes('const href = "https://fflfirewall.com/big-board";'));
  for (const link of badgeLinks) assert.match(link, /href=\{href\} target="_blank" rel="noopener"/);
  assert.match(badge, /src=\{asset\("badge\.js"\)\}/, "standard badge script is self-hosted");
  assert.doesNotMatch(badge, /https?:\/\/(?:www\.)?fflfirewall\.com\/assets\//, "standard badge assets are not hot-linked");
  const preload = chrome.indexOf('localStorage.getItem("fflfw_shield_state")');
  assert.ok(preload >= 0 && preload < chrome.indexOf("<header"), "saved badge state is restored before first paint");
  assert.match(badgeJs, /var STORAGE_KEY = 'fflfw_shield_state';/);
  for (const name of ["badge.js", "storefront-badge-shield.png", "storefront-badge-wordmark-light.png"]) {
    assert.ok(fs.existsSync(path.join(root, "public/assets/protected-badge", name)), name + " exists");
  }
  assert.match(chrome, /<p class="px-4 pb-6 text-center text-\[11px\] text-zinc-600">/, "footer copyright padding is pb-6, the spacing from before the floating badge");
  const talk = chrome.indexOf("Talk to Coriolis\n      </a>");
  const afterTalk = chrome.slice(talk + "Talk to Coriolis\n      </a>".length);
  assert.ok(talk > 0 && /MAIN_NAV\.filter\(\(item\) => item\.cta\)/.test(afterTalk) && /<\/nav>/.test(afterTalk), "Get Started CTA sits to the right of Talk to Coriolis in the desktop nav");
}
// Paul's 2026-11-30 10:18 AM ET footer lock (via Chief 10:18): FFL Filters left the footer (the ffl-filters page and its other links stay).
assert.doesNotMatch(chrome, /<a href=\{withBase\("ffl-filters"\)\} class="hover:text-sky-300">FFL Filters<\/a>/, "footer no longer links FFL Filters");
assert.match(chrome, /<a href=\{withBase\("press"\)\} class="hover:text-sky-300">News<\/a>/, "footer links News to /press");

const bannedCopy =
  /Gun Runner|Warlord|\bPOS\b|Betsy|\bGSA\b|GunSearchAgent/;

function assertLandingPage(rel, { h1, campaign, notice, pro = true, gseAllowed = /^https?:\/\/(?:www\.)?gunsearchengine\.com\/(?:dealers\/register|pro)?\?/ }) {
  const src = read(rel);
  assert.match(src, new RegExp(h1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(src, /utm_source=coriolisagency/);
  assert.match(src, new RegExp(`utm_campaign=${campaign}`));
  assert.match(src, new RegExp(notice.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  // Current Pro sentence, verbatim.
  if (pro) {
    assert.ok(src.includes("GSE Pro is optional. Coriolis quotes Pro at $99 a month. [GSE Pro](https://www.gunsearchengine.com/pro?utm_source=coriolisagency&utm_medium=referral&utm_campaign=ffl-analytics&utm_content=gse-pro), read November 10, 2026, says: \\\"Activate by Dec 31, 2026 and get Pro free through Dec 31, 2027.\\\""), `${rel} missing current Pro sentence`);
  }
  assert.doesNotMatch(src, /Free through December 31, 2026/);
  // The only price allowed on these pages is the $99 in the current Pro sentence.
  const priceless = src.replace("Coriolis quotes Pro at $99 a month.", "");
  assert.doesNotMatch(priceless, /\$\d/);
  assert.doesNotMatch(priceless, /\/month/);
  assert.doesNotMatch(src, bannedCopy);
  assert.doesNotMatch(src, /noindex/);
  assert.doesNotMatch(src, /<img/);
  const gseUrls = src.match(/https?:\/\/(?:www\.)?gunsearchengine\.com[^"'\s]*/g) ?? [];
  assert.ok(gseUrls.length >= 1, `${rel} missing dealer register CTA`);
  for (const url of gseUrls) {
    assert.match(
      url,
      gseAllowed,
      `${rel} unexpected gunsearchengine.com link: ${url}`,
    );
  }
}

assert.ok(fs.existsSync(path.join(root, "src/pages/ffl-analytics.astro")));
assert.ok(fs.existsSync(path.join(root, "src/pages/ffl-search-console.astro")));

assertLandingPage("src/pages/ffl-analytics.astro", {
  h1: "Understand your gun store's website",
  campaign: "ffl-analytics",
  notice:
    "is not affiliated with Google, and Google Analytics is a trademark of Google LLC.",
});

// SEO-U32 (Brandy FINAL, Chief 10/21): rewritten from GSE's live copy; Pro block cut, one Pro line to GSE /pro.
assertLandingPage("src/pages/ffl-search-console.astro", {
  h1: "FFL Search Console: see how Google finds your gun store",
  pro: false,
  gseAllowed: /^https?:\/\/(?:www\.)?gunsearchengine\.com\/(?:dealers\/register|dealers\/ffl-search-console|pro)?\?/,
  campaign: "ffl-search-console",
  notice:
    "Not affiliated with Google. Google Search Console is a trademark of Google LLC.",
});

const consoleSrc = read("src/pages/ffl-search-console.astro");
assert.doesNotMatch(consoleSrc, /\b(is live|now available|now live)\b/i);
assert.doesNotMatch(consoleSrc, /data-pro-plate|Coming soon|All future Pro features|being built|More Pro features are on the way|sign up by/);
assert.ok(consoleSrc.includes("GSE Pro is optional. Coriolis quotes Pro at $99 a month. [GSE Pro](https://www.gunsearchengine.com/pro?utm_source=coriolisagency&utm_medium=referral&utm_campaign=ffl-search-console&utm_content=gse-pro), read November 10, 2026, says: \\\"Activate by Dec 31, 2026 and get Pro free through Dec 31, 2027.\\\""), "ffl-search-console missing current Pro sentence");
assert.match(consoleSrc, /\[SEO tools for gun stores\]\(\/ffl-seo\)/);

// On-site FFL pages open in the same tab (Paul, 1:38 PM ET).
assert.doesNotMatch(navSrc, /newTab/);
assert.doesNotMatch(chrome, /newTab/);

// Footer (CA-FOOTER-PRODUCT-LINKS, Paul's 2026-11-30 10:09/10:11 AM ET footer lock (via Chief 10:12)). Supersedes OPS-34's same-tab three-item row,
// the family links (GunSearchEngine.com, GunStoreGame.com, FFLIntel) and the CA-VOICE-P1 FFL Analytics / FFL Messenger footer links.
{
  const footer = chrome.slice(chrome.indexOf("<footer"), chrome.indexOf("</footer>") + 9);
  assert.ok(footer.length > 9, "footer found");
  const rowAt = footer.indexOf("data-footer-row");
  const row = footer.slice(footer.lastIndexOf("<nav", rowAt), footer.indexOf("</nav>", rowAt) + 6);
  const anchors = [...row.matchAll(/<a\b([^>]*)>([^<>{}]+)<\/a>/g)].map((m) => ({ attrs: m[1], label: m[2] }));
  // Paul's 2026-11-30 10:18 AM ET footer lock (via Chief 10:18): FFL Filters and Stack removed; four product links, then the rest.
  assert.deepEqual(anchors.slice(0, 4).map((a) => a.label), ["FFL Ecommerce", "Gun Store POS", "FFL Accelerator", "FFL Firewall"], "footer product row: four labels in order");
  assert.match(anchors[0].attrs, /href=\{withBase\("ecommerce"\)\}/);
  assert.match(anchors[1].attrs, /href=\{withBase\("gun-store-pos"\)\}/);
  assert.match(anchors[2].attrs, /href="https:\/\/fflaccelerator\.com"/);
  // Chief 10:25 AM ET 11/30: FFL Firewall links the www host directly.
  assert.match(anchors[3].attrs, /href="https:\/\/www\.fflfirewall\.com"/);
  for (const a of anchors.slice(0, 2)) assert.doesNotMatch(a.attrs, /target=|rel=/, `${a.label} opens in the same tab`);
  for (const a of anchors.slice(2, 4)) {
    assert.match(a.attrs, /target="_blank"/, `${a.label} opens in a new tab`);
    assert.match(a.attrs, /rel="noopener"/, `${a.label} carries rel=noopener`);
  }
  assert.deepEqual(anchors.filter((a) => /target=/.test(a.attrs)).map((a) => a.label), ["FFL Accelerator", "FFL Firewall"], "only FFL Accelerator and FFL Firewall open a new tab");
  assert.deepEqual(anchors.slice(4).map((a) => a.label), ["About", "Case studies", "News", "Privacy", "Master Services Agreement"], "all other footer links share the one row");
  assert.doesNotMatch(footer, /withBase\("stack"\)|>Stack<\/a>|withBase\("ffl-filters"\)|>FFL Filters<\/a>/, "Stack and FFL Filters are not footer links");
  assert.equal([...footer.matchAll(/<a\b/g)].length, anchors.length, "every footer link sits in the one row");
  // Centered, one row from lg up (wraps, centered, below lg).
  assert.match(footer, /class="[^"]*\bitems-center\b[^"]*\btext-center\b[^"]*"\s*data-footer-centered/, "footer content is centered");
  assert.match(row, /class="[^"]*\bjustify-center\b[^"]*\blg:flex-nowrap\b[^"]*"/, "footer row is centered and one row on desktop");
  assert.doesNotMatch(footer, /lg:justify-between/, "no split left/right footer layout");
  // The three removed links stay gone.
  assert.doesNotMatch(chrome, /gunsearchengine\.com|gunstoregame|fflintel|GunStoreGame|FFLIntel|const family = \[/i, "family links removed from the footer");
  assert.doesNotMatch(footer, /ffl-analytics|ffl-messenger|FFL Plugins|withBase\("ffl-search-console"\)/, "old footer items removed");
  // The FFL Accelerator ban still holds everywhere in SiteChrome outside the footer row.
  assert.doesNotMatch(chrome.replace(row, ""), /2aBetsy|Betsy Live|FFL Accelerator|Demand Intelligence|AI Studio/);
  assert.doesNotMatch(chrome, /2aBetsy|Betsy Live|Demand Intelligence|AI Studio/);
}

// "Gun Search Engine" is now "GunSearchEngine.com" everywhere in src.
function walkSrc(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkSrc(p, out);
    else if (/\.(astro|ts|mjs|js)$/.test(e.name)) out.push(p);
  }
  return out;
}
for (const f of walkSrc(path.join(root, "src"))) {
  assert.doesNotMatch(fs.readFileSync(f, "utf8"), /Gun Search Engine/i, `${f} still says Gun Search Engine`);
}

// Build step: link plain-text GunSearchEngine.com and force new tabs on GSE/FFL links.
const { transformHtml } = await import("../src/integrations/gse-links.mjs");
assert.equal(
  transformHtml("<p>Try GunSearchEngine.com today</p>"),
  '<p>Try <a href="https://gunsearchengine.com" target="_blank" rel="noopener noreferrer" class="font-medium !text-sky-400 hover:!underline underline-offset-2">GunSearchEngine.com</a> today</p>',
);
// The shared setup-packages section stays plain on every host page, and linking resumes after it.
const plainSection = '<section id="setup"><div><ul><li>GunSearchEngine.com setup</li></ul></div><p>GunSearchEngine.com</p></section>';
const afterPlain = transformHtml(plainSection + "<p>GunSearchEngine.com</p>");
assert.ok(afterPlain.startsWith(plainSection + '<p><a href="https://gunsearchengine.com"'), "setup section stays plain, linking resumes after it");
assert.equal(transformHtml('<a href="/x">GunSearchEngine.com</a>'), '<a href="/x">GunSearchEngine.com</a>');
assert.equal(transformHtml("<button><span>GunSearchEngine.com</span></button>"), "<button><span>GunSearchEngine.com</span></button>");
assert.equal(transformHtml('<a href="/ffl-analytics" class="c">x</a>'), '<a href="/ffl-analytics" class="c">x</a>');
assert.equal(transformHtml('<a href="/ffl-search-console" target="_blank" rel="noopener noreferrer">x</a>'), '<a href="/ffl-search-console">x</a>');
for (const host of ["https://www.gunstoregame.com/", "https://fflintel.com/", "https://fflanalytics.com", "https://www.fflsearchconsole.com/x"]) {
  assert.equal(transformHtml(`<a href="${host}">x</a>`), `<a target="_blank" rel="noopener noreferrer" href="${host}">x</a>`);
}
assert.equal(transformHtml('<a href="https://example.com/">x</a>'), '<a href="https://example.com/">x</a>');
// "2A Analytics" is now "FFL Analytics" everywhere in src.
for (const f of walkSrc(path.join(root, "src"))) {
  assert.doesNotMatch(fs.readFileSync(f, "utf8"), /2\s*a[\s_-]*analytics/i, `${f} still says 2A Analytics`);
}
assert.equal(transformHtml('<a href="https://www.gunsearchengine.com/for-dealers" target="_self">x</a>'), '<a target="_blank" rel="noopener noreferrer" href="https://www.gunsearchengine.com/for-dealers">x</a>');
assert.equal(transformHtml('<a href="/ecommerce">x</a>'), '<a href="/ecommerce">x</a>');

// Homepage source + Grok Bot plate check (AGENCY-SLOP-CLEANUP / Paul plate amendment).
const home = read("src/pages/index.astro");
assert.equal(home.indexOf("data-grok-bot-plate"), -1, "Grok Bot plate must stay removed from homepage");

// Homepage lower three sections refresh: Capabilities bento, Who We Build For tabs + Monthly Hosting, Pre-Sales FAQ accordion.
assert.match(home, /<HomeLowerSections \/>/);
const homeLower = read("src/components/HomeLowerSections.astro");
assert.match(homeLower, /id="capabilities"/);
assert.match(homeLower, /id="who-we-build-for"/);
assert.match(homeLower, /id="faq"/);
// Ad-safe Demand Intelligence sample is hosted on this site.
assert.ok(fs.existsSync(path.join(root, "public/images/ffl-demand-intelligence-sample-august-2026.png")));

// Pro plate: black and gold card; its copy is now markdown ("Pro adds ...", sample link), with no cut phrases.
{
  const src = read("src/pages/ffl-analytics.astro");
  const start = src.indexOf("data-pro-plate");
  assert.ok(start !== -1, "ffl-analytics missing Pro plate");
  const plate = src.slice(src.lastIndexOf("<div", start), src.indexOf("</div>\n\n", start));
  assert.match(plate, /bg-black/);
  assert.match(plate, /border-gold\/60/);
  assert.ok(plate.includes("Pro adds monthly category search reports ([see a sample report](/images/ffl-demand-intelligence-sample-august-2026.png))"));
  assert.doesNotMatch(src, /Coming soon|All future Pro features|Sign up by|Otter Text|More Pro features are on the way/);
}

// SEO-U24 PR A (Chief, 2026-10-21 7:35 PM ET).
{
  const flat = (rel) => read(rel).replace(/\s+/g, " ").replace(/\{" "\}/g, " ").replace(/\s+/g, " ");
  // Embargo: no "warehouse" on remaining DI FAQ or the proof cards; stale NBS date gone.
  // Retired public plates: /ai-studio and /demand-intelligence are unpublished and 301 to /ecommerce.
  assert.equal(fs.existsSync(path.join(root, "src/pages/demand-intelligence.astro")), false, "retired /demand-intelligence page must stay unpublished");
  assert.equal(fs.existsSync(path.join(root, "src/pages/ai-studio.astro")), false, "retired /ai-studio page must stay unpublished");
  for (const rel of ["src/lib/faq.ts", "src/lib/factory.ts", "src/lib/stack-preview.ts"]) {
    assert.doesNotMatch(read(rel), /warehouse/i, `${rel} mentions the embargoed term`);
  }
  assert.doesNotMatch(read("src/lib/faq.ts"), /NBS Fall Market|Aug(ust)? 24/);
  // Owner-term links: same tab, withBase + linkClass.
  const anchor = (rel, before, path, label, after) => {
    const src = flat(rel);
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(
      src,
      new RegExp(`${esc(before)} ?<a href=\\{withBase\\("${esc(path)}"\\)\\} class=\\{linkClass\\}>${esc(label)}</a> ?${esc(after)}`),
      `${rel} missing owner-term link "${label}"`,
    );
  };
  // SEO-REFRESH-P1 (Paul 8:06 AM ET Nov 10): these pages render Brandy's copy through md(); check the source strings.
  const mdAnchor = (rel, text) => assert.ok(read(rel).includes(text), `${rel} missing owner-term link: ${text}`);
  mdAnchor("src/pages/best-ffl-ecommerce-website.astro", "[FFL website design](/ecommerce)");
  mdAnchor("src/pages/ffl-cockpit.astro", "[FFL website design](/ecommerce)");
  mdAnchor("src/pages/ffl-cockpit.astro", "[FFL dropshipping](/firearms-dropshipping)");
  mdAnchor("src/pages/ecommerce.astro", "[FFL dropshipping](/firearms-dropshipping)");
  mdAnchor("src/pages/ecommerce.astro", "[FFL email marketing](/email-marketing-for-ffl-ecommerce)");
  for (const rel of ["src/pages/ammoready-alternative.astro", "src/pages/gearfire-alternative.astro"]) {
    mdAnchor(rel, "[FFL Ecommerce](/ecommerce)");
  }
  // Proof cards no longer point at the retired Demand Intelligence plate.
  const fx = read("src/lib/factory.ts");
  assert.match(fx, /urlLabel: "coriolisagency\.com\/ecommerce"/);
  assert.match(fx, /"What shoppers searched for, including what they couldn't find\. ",\s*\{ label: "Book a demo", href: LINKS\.demandDemo \},\s*"\. The dashboard and API run on GunSearchEngine\.com\."/);
  assert.match(fx, /GSE Basic is free forever\. FFL Analytics and FFL Search Console included, no Pro required\./);
  assert.doesNotMatch(fx, /Core is free forever/);
  assert.doesNotMatch(fx, /\/demand-intelligence/);
  assert.match(read("src/lib/links.ts"), /demandIntel: "\/ecommerce",\s*demandDemo: "\/ecommerce",/);
}
{
  const v = JSON.parse(read("vercel.json"));
  const bySrc = Object.fromEntries((v.redirects || []).map((r) => [r.source, r]));
  assert.equal(bySrc["/gun-store-pos-for-ffls"].destination, "/gun-store-pos");
  assert.equal(bySrc["/pos-integration-for-gun-store-ecommerce"].destination, "/gun-store-pos");
  assert.equal(
    bySrc["/wisconsin-firearms-training-center-selects-coriolis-agency-for-ffl-website-design-trident-1-pos-integration-and-email-marketing"].destination,
    "/trident-1-pos",
  );
  assert.equal(bySrc["/category/aim-pos-woocommerce"].destination, "/aim-pos");
  assert.match(chrome, /item\.href === "gun-store-pos" \? "pos-menu"/);
  assert.match(chrome, /aria-controls=\{menuId\}/);
  assert.match(chrome, /aria-label=\{`\$\{item\.label\} pages`\}/);
  assert.match(chrome, /pos-menu-panel absolute right-0 top-full z-50 pt-1/);
  assert.doesNotMatch(chrome, /class="pos-menu[^"]*\bmt-1\b/);
  assert.match(chrome, /const CLOSE_MS = 200/);
  assert.match(chrome, /addEventListener\("mouseenter"/);
  assert.match(chrome, /addEventListener\("mouseleave"/);
  assert.match(chrome, /<ul class="ml-4 flex flex-col gap-1">/);
}

{
  const contactPage = read("src/pages/contact.astro");
  assert.match(contactPage, /<LeadForm site="coriolisagency" \/>/);
  assert.doesNotMatch(contactPage, /FFL Messenger/);
  assert.doesNotMatch(contactPage, /select\[name="pillar"\]/);
  const fflm = read("src/pages/ffl-messenger-enterprise.astro");
  assert.match(
    fflm,
    /const contact = `\$\{withBase\("contact"\)\}\?topic=ffl-messenger`;/,
  );
  assert.ok([...fflm.matchAll(/\(\/contact\?topic=ffl-messenger\)/g)].length >= 3);
  assert.doesNotMatch(navSrc, /ffl-messenger/);
  // Paul's 2026-11-30 10:09/10:11 AM ET footer lock (via Chief 10:12): the CA-VOICE-P1 (#166) FFL Messenger footer link is gone; neither header nor chrome links it.
  assert.equal([...chrome.matchAll(/ffl-messenger/g)].length, 0);
  assert.match(home, /<HomeLeadForm site="coriolisagency" defaultPillar="Ecommerce" \/>/);
  const talk = read("src/components/TalkSection.astro");
  assert.match(talk, /<LeadForm site="coriolisagency" defaultPillar=\{pillar\} \/>/);
  // HOMEPAGE-TALK-PLATES: TalkSection pillars match WHAT WE DO plates only.
  assert.doesNotMatch(talk, /AI Studio|Grok Bot Setup|Demand Intelligence/);
  assert.match(
    talk,
    /pillar\?: "Ecommerce" \| "Gun Store POS" \| "Email Marketing" \| "Consumer Search";/,
  );
}

console.log("test-nav-ffl-layer: ok");

assert.doesNotMatch(navSrc, /ffl-firewall/i, "no FFL Firewall link in the site nav (CA-FFLF-POPUP, Paul 2026-11-18 11:22 AM ET)");
