// Evergreen /ffl-x explainer: route, canonical, sitemap, indexable, lockups,
// Section 3 copy, forbidden public strings, and the FFL_X_VIDEO_ID helper.
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const pageRel = "src/pages/ffl-x.astro";
const libRel = "src/lib/ffl-x.mjs";
const page = read(pageRel);
const lib = read(libRel);

assert.match(page, /path="\/ffl-x"/, "page path is /ffl-x");
assert.doesNotMatch(page, /^\s*noindex/m, "source stays indexable");
assert.doesNotMatch(page, /shot-show-2027-official-exhibitor|shotshow-logo/, "no SHOT Show exhibitor logo");
assert.doesNotMatch(page, /href=["']#["']/, "no hash href");
ok("source route, indexable, no exhibitor logo");

const TITLE = "FFL X: Managed Ecommerce as a Service for Gun Stores | Coriolis";
const DESCRIPTION =
  "FFL X is Managed Ecommerce as a Service from Coriolis, with experienced people running a stack built around your store: ecommerce, your counter synced online, site security, and team operations.";
const LEDE =
  "FFL X is how Coriolis delivers Managed Ecommerce as a Service to independent gun stores. Experienced people run a stack built around your store, with WooCommerce, the point of sale you already use, 21 distributor catalogs, and a dedicated team handling the daily work. Together they cover the four jobs you juggle as an owner: selling online, keeping your counter synced with the website, protecting the site, and running your team and transfers.";
const STACK =
  "Your online store runs on WooCommerce under a domain you own, and it connects to the point of sale already on your counter. FFL Cockpit streams 21 distributor catalogs into the store, so you can sell distributor inventory alongside what sits on your shelves. A dedicated Coriolis team manages that stack day to day, keeps an eye on results and margins, and handles the technical work so you can spend your time with customers.";
const CLOSE =
  "With FFL X, experienced people manage your online store and the counter, security, and operations work around it, so your ecommerce keeps running while you run the shop.";

assert.ok(page.includes(`const title = "${TITLE}"`), "Section 3 title");
assert.ok(page.includes(DESCRIPTION), "Section 3 meta description");
assert.ok(page.includes("Managed Ecommerce as a Service"), "Section 3 subtitle");
assert.ok(page.includes(LEDE), "Section 3 lede");
assert.ok(page.includes("Watch the FFL X overview"), "Section 3 video heading");
assert.ok(page.includes("This short video walks through how Coriolis runs your online store and the three jobs connected to it."), "Section 3 video intro");
assert.ok(page.includes("FFL X overview video"), "Section 3 fallback title");
assert.ok(page.includes("The four parts of FFL X are described below, and you can talk with our team about any of them."), "Section 3 fallback line");
assert.ok(page.includes("Four jobs, handled by experienced people"), "Section 3 jobs heading");
assert.ok(page.includes("Ecommerce (FFL Accelerator)"), "card 1 heading");
assert.ok(page.includes("Your store counter, synced online (FFL Point of Sale)"), "card 2 heading");
assert.ok(page.includes("Digital security (FFL Firewall)"), "card 3 heading");
assert.ok(page.includes("Overall operations (FFL Messenger)"), "card 4 heading");
assert.ok(page.includes(STACK), "Section 3 stack body");
assert.ok(page.includes(CLOSE), "Section 3 closing line");
assert.match(page, /PR #345 merges to main/, "shot-show link stays commented until #345 lands");
ok("source carries Brandy Section 3 copy");

const acceleratorAt = page.indexOf("ffl-accelerator-lockup-dark.png");
const posAt = page.indexOf("ffl-point-of-sale-lockup-dark.png");
const firewallAt = page.indexOf("ffl-firewall-lockup-dark.png");
const messengerAt = page.indexOf("ffl-messenger-lockup-dark.png");
assert.ok(
  acceleratorAt !== -1 && acceleratorAt < posAt && posAt < firewallAt && firewallAt < messengerAt,
  "card order is Accelerator, Point of Sale, Firewall, Messenger",
);
ok("ecommerce-first card order");

const forbidden = [
  "coming",
  "soon",
  "first look",
  "Slack-like",
  "placeholder",
  "Gun Runner",
  "compliant",
  "compliance",
  "Manhattan",
  "warehouse",
  "Lipsey",
  "shotshow-logo",
  "$369",
  "$469",
  "$569",
  "$500",
  "$2,500",
  "noindex",
  "data-promo-bar",
];
for (const term of forbidden) {
  assert.equal(page.toLowerCase().includes(term.toLowerCase()), false, `${pageRel} has ${term}`);
  assert.equal(lib.toLowerCase().includes(term.toLowerCase()), false, `${libRel} has ${term}`);
}
assert.doesNotMatch(page, /[—–]/, `${pageRel} has an em or en dash`);
assert.doesNotMatch(page, /standalone POS|launch(?:ing)? (?:our|a) POS|Coriolis POS/i);
ok("source has none of the locked forbidden strings or dashes");

const lockups = [
  ["public/brand/ffl-x/ffl-accelerator-lockup-dark.png", "03efbc4d30e2275cb36326986fc0eb2becdc73144f825b731480a2b610faa0c3"],
  ["public/brand/ffl-x/ffl-firewall-lockup-dark.png", "1502d1908c13472b40da924b8a2d3cc39b589b89ea6a1adcdd07472f5b13ae20"],
  ["public/brand/ffl-x/ffl-point-of-sale-lockup-dark.png", "31abff873af6b55e0ae295f3d591010f82c1a8150b96ca2ee36add09773b89b0"],
  ["public/brand/ffl-x/ffl-messenger-lockup-dark.png", "9bcea40dde819580fccea2fced4ab6083158d3b9dcbbe9ffb9761c45360a40c7"],
];
for (const [rel, sha] of lockups) {
  const buf = fs.readFileSync(path.join(root, rel));
  assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), sha, `${rel} sha256`);
}
ok("four lockup SHA256s match");

assert.ok(JSON.parse(read("lastmod.json"))["/ffl-x"], "/ffl-x is in lastmod.json");
assert.doesNotMatch(read("astro.config.mjs"), /ffl-x/, "sitemap filter does not drop /ffl-x");
ok("lastmod and sitemap config allow /ffl-x");

const helperUrl = pathToFileURL(path.join(root, libRel)).href;
const helper = await import(helperUrl);
assert.equal(helper.parseFflXVideoId(""), "");
assert.equal(helper.parseFflXVideoId(undefined), "");
assert.equal(helper.parseFflXVideoId("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
assert.equal(helper.parseFflXVideoId("too-short"), "");
assert.equal(helper.parseFflXVideoId("!!!!!!!!!!!"), "");
assert.equal(helper.parseFflXVideoId("dQw4w9WgXcQextra"), "");
assert.equal(helper.fflXEmbedSrc("dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0");
assert.equal(helper.fflXEmbedSrc("nope"), "");

function helperIdWithEnv(value) {
  const env = { ...process.env };
  if (value == null) delete env.FFL_X_VIDEO_ID;
  else env.FFL_X_VIDEO_ID = value;
  const out = execFileSync(
    process.execPath,
    ["--input-type=module", "-e", `import { FFL_X_VIDEO_ID } from ${JSON.stringify(helperUrl)}; process.stdout.write(FFL_X_VIDEO_ID);`],
    { env, encoding: "utf8" },
  );
  return out;
}
assert.equal(helperIdWithEnv(null), "", "unset env yields empty ID");
assert.equal(helperIdWithEnv("dQw4w9WgXcQ"), "dQw4w9WgXcQ", "valid 11-char ID is accepted");
assert.equal(helperIdWithEnv("not-a-valid-id"), "", "invalid string is rejected");
ok("helper handles unset, valid 11-char ID, and invalid string");

function visibleAndAlt(html) {
  const alts = [...html.matchAll(/\balt="([^"]*)"/g)].map((m) => m[1]).join("\n");
  const text = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ");
  return `${text}\n${alts}`;
}

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const htmlPath = path.join(dist, "ffl-x", "index.html");
  assert.ok(fs.existsSync(htmlPath), "dist/ffl-x/index.html exists");
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.coriolisagency\.com\/ffl-x"/, "built canonical");
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, "built page is indexable");
  assert.doesNotMatch(html, /data-promo-bar|data-promo-msg|aria-label="Promotion"/, "no promo bar");
  assert.ok(html.includes(`<title>${TITLE}</title>`), "built title");
  assert.ok(html.includes(`content="${DESCRIPTION}"`), "built meta description");
  assert.match(html, /<h1[^>]*>FFL X<\/h1>/, "built H1");
  assert.match(html, /CORIOLIS · FFL X/, "built eyebrow");
  assert.ok(html.includes("Managed Ecommerce as a Service"), "built subtitle");
  assert.ok(html.includes(LEDE), "built lede");
  assert.ok(html.includes("Watch the FFL X overview"), "built video heading");
  assert.ok(html.includes("This short video walks through how Coriolis runs your online store and the three jobs connected to it."), "built video intro");
  assert.ok(html.includes("Four jobs, handled by experienced people"), "built jobs heading");
  assert.ok(html.includes("Ecommerce (FFL Accelerator)"), "built card 1");
  assert.ok(html.includes("Your store counter, synced online (FFL Point of Sale)"), "built card 2");
  assert.ok(html.includes("Digital security (FFL Firewall)"), "built card 3");
  assert.ok(html.includes("Overall operations (FFL Messenger)"), "built card 4");
  assert.ok(html.includes("Experienced people running a stack built around your store"), "built stack heading");
  assert.ok(html.includes(STACK), "built stack body");
  assert.ok(html.includes(CLOSE), "built closing line");
  assert.match(html, /href="\/ecommerce"[^>]*>Explore managed ecommerce</, "ecommerce CTA");
  assert.match(html, /href="\/contact"[^>]*>Talk to Coriolis</, "contact CTA");
  assert.match(html, /href="\/ecommerce"[^>]*>Learn about managed ecommerce</, "accelerator card link");
  assert.match(html, /href="\/ffl-firewall"[^>]*>Learn about FFL Firewall</, "Firewall card links /ffl-firewall");
  assert.match(html, /href="https:\/\/www\.fflmessenger\.com"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*>Visit FFL Messenger</, "Messenger opens in a new tab");
  assert.doesNotMatch(html, /href="\/shot-show"/, "no /shot-show link until that route is on main");
  assert.doesNotMatch(html, /youtube-nocookie\.com\/embed\//, "default build has no video iframe");
  assert.match(html, /FFL X overview video/, "overview fallback card when video ID is unset");
  assert.doesNotMatch(html, /<iframe\b/, "no dead iframe in the default build");

  const builtAccelerator = html.indexOf("ffl-accelerator-lockup-dark.png");
  const builtPos = html.indexOf("ffl-point-of-sale-lockup-dark.png");
  const builtFirewall = html.indexOf("ffl-firewall-lockup-dark.png");
  const builtMessenger = html.indexOf("ffl-messenger-lockup-dark.png");
  assert.ok(
    builtAccelerator !== -1 && builtAccelerator < builtPos && builtPos < builtFirewall && builtFirewall < builtMessenger,
    "built card order is Accelerator, Point of Sale, Firewall, Messenger",
  );

  for (const term of forbidden) {
    assert.equal(html.toLowerCase().includes(term.toLowerCase()), false, `built HTML has ${term}`);
  }
  assert.doesNotMatch(html, /[—–]/, "built HTML has an em or en dash");
  assert.doesNotMatch(visibleAndAlt(html), /--/, "visible text or alt has --");

  for (const [rel, sha] of lockups) {
    const distRel = rel.replace(/^public\//, "");
    const buf = fs.readFileSync(path.join(dist, distRel));
    assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), sha, `dist ${distRel} sha256`);
  }
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  assert.ok(maps.length > 0, "built sitemap present");
  const sitemapXml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.match(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-x<\/loc>/, "sitemap lists /ffl-x");
  ok("built HTML, sitemap, lockups, card order, and default overview card");
}

console.log("ok  ffl-x");
