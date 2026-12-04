/** Preferred public host. Vercel already 308s apex → www. */
export const SITE_ORIGIN = "https://www.coriolisagency.com";

export const SITE = {
  name: "Coriolis",
  legalName: "Coriolis, LLC",
  titleDefault:
    "FFL Ecommerce Websites for Gun Stores | Coriolis, LLC",
  description:
    "Coriolis builds WooCommerce gun store websites you own: FFL Cockpit, dropshipping, and the register you already run. Greenville, SC.",
  role: "FFL Ecommerce · FFL Analytics · FFL Search Console",
  origin: "Greenville, SC",
} as const;

export const CANON_PATHS = {
  /** Outlined SVG wordmark (white, for the dark header, footer and popup). No font file is loaded. */
  logo: "brand/coriolis-wordmark-white.svg",
  /** Raster copy of the same wordmark, kept for anything that needs a PNG (old links, email). */
  logoPng: "brand/coriolis-wordmark-white.png",
  icon: "favicon.png",
  headshot: "betsy/images/betsy-headshot-work.png",
  gaHero: "betsy/images/betsy-ga-alternative-hero.jpg",
  /** Default og:image / twitter:image (Betsy-free, 3200x1179). gaHero stays so old share cards keep resolving. */
  ogDefault: "brand/og-default.jpg",
  trendingIntent: "betsy/images/betsy-trending-intent.png",
  copilot: "betsy/images/betsy-ai-brand-intelligence-enterprise-co-pilot.jpg",
  range: "betsy/images/betsy-at-the-range.jpg",
  unmet: "betsy/images/empty-search.jpg",
  storefront: "brand/storefront.jpg",
  rangeMckinney: "brand/the-range-mckinney.png",
  unumPressHero: "brand/unum-coriolis-press-hero-v2.png",
  tier1Kinetics: "brand/tier-1-kinetics.png",
  radianVaultHero: "brand/radian-vault-hero-1600x900.png",
  radianVaultOg: "brand/radian-vault-og-1200x630.png",
  eggnogHero: "brand/eggnog-sales-151-million-pounds-nog-wars-hero-1600x900.webp",
  eggnogOg: "brand/eggnog-sales-151-million-pounds-nog-wars-og-1200x630.webp",
  eggnogChartNogIndex: "brand/eggnog-sales-151-million-pounds-nog-wars-chart-nog-index.webp",
  eggnogChartScatter: "brand/eggnog-sales-151-million-pounds-nog-wars-chart-scatter.webp",
  gsgHero: "brand/gun-store-game-hero.png",
  contactHero: "brand/contact-hero.jpg",
  grokBot: "brand/grok-bot-official.png",
  grokBotHero: "brand/hero-grok-bot-setup-counter-v2.png",
  grokBotBanner: "brand/banner-ai-studio-grok-bot-setup.png",
  grokBotBannerHome: "brand/banner-grok-bot-setup-home.png",
  naplesGunShop: "brand/naples-gun-shop.jpg",
  parapet: "brand/parapet.jpg",
  parapetWebp: "brand/parapet.webp",
  jkOutdoors: "brand/jk-outdoors.jpg",
  jkOutdoorsWebp: "brand/jk-outdoors.webp",
  gunDaddy: "brand/gundaddy.jpg",
  gunDaddyWebp: "brand/gundaddy.webp",
  tier1KineticsHome: "brand/tier1-kinetics.jpg",
  tier1KineticsHomeWebp: "brand/tier1-kinetics.webp",
  rangemaster: "brand/rangemaster.jpg",
  rangemasterWebp: "brand/rangemaster.webp",
  highlineFirearms: "brand/highline-firearms.jpg",
  theGunRange: "brand/the-gun-range.jpg",
  /** /gun-store-pos hero (1499x1059, one file for desktop and mobile, like the homepage slides). */
  gunStorePosHero: "brand/gun-store-pos-hero.jpg",
} as const;
