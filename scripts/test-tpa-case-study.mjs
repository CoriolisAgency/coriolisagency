// CA-CASESTUDY-BRAND-STORE (Paul 2026-12-08 5:11 PM ET via Chief: "Post it but don't link to it from the Case Study page
// until we get Jason's approval."): the route builds noindex, and nothing lists or links it (hub, cards, ItemList,
// nav, llms.txt, sitemap, lastmod). No placeholder text, sign-off, host name or held tee row on the page.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);
const SLUG = "trash-panda-armory";
const ROUTE = `/case-studies/${SLUG}`;

const data = read("src/lib/case-studies.ts");
const start = data.indexOf(`slug: "${SLUG}"`);
assert.ok(start > 0, "TPA entry exists");
const entry = data.slice(start, data.indexOf("draft:", start) + 20);
assert.match(entry, /draft:\s*true/, "TPA entry is draft (noindex, unlisted)");
assert.doesNotMatch(entry, /cardMd:/, "TPA entry has no hub card sentence");
assert.doesNotMatch(entry.replace(/^\s*\/\/.*$/gm, ""), /tee-back-preview|TPA_TEE_ROW/, "tee back-print row is held");
assert.doesNotMatch(entry, /PLACEHOLDER|WP Engine|SCAVENGE|ZERO GARBAGE/i, "no placeholder, host name or sign-off");
ok("data: draft entry, tee row held, no placeholder/host/sign-off");

assert.ok(read("astro.config.mjs").includes(`!page.includes("${ROUTE}")`), "sitemap filter drops the TPA route");
assert.ok(read("scripts/gen-lastmod.mjs").includes(`"${ROUTE}",`), "lastmod generator skips the TPA route");
assert.equal(JSON.parse(read("lastmod.json"))[ROUTE], undefined, "TPA route is not in lastmod.json");
assert.ok(!read("public/llms.txt").includes(ROUTE), "llms.txt does not list TPA");
ok("sitemap filter, lastmod and llms.txt skip it");

const allowed = new Set(["src/lib/case-studies.ts", "astro.config.mjs", "scripts/gen-lastmod.mjs", "scripts/test-tpa-case-study.mjs"]);
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((d) => {
    const rel = path.posix.join(dir, d.name);
    return d.isDirectory() ? walk(rel) : [rel];
  });
for (const rel of [...walk("src"), ...walk("scripts")]) {
  if (allowed.has(rel) || !/\.(astro|ts|tsx|mjs|js|md|mdx|json)$/.test(rel)) continue;
  assert.ok(!read(rel).includes(ROUTE), `${rel} must not link ${ROUTE}`);
}
ok("no other source file links it");

const srcs = [...entry.matchAll(/(?:src|hero|og):\s*"([^"]+)"/g)].map((m) => m[1]);
assert.equal(srcs.length, 16, "hero, og and 14 body images are referenced");
for (const s of srcs) assert.ok(fs.existsSync(path.join(root, "public", s)), `public${s} exists`);
ok(`${srcs.length} image files present`);

const built = path.join(root, "dist", "case-studies", SLUG, "index.html");
if (fs.existsSync(built)) {
  const dist = path.join(root, "dist");
  const page = fs.readFileSync(built, "utf8");
  assert.match(page, /<meta name="robots" content="noindex,nofollow"/, "built page is noindex,nofollow");
  const article = page.slice(page.indexOf("<article"), page.indexOf("</article>"));
  const text = article.replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /PLACEHOLDER|\[[A-Z ]+[:\]]/, "no placeholder text or [MARKER] in the built page");
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  const xml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.ok(!xml.includes(ROUTE), "built sitemap omits TPA");
  const hub = fs.readFileSync(path.join(dist, "case-studies", "index.html"), "utf8");
  assert.ok(!hub.includes(ROUTE) && !hub.includes("Trash Panda"), "built hub omits TPA");
  assert.ok(!fs.readFileSync(path.join(dist, "index.html"), "utf8").includes(ROUTE), "built home omits TPA");
  ok("built: noindex, no placeholders; sitemap, hub and home omit it");
}

console.log("test-tpa-case-study: ok");
