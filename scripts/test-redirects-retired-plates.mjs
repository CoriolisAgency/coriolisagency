// Retired public plates (2026-12-19): /ai-studio and /demand-intelligence 301 to /ecommerce.
// Trailing-slash variants are listed so Vercel trailingSlash:false does not add a 308 hop.
import assert from "node:assert/strict";
import fs from "node:fs";

const v = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const redirects = v.redirects || [];
const rewrites = v.rewrites || [];
const pathRedirects = redirects.filter((r) => !r.has);

const CASES = [
  ["/ai-studio", "/ecommerce"],
  ["/ai-studio/", "/ecommerce"],
  ["/demand-intelligence", "/ecommerce"],
  ["/demand-intelligence/", "/ecommerce"],
  ["/ai-factory", "/ecommerce"],
  ["/ai-factory/", "/ecommerce"],
  ["/coriolis-agency-launches-betsy-ai-gun-search-engine-and-gun-search-agent", "/ecommerce"],
  ["/demand-intelligence-vs-retailbi", "/ffl-analytics"],
];

for (const [src, dest] of CASES) {
  const hits = pathRedirects.filter((r) => r.source === src);
  assert.equal(hits.length, 1, `${src}: want exactly one redirect`);
  const r = hits[0];
  assert.equal(r.destination, dest, `${src}: destination`);
  assert.equal(r.statusCode, 301, `${src}: must be a 301`);
  assert.ok(!pathRedirects.some((other) => other.source === dest), `${src}: ${dest} must not redirect again (single hop)`);
  assert.ok(!rewrites.some((w) => w.source === src), `${src}: must not also be a rewrite`);
}

assert.equal(
  pathRedirects.some((r) => r.destination === "/ai-studio" || r.destination === "/demand-intelligence"),
  false,
  "no remaining redirect destinations point at the retired plates",
);

const astro = fs.readFileSync(new URL("../astro.config.mjs", import.meta.url), "utf8");
assert.match(astro, /"\/ai-studio": "\/ecommerce"/);
assert.match(astro, /"\/demand-intelligence": "\/ecommerce"/);
assert.match(astro, /"\/ai-factory": "\/ecommerce"/);
assert.match(astro, /"\/demand-intelligence-vs-retailbi": "\/ffl-analytics"/);
assert.equal(
  fs.existsSync(new URL("../src/pages/demand-intelligence-vs-retailbi.astro", import.meta.url)),
  false,
  "retired /demand-intelligence-vs-retailbi page must stay unpublished",
);

console.log("test-redirects-retired-plates: ok");
