// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import gseLinks from "./src/integrations/gse-links.mjs";
import leadFormPlates from "./src/integrations/lead-form-plates.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Custom domain (default): https://www.coriolisagency.com → base /
 * GitHub project path only: ASTRO_BASE=/coriolisagency/ ASTRO_SITE=https://coriolisagency.github.io
 */
const base = process.env.ASTRO_BASE || "/";
const site = process.env.ASTRO_SITE || "https://www.coriolisagency.com";

/**
 * Per-page sitemap lastmod from lastmod.json (path -> ISO date of the page
 * source's last commit; regenerate with `npm run lastmod:gen`). Checked in
 * because Vercel builds from a shallow clone. Pages missing from the file
 * fall back to the build date.
 */
const LASTMOD = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL("./lastmod.json", import.meta.url)), "utf8"),
);
const BUILD_DATE = new Date().toISOString();
const basePrefix = base.replace(/\/$/, "");
function pageLastmod(url) {
  let p = new URL(url).pathname;
  if (basePrefix && p.startsWith(basePrefix)) p = p.slice(basePrefix.length) || "/";
  if (p.length > 1) p = p.replace(/\/$/, "");
  if (LASTMOD[p]) return new Date(LASTMOD[p]).toISOString();
  console.warn(`[sitemap] lastmod: ${p} not in lastmod.json, using build date`);
  return BUILD_DATE;
}

/**
 * @astrojs/sitemap drops the root slash when trailingSlash is "never". Put it
 * back after the sitemap is written so the homepage <loc> matches its
 * canonical tag (https://www.coriolisagency.com/). Other URLs are untouched.
 */
const sitemapHomeSlash = () => ({
  name: "sitemap-home-slash",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const home = new URL(base, site).href;
      const bare = home.replace(/\/$/, "");
      const out = fileURLToPath(dir);
      for (const f of fs.readdirSync(out)) {
        if (!/^sitemap-\d+\.xml$/.test(f)) continue;
        const file = path.join(out, f);
        const xml = fs.readFileSync(file, "utf8");
        fs.writeFileSync(file, xml.replaceAll(`<loc>${bare}</loc>`, `<loc>${home}</loc>`));
      }
    },
  },
});

export default defineConfig({
  site,
  base,
  trailingSlash: "never",
  redirects: {
    "/ai-factory": "/ecommerce",
    "/ai-studio": "/ecommerce",
    "/demand-intelligence": "/ecommerce",
    "/demand-intelligence-vs-retailbi": "/ffl-analytics",
  },
  integrations: [
    gseLinks(),
    leadFormPlates(),
    sitemap({
      // Keep out: preview/legacy pages and the noindex list pages.
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, "") || "/";
        return (
        !page.includes("/stack-preview") &&
        !page.includes("/gun-store-pos-comparison") &&
        // Retired public plates (2026-12-19): /ai-studio and /demand-intelligence 301 to /ecommerce.
        pathname !== "/ai-studio" &&
        pathname !== "/demand-intelligence" &&
        pathname !== "/demand-intelligence-vs-retailbi" &&
        !page.includes("/confirmed") &&
        !page.includes("/unsubscribe") &&
        // SEO-U8v2 draft case studies (Chief 9:06): committed routes, noindex,nofollow, off the sitemap.
        !page.includes("/case-studies/the-gun-range") &&
        !page.includes("/case-studies/acme") &&
        // CA-CASESTUDY-BRAND-STORE (Paul 2026-12-08 5:11 PM ET): posted but unlinked until Jason approves; noindex, off the sitemap.
        !page.includes("/case-studies/trash-panda-armory") &&
        // UNUM-RETAILER-WELCOME (Paul 2026-11-04 9:39 AM ET): unlinked, noindex, off the sitemap.
        !page.includes("/unum") &&
        !page.includes("/press/unum-partners-with-coriolis") &&
        // ORCHID-FFLFW-PR-UNLISTED (Paul 2026-11-30 7:42 AM ET): unlisted release, noindex, off the sitemap.
        !page.includes("/press/orchid-partners-with-fflfirewall-com-to-deliver-advanced-ecommerce-security") &&
        // CA-SEO-ORPHAN-LINKS (Paul 2026-12-04 5:38 AM ET): drop /press/eggnog from the CA sitemap; leave the page live (canonical is on GSE).
        !page.includes("/press/eggnog-sales-151-million-pounds-nog-wars") &&
        // AGENCY-GROKBOT-NOINDEX (Paul via Chief 2026-11-05 6:02 PM ET): keep page, unlinked, noindex.
        !page.includes("/grok-bot-setup") &&
        // CA-FFLF-LEAD-RECEIVER: public lead-handoff page, noindex, off the sitemap.
        !page.includes("/ffl-filters/connect") &&
        // CA-FFLFW-BRIDGE: /ffl-firewall is indexed; /ffl-firewall/* (terms, and the retired setup path) stays out.
        !/^\/ffl-firewall\/.+$/.test(new URL(page).pathname)
        );
      },
      serialize(item) {
        item.lastmod = pageLastmod(item.url);
        return item;
      },
    }),
    sitemapHomeSlash(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});

