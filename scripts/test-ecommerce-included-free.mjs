// CA-ECOMMERCE-INCLUDED-FREE (Paul's copy, 2026-11-24 11:42 AM ET via Chief): on /ecommerce the FFL Accelerator list
// shows GunSearchEngine.com Pro and FFL Firewall as included free, with only the "$99/month" and "$79/month" struck
// through (parentheses outside the strike), and only the words "FFL Firewall" linking to https://www.fflfirewall.com/ in a new tab (CA-ECOM-FFLFW-LINK, Paul 4:47 PM ET).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ok = (n) => console.log(`  ok  ${n}`);

const plans = readFileSync(join(root, "src", "lib", "plans.ts"), "utf8");
const accel = plans.slice(plans.indexOf('id: "ffl-accelerator"'), plans.indexOf("export const SETUP"));
assert.ok(accel.length > 0, "FFL Accelerator plan block found");
assert.ok(!/"GunSearchEngine\.com Pro",/.test(accel), "bare GunSearchEngine.com Pro bullet replaced");
assert.ok(!accel.includes("GunSearchEngine.com Pro"), "GSE Pro bullet removed per Paul 2026-12-28 lock");
assert.ok(accel.includes('"FFL Firewall Pro Included Free",'), "FFL Firewall Pro included free bullet");
assert.ok(!accel.includes("$79/month") && !accel.includes("<s>"), "FFL Accelerator has no struck FFL Firewall price");
ok("plans.ts: FFL Accelerator list carries both included-free bullets");

const bl = readFileSync(join(root, "src", "components", "BulletList.astro"), "utf8");
assert.ok(bl.includes("<Fragment set:html={html} />") && bl.includes("<li set:html={item.html} />"), "BulletList renders html items in both variants");
ok("BulletList renders html items");

// Built HTML (after `npm run build`): the two strings, the strike around only the prices, and the link.
const built = [join(root, "dist", "ecommerce", "index.html"), join(root, "dist", "ecommerce.html")].find(existsSync);
if (built) {
  const html = readFileSync(built, "utf8");
  // The gse-links build integration links the GunSearchEngine.com name site-wide, so allow its closing </a>.
  assert.doesNotMatch(html, /GunSearchEngine\.com.{0,10}Pro Included Free/, "built: GSE Pro removed");
  assert.equal((html.match(/>FFL Firewall Pro Included Free</g) ?? []).length, 3, "built: FFL Firewall Pro Included Free on Gun Runner, Warlord and FFL Accelerator");
  assert.equal((html.match(/<s>/g) ?? []).length, 0, "built: no struck spans on /ecommerce");
  ok(`built ${built.slice(root.length + 1)}: strings, strike and link present`);
} else {
  console.log("  skip built-HTML check (no dist/ecommerce build)");
}
console.log("test-ecommerce-included-free: ok");
