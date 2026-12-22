#!/usr/bin/env node
/**
 * CA-FFLF-DOWNLOAD-PAGE / CA-NAV-FFLF / CA-FFLF-INDEX guard: /ffl-filters is the
 * indexable download page for the latest FFL Filters release (fflfVersion, "(beta)" label), served from the permanent GitHub release
 * asset (never the latest release tag). The header nav (desktop and mobile) links to the page as
 * "FFL Filters"; nothing else in the repo may link to the page or a zip. The older 1.3.7
 * zip remains in public/downloads/ and must stay unlinked. Checks the zip bytes, the page's buttons,
 * that the page is in the sitemap and lastmod, that vercel.json has no X-Robots-Tag on this path,
 * and that IndexNow still refuses /ffl-filters/connect and /downloads/. If dist/ exists
 * (after `npm run build`), also checks the built sitemap, page, and that only the header links to it.
 * CA-FFLF-OG-IMAGE: also asserts the 1200x630 JPEG, page-only OG/Twitter tags with absolute URLs,
 * and Brandy's alt text verbatim (quotes escaped in the built HTML).
 * CA-FFLF-HERO: also asserts Brandy's Glock hero <picture> (src, alt, width/height, eager loading).
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
// CA-TOPBAR-FFL-FILTERS: the sitewide promo bar carries the one allowed /ffl-filters link (and the word "free"); scripts/test-ca-topbar.mjs guards its exact text and link.
const stripPromoBar = (s) => s.replace(/<aside[^>]*data-promo-bar[\s\S]*?<\/aside>/, "<!--ca-promo-bar-ffl-filters-->");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

// 1. The leftover self-hosted 1.3.7 zip stays on disk, unlinked, and unchanged.
const zip = fs.readFileSync(path.join(root, "public/downloads/ffl-filters-1.3.7.zip"));
assert.equal(zip.length, 276008, "legacy 1.3.7 zip size");
assert.equal(
  crypto.createHash("sha256").update(zip).digest("hex"),
  "a45910e694e7092ee01bd5f1f98a1855e4377fdb659a653d198647e815ac333c",
  "legacy 1.3.7 zip sha256",
);
assert.equal(zip.subarray(0, 4).toString("hex"), "504b0304", "legacy 1.3.7 zip magic (not an LFS pointer)");

// 2. Page: indexable (CA-FFLF-INDEX), every download button has the fflfVersion (beta) label and the GH asset href, contact goes to /contact.
const pageRel = "src/pages/ffl-filters/index.astro";
const page = read(pageRel);
// CA-FFLF-PAGE-VERSION-SYNC: fflfVersion is the page's one version constant; everything below derives from it.
const verDecl = [...page.matchAll(/const fflfVersion = "([^"]*)";/g)];
assert.equal(verDecl.length, 1, "page declares fflfVersion exactly once");
const ver = verDecl[0][1];
assert.match(ver, /^\d+\.\d+\.\d+$/, "fflfVersion is x.y.z");
const verRe = ver.replace(/\./g, "\\.");
const downloadUrl = `https://github.com/CoriolisAgency/ffl-filters-releases/releases/download/v${ver}/ffl-filters-${ver}.zip`;
assert.ok(page.includes("const download = `https://github.com/CoriolisAgency/ffl-filters-releases/releases/download/v${fflfVersion}/ffl-filters-${fflfVersion}.zip`;"), "download URL derives from fflfVersion");
// No other x.y.z literal anywhere in the page source: every version mention must use {fflfVersion}.
// The changelog constant is release-notes text and may name an earlier version (e.g. "in 1.4.1"), so it is excluded.
{
  const changelogDecl = [...page.matchAll(/const fflfChangelog =\s*"([^"]+)";/g)];
  assert.equal(changelogDecl.length, 1, "page declares fflfChangelog exactly once, as a plain string");
  const stripped = page.replace(verDecl[0][0], "").replace(changelogDecl[0][0], "");
  const stray = stripped.match(/\b\d+\.\d+\.\d+\b/g) ?? [];
  assert.deepEqual(stray, [], "page hardcodes a version outside fflfVersion");
  assert.match(page, /<p class="mt-1 text-xs text-zinc-500" data-fflf-changelog>\{fflfChangelog\}<\/p>/, "changelog line renders fflfChangelog");
}
assert.doesNotMatch(page, /^\s*noindex\s*$/m, "page must not pass noindex to BaseLayout");
assert.doesNotMatch(page, /\brobots\s*=/, "page must not set a robots prop");
assert.doesNotMatch(page, /releases\/(?:download\/)?latest/, "download must not use the latest tag");
assert.ok(page.includes("const downloadLabel = `Download FFL Filters ${fflfVersion} (beta)`;"), "label derives from fflfVersion and keeps (beta)");
const dl = [...page.matchAll(/<a href=\{download\}[^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
assert.equal(dl.length, 2, "two download buttons");
for (const label of dl) assert.equal(label, "{downloadLabel}");
assert.doesNotMatch(page.replace(/downloadLabel = `[^`]*`/, ""), /Download FFL Filters (?:\{fflfVersion\}|\d)(?! zip file)/, "no unlabelled download button text");
assert.match(page, /withBase\("contact"\)/);
assert.match(page, /Version \{fflfVersion\} . Free . GPLv2 or later/);
assert.match(page, /Get FFL Filters \{fflfVersion\}<\/h2>/);
assert.match(page, /Download the FFL Filters \{fflfVersion\} zip file from this page and keep it zipped\./);
assert.match(read("src/layouts/BaseLayout.astro"), /noindex && <meta name="robots" content="noindex, nofollow" \/>/);

// CA-FFLF-DOWNLOAD-GATE: the page mounts the gate and keeps the two zip links.
assert.match(page, /import FflFiltersDownloadGate from "\.\.\/\.\.\/components\/FflFiltersDownloadGate\.astro";/);
assert.match(page, /<FflFiltersDownloadGate href=\{download\} \/>/);


// 2b. CA-FFLF-OG-IMAGE: exact JPEG, page-only props, layout emits width/height/alt when set.
const ogRel = "public/og/ffl-filters-og.jpg";
const ogBuf = fs.readFileSync(path.join(root, ogRel));
assert.equal(ogBuf.length, 114423, "og image size");
assert.equal(
  crypto.createHash("sha256").update(ogBuf).digest("hex"),
  "c0dff4fd6092235767ee53082925407602ce6b4e881e362a638829ce07e68da2",
  "og image sha256",
);
assert.equal(ogBuf.subarray(0, 3).toString("hex"), "ffd8ff", "jpeg magic");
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
const ogDim = jpegSize(ogBuf);
assert.equal(ogDim.w, 1200, "og image width");
assert.equal(ogDim.h, 630, "og image height");

const ogAbs = "https://www.coriolisagency.com/og/ffl-filters-og.jpg";
const ogAlt =
  'The FFL Filters logo and the headline "A free WooCommerce filter plugin built for FFL dealers" sit on a dark navy background. Beside them, a browser window shows a shop page filtered to Glock and 9mm Luger, with the filter panel on the left and Glock G17 V, G45 V, G19 V and G26 V pistol cards.';
assert.match(page, /const ogImage = "og\/ffl-filters-og\.jpg";/);
assert.match(page, /ogImagePath=\{ogImage\}/);
assert.match(page, /ogImageWidth=\{1200\}/);
assert.match(page, /ogImageHeight=\{630\}/);
assert.match(page, /ogImageAlt=\{ogImageAlt\}/);
assert.ok(page.includes(ogAlt), "page ships Brandy alt verbatim");

const layout = read("src/layouts/BaseLayout.astro");
assert.match(layout, /ogImageAlt\?: string;/);
assert.match(layout, /ogImageWidth\?: number;/);
assert.match(layout, /ogImageHeight\?: number;/);
assert.match(layout, /property="og:image:width"/);
assert.match(layout, /property="og:image:height"/);
assert.match(layout, /property="og:image:alt"/);
assert.match(layout, /name="twitter:card" content="summary_large_image"/);
assert.match(layout, /name="twitter:image"/);
assert.match(layout, /name="twitter:image:alt"/);
assert.match(layout, /ogImageWidth != null/);
assert.match(layout, /ogImageHeight != null/);
assert.match(layout, /ogImageAlt \? \(/);


// 2c. CA-FFLF-HERO: exact files, Brandy's <picture> markup (paths via withBase), eager loading.
const heroAlt =
  "A browser window shows a shop page filtered to Glock and 9mm Luger, with the filter panel's chips, In Stock switch, and open Brand and Caliber groups on the left. Beside the panel are Glock pistol cards.";
const heroFiles = [
  { rel: "public/brand/ffl-filters/hero/ffl-filters-hero-desktop-1440x1152.webp", sha: "29f4a1c84ee05f60ed9a6c293d4ead939aff50cbe015a9fa6d98e9e0e39691c1", w: 1440, h: 1152, magic: "52494646", kind: "webp" },
  { rel: "public/brand/ffl-filters/hero/ffl-filters-hero-desktop-1440x1152.jpg", sha: "ffb788934722ccfa76d8c99957aaed0b5331b93d2c251a6cff590db293e9978a", w: 1440, h: 1152, magic: "ffd8ff", kind: "jpeg" },
  { rel: "public/brand/ffl-filters/hero/ffl-filters-hero-mobile-750x1200.webp", sha: "af54e8cd9791f6576f9c4a8daab9cd62d9fb38a228f29bb270bf8b246a200926", w: 750, h: 1200, magic: "52494646", kind: "webp" },
  { rel: "public/brand/ffl-filters/hero/ffl-filters-hero-mobile-750x1200.jpg", sha: "2b32d0604c371123ecc8bf1af39fa985eb3de0ccd6c80e90a650bd22ef6bac9e", w: 750, h: 1200, magic: "ffd8ff", kind: "jpeg" },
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
assert.match(page, /<picture>/);
assert.match(page, /media="\(min-width: 640px\)" type="image\/webp" srcset=\{withBase\("brand\/ffl-filters\/hero\/ffl-filters-hero-desktop-1440x1152\.webp"\)\} width="1440" height="1152"/);
assert.match(page, /media="\(min-width: 640px\)" srcset=\{withBase\("brand\/ffl-filters\/hero\/ffl-filters-hero-desktop-1440x1152\.jpg"\)\} width="1440" height="1152"/);
assert.match(page, /type="image\/webp" srcset=\{withBase\("brand\/ffl-filters\/hero\/ffl-filters-hero-mobile-750x1200\.webp"\)\} width="750" height="1200"/);
assert.match(page, /withBase\("brand\/ffl-filters\/hero\/ffl-filters-hero-mobile-750x1200\.jpg"\)/);
assert.ok(page.includes(heroAlt), "page ships Brandy hero alt verbatim");
assert.match(page, /width="750"/);
assert.match(page, /height="1200"/);
assert.match(page, /fetchpriority="high"/);
assert.match(page, /decoding="async"/);
assert.match(page, /loading="eager"/);
assert.match(page, /class="mt-10 block h-auto w-full rounded-\[14px\]"/);
// Hero sits directly after the version line and its changelog line (CA-FFLF-PAGE-VERSION-SYNC); page copy is otherwise unchanged.
assert.match(page, /Version \{fflfVersion\} . Free . GPLv2 or later<\/p>\s*<p class="mt-1 text-xs text-zinc-500" data-fflf-changelog>\{fflfChangelog\}<\/p>\s*<picture>/);
// OG tags stay exactly as they were.
assert.match(page, /const ogImage = "og\/ffl-filters-og\.jpg";/);
assert.match(page, /ogImageWidth=\{1200\}/);
assert.match(page, /ogImageHeight=\{630\}/);

// 3. Nothing else links to the page or the zip.
// CA-NAV-FFLF: the header item in src/lib/nav.ts (rendered by SiteChrome for desktop and mobile)
// is the one allowed internal link. Footer and the /case-studies page stay unchanged.
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: root, encoding: "utf8" })
  .split(/\r?\n/)
  .filter((f) => f && /\.(astro|ts|tsx|js|mjs|md|mdx|json|txt|html|xml|css|yml|yaml)$/.test(f));
const allowed = new Set([
  pageRel,
  "astro.config.mjs",
  "vercel.json",
  "scripts/gen-lastmod.mjs",
  "lastmod.json",
  "scripts/indexnow-submit.mjs",
  "scripts/test-ffl-filters-download.mjs",
  "tests/ffl-filters-download-gate.spec.ts",
  // robots.txt may mention /ffl-filters paths historically; a crawl rule, not a link.
  "public/robots.txt",
  // CA-SEO-LATTICE-DOCS (Paul 2026-12-04 5:38 AM ET retired CA-NAV-FFLF): the lattice documents /ffl-filters; the links stay.
  "docs/seo-lattice.md",
]);
// Wave A (Paul lock 2026-12-22 6:25 AM ET): /stack and /about body copy link /ffl-filters.
const waveAFflFiltersPages = new Set(["src/lib/stack.ts", "src/pages/about.astro"]);
const pageRef = /\/ffl-filters(?!\/connect|-connect)(?=["'`)\s/?#]|$)/m;
// FFL Firewall zips also live under /downloads/ (Paul 10:28 AM ET, FFL Filters pattern), so only other /downloads/ paths count.
const zipRef = /ffl-filters-\d+\.\d+\.\d+\.zip|\/downloads\/(?!ffl-firewall-)|ffl-filters-releases/;
const navRel = "src/lib/nav.ts";
const nav = read(navRel);
// CA-HEADER-NAV-CTA (Paul 5:50 PM ET): FFL Plugins left the header (dropdown and FFL Ecommerce child); the one internal link is now the footer's FFL Plugins link.
assert.doesNotMatch(nav, /ffl-filters|FFL Plugins|FFL Filters/, "header nav no longer links FFL Filters or FFL Plugins");
// CA-FFL-SOVEREIGNTY: Case Studies is a child of the FFL Ecommerce dropdown, not a top-level item.
assert.match(nav, /label:\s*"FFL Ecommerce",\s*children:\s*\[[\s\S]*?label:\s*"Case Studies"/, "Case Studies must sit in the FFL Ecommerce dropdown");
{
  assert.match(nav, /label:\s*"FFL Dropshipping",\s*children:\s*\[[\s\S]*?href:\s*"firearms-dropshipping",\s*label:\s*"FFL Dropshipping"[\s\S]*?href:\s*"ffl-cockpit",\s*label:\s*"FFL Cockpit"/, "FFL Dropshipping dropdown keeps firearms-dropshipping and includes FFL Cockpit");
  const drop = nav.indexOf('{ href: "firearms-dropshipping", label: "FFL Dropshipping" }');
  const cockpitAt = nav.indexOf('{ href: "ffl-cockpit", label: "FFL Cockpit" }');
  const pos = nav.indexOf('href: "gun-store-pos"');
  assert.ok(drop !== -1 && cockpitAt !== -1 && pos !== -1, "header nav missing Dropshipping, FFL Cockpit, or POS");
  assert.ok(drop < cockpitAt && cockpitAt < pos, "FFL Dropshipping dropdown (with FFL Cockpit) sits before Gun Store POS");
  assert.doesNotMatch(nav, /href:\s*"firearms-dropshipping",\s*label:\s*"FFL Dropshipping"\s*\},\s*\{\s*href:\s*"ffl-filters",\s*label:\s*"FFL Filters"/, "FFL Filters must not stay a top-level item after FFL Dropshipping");
}
assert.doesNotMatch(nav, zipRef, `${navRel} links to the 1.3.7 zip`);
// CA-POPUP-FFL-FILTERS (Paul 2026-11-21 10:08 AM ET: "...link it to the /ffl-filters page and make that the
// active pop-up on the CA site"): the FFL Filters pop-up files may name /ffl-filters (CTA href and deny list).
// Kept out of `allowed` so the src-allowance check below still holds for everything else.
const fffPopupFiles = new Set([
  "src/lib/ffl-filters-popup.ts",
  "src/components/FflFiltersPopup.astro",
  "public/popup/ffl-filters-popup.js",
  "scripts/test-ffl-filters-popup.mjs",
]);
for (const f of files) {
  if (allowed.has(f) || fffPopupFiles.has(f) || waveAFflFiltersPages.has(f) || f === "package-lock.json" || f === navRel) continue;
  if (!fs.existsSync(path.join(root, f))) continue;
  const src = read(f);
  assert.doesNotMatch(src, pageRef, `${f} links to /ffl-filters`);
  assert.doesNotMatch(src, zipRef, `${f} links to the 1.3.7 zip`);
}
for (const f of [...allowed].filter((f) => f !== pageRel && f.startsWith("src/"))) assert.fail(`unexpected src allowance ${f}`);

// CA-FFLF-DOWNLOAD-GATE: modal markup, no page/zip literals in the new component.
const gateRel = "src/components/FflFiltersDownloadGate.astro";
const gate = read(gateRel);
assert.match(gate, /role="dialog"/);
assert.match(gate, /aria-modal="true"/);
assert.match(gate, /a\[data-download\]/);
assert.match(gate, /name="company"/);
assert.match(gate, /name="website"/);
assert.match(gate, /name="email"/);
assert.match(gate, /name="company_url"/);
assert.match(gate, /mailto:support@coriolisagency\.com/);
assert.match(gate, /write to\{' '\}/);
assert.match(gate, /"Escape"/);
assert.match(gate, /\/api\/lead/);
assert.match(gate, /window\.location\.assign\(href\)/, "cross-origin download uses location.assign");
assert.doesNotMatch(gate, /releases\/(?:download\/)?latest/, "gate must not use the latest tag");
assert.doesNotMatch(gate, pageRef, `${gateRel} mentions the page path`);
assert.doesNotMatch(gate, zipRef, `${gateRel} mentions the zip`);

// 4. Sitemap + lastmod: /ffl-filters is included (CA-FFLF-INDEX). Connect stays out.
const cfg = read("astro.config.mjs");
assert.doesNotMatch(cfg, /!\/\\\/ffl-filters\\\/\?\$\/\.test\(new URL\(page\)\.pathname\)/, "sitemap filter must not exclude /ffl-filters");
assert.match(cfg, /\/ffl-filters\/connect/, "sitemap filter still excludes /ffl-filters/connect");
assert.doesNotMatch(read("scripts/gen-lastmod.mjs"), /"\/ffl-filters",/);
assert.ok(JSON.parse(read("lastmod.json"))["/ffl-filters"], "/ffl-filters must be in lastmod.json");

// 5. vercel.json headers.
const vercel = JSON.parse(read("vercel.json"));
const hdr = (src) => Object.fromEntries((vercel.headers.find((h) => h.source === src)?.headers ?? []).map((h) => [h.key, h.value]));
assert.equal(hdr("/ffl-filters")["X-Robots-Tag"], undefined, "no X-Robots-Tag on /ffl-filters");
assert.equal(hdr("/ffl-firewall")["X-Robots-Tag"], undefined, "no X-Robots-Tag on /ffl-firewall");
assert.equal(hdr("/downloads/(.*)")["X-Robots-Tag"], "noindex, nofollow");
const robotsTxt = read("public/robots.txt");
assert.doesNotMatch(robotsTxt, /Disallow:\s*\/ffl-filters\/?\s*$/m, "robots.txt must not disallow /ffl-filters");
assert.doesNotMatch(robotsTxt, /^Disallow: \/ffl-firewall$/m, "robots.txt does not disallow /ffl-firewall");
assert.equal(hdr("/downloads/(.*)\\.zip")["Content-Type"], "application/zip");
assert.ok(vercel.rewrites.some((r) => r.source === "/ffl-filters/connect" && r.destination === "/api/ffl-filters-connect"), "connect rewrite intact");

// 6. IndexNow may submit the canonical /ffl-filters URL (do not invoke the script here).
// It still refuses the trailing-slash variant, /ffl-filters/connect, and the zip.
for (const u of ["https://www.coriolisagency.com/ffl-filters/", "https://www.coriolisagency.com/ffl-filters/connect", "https://www.coriolisagency.com/downloads/ffl-filters-1.3.7.zip"]) {
  let code = 0;
  try {
    execFileSync(process.execPath, [path.join(root, "scripts/indexnow-submit.mjs"), u], { stdio: "pipe", env: { ...process.env, INDEXNOW_KEY: "test-key-not-used" } });
  } catch (e) {
    code = e.status;
  }
  assert.equal(code, 2, `indexnow refuses ${u}`);
}

// Redirect stubs (Astro meta-refresh pages with no real body) are not full
// chrome pages. A real page missing <header> must still fail the header check.
function isRedirectStub(html) {
  if (!/<meta\b[^>]*\bhttp-equiv\s*=\s*(["']?)refresh\1/i.test(html)) return false;
  if (/<(header|main|section|nav|h1|footer)\b/i.test(html) || /id="nav-drawer"/.test(html)) return false;
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  const text = (bodyMatch ? bodyMatch[1] : "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text === "" || /^Redirecting(\s+from\s+\S+\s+to\s+\S+)?$/i.test(text);
}

{
  const fixture = "<!doctype html><title>No header</title><body><p>A real page with no header and no refresh.</p></body>";
  assert.equal(isRedirectStub(fixture), false, "a page with no refresh must not be treated as a redirect stub");
  assert.throws(
    () => assert.ok(fixture.match(/<header\b[\s\S]*?<\/header>/), "fixture-no-header missing <header>"),
    (err) => err instanceof assert.AssertionError && /fixture-no-header missing <header>/.test(err.message),
  );
}

// 7. Built output, when present.
const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const maps = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  assert.ok(maps.length > 0, "built sitemap present");
  const sitemapXml = maps.map((m) => fs.readFileSync(path.join(dist, m), "utf8")).join("\n");
  assert.match(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-filters<\/loc>/, "sitemap lists canonical /ffl-filters");
  assert.doesNotMatch(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-filters\/<\/loc>/, "sitemap must not list trailing-slash /ffl-filters/");
  assert.doesNotMatch(sitemapXml, /\/ffl-filters\/connect/, "sitemap must not list connect");
  assert.match(sitemapXml, /<loc>https:\/\/www\.coriolisagency\.com\/ffl-firewall<\/loc>/, "sitemap lists /ffl-firewall");
  const html = fs.readFileSync(path.join(dist, "ffl-filters", "index.html"), "utf8");
  assert.doesNotMatch(html, /<meta name="robots"/, "built /ffl-filters has no robots meta");
  assert.equal((html.split(downloadUrl).length - 1), 3, "GH asset URL appears on both buttons and data-file");
  assert.equal(html.split(`href="${downloadUrl}"`).length - 1, 2, "two button hrefs point at the GH asset");
  assert.ok(html.includes(`data-file="${downloadUrl}"`), "gate data-file is the GH asset");
  assert.doesNotMatch(html, /releases\/(?:download\/)?latest/);
  assert.equal(html.split(`Download FFL Filters ${ver} (beta)`).length - 1, 2);
  assert.ok(html.includes(`Version ${ver} `), "built version line shows fflfVersion");
  assert.ok(html.includes(`Get FFL Filters ${ver}</h2>`), "built download heading shows fflfVersion");
  assert.ok(html.includes(`Download the FFL Filters ${ver} zip file`), "built install step shows fflfVersion");
  // CA-FFLF-PAGE-VERSION-SYNC: every FFL Filters version in the built page equals fflfVersion.
  for (const m of html.matchAll(/(?:FFL Filters|Version) (\d+\.\d+\.\d+)|releases\/download\/v(\d+\.\d+\.\d+)\/ffl-filters-(\d+\.\d+\.\d+)\.zip/g)) {
    for (const v of m.slice(1).filter(Boolean)) assert.equal(v, ver, `built page shows FFL Filters ${v}, expected ${ver}`);
  }
  assert.match(html, /data-fflf-changelog>[^<]+<\/p>/, "built page shows the changelog line");
  assert.match(html, /role="dialog"/);
  assert.match(html, /data-fflf-dl-gate/);
  assert.match(html, /mailto:support@coriolisagency\.com/);
  assert.match(html, /write to <a href="mailto:support@coriolisagency\.com"/);
  assert.doesNotMatch(html, /write tosupport@/);
  assert.equal((html.match(/data-download="(hero|footer)"/g) ?? []).length, 2);
  const ogAbsRe = ogAbs.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ogAltEsc = ogAlt.replaceAll('"', "&quot;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  assert.match(html, new RegExp(`<meta property="og:image" content="${ogAbsRe}"`));
  assert.match(html, /<meta property="og:image:width" content="1200"/);
  assert.match(html, /<meta property="og:image:height" content="630"/);
  assert.match(html, new RegExp(`<meta property="og:image:alt" content="${ogAltEsc}"`));
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, new RegExp(`<meta name="twitter:image" content="${ogAbsRe}"`));
  assert.match(html, new RegExp(`<meta name="twitter:image:alt" content="${ogAltEsc}"`));
  const distOg = fs.readFileSync(path.join(dist, "og", "ffl-filters-og.jpg"));
  assert.equal(
    crypto.createHash("sha256").update(distOg).digest("hex"),
    "c0dff4fd6092235767ee53082925407602ce6b4e881e362a638829ce07e68da2",
    "dist og image sha256",
  );
  const heroAltEsc = heroAlt.replaceAll('"', "&quot;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  assert.match(html, /<picture>/);
  assert.match(html, /<source media="\(min-width: 640px\)" type="image\/webp" srcset="\/brand\/ffl-filters\/hero\/ffl-filters-hero-desktop-1440x1152\.webp" width="1440" height="1152"/);
  assert.match(html, /<source media="\(min-width: 640px\)" srcset="\/brand\/ffl-filters\/hero\/ffl-filters-hero-desktop-1440x1152\.jpg" width="1440" height="1152"/);
  assert.match(html, /<source type="image\/webp" srcset="\/brand\/ffl-filters\/hero\/ffl-filters-hero-mobile-750x1200\.webp" width="750" height="1200"/);
  assert.match(html, new RegExp(`<img[^>]*src="/brand/ffl-filters/hero/ffl-filters-hero-mobile-750x1200.jpg"[^>]*alt="${heroAltEsc}"`));
  assert.match(html, /<img[^>]*width="750"[^>]*height="1200"/);
  assert.match(html, /<img[^>]*fetchpriority="high"/);
  assert.match(html, /<img[^>]*decoding="async"/);
  assert.match(html, /<img[^>]*loading="eager"/);
  for (const f of heroFiles) {
    const distHeroBuf = fs.readFileSync(path.join(dist, f.rel.replace(/^public\//, "")));
    assert.equal(crypto.createHash("sha256").update(distHeroBuf).digest("hex"), f.sha, "dist " + f.rel + " sha256");
  }
  const fflHref = /<a\b[^>]*href="\/ffl-filters\/?"[^>]*>FFL Filters<\/a>/;
  const pluginsHref = /<a\b[^>]*href="\/ffl-filters\/?"[^>]*>FFL Plugins<\/a>/;
  const fwHref = /<a\b[^>]*href="\/ffl-firewall\/?"[^>]*>FFL Firewall<\/a>/;
  const cockpitHref = /<a\b[^>]*href="\/ffl-cockpit\/?"[^>]*>FFL Cockpit<\/a>/;
  const chromeOf = (html) => {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
    const drawerAt = html.indexOf('id="nav-drawer"');
    // End at the first of <script (including type="module"), <main, or <footer,
    // so page body copy cannot leak into the chrome slice.
    const scriptAt = drawerAt === -1 ? -1 : html.indexOf("<script", drawerAt);
    const mainAt = drawerAt === -1 ? -1 : html.indexOf("<main", drawerAt);
    const footerAt = drawerAt === -1 ? -1 : html.indexOf("<footer", drawerAt);
    const end = [scriptAt, mainAt, footerAt].filter((i) => i !== -1);
    const drawer =
      drawerAt === -1
        ? ""
        : html.slice(html.lastIndexOf("<div", drawerAt), end.length ? Math.min(...end) : html.length);
    return { header, drawer, chrome: header + drawer };
  };
  const assertHeaderNav = (html, rel) => {
    const { header, drawer } = chromeOf(html);
    assert.ok(header, `${rel} missing <header>`);
    assert.ok(drawer.includes('id="nav-drawer"'), `${rel} missing nav-drawer`);
    assert.doesNotMatch(header, fflHref, `${rel} desktop header must not link FFL Filters`);
    assert.doesNotMatch(drawer, fflHref, `${rel} mobile nav must not link FFL Filters`);
    assert.doesNotMatch(header, /FFL Plugins/, `${rel} desktop header must not carry FFL Plugins`);
    assert.doesNotMatch(drawer, /FFL Plugins/, `${rel} mobile nav must not carry FFL Plugins`);
    assert.doesNotMatch(header, /href="\/ffl-filters\/?"/, `${rel} desktop header must not link /ffl-filters`);
    assert.doesNotMatch(drawer, /href="\/ffl-filters\/?"/, `${rel} mobile nav must not link /ffl-filters`);
    // CA-HEADER-NAV-CTA footer link: relabelled by Paul's 10:09/10:11 AM ET lock, then removed by his 10:18 AM ET lock (2026-11-30, via Chief).
    // The site footer is the last <footer> (the Google reviews block can carry an earlier one).
    const footerAt = html.lastIndexOf("<footer");
    const footerOf = footerAt === -1 ? "" : html.slice(footerAt, html.indexOf("</footer>", footerAt) + 9);
    // Paul's 2026-11-30 10:18 AM ET footer lock (via Chief 10:18): the footer no longer carries the FFL Filters link (requirement dropped; page-body checks below stay).
    assert.equal((footerOf.match(/href="\/ffl-filters\/?"/g) ?? []).length, 0, `${rel} footer must not link /ffl-filters`);
    assert.doesNotMatch(header, fwHref, `${rel} desktop header must not link FFL Firewall`);
    assert.doesNotMatch(drawer, fwHref, `${rel} mobile nav must not link FFL Firewall`);
    assert.match(header, /<a\b[^>]*href="\/case-studies\/?"[^>]*>Case Studies<\/a>/, `${rel} desktop header missing Case Studies in the FFL Ecommerce dropdown`);
    assert.match(drawer, /<a\b[^>]*href="\/case-studies\/?"[^>]*>Case Studies<\/a>/, `${rel} mobile nav missing Case Studies in the FFL Ecommerce dropdown`);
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
    // Strip the chrome and the footer's one FFL Filters link so the checks below still catch any other /ffl-filters link.
    return html.replace(header, "").replace(drawer, "").replace(footerOf, footerOf.replace(fflHref, "<!--ca-footer-ffl-filters-->"));
  };
  // The /ffl-filters page itself also carries the header; confirm it, then keep the existing on-page checks.
  // Allow the page's own canonical href; still fail on any other non-header /ffl-filters link.
  {
    const pageBody = assertHeaderNav(html, "ffl-filters/index.html");
    const canonicalRe = /<link\b[^>]*\brel="canonical"[^>]*\bhref="https:\/\/www\.coriolisagency\.com\/ffl-filters\/?"[^>]*>|<link\b[^>]*\bhref="https:\/\/www\.coriolisagency\.com\/ffl-filters\/?"[^>]*\brel="canonical"[^>]*>/;
    assert.match(pageBody, canonicalRe, "ffl-filters/index.html missing canonical");
    assert.doesNotMatch(stripPromoBar(pageBody).replace(canonicalRe, ""), /href="(https:\/\/www\.coriolisagency\.com)?\/ffl-filters\/?"/, "ffl-filters/index.html non-header link to /ffl-filters");
  }
  // CA-PARTNERS-FFLF-FFLFW (Paul 2026-11-16 8:54 PM ET): allow exactly one
  // homepage partner-bar FFL Filters logo link, duplicated on the seamless
  // loop track. No other new homepage /ffl-filters links. FFL Firewall stays unlinked.
  const partnerBarFflHrefRe = /href="(https:\/\/www\.coriolisagency\.com)?\/ffl-filters\/?"/;
  const partnerBarFflAnchorRe = /<a\b[^>]*href="\/ffl-filters\/?"[^>]*>\s*<img\b[^>]*>\s*<\/a>/g;
  const allowHomepagePartnerBarFflFiltersLink = (body, rel) => {
    if (path.normalize(String(rel)) !== "index.html") return body;
    const sectionRe = /(<section\b[^>]*\bdata-partner-logos\b[^>]*>)([\s\S]*?)(<\/section>)/;
    const m = body.match(sectionRe);
    assert.ok(m, `${rel} missing data-partner-logos section for the partner-bar carve-out`);
    const section = m[2];
    assert.match(section, /<img\b[^>]*alt="FFL Firewall logo"/, `${rel} partner bar missing unlinked FFL Firewall logo`);
    assert.doesNotMatch(
      section,
      /<a\b[^>]*>\s*<img\b[^>]*alt="FFL Firewall logo"/,
      `${rel} FFL Firewall logo must not be wrapped in an anchor`,
    );
    const anchors = section.match(partnerBarFflAnchorRe) || [];
    assert.equal(
      anchors.length,
      2,
      `${rel} partner bar must wrap the FFL Filters logo in exactly two anchors (visible + loop track)`,
    );
    const stripped = section.replace(partnerBarFflAnchorRe, "<!--ca-partners-fflf-logo-->");
    assert.doesNotMatch(stripped, partnerBarFflHrefRe, `${rel} extra /ffl-filters href inside the partner bar`);
    return body.replace(sectionRe, `$1${stripped}$3`);
  };

  // CA-POPUP-FFL-FILTERS (Paul 2026-11-21 10:08 AM ET): allow exactly the two pop-up CTA anchors
  // (desktop modal + phone sheet) inside #fff-popup-root. No other new /ffl-filters links.
  const fffCtaRe = /<a class="fff-go" href="\/ffl-filters" data-fff-cta>/g;
  const allowFffPopupCta = (body, rel) => {
    const n = (body.match(fffCtaRe) || []).length;
    if (!n) return body;
    assert.match(body, /id="fff-popup-root"/, `${rel} pop-up CTA outside the FFL Filters pop-up`);
    assert.equal(n, 2, `${rel} FFL Filters pop-up must have exactly two CTA anchors`);
    return body.replace(fffCtaRe, "<!--ca-popup-ffl-filters-cta-->");
  };

  for (const f of fs.readdirSync(dist, { recursive: true })) {
    if (!String(f).endsWith(".html") || path.normalize(String(f)) === path.join("ffl-filters", "index.html")) continue;
    const other = fs.readFileSync(path.join(dist, String(f)), "utf8");
    if (!isRedirectStub(other)) {
      let body = stripPromoBar(allowFffPopupCta(allowHomepagePartnerBarFflFiltersLink(assertHeaderNav(other, f), f), f));
      const rel = path.normalize(String(f));
      if (rel === path.join("stack", "index.html") || rel === path.join("about", "index.html")) {
        body = body.replace(/<a\b[^>]*href="\/ffl-filters\/?"[^>]*>[\s\S]*?<\/a>/g, "<!--ca-wave-a-ffl-filters-->");
      }
      assert.doesNotMatch(body, /href="(https:\/\/www\.coriolisagency\.com)?\/ffl-filters\/?"/, `${f} non-header link to /ffl-filters`);
    }
    assert.doesNotMatch(other, /ffl-filters-1\.3\.[0-9]+\.zip/, `${f} links to the zip`);
    assert.doesNotMatch(other, /\/og\/ffl-filters-og\.jpg/, `${f} uses the FFL Filters OG image`);
  }
  console.log("test-ffl-filters-download: dist checks ok");
}
console.log("test-ffl-filters-download: ok");
