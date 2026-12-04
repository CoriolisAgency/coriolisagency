import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
assert.ok(!/500REASONS|Save \$500/.test(src), "500REASONS offer is gone from the top bar");
assert.match(src, /bg-\[#1a2a44\]/, "top bar background is lifted off the header background (#1a2a44, 11.3:1 with zinc-200 text)");
assert.ok(!/data-promo-msg[^>]*data-on=|\[data-promo-msg\][^{]*\{[^}]*transition|setInterval/.test(src), "no rotation: no timer, no cross fade, no data-on state");
assert.ok(!/data-promo-msg-short/.test(src), "no separate short mobile line; the three-part line shows at every width");
assert.ok(!/>FFLFirewall\.com</.test(src), "top bar link text is FFL Firewall, not FFLFirewall.com");
const html = fs.existsSync("dist/index.html") ? fs.readFileSync("dist/index.html", "utf8") : "";
if (html) {
  const bar = html.match(/<aside[^>]*data-promo-bar[^>]*>([\s\S]*?)<\/aside>/);
  assert.ok(bar, "promo bar is built");
  const flat = (s) => s.replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const wide = bar[1].match(/<p [^>]*data-promo-msg(?![-\w])[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(wide, "one promo line");
  assert.ok(!/data-promo-msg-short/.test(bar[1]), "no short mobile line in the built bar");
  assert.equal(
    flat(wide[1]),
    "Download the FFL Filters plugin for WooCommerce (it's free)·Secure your ecommerce eco-system with FFL Firewall·Claim your free FFL Messenger account",
    "text exact: three messages with middle dots, no emoji",
  );
  assert.equal([...wide[1].matchAll(/<span[^>]*data-promo-sep[^>]*>·<\/span>/g)].length, 2, "two middle-dot separators");
  assert.ok(!/data-on=|aria-hidden="true"[^>]*inert|\binert\b/.test(bar[1].replace(/<img [^>]*>/g, "")), "nothing is faded out or inert");
  const links = [...wide[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
  assert.equal(links.length, 3, "one link per message");
  assert.equal(links[0][2].trim(), "FFL Filters");
  assert.match(links[0][1], /href="[^"]*\/ffl-filters\/?"/, "links to the FFL Filters plugin page");
  assert.equal(links[1][2].trim(), "FFL Firewall");
  assert.match(links[1][1], /href="https:\/\/www\.fflfirewall\.com"/, "FFL Firewall keeps the existing href");
  assert.match(links[1][1], /target="_blank"/);
  assert.match(links[1][1], /rel="noopener"/);
  assert.equal(links[2][2].trim(), "FFL Messenger");
  assert.match(links[2][1], /href="https:\/\/fflmessenger\.com"/, "links to fflmessenger.com");
  assert.match(links[2][1], /target="_blank"/);
  assert.match(links[2][1], /rel="noopener noreferrer"/);
  const imgs = [...bar[1].matchAll(/<img [^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 3, "one mark per message");
  for (const im of imgs) assert.ok(/alt=""/.test(im) && /aria-hidden="true"/.test(im), "marks are decorative");
  assert.match(imgs[0], /ffl-filters-icon-small\.svg/);
  assert.match(imgs[1], /ffl-firewall-icon-small\.svg/);
  assert.match(imgs[2], /fflm-app-icon\.svg/);
}
console.log("ok  ca-topbar: no rotation, three messages with middle dots at every width, FFL Firewall label, FFL Messenger claim + mark, no 500REASONS, bar bg");