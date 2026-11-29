import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
assert.ok(!/500REASONS|Save \$500/.test(src), "500REASONS offer is gone from the top bar");
assert.match(src, /bg-\[#1a2a44\]/, "top bar background is lifted off the header background (#1a2a44, 11.3:1 with zinc-200 text)");
assert.match(src, /prefers-reduced-motion/, "reduced motion: no rotation, message 1 static");
assert.match(src, /data-promo-msg[^>]*data-on="false"[^>]*aria-hidden="true"[^>]*inert/, "the hidden message starts aria-hidden and inert");
const html = fs.existsSync("dist/index.html") ? fs.readFileSync("dist/index.html", "utf8") : "";
if (html) {
  const bar = html.match(/<aside[^>]*data-promo-bar[^>]*>([\s\S]*?)<\/aside>/);
  assert.ok(bar, "promo bar is built");
  const text = bar[1].replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  assert.equal(
    text,
    "Download the FFL Filters plugin for WooCommerce (it's free) Secure your ecommerce eco-system with FFLFirewall.com",
    "bar text exact: both messages, no emoji",
  );
  const msgs = [...bar[1].matchAll(/<p [^>]*data-promo-msg[^>]*>([\s\S]*?)<\/p>/g)];
  assert.equal(msgs.length, 2, "two rotating messages");
  assert.match(msgs[1][0], /aria-hidden="true"/, "message 2 starts aria-hidden");
  assert.match(msgs[1][0], /\binert\b/, "message 2 starts inert (not focusable while faded out)");
  const links = [...bar[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
  assert.equal(links.length, 2, "one link per message");
  assert.equal(links[0][2].trim(), "FFL Filters");
  assert.match(links[0][1], /href="[^"]*\/ffl-filters\/?"/, "links to the FFL Filters plugin page");
  assert.equal(links[1][2].trim(), "FFLFirewall.com");
  assert.match(links[1][1], /href="https:\/\/www\.fflfirewall\.com"/, "links to fflfirewall.com");
  assert.match(links[1][1], /target="_blank"/);
  assert.match(links[1][1], /rel="noopener"/);
  const imgs = [...bar[1].matchAll(/<img [^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 2, "one mark per message");
  for (const im of imgs) assert.ok(/alt=""/.test(im) && /aria-hidden="true"/.test(im), "marks are decorative");
  assert.match(imgs[0], /ffl-filters-icon-small\.svg/);
  assert.match(imgs[1], /ffl-firewall-icon-small\.svg/);
}
console.log("ok  ca-topbar: two rotating messages (FFL Filters, FFLFirewall.com), marks, hidden one inert, no 500REASONS, bar bg");
