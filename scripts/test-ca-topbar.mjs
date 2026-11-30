import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("src/components/SiteChrome.astro", "utf8");
assert.ok(!/500REASONS|Save \$500/.test(src), "500REASONS offer is gone from the top bar");
assert.match(src, /bg-\[#1a2a44\]/, "top bar background is lifted off the header background (#1a2a44, 11.3:1 with zinc-200 text)");
// QC-CA-TOPBAR (Paul 7:40 PM ET): the two messages no longer rotate.
assert.ok(!/data-promo-msg[^>]*data-on=|\[data-promo-msg\][^{]*\{[^}]*transition|setInterval/.test(src), "no rotation: no timer, no cross fade, no data-on state");
const html = fs.existsSync("dist/index.html") ? fs.readFileSync("dist/index.html", "utf8") : "";
if (html) {
  const bar = html.match(/<aside[^>]*data-promo-bar[^>]*>([\s\S]*?)<\/aside>/);
  assert.ok(bar, "promo bar is built");
  const flat = (s) => s.replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const wide = bar[1].match(/<p [^>]*data-promo-msg(?![-\w])[^>]*>([\s\S]*?)<\/p>/);
  const short = bar[1].match(/<p [^>]*data-promo-msg-short[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(wide && short, "one sm+ line and one short mobile line");
  assert.match(wide[0], /class="[^"]*\bhidden\b[^"]*\bsm:block\b/, "the side-by-side line shows from sm up");
  assert.match(short[0], /class="[^"]*\bsm:hidden\b/, "the short line shows below sm only");
  assert.equal(
    flat(wide[1]),
    "Download the FFL Filters plugin for WooCommerce (it's free)·Secure your ecommerce eco-system with FFLFirewall.com",
    "sm+ text exact: both messages with a middle dot, no emoji",
  );
  assert.match(wide[1], /<span[^>]*data-promo-sep[^>]*>·<\/span>/, "middle dot separator");
  assert.equal(flat(short[1]), "Secure your ecommerce with FFLFirewall.com", "mobile text exact: the short FFLFirewall.com line only");
  assert.ok(!/data-on=|aria-hidden="true"[^>]*inert|\binert\b/.test(bar[1].replace(/<img [^>]*>/g, "")), "nothing is faded out or inert");
  const links = [...wide[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
  assert.equal(links.length, 2, "one link per message");
  assert.equal(links[0][2].trim(), "FFL Filters");
  assert.match(links[0][1], /href="[^"]*\/ffl-filters\/?"/, "links to the FFL Filters plugin page");
  const fw = [links[1], ...short[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
  assert.equal(fw.length, 2, "the short line has exactly one link");
  for (const l of fw) {
    assert.equal(l[2].trim(), "FFLFirewall.com");
    assert.match(l[1], /href="https:\/\/www\.fflfirewall\.com"/, "links to fflfirewall.com");
    assert.match(l[1], /target="_blank"/);
    assert.match(l[1], /rel="noopener"/);
  }
  assert.ok(!/FFL Filters|ffl-filters/i.test(short[1]), "no FFL Filters on the mobile line");
  const imgs = [...bar[1].matchAll(/<img [^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 3, "one mark per message (FFLFirewall.com mark on both lines)");
  for (const im of imgs) assert.ok(/alt=""/.test(im) && /aria-hidden="true"/.test(im), "marks are decorative");
  assert.match(imgs[0], /ffl-filters-icon-small\.svg/);
  assert.match(imgs[1], /ffl-firewall-icon-small\.svg/);
  assert.match(imgs[2], /ffl-firewall-icon-small\.svg/);
}
console.log("ok  ca-topbar: no rotation, both messages with a middle dot from sm up, short FFLFirewall.com line below sm, marks, no 500REASONS, bar bg");
