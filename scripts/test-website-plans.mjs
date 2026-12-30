// CA-WEBSITE-PLANS-PAGE (Paul 2026-11-27 4:56 PM ET via Chief 4:57): header "Website Plans" item, the /website-plans page,
// and the plan cards + setup packages shared with /ecommerce so one edit updates both.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

// 1. Header nav: one Website Plans item, same tab, no GunSearchEngine.com item (desktop and drawer both map MAIN_NAV).
const nav = read("src/lib/nav.ts");
assert.match(nav, /\{\s*href:\s*"website-plans",\s*label:\s*"Website Plans"\s*\}/, "Website Plans item links website-plans as a normal pill");
assert.doesNotMatch(nav, /href:\s*"website-plans",\s*label:\s*"Website Plans",\s*cta:\s*true/, "Website Plans is not the header CTA");
assert.doesNotMatch(nav, /gunsearchengine/i, "no GunSearchEngine.com header item");
assert.doesNotMatch(nav, /website-plans[^}]*external/, "Website Plans is not external (same tab)");
const chrome = read("src/components/SiteChrome.astro");
assert.equal([...chrome.matchAll(/MAIN_NAV\.filter\(/g)].length, 4, "desktop nav and mobile drawer both read MAIN_NAV");
// Paul's 2026-11-30 10:09/10:11 AM ET footer lock (via Chief 10:12) supersedes D-N3/D-N4: the footer family links are gone.
assert.doesNotMatch(chrome, /GunSearchEngine\.com|gunsearchengine\.com|GunStoreGame|fflintel/i, "footer family links (GSE, GunStoreGame, FFLIntel) removed");
ok("nav: Website Plans in MAIN_NAV, no GSE header item, no footer family links");

// 2. Shared components: both pages import and render them, and ecommerce.astro no longer carries its own copies.
const eco = read("src/pages/ecommerce.astro");
const wp = read("src/pages/website-plans.astro");
for (const [name, src] of [["ecommerce.astro", eco], ["website-plans.astro", wp]]) {
  assert.match(src, /import HostingPlansSection from "\.\.\/components\/HostingPlansSection\.astro"/, `${name} imports HostingPlansSection`);
  assert.match(src, /import SetupPackagesSection from "\.\.\/components\/SetupPackagesSection\.astro"/, `${name} imports SetupPackagesSection`);
  assert.match(src, /<HostingPlansSection[ />]/, `${name} renders HostingPlansSection`);
  assert.match(src, /<SetupPackagesSection[ />]/, `${name} renders SetupPackagesSection`);
}
assert.doesNotMatch(eco, /PLANS\.map|SETUP\.map|PLAN_TAGLINE_EMOJI/, "ecommerce.astro has no private copy of the plan or setup cards");
const wpBody = wp.slice(wp.indexOf("---", 3) + 3); // markup after the frontmatter comments
assert.doesNotMatch(wpBody, /PLANS|SETUP|BulletList|set:html/, "website-plans.astro composes no plan or setup cards of its own");
assert.doesNotMatch(wpBody, /<TeardownOffer band \/>/, "FX-13 teardown CTA band after setup");
assert.match(wpBody, /<FflaRunItBridge \/>/, "FX-13 run-it-for-me bridge after teardown");
const plansComp = read("src/components/HostingPlansSection.astro");
const setupComp = read("src/components/SetupPackagesSection.astro");
assert.match(plansComp, /PLANS\.map/, "plan cards read plans.ts");
assert.match(setupComp, /SETUP\.map/, "setup cards read plans.ts");
assert.ok(wp.indexOf("<HostingPlansSection") < wp.indexOf("<SetupPackagesSection"), "plan cards come before the setup packages");
assert.match(wp, /<HostingPlansSection headingTag="h1" \/>/, "the plans heading is the page H1");
ok("shared components used by /ecommerce and /website-plans, plans before setup");

// 3. H1 is the live string word for word; title and description are Brandy's strings, cleared by Karp (TITLE-META-FINAL.md, sha8 fcfc6565).
const H1 = "The five monthly plans, from Minute Man through FFL Accelerator";
assert.ok(plansComp.includes(`{"${H1}"}`), "H1 string is the plans heading in the shared component");
const TITLE = "FFL Website Hosting Plans and Setup Packages | Coriolis";
const DESC = "Compare five monthly hosting plans for your FFL store, from Minute Man at $169/mo to FFL Accelerator at $569/mo, plus two setup packages at $500 or $2,500.";
const ecoDesc = eco.match(/description="([^"]+)"/)[1];
assert.notEqual(DESC, ecoDesc, "meta description is unique, not /ecommerce's");
assert.ok(wp.includes(`description="${DESC}"`), "meta description is the cleared string verbatim");
assert.ok(wp.includes(`title="${TITLE}"`), "title is the cleared string verbatim");
assert.match(wp, /path="\/website-plans"/, "path (canonical) is /website-plans");
ok("title and description are the cleared strings; H1 is the live string");

// 4. Sitemap lastmod and IndexNow.
assert.ok(JSON.parse(read("lastmod.json"))["/website-plans"], "/website-plans is in lastmod.json");
const noIndexNow = read("scripts/indexnow-submit.mjs").match(/const NO_INDEXNOW = \[(.*?)\];/s)[1];
assert.doesNotMatch(noIndexNow, /website-plans/, "IndexNow does not refuse /website-plans (it is not in NO_INDEXNOW)");
assert.doesNotMatch(read("astro.config.mjs"), /website-plans/, "the sitemap does not filter /website-plans out");
ok("lastmod entry, IndexNow and sitemap config allow /website-plans");

// 5. Built HTML (when dist/ exists): canonical, one H1, cards on both pages, nav item, sitemap.
const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const strip = (h) => h.replace(/ data-astro-cid-[a-z0-9]+(?:="[^"]*")?/g, "");
  const built = (p) => strip(fs.readFileSync(path.join(dist, p, "index.html"), "utf8"));
  const wpHtml = built("website-plans");
  const ecoHtml = built("ecommerce");
  assert.match(wpHtml, /<link rel="canonical" href="https:\/\/www\.coriolisagency\.com\/website-plans"/, "built canonical");
  assert.doesNotMatch(wpHtml, /<meta name="robots" content="[^"]*noindex/i, "built page is indexable");
  assert.equal((wpHtml.match(/<h1[ >]/g) ?? []).length, 1, "exactly one H1");
  assert.match(wpHtml, new RegExp(`<h1 class="text-xl font-semibold text-white">${H1}</h1>`), "built H1 text");
  assert.ok(wpHtml.includes(`<title>${TITLE}</title>`), "built title");
  assert.ok(wpHtml.includes(`content="${DESC}"`), "built meta description");
  for (const [name, html] of [["/website-plans", wpHtml], ["/ecommerce", ecoHtml]]) {
    for (const id of ["minute-man", "militia", "gun-runner", "warlord", "ffl-accelerator"]) assert.ok(html.includes(`<article id="${id}"`), `${name} has the ${id} plan card`);
    assert.equal((html.match(/one-time<\/span>/g) ?? []).length, 2, `${name} has both setup packages`);
    assert.ok(html.indexOf('id="plans"') < html.indexOf('id="setup"'), `${name}: plans before setup`);
    // nav: desktop + drawer each carry the item; no GSE header anchor.
    assert.equal((html.match(/<a href="\/website-plans"[^>]*>Website Plans<\/a>/g) ?? []).length, 2, `${name} nav item (desktop and drawer)`);
    assert.doesNotMatch(html, /<a[^>]*href="https:\/\/gunsearchengine\.com\/for-dealers"/, `${name}: no GSE header item`);
    // CA-GET-STARTED: Website Plans is a normal pill, Talk to Coriolis the outline button, Get Started the yellow CTA.
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
    const drawerAt = html.indexOf('id="nav-drawer"');
    const drawerEnd = Math.min(...[html.indexOf("<script", drawerAt), html.indexOf("<main", drawerAt), html.indexOf("<footer", drawerAt)].filter((i) => i !== -1));
    const drawer = html.slice(html.lastIndexOf("<div", drawerAt), drawerEnd);
    const footerAt = html.lastIndexOf("<footer"); // the site footer is the last one
    const footer = footerAt === -1 ? "" : html.slice(footerAt, html.indexOf("</footer>", footerAt) + 9);
    assert.ok(header && drawerAt !== -1 && footer, `${name}: header, drawer and footer present`);
    for (const [where, chunk] of [["desktop header", header], ["mobile drawer", drawer]]) {
      const plans = chunk.match(/<a href="\/website-plans"[^>]*>Website Plans<\/a>/g) ?? [];
      assert.equal(plans.length, 1, `${name} ${where}: one Website Plans link`);
      assert.doesNotMatch(plans[0], /bg-\[#c8960c\]/, `${name} ${where}: Website Plans is not the yellow CTA`);
      assert.doesNotMatch(plans[0], /data-nav-cta="primary"/, `${name} ${where}: Website Plans is not the primary CTA`);
      const talk = chunk.match(/<a href="\/contact"[^>]*>\s*Talk to Coriolis\s*<\/a>/g) ?? [];
      assert.equal(talk.length, 1, `${name} ${where}: one Talk to Coriolis link at /contact`);
      assert.match(talk[0], /class="[^"]*border-zinc-500 bg-transparent[^"]*"/, `${name} ${where}: Talk to Coriolis carries the outline class`);
      assert.doesNotMatch(talk[0], /bg-\[#c8960c\]/, `${name} ${where}: Talk to Coriolis is not yellow`);
      assert.match(talk[0], /data-nav-cta="outline"/, `${name} ${where}: Talk to Coriolis is the outline CTA`);
      const started = chunk.match(/<a href="\/get-started"[^>]*>Get Started<\/a>/g) ?? [];
      assert.equal(started.length, 1, `${name} ${where}: one Get Started link`);
      assert.match(started[0], /class="[^"]*bg-\[#c8960c\][^"]*"/, `${name} ${where}: Get Started carries the yellow CTA class`);
      assert.match(started[0], /data-nav-cta="primary"/, `${name} ${where}: Get Started is the primary CTA`);
      assert.ok(chunk.indexOf("Talk to Coriolis") < chunk.indexOf(">Get Started<"), `${name} ${where}: Get Started sits after Talk to Coriolis`);
      assert.equal((chunk.match(/bg-\[#c8960c\]/g) ?? []).length, 1, `${name} ${where}: only Get Started is yellow`);
      assert.doesNotMatch(chunk, /FFL Plugins|>\s*News\s*</, `${name} ${where}: no FFL Plugins or News link`);
    }
    // Paul's 2026-11-30 10:09/10:11 AM ET footer lock (via Chief 10:12): FFL Plugins reads FFL Filters; the family links (GSE, GunStoreGame, FFLIntel) left the footer.
    // Paul's 2026-11-30 10:18 AM ET footer lock (via Chief 10:18): FFL Filters and Stack left the footer.
    assert.doesNotMatch(footer, />FFL Filters<\/a>|href="\/ffl-filters\/?"|>Stack<\/a>|href="\/stack\/?"/, `${name} footer has no FFL Filters or Stack link`);
    assert.match(footer, /<a href="\/press"[^>]*>News<\/a>/, `${name} footer links News to /press`);
    assert.doesNotMatch(footer, /gunsearchengine\.com|gunstoregame\.com|fflintel\.com/, `${name}: footer family links removed`);
  }
  // The shared blocks are byte-identical on both pages (only the plans heading tag differs: h1 here, h2 on /ecommerce).
  const block = (html, id, endId) => {
    const s = html.indexOf(`<section class="border-b border-zinc-800/80 py-12" id="${id}"`);
    assert.ok(s >= 0, `section ${id} found`);
    return html.slice(s, html.indexOf("</section>", s) + 10);
  };
  assert.equal(block(wpHtml, "plans").replace("<h1 ", "<h2 ").replace("</h1>", "</h2>"), block(ecoHtml, "plans"), "plan cards identical on both pages");
  assert.match(block(wpHtml, "plans"), /Want our team to run the store for you\? FFL Accelerator is our fully managed ecommerce plan\./, "FX-13 run-it-for-me line on the FFL Accelerator card");
  assert.match(wpHtml, /See how FFL Accelerator works/);
  assert.match(wpHtml, /href="https:\/\/fflaccelerator.com\/"/);
  assert.doesNotMatch(wpHtml, /fflaccelerator\.com\/\?[^"]*utm_/);
  assert.equal(block(wpHtml, "setup"), block(ecoHtml, "setup"), "setup packages identical on both pages");
  assert.ok(block(wpHtml, "setup").includes("<li>GunSearchEngine.com setup (free plan)</li>"), "setup bullet stays plain text on /website-plans, as on /ecommerce");
  assert.ok(block(ecoHtml, "setup").includes("<li>GunSearchEngine.com setup (free plan)</li>"), "setup bullet stays plain text on /ecommerce");
  const sm = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => fs.readFileSync(path.join(dist, f), "utf8")).join("");
  assert.match(sm, /<loc>https:\/\/www\.coriolisagency\.com\/website-plans<\/loc>/, "sitemap lists /website-plans");
  ok("built: canonical, one H1, cards identical on /website-plans and /ecommerce, nav item, sitemap");
} else {
  console.log("  skip built-HTML checks (no dist build)");
}
console.log("test-website-plans: ok");