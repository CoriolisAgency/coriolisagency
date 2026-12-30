import fs from "node:fs";
import assert from "node:assert/strict";
import {
  createTickerLoader, selectPosts, postUrl, TICKER_CACHE_SECONDS,
  THREAT_DESK_FEED, THREAT_DESK_URL,
} from "../src/lib/threat-desk-ticker.mjs";

const item = (slug, day, title = slug) =>
  "<item><title>" + title + "</title><link>" + THREAT_DESK_URL + "/" + slug +
  "</link><pubDate>" + new Date(Date.UTC(2026, 11, day)).toUTCString() + "</pubDate></item>";
const feed = (items) => '<rss version="2.0"><channel>' + items.join("") + "</channel></rss>";
const xml = feed([
  item("featured", 2),
  ...Array.from({ length: 8 }, (_, i) => item("post-" + (i + 1), 10 + i)),
  item("same-day", 2, "A &amp; B&#x27;s <![CDATA[<story>]]>"),
]);
const index = '<div class="tdm-lead" data-slug="featured"></div>' +
  '<div class="tdm-gc" data-slug="same-day"></div>';

const selected = selectPosts(xml, index);
assert.equal(selected.length, 7);
assert.deepEqual(selected.map((p) => p.url.split("/").pop()), [
  "post-8", "post-7", "post-6", "post-5", "post-4", "post-3", "post-2",
]);
assert.deepEqual(
  selectPosts(feed([item("featured", 2), item("same-day", 2, "A &amp; B&#x27;s")]), index).map((p) => p.title),
  ["A & B's", "featured"],
);
assert.equal(selectPosts(feed([item("a", 1), item("a", 1)])).length, 1);
assert.equal(postUrl("javascript:alert(1)"), null);
assert.equal(postUrl("https://example.com/threat-desk/post"), null);
assert.equal(postUrl(THREAT_DESK_URL + "/about"), null);
assert.throws(() => selectPosts("<html>Unavailable</html>"));

let now = 0;
let calls = 0;
let fail = false;
const load = createTickerLoader(async (url) => {
  calls++;
  if (fail) return new Response("Unavailable", { status: 503 });
  if (url === THREAT_DESK_FEED) return new Response(xml);
  if (url === THREAT_DESK_URL) return new Response(index);
  throw new Error("Unexpected URL");
}, () => now);

assert.equal(TICKER_CACHE_SECONDS, 1800);
await Promise.all([load(), load()]);
assert.equal(calls, 2, "concurrent requests share one fetch");
now = TICKER_CACHE_SECONDS * 1000 - 1;
await load();
assert.equal(calls, 2, "cache is used before expiry");
now++;
fail = true;
await assert.rejects(load(), "expired cache does not hide a failed refresh");
fail = false;
assert.equal((await load()).posts.length, 7, "recovers after a failed fetch");

const chrome = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
const layout = fs.readFileSync("src/layouts/BaseLayout.astro", "utf8");
assert.match(layout, /<ThreatDeskTicker\s*\/>\s*<SiteChrome>/);
assert.match(chrome, /<header\s/);
const component = fs.readFileSync("src/components/ThreatDeskTicker.astro", "utf8");
assert.doesNotMatch(component, /FFL Filters/);

if (fs.existsSync("dist/index.html")) {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.match(html, /<body\b[^>]*>\s*(?:<script\b[^>]*>[\s\S]*?<\/script>\s*)?<aside\b[^>]*\bdata-threat-desk-ticker[^>]*>[\s\S]*?<\/aside>\s*(?:<script\b[^>]*>[\s\S]*?<\/script>\s*)?<header\b/);
  const bar = html.match(/<aside\b[^>]*\bdata-threat-desk-ticker[^>]*>([\s\S]*?)<\/aside>/)?.[0] ?? "";
  const duplicate = bar.indexOf('aria-hidden="true"', bar.indexOf("<ul"));
  const originals = (duplicate < 0 ? bar : bar.slice(0, duplicate)).match(/class="td-ticker__link"/g) ?? [];
  if (!/<aside\b[^>]*\bhidden(?:[\s=>])/.test(bar.split(">")[0] + ">")) {
    assert.equal(originals.length, 7);
  } else {
    assert.equal(originals.length, 0);
  }
  assert.match(bar, /aria-hidden="true"><li[\s\S]*?tabindex="-1"/);
}

if (fs.existsSync("dist/index.html")) {
  const html = fs.readFileSync("dist/index.html", "utf8");
  const bar = html.match(/<aside\b[^>]*\bdata-threat-desk-ticker[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? "";
  const links = bar.match(/<a\b[^>]*>/g) ?? [];
  assert.ok(links.length >= 2);
  for (const link of links) {
    assert.match(link, /\btarget="_blank"/);
    assert.match(link, /\brel="noopener"/);
  }
  assert.match(html, /<\/aside><script[^>]*>[\s\S]*?ca-threat-desk-ticker:position:v1[\s\S]*?<\/script>\s*<header\b/,
    "ticker position is restored synchronously after the ticker");
}

console.log("ok  threat-desk-ticker: newest posts, cache, failure handling, and placement");
