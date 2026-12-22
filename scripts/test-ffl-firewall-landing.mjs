// CA-FFLFW-BRIDGE: /ffl-firewall is a short Coriolis bridge to FFLFirewall.com.
// Guards: Karp-cleared copy, www product CTAs, no download/buy/version/$79,
// 301s for setup and old zips, retired release module, published terms, banned words.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const pageRel = "src/pages/ffl-firewall/index.astro";
const termsRel = "src/pages/ffl-firewall/terms.astro";
const page = read(pageRel);
const terms = read(termsRel);

const banned = /\b(eState|Orchid|Wordfence)\b/;
assert.doesNotMatch(page, banned, `${pageRel} has a banned word`);
assert.doesNotMatch(terms, banned, `${termsRel} has a banned word`);

const TITLE = "FFL Firewall for WooCommerce FFL dealers | Coriolis";
const META =
  "Coriolis builds FFL Firewall for WooCommerce FFL dealers: Bot Defense, Fraud Detection, and state shipping checks. Features and pricing at FFLFirewall.com.";
const H1 = "FFL Firewall for WooCommerce FFL dealers";

assert.match(page, /path="\/ffl-firewall"/);
assert.doesNotMatch(page, /^\s*noindex/m, "bridge stays indexed");
assert.ok(page.includes(`title="${TITLE}"`), "cleared title");
assert.ok(page.includes(`description="${META}"`), "cleared meta");
assert.ok(page.includes(`<h1>${H1}</h1>`), "cleared H1");

assert.ok(
  page.includes("On both classic and Blocks checkout, State Compliance checks every item's UPC against the destination ZIP code before payment clears."),
  "State Compliance uses the Wave A shipping-check sentence",
);
assert.doesNotMatch(page, /Threat Intelligence/, "retired Threat Intelligence label is gone");

const HOME = "https://www.fflfirewall.com/";
const PRICING = "https://www.fflfirewall.com/#pricing";
const FEATURES = "https://www.fflfirewall.com/#features";
const THREAT = "https://www.fflfirewall.com/threat-desk";
const SETUP = "https://www.fflfirewall.com/setup";
const TERMS = "https://www.fflfirewall.com/terms";

assert.match(page, /const home = "https:\/\/www\.fflfirewall\.com\/"/);
assert.match(page, /const pricing = "https:\/\/www\.fflfirewall\.com\/#pricing"/);
assert.match(page, /const features = "https:\/\/www\.fflfirewall\.com\/#features"/);
assert.match(page, /const threatDesk = "https:\/\/www\.fflfirewall\.com\/threat-desk"/);
assert.match(page, /const setup = "https:\/\/www\.fflfirewall\.com\/setup"/);
assert.match(page, /const terms = "https:\/\/www\.fflfirewall\.com\/terms"/);
assert.match(page, /const contact = withBase\("contact"\)/);
assert.ok(page.includes('href="mailto:support@coriolisagency.com"'));
assert.ok(page.includes("talk to Coriolis"));
assert.ok(page.includes("See FFL Firewall"));
assert.ok(page.includes("See pricing"));
assert.ok(page.includes("See the full feature breakdown on FFLFirewall.com"));
assert.ok(page.includes("Read the setup guide"));
assert.ok(page.includes("Read the FFL Firewall terms"));
assert.ok(page.includes("<h2>Bot Defense</h2>"));
assert.ok(page.includes("<h2>Fraud Detection</h2>"));
assert.ok(page.includes("<h2>State Compliance</h2>"));
assert.ok(page.includes("<h2>On FFLFirewall.com</h2>"));

assert.doesNotMatch(page, /https?:\/\/(?!www\.)fflfirewall\.com/, "body product URLs use the www host");
assert.doesNotMatch(page, /withBase\("ffl-firewall\/(?:setup|terms)"\)/, "no CA setup or terms path on the bridge");
assert.doesNotMatch(page, /FflFiltersDownloadGate|data-download|data-file=/);
assert.doesNotMatch(page, /Buy a license|Get FFL Firewall|Your download has started|Anyone can download/);
assert.doesNotMatch(page, /checkout\.coriolisagency\.com/);
assert.doesNotMatch(page, /ffl-firewall-release|fflfwZip|fflfwLandingNoindex|FFLFW_/);
assert.doesNotMatch(page, /\/downloads\/ffl-firewall/);
assert.doesNotMatch(page, /\b1\.0\.\d+\b|\b0\.1\.\d+\b/, "no plugin version pins");
assert.doesNotMatch(page, /\$79|pay \$79|Bot Defense is free|Threat Intelligence is free with Bot Defense/);
assert.doesNotMatch(page, /What do I get for|What's in the plugin|Shipping checks first|managed ecommerce security and compliance service/);
assert.doesNotMatch(page, /FflFwNetworkMap|FflLawEndorse|github\.com\/CoriolisAgency\/ffl-firewall-releases/);
assert.doesNotMatch(page, /CLEARED|sha256|rev 2/i, "no stamp or clearance lines in the public source");

const releaseMod = path.join(root, "src/lib/ffl-firewall-release.mjs");
assert.equal(fs.existsSync(releaseMod), false, "ffl-firewall-release.mjs is retired");
assert.equal(fs.existsSync(path.join(root, "src/pages/ffl-firewall/setup.astro")), false, "CA setup page is removed");

const zipDir = path.join(root, "public/downloads");
const firewallZips = fs.readdirSync(zipDir).filter((f) => /^ffl-firewall-.*\.zip$/i.test(f));
assert.deepEqual(firewallZips, [], "no FFL Firewall zips remain in public/downloads");
assert.ok(fs.readdirSync(zipDir).some((f) => f.startsWith("ffl-filters-") && f.endsWith(".zip")), "FFL Filters zip stays");

const vercel = JSON.parse(read("vercel.json"));
const dest = "https://fflfirewall.com";
const findRedir = (source) => vercel.redirects.find((r) => r.source === source);
for (const source of ["/ffl-firewall/setup", "/ffl-firewall/setup/"]) {
  const r = findRedir(source);
  assert.ok(r, `vercel.json 301s ${source}`);
  assert.equal(r.destination, dest);
  assert.equal(r.statusCode, 301);
}
const zipRedir = vercel.redirects.find(
  (r) => r.destination === dest && r.statusCode === 301 && /ffl-firewall-.*zip|ffl-firewall-:/.test(r.source),
);
assert.ok(zipRedir, "vercel.json 301s old /downloads/ffl-firewall-*.zip URLs to https://fflfirewall.com");

assert.equal(vercel.headers.some((h) => h.source === "/ffl-firewall" && h.headers.some((x) => x.key === "X-Robots-Tag")), false, "no X-Robots-Tag on /ffl-firewall");

const cfg = read("astro.config.mjs");
assert.doesNotMatch(cfg, /ffl-firewall-release|fflfwLandingNoindex/);
assert.ok(cfg.includes("!/^\\/ffl-firewall\\/.+$/.test(new URL(page).pathname)"), "sitemap still excludes /ffl-firewall/*");
assert.doesNotMatch(cfg, /fflfwLandingNoindex\(\) && \/\^\\\/ffl-firewall/, "landing is not gated off the sitemap");

const lastmodSrc = read("scripts/gen-lastmod.mjs");
assert.doesNotMatch(lastmodSrc, /ffl-firewall-release|fflfwLandingNoindex/);
assert.ok(lastmodSrc.includes('"/ffl-firewall/terms"') && lastmodSrc.includes('"/ffl-firewall/setup"'), "terms and setup stay out of lastmod");
assert.doesNotMatch(lastmodSrc, /\["\/ffl-firewall"\]/, "landing is dated in lastmod");
assert.ok(JSON.parse(read("lastmod.json"))["/ffl-firewall"], "/ffl-firewall is in lastmod.json");

assert.doesNotMatch(read("public/robots.txt"), /^Disallow: \/ffl-firewall$/m, "robots.txt does not disallow /ffl-firewall");

const indexnow = read("scripts/indexnow-submit.mjs");
assert.doesNotMatch(indexnow, /ffl-firewall-release|fflfwLandingNoindex/);

for (const rel of [
  "astro.config.mjs",
  "scripts/gen-lastmod.mjs",
  "scripts/indexnow-submit.mjs",
  "scripts/test-ffl-filters-connect.mjs",
  "scripts/test-ffl-filters-download.mjs",
  pageRel,
]) {
  assert.doesNotMatch(read(rel), /ffl-firewall-release\.mjs/, `${rel} does not import the retired module`);
}

assert.match(terms, /path="\/ffl-firewall\/terms"/);
assert.doesNotMatch(terms, /^\s*noindex\s*$/m, "terms page must not pass noindex");
assert.ok(terms.includes("FFL Firewall terms"));
assert.ok(terms.includes("Effective the day FFL Firewall billing launches."));

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const html = fs.readFileSync(path.join(dist, "ffl-firewall", "index.html"), "utf8");
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.ok(html.includes(`<title>${TITLE}</title>`), "built title");
  assert.ok(html.includes(`content="${META}"`), "built meta");
  assert.match(html, new RegExp(`<h1[^>]*>${H1}</h1>`), "built H1");
  assert.doesNotMatch(html, /<meta name="robots"/, "built page has no robots meta");
  assert.ok(html.includes(`href="${HOME}"`), "built See FFL Firewall href");
  assert.ok(html.includes(`href="${PRICING}"`), "built See pricing href");
  assert.ok(html.includes(`href="${FEATURES}"`), "built features href");
  assert.ok(html.includes(`href="${THREAT}"`), "built threat-desk href");
  assert.ok(html.includes(`href="${SETUP}"`), "built setup href");
  assert.ok(html.includes(`href="${TERMS}"`), "built terms href");
  assert.ok(html.includes('href="mailto:support@coriolisagency.com"'));
  assert.match(html, /href="[^"]*\/contact"/, "built contact href");
  const article = html.match(/<article\b[\s\S]*?<\/article>/);
  assert.ok(article, "built page has an article body");
  assert.doesNotMatch(article[0], /https?:\/\/(?!www\.)fflfirewall\.com/, "body product URLs use www");
  assert.doesNotMatch(article[0], /\/downloads\/ffl-firewall|checkout\.coriolisagency\.com|Buy a license|Get FFL Firewall|FflFiltersDownloadGate|data-download|Your download has started/);
  assert.doesNotMatch(article[0], /\$79|Bot Defense is free|1\.0\.\d+|0\.1\.\d+|ffl-firewall\/setup|ffl-firewall\/terms/);
  assert.ok(text.includes("State Compliance checks every item's UPC against the destination ZIP code before payment clears"));
  assert.ok(!text.includes("Threat Intelligence"));
  assert.ok(!fs.existsSync(path.join(dist, "ffl-firewall", "setup")), "setup page is not built");
  const distDownloads = path.join(dist, "downloads");
  if (fs.existsSync(distDownloads)) {
    const leftover = fs.readdirSync(distDownloads).filter((f) => /^ffl-firewall-.*\.zip$/i.test(f));
    assert.deepEqual(leftover, [], "dist has no FFL Firewall zips");
  }
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  assert.ok(maps.length > 0, "built sitemap present");
  const sitemapXml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.match(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-firewall<\/loc>/, "sitemap lists /ffl-firewall");
  assert.doesNotMatch(sitemapXml, /\/ffl-firewall\/(?:setup|terms)/, "sitemap does not list setup or terms");
}

for (const u of ["https://www.coriolisagency.com/ffl-firewall/setup", "https://www.coriolisagency.com/downloads/ffl-firewall-1.0.13.zip"]) {
  let code = 0;
  try {
    execFileSync(process.execPath, [path.join(root, "scripts/indexnow-submit.mjs"), u], { stdio: "pipe", env: { ...process.env, INDEXNOW_KEY: "test-key-not-used" } });
  } catch (e) {
    code = e.status;
  }
  assert.equal(code, 2, `indexnow refuses ${u}`);
}

console.log("ok  CA-FFLFW-BRIDGE");