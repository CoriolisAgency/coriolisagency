// CA-SEO-ORPHAN-LINKS (Paul 2026-12-04 5:38 AM ET via Chief): internal links for
// /about and /stack, and drop /press/eggnog from the sitemap (leave the page itself alone).
// Retired public plates (2026-12-19): homepage no longer links /ai-studio or /demand-intelligence.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const chrome = read("src/components/SiteChrome.astro");
const footer = chrome.slice(chrome.indexOf("<footer"), chrome.indexOf("</footer>") + 9);
assert.match(footer, /href=\{withBase\("about"\)\}[^>]*>About<\/a>/, "footer links /about as About");
assert.doesNotMatch(footer, /withBase\("stack"\)|>Stack<\/a>/, "Stack stays out of the footer");
ok("footer: About in, Stack out");

const home = read("src/pages/index.astro");
assert.doesNotMatch(home, /\/ai-studio/, "home does not link /ai-studio");
assert.doesNotMatch(home, /\/demand-intelligence(?!-vs-retailbi)/, "home does not link /demand-intelligence");
ok("home omits retired /ai-studio and /demand-intelligence links");

const eco = read("src/pages/ecommerce.astro");
assert.match(eco, /\[how the Coriolis stack fits together\]\(\/stack\)/, "ecommerce links /stack");
ok("ecommerce links /stack");

const cfg = read("astro.config.mjs");
assert.match(cfg, /!page\.includes\("\/press\/eggnog-sales-151-million-pounds-nog-wars"\)/, "sitemap filter drops /press/eggnog");
assert.match(cfg, /pathname !== "\/ai-studio"/, "sitemap filter drops /ai-studio");
assert.match(cfg, /pathname !== "\/demand-intelligence"/, "sitemap filter drops /demand-intelligence");
assert.match(cfg, /pathname !== "\/demand-intelligence-vs-retailbi"/, "sitemap filter drops /demand-intelligence-vs-retailbi");
const lastmodSrc = read("scripts/gen-lastmod.mjs");
assert.match(lastmodSrc, /"\/press\/eggnog-sales-151-million-pounds-nog-wars"/, "lastmod generator skips /press/eggnog");
const lastmod = JSON.parse(read("lastmod.json"));
assert.equal(lastmod["/press/eggnog-sales-151-million-pounds-nog-wars"], undefined, "eggnog is not in lastmod.json");
assert.equal(lastmod["/ai-studio"], undefined, "retired /ai-studio is not in lastmod.json");
assert.equal(lastmod["/demand-intelligence"], undefined, "retired /demand-intelligence is not in lastmod.json");
assert.equal(lastmod["/demand-intelligence-vs-retailbi"], undefined, "retired /demand-intelligence-vs-retailbi is not in lastmod.json");
const press = read("src/lib/press.ts");
assert.match(press, /slug:\s*"eggnog-sales-151-million-pounds-nog-wars"[\s\S]*?standalone:\s*true/, "eggnog press entry stays standalone");
assert.doesNotMatch(
  press.slice(press.indexOf('slug: "eggnog-sales-151-million-pounds-nog-wars"'), press.indexOf('slug: "radian-weapons-joins-vault-as-a-founding-member"')),
  /hidden:\s*true/,
  "eggnog is not hidden (page stays on /press)",
);
ok("sitemap drops eggnog; press entry and page stay");

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  const sitemapXml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.doesNotMatch(sitemapXml, /\/press\/eggnog-sales-151-million-pounds-nog-wars/, "built sitemap omits /press/eggnog");
  assert.doesNotMatch(sitemapXml, /\/ai-studio/, "built sitemap omits /ai-studio");
  assert.doesNotMatch(sitemapXml, /<loc>[^<]*\/demand-intelligence<\/loc>/, "built sitemap omits /demand-intelligence");
  assert.doesNotMatch(sitemapXml, /\/demand-intelligence-vs-retailbi/, "built sitemap omits /demand-intelligence-vs-retailbi");
  const retiredVs = path.join(dist, "demand-intelligence-vs-retailbi/index.html");
  assert.ok(fs.existsSync(retiredVs), "Astro emits the 301 stub for /demand-intelligence-vs-retailbi");
  const retiredVsHtml = fs.readFileSync(retiredVs, "utf8");
  assert.match(retiredVsHtml, /Redirecting to: \/ffl-analytics/, "retired comparison URL redirects to /ffl-analytics");
  assert.doesNotMatch(retiredVsHtml, /Demand Intelligence vs RetailBI/, "retired comparison page body is gone");
  const eggPage = path.join(dist, "press/eggnog-sales-151-million-pounds-nog-wars/index.html");
  assert.ok(fs.existsSync(eggPage), "built eggnog page is still present");
  const homeHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.doesNotMatch(homeHtml, /href="\/ai-studio"/, "built home does not link /ai-studio");
  assert.doesNotMatch(homeHtml, /href="\/demand-intelligence"/, "built home does not link /demand-intelligence");
  const ecoHtml = fs.readFileSync(path.join(dist, "ecommerce/index.html"), "utf8");
  assert.match(ecoHtml, /href="\/stack"/, "built /ecommerce links /stack");
  const footerHtml = homeHtml.slice(homeHtml.lastIndexOf("<footer"), homeHtml.lastIndexOf("</footer>") + 9);
  assert.match(footerHtml, /href="\/about"[^>]*>About<\/a>/, "built footer links /about");
  ok("built: sitemap omits retired plates; home links stay clean");
}

console.log("test-ca-seo-orphan-links: ok");
