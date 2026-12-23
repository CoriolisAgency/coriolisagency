// Evergreen /ffl-x explainer: route, canonical, sitemap, indexable, lockups,
// forbidden public strings, and the FFL_X_VIDEO_ID helper.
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

const forbidden = [
  "placeholder",
  "Gun Runner POS",
  "Manhattan",
  "warehouse",
  "Lipsey",
  "$369",
  "$469",
  "$569",
  "$500",
  "$2,500",
];
for (const term of forbidden) {
  assert.equal(page.toLowerCase().includes(term.toLowerCase()), false, `${pageRel} has ${term}`);
  assert.equal(lib.toLowerCase().includes(term.toLowerCase()), false, `${libRel} has ${term}`);
}
assert.doesNotMatch(page, /standalone POS|launch(?:ing)? (?:our|a) POS|Coriolis POS/i);
ok("source has none of the locked forbidden strings");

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

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const htmlPath = path.join(dist, "ffl-x", "index.html");
  assert.ok(fs.existsSync(htmlPath), "dist/ffl-x/index.html exists");
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.coriolisagency\.com\/ffl-x"/, "built canonical");
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, "built page is indexable");
  assert.doesNotMatch(html, /data-promo-bar|data-promo-msg|aria-label="Promotion"/, "no promo bar");
  assert.match(html, /<h1[^>]*>FFL X<\/h1>/, "built H1");
  assert.match(html, /CORIOLIS · FFL X/, "built eyebrow");
  assert.match(html, /Four essential jobs\. One platform\./, "built subtitle");
  assert.match(
    html,
    /Every licensed FFL juggles the same jobs, from the website and the email list to the counter up front and the crew behind it\. Coriolis built FFL X to pull those four together, and SHOT Show 2027 on January 19 is where you'll get your first look\./,
    "built opening copy",
  );
  assert.match(html, /Ecommerce, security, the counter, and the team, all under one name: FFL X\./, "built recap");
  assert.match(html, /href="\/ecommerce"[^>]*>Explore managed ecommerce</, "ecommerce CTA");
  assert.match(html, /href="\/contact"[^>]*>Talk to Coriolis</, "contact CTA");
  assert.doesNotMatch(html, /href="\/shot-show"/, "no /shot-show link until that route is on main");
  assert.match(html, /href="\/ffl-firewall"/, "Firewall card links /ffl-firewall");
  assert.match(html, /href="https:\/\/www\.fflmessenger\.com"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/, "Messenger opens in a new tab");
  assert.doesNotMatch(html, /youtube-nocookie\.com\/embed\//, "default build has no video iframe");
  assert.match(html, /FFL X explainer video coming soon/, "coming-soon card when video ID is unset");
  assert.doesNotMatch(html, /<iframe\b/, "no dead iframe in the default build");
  for (const term of forbidden) {
    assert.equal(html.toLowerCase().includes(term.toLowerCase()), false, `built HTML has ${term}`);
  }
  for (const [rel, sha] of lockups) {
    const distRel = rel.replace(/^public\//, "");
    const buf = fs.readFileSync(path.join(dist, distRel));
    assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), sha, `dist ${distRel} sha256`);
  }
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  assert.ok(maps.length > 0, "built sitemap present");
  const sitemapXml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.match(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-x<\/loc>/, "sitemap lists /ffl-x");
  ok("built HTML, sitemap, lockups, and default coming-soon card");
}

console.log("ok  ffl-x");
