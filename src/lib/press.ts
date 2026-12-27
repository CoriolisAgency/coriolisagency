import { CANON_PATHS } from "./site";

export type PressPost = {
  slug: string;
  path: string;
  kicker: string;
  title: string;
  dek: string;
  date: string;
  dateLabel: string;
  /** dateModified for NewsArticle JSON-LD. */
  modified?: string;
  location: string;
  ogImagePath: string;
  /** Optional in-article hero; the figure falls back to ogImagePath. */
  heroImagePath?: string;
  imageAlt: string;
  /** Hidden: off the /press list and the sitemap; route is its own page file. */
  hidden?: boolean;
  /** Listed on /press and in the sitemap, but rendered by its own page file, not press/[slug].astro. */
  standalone?: boolean;
};

export const PRESS_POSTS: PressPost[] = [
  {
    // Card-testing post-mortem (Paul 2026-12-27 9:16 AM ET: "Publish on both sites and give me links for review"). Listed on /press and in the sitemap. Own page file.
    slug: "woocommerce-store-api-card-testing-attack-post-mortem",
    path: "/press/woocommerce-store-api-card-testing-attack-post-mortem",
    kicker: "Engineering post-mortem",
    title: "Post Mortem: WooCommerce Card Testing Attack Stopped by FFL Firewall",
    dek: "A Sunday morning WooCommerce card testing attack post-mortem: how failed-order emails exposed a gap in our own design, and how we stopped it and shipped a fix.",
    date: "2026-12-27",
    dateLabel: "December 27, 2026",
    location: "Greenville, S.C.",
    ogImagePath: "images/press/orders-attack-polished.png",
    heroImagePath: "images/press/orders-attack-polished.webp",
    imageAlt:
      "Redacted WooCommerce orders list from a live FFL storefront, with order IDs and customer names covered, showing a run of failed $6.00 Direct orders.",
    standalone: true,
  },

  {
    // FFLFW Partner Program release (Paul 2026-12-09 9:16 AM ET via Chief): listed on /press and in the sitemap. CA row id pending.
    slug: "ffl-firewall-announces-partner-program-to-turn-ecommerce-security-into-revenue-for-2a-companies",
    path: "/press/ffl-firewall-announces-partner-program-to-turn-ecommerce-security-into-revenue-for-2a-companies",
    kicker: "Press release",
    title: "FFL Firewall Launches Partner Program So 2A Companies Fight Fraud Together",
    dek: "Card testers and scrapers hit every gun store platform. The FFL Firewall Partner Program has 2A companies share what they catch and turns that security into recurring revenue.",
    date: "2026-12-09",
    dateLabel: "December 9, 2026",
    location: "Greenville, S.C.",
    ogImagePath: "brand/fflfw-partner-program-pr-v2-og-1200x630.jpg",
    heroImagePath: "brand/fflfw-partner-program-pr-v2-hero-1600x900.jpg",
    imageAlt: "FFL Firewall Partner Program announcement graphic with the FFL Firewall logo, the words Official Partner, and fflfirewall.com/partners",
    standalone: true,
  },
  {
    // ORCHID-FFLFW-PR-UNLISTED (Paul 2026-11-30 7:42 AM ET via Chief): posted, not on /press yet.
    slug: "orchid-partners-with-fflfirewall-com-to-deliver-advanced-ecommerce-security",
    path: "/press/orchid-partners-with-fflfirewall-com-to-deliver-advanced-ecommerce-security",
    kicker: "Press release",
    title: "Orchid Partners With FFLFirewall.com to Deliver Advanced Ecommerce Security for FFLs and Manufacturers",
    dek: "Orchid Advisors supplies the eState data behind FFL Firewall's State Compliance checks and will build an FFL Firewall plugin for its own ecommerce platform.",
    date: "2026-11-30",
    dateLabel: "November 30, 2026",
    location: "Greenville, S.C.",
    ogImagePath: "brand/orchid-fflfw-pr-og-1200x630.jpg",
    heroImagePath: "brand/orchid-fflfw-pr-hero-1600x900.jpg",
    imageAlt:
      "The FFL Firewall shield and the Orchid Advisors logo on a cream background, with the headline Orchid Partners With FFLFirewall.com.",
    hidden: true,
  },
  {
    slug: "eggnog-sales-151-million-pounds-nog-wars",
    path: "/press/eggnog-sales-151-million-pounds-nog-wars",
    kicker: "News",
    title: "The 2026 Nog Index: 151.4 million pounds of eggnog and what it says about your favorite gun brand",
    dek: "A parody white paper from the GunSearchEngine Institute for Nog Studies ties eggnog love to firearm brand loyalty. Only the USDA total is real.",
    date: "2026-11-19",
    dateLabel: "November 19, 2026",
    location: "",
    ogImagePath: CANON_PATHS.eggnogOg,
    heroImagePath: CANON_PATHS.eggnogHero,
    imageAlt:
      "Eggnog glass and mug with two upright and one lying Tactical Eggnog lip balm tubes beside a rifle",
    standalone: true,
  },
  {
    slug: "radian-weapons-joins-vault-as-a-founding-member",
    path: "/press/radian-weapons-joins-vault-as-a-founding-member",
    kicker: "FFL Ecommerce News",
    title: "Radian Weapons Joins VAULT as a Founding Member",
    dek: "Radian Weapons joined NASGW's VAULT product data platform as a founding member. What VAULT does and why it matters to FFL dealers.",
    date: "2026-11-13",
    dateLabel: "November 13, 2026",
    location: "",
    ogImagePath: CANON_PATHS.radianVaultOg,
    heroImagePath: CANON_PATHS.radianVaultHero,
    imageAlt:
      "Radian Weapons logo mark with the headline Radian Weapons joins VAULT as a founding member, on a black background with a yellow accent bar.",
    standalone: true,
  },
  {
    slug: "five-ffls-choose-coriolis-for-aim-pos-integration",
    path: "/press/five-ffls-choose-coriolis-for-aim-pos-integration",
    kicker: "Press release",
    title:
      "Naples Gun Shop, Down Range Chico, Lawful Defense, 2A Firearms, and The Range in McKinney Choose Coriolis Agency for AIM POS Integration",
    dek: "Five FFL retailers and shooting ranges selected Coriolis Agency to integrate AIM POS with WooCommerce storefronts they own.",
    date: "2026-09-02",
    modified: "2026-11-10",
    dateLabel: "September 2, 2026",
    location: "Greenville, S.C.",
    ogImagePath: CANON_PATHS.rangeMckinney,
    imageAlt:
      "The Range in McKinney: a Coriolis-built WooCommerce storefront for an indoor range and online gun store.",
  },
  {
    slug: "unum-partners-with-coriolis",
    path: "/press/unum-partners-with-coriolis",
    kicker: "Press release",
    title:
      "UNUM Partners With Coriolis To Deliver Fully Managed Ecommerce as a Service For Online Ammunition Retailers",
    dek: "UNUM retailers can now get a fully managed online store from Coriolis Agency: built on their own domain, run by Coriolis, and owned by the retailer.",
    date: "2026-11-04",
    dateLabel: "November 4, 2026",
    location: "Greenville, S.C.",
    ogImagePath: CANON_PATHS.unumPressHero,
    imageAlt: "Coriolis and UNUM partnership: UNUM catalog, your store run by Coriolis, orders shipped by UNUM.",
    hidden: true,
  },
  {
    slug: "four-firearms-businesses-choose-coriolis-for-custom-woocommerce-stores",
    path: "/press/four-firearms-businesses-choose-coriolis-for-custom-woocommerce-stores",
    kicker: "Press release",
    title:
      "Tier 1 Kinetics, Jim's Armory, Green Mountain Sporting Goods, and Guardian Guns & Ammo Choose Coriolis Agency for Custom WooCommerce Stores",
    dek: "A rifle maker, a GunTuber, a Vermont outfitter and a New York training center chose Coriolis Agency for custom WooCommerce stores they own.",
    date: "2026-11-09",
    modified: "2026-11-10",
    dateLabel: "November 9, 2026",
    location: "Greenville, S.C.",
    ogImagePath: CANON_PATHS.tier1Kinetics,
    imageAlt:
      "Tier 1 Kinetics: a Coriolis-built WooCommerce store for a veteran-owned firearms manufacturer.",
    standalone: true,
  },
];

export function pressBySlug(slug: string): PressPost | undefined {
  return PRESS_POSTS.find((post) => post.slug === slug);
}
