// CA-GET-STARTED (Paul 2026-12-25 11:32 AM ET): /get-started 3-step chooser and header nav CTA.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ok = (n) => console.log(`  ok  ${n}`);

const page = read("src/pages/get-started.astro");
const flow = read("src/components/GetStartedFlow.astro");
const copy = read("src/lib/get-started.ts");
const plans = read("src/lib/plans.ts");
const links = read("src/lib/links.ts");
const nav = read("src/lib/nav.ts");
const chrome = read("src/components/SiteChrome.astro");

assert.match(page, /path="\/get-started"/, "canonical path is /get-started");
assert.match(page, /<GetStartedFlow \/>/, "page renders GetStartedFlow");
assert.match(flow, /import \{ PLANS, SETUP \} from "\.\.\/lib\/plans"/, "flow imports PLANS and SETUP");
assert.match(flow, /LINKS\[s\.checkoutKey\]/, "checkout URLs come from LINKS via SETUP.checkoutKey");
assert.match(links, /getStarted: "\/get-started"/, "LINKS.getStarted is /get-started");
assert.match(links, /checkoutBasic:\s*"https:\/\/ops\.coriolisagency\.com\/api\/checkout\/setup\?sku=basic_setup"/);
assert.match(links, /checkoutRetail:\s*"https:\/\/ops\.coriolisagency\.com\/api\/checkout\/setup\?sku=retail_setup"/);
ok("page, data imports, and checkout URLs");

assert.match(nav, /\{\s*href:\s*"website-plans",\s*label:\s*"Website Plans"\s*\}/, "Website Plans is a normal pill");
assert.doesNotMatch(nav, /website-plans",\s*label:\s*"Website Plans",\s*cta:\s*true/, "Website Plans is not cta");
assert.match(nav, /\{\s*href:\s*"get-started",\s*label:\s*"Get Started",\s*cta:\s*true\s*\}/, "Get Started is the CTA");
assert.match(chrome, /Talk to Coriolis[\s\S]*MAIN_NAV\.filter\(\(item\) => item\.cta\)/, "Get Started CTA is rendered after Talk to Coriolis");
ok("nav order: Website Plans normal, Talk to Coriolis outline, Get Started gold CTA");

const BASIC = [
  "WooCommerce Installation",
  "WooCommerce Configuration",
  "WooCommerce Custom Theme",
  "Custom Homepage Design",
  "Design Review and Revisions",
  "Advanced Search, Sort, and Filtering",
  "Pricing, Taxes, and Shipping Setup",
  "FFL Cockpit configuration for stores on Militia and higher plans",
  "FFL Checkout configuration for stores on Militia and higher plans",
  "Payment Gateway Installation",
  "Email Capture Implementation",
  "GunSearchEngine.com setup (free plan)",
  "DNS Configuration (Launch)",
  "Additional custom pages $125 each",
];
const RETAIL_ADD = [
  "Advanced Theme Customization & Content",
  "Up to ten (10) custom pages",
  "Unlimited revisions",
  "Complete Email Marketing Setup",
  "Email/CRM Platform Integration",
  "Custom Email Brand Kit",
  "Custom Email Template",
  "Welcome Email Series",
  "Abandoned Cart Series",
  "Back-In-Stock Notifications",
  "Email Deliverability Optimization",
  "Google Analytics Optimization",
];
for (const line of BASIC) assert.ok(plans.includes(`"${line}"`), `plans.ts Basic line: ${line}`);
for (const line of RETAIL_ADD) assert.ok(plans.includes(`"${line}"`), `plans.ts Retail line: ${line}`);
assert.equal(BASIC.length, 14, "Basic has 14 inclusion lines");
assert.equal(RETAIL_ADD.length, 12, "Retail adds 12 lines");
assert.match(flow, /basic\.features/, "Step 3 Basic list reads SETUP");
assert.match(flow, /retailAdds/, "Step 3 Retail list reads SETUP additions");
assert.match(flow, /Everything in Basic Setup/, "Retail summary keeps the Everything in Basic Setup heading");
assert.match(flow, /Added with Retail Setup/, "Retail summary keeps the Added with Retail Setup heading");
ok("setup inclusion lists stay sourced from plans.ts");

assert.match(copy, /Sell Your Inventory/);
assert.match(copy, /Add Dropshipping/);
assert.match(copy, /VIP Support/);
assert.match(copy, /Connect POS/);
assert.match(copy, /Managed Ecommerce as a Service/);
assert.match(flow, /See what's included/);
assert.doesNotMatch(flow, /See Website Plans\./);
assert.match(flow, /whitespace-nowrap/);
assert.match(flow, /items-start/);
assert.match(flow, /data-switch-retail/);
assert.match(flow, /About email with this pairing/);
assert.match(flow, /history\.pushState/);
assert.match(flow, /popstate/);
assert.doesNotMatch(flow, /scrollTo\(0,\s*0\)/, "selecting a plan must not scroll the page to the top");
assert.doesNotMatch(flow, /scrollIntoView/, "selecting a plan must not scroll an element into view");
assert.match(flow, /class="gs-layout"/, "setup, hosting, and summary share one configurator layout");
assert.match(flow, /Due today/, "summary shows Due today");
assert.match(flow, /Monthly at onboarding/, "summary shows Monthly at onboarding");
assert.match(flow, /data-cta-setup/, "summary checkout buttons stay tied to the selected setup");
assert.doesNotMatch(flow, /ecommerce audit|teardown/i, "no ecommerce audit or teardown on /get-started");
ok("approved labels, nowrap, items-start, hint, and history wiring");

const visibleCopy = [page, flow, copy].join("\n");
assert.doesNotMatch(visibleCopy, /[\u2013\u2014]/, "no em or en dashes in get-started source");
assert.doesNotMatch(visibleCopy, /Manhattan|warehouse|Lipsey|Gun Runner POS|SHOT Show Promo|\bteardown\b/i, "no banned or embargoed words");
ok("copy hygiene: no dashes, no banned words");

assert.ok(JSON.parse(read("lastmod.json"))["/get-started"], "/get-started is in lastmod.json");
assert.doesNotMatch(read("astro.config.mjs"), /get-started/, "sitemap does not filter /get-started out");
ok("lastmod and sitemap allow /get-started");

const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  const strip = (h) => h.replace(/ data-astro-cid-[a-z0-9]+(?:="[^"]*")?/g, "");
  const html = strip(fs.readFileSync(path.join(dist, "get-started", "index.html"), "utf8"));
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.coriolisagency\.com\/get-started"/, "built canonical");
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, "exactly one H1");
  assert.match(html, /Choose your setup and hosting plan/);
  assert.doesNotMatch(html, /See Website Plans\./);
  assert.ok(html.includes("whitespace-nowrap"), "built page still uses nowrap where needed");
  assert.match(html, /items-start/, "Step 3 inclusions grid uses items-start");

  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
  const drawerAt = html.indexOf('id="nav-drawer"');
  const drawerEnd = Math.min(
    ...[html.indexOf("<script", drawerAt), html.indexOf("<main", drawerAt), html.indexOf("<footer", drawerAt)].filter((i) => i !== -1),
  );
  const drawer = html.slice(html.lastIndexOf("<div", drawerAt), drawerEnd);
  for (const [where, chunk] of [
    ["desktop header", header],
    ["mobile drawer", drawer],
  ]) {
    const labels = [...chunk.matchAll(/>(FFL Ecommerce|FFL Dropshipping|Gun Store POS|Website Plans|Talk to Coriolis|Get Started)</g)].map((m) => m[1]);
    const top = labels.filter((l, i) => labels.indexOf(l) === i);
    assert.deepEqual(
      top.filter((l) => ["Website Plans", "Talk to Coriolis", "Get Started"].includes(l)),
      ["Website Plans", "Talk to Coriolis", "Get Started"],
      `${where}: Website Plans, Talk to Coriolis, Get Started`,
    );
    const started = chunk.match(/<a href="\/get-started"[^>]*>Get Started<\/a>/)?.[0] ?? "";
    assert.match(started, /data-nav-cta="primary"/, `${where}: Get Started is primary CTA`);
    assert.match(started, /aria-current="page"/, `${where}: Get Started is current on /get-started`);
    const plansLink = chunk.match(/<a href="\/website-plans"[^>]*>Website Plans<\/a>/)?.[0] ?? "";
    assert.doesNotMatch(plansLink, /data-nav-cta="primary"/, `${where}: Website Plans is not primary CTA`);
  }
  ok("built nav order and current Get Started CTA");

  const decoded = html.replace(/&amp;/g, "&");
  for (const line of BASIC) assert.ok(decoded.includes(line), `built Basic line: ${line}`);
  for (const line of RETAIL_ADD) assert.ok(decoded.includes(line), `built Retail line: ${line}`);
  assert.ok(html.includes("Everything in Basic Setup"), "built Retail heading");
  assert.ok(html.includes("Additional custom pages $125 each"), "Basic last line present");

  const holes = (chunk) => (chunk.match(/list-bullet-holes__icon/g) ?? []).length;
  const planBlock = (id) => {
    const marker = `data-show-plan="${id}"`;
    let from = 0;
    let best = "";
    while (true) {
      const at = html.indexOf(marker, from);
      if (at === -1) break;
      const start = html.lastIndexOf("<article", at);
      const end = html.indexOf("</article>", at);
      const chunk = html.slice(start, end);
      if (chunk.includes("Your Hosting Plan Includes") && chunk.length > best.length) best = chunk;
      from = at + marker.length;
    }
    assert.ok(best, `hosting inclusions for ${id}`);
    return best;
  };
  assert.equal(holes(planBlock("minute-man")), 10, "Minute Man hosting list has 10 bullet-hole items");
  assert.equal(holes(planBlock("militia")), 17, "Militia hosting list has 17 bullet-hole items");
  assert.equal(holes(planBlock("gun-runner")), 24, "Gun Runner hosting list has 24 bullet-hole items");
  assert.equal(holes(planBlock("warlord")), 28, "Warlord hosting list has 28 bullet-hole items");
  assert.equal(holes(planBlock("ffl-accelerator")), 34, "FFL Accelerator hosting list has 34 bullet-hole items");
  ok("built inclusion counts: Basic 14, Retail 26 lines, hosting 10/17/24/28/34");

  assert.doesNotMatch(html, /GunSearchEngine\.com.{0,10}Pro Included Free/, "GSE Pro removed");
  assert.doesNotMatch(html, /<s>\$79\/month<\/s>/, "FFL Firewall strikethrough removed");
  assert.match(html, /FFL Firewall Pro Included Free/, "FFL Firewall Pro Included Free");
  assert.match(html, /href="https:\/\/gunsearchengine\.com"[^>]*target="_blank"/, "GunSearchEngine.com new-tab link");
  assert.match(html, /href="https:\/\/fflaccelerator\.com\/"/, "FFLAccelerator.com offer link");
  assert.match(html, /See the FFL Accelerator offer at FFLAccelerator\.com/);

  const checkout = [...html.matchAll(/<a\b[^>]*href="(https:\/\/ops\.coriolisagency\.com\/api\/checkout\/setup\?sku=(?:basic_setup|retail_setup))"[^>]*>/g)];
  assert.ok(checkout.length >= 2, "both Stripe checkout URLs are in the built page");
  for (const m of checkout) {
    assert.match(m[0], /target="_blank"/, `${m[1]} opens a new tab`);
    assert.match(m[0], /rel="noopener noreferrer"/, `${m[1]} has noopener noreferrer`);
  }
  assert.match(html, /Purchase Basic Setup \(\$500\)/);
  assert.match(html, /Purchase Retail Setup \(\$2,500\)/);
  assert.doesNotMatch(html, /Purchase Basic Setup —|Purchase Retail Setup —/, "checkout labels use parentheses, not dashes");

  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ");
  // SHOT-ENV-AND-CONVERSION-POLISH: the promo route shows the locked COR-SHOT-PROMO-1223 terms, which write the window as "January 1\u201331, 2027". Exempt only that phrase.
  const textNoLockedDash = text.split("January 1\u201331, 2027").join("January 1 to 31, 2027");
  assert.doesNotMatch(textNoLockedDash, /[\u2013\u2014]/, "built visible copy has no em or en dashes");
  assert.doesNotMatch(text, /Manhattan|warehouse|Lipsey|Gun Runner POS|SHOT Show Promo|\bteardown\b/i, "built visible copy has no banned words");
  assert.doesNotMatch(html, /ecommerce audit/i, "no ecommerce audit link on /get-started");

  const sm = fs
    .readdirSync(dist)
    .filter((f) => /^sitemap-\d+\.xml$/.test(f))
    .map((f) => fs.readFileSync(path.join(dist, f), "utf8"))
    .join("");
  assert.match(sm, /<loc>https:\/\/www\.coriolisagency\.com\/get-started<\/loc>/, "sitemap lists /get-started");
  ok("built checkout links, strikethroughs, GSE/FFLA links, copy hygiene, sitemap");
} else {
  console.log("  skip built-HTML checks (no dist build)");
}

console.log("test-get-started: ok");
