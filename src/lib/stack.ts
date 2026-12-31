import type { FaqItem } from "./faq";
import { faqMd } from "./md";

// CA-VOICE-P1 batch 3 (Paul yes via Chief, 2026-11-10 12:49 PM ET): copy from batch-3/stack.md, shipped as drafted.
// Lede, store section, map captions and join are inline markdown.

export const STACK_TITLE =
  "How the Coriolis FFL ecommerce stack fits together | Coriolis";

export const STACK_META =
  "Coriolis builds self-hosted WooCommerce gun stores on WP Engine with FFL Cockpit, your existing POS, 2A security plugins, and site search analytics.";

export const STACK_EYEBROW = "Stack";

export const STACK_H1 = "One store you own, wired to the tools your shop runs on";

export const STACK_LEDE = [
  "Coriolis builds the ecommerce stack around one rule: your gun store owns its website, its domain, and its customer list. We pair self-hosted WooCommerce on WP Engine with [FFL Cockpit](/ffl-cockpit) for distributor catalogs and FFL Checkout, connect the POS register you already run at the counter, and add 2A plugins like [FFL Firewall](/ffl-firewall) and [FFL Filters](/ffl-filters) to keep checkout fast and protected.",
  "Every store also connects to [GunSearchEngine.com](https://www.gunsearchengine.com/?utm_source=coriolisagency&utm_medium=referral&utm_campaign=stack&utm_content=store-search) for free site search reporting, so you can see what local buyers typed into your search bar, including the guns and ammo you did not have in stock.",
] as const;

export const STACK_STORE_TITLE = "What stays yours and what stays at the counter";
export const STACK_STORE = [
  "Your website runs on open-source WooCommerce on your own domain, hosted on WP Engine with a 99.95% uptime SLA. If you ever decide to move, you take your files, your database, and your customer list with you.",
  "Your counter software stays right where it belongs. Coriolis does not replace your bound book, file a Form 4473, or force you onto a new register; on Warlord and FFL Accelerator, we sync WooCommerce directly to AIM, MicroBiz, Rapid Gun Systems, Trident 1, or any POS with a WooCommerce integration.",
  "For security and operations, you can layer on [FFL Firewall](/ffl-firewall) for bot defense, fraud scoring, and State Compliance shipping checks, [FFL Filters](/ffl-filters) for fast catalog browsing, and [FFL Messenger](/ffl-messenger-enterprise) for encrypted dealer-to-dealer transfer messaging.",
  "On the analytics side, [FFL Analytics](/ffl-analytics) shows what shoppers typed into your store search without ever exposing or selling your customer list.",
] as const;

export const STACK_MAPS_TITLE = "How your store, catalog, and site search connect";
export const STACK_FAQ_TITLE = "Questions gun dealers ask about the Coriolis stack";

export const STACK_ADVANTAGE = [
  {
    head: "You own the storefront.",
    body: "Self-hosted WooCommerce on your domain with WP Engine hosting. There is no annual lock-in, and the site leaves with you if you ever cancel.",
  },
  {
    head: "See what buyers actually searched.",
    body: "Bounce rate never tells you which caliber or pistol a shopper wanted. Site search reporting shows the exact models they typed, including misses.",
  },
  {
    head: "Keep your register and 4473.",
    body: "We do not run your counter, file Form 4473s, or touch your bound book. Those stay in the POS and A&D software your staff already knows.",
  },
  {
    head: "Your customer list stays private.",
    body: "Your orders, emails, and buyer records belong strictly to your shop. Coriolis never sells or shares your customer list.",
  },
] as const;

export const STACK_GRAPH_A_CAPTION = "On the catalog side, every live SKU links a Product to its Brand, the Seller listing it, and the Search queries shoppers type. [GunSearchEngine.com](https://www.gunsearchengine.com/?utm_source=coriolisagency&utm_medium=referral&utm_campaign=stack&utm_content=writes-search) logs what shoppers searched for, including empty results, while your store publishes the live catalog.";

export const STACK_GRAPH_B_CAPTION = "On the business side, your Company owns the WooCommerce Store on your domain, and that store carries the search script and publishes your public Seller listing.";

export const STACK_JOIN = "Where the two sides meet is simple: your store publishes your catalog and records what shoppers searched for, while your customer records stay locked inside your own database.";

/** Plain text of an inline-markdown string, for aria labels. */
export const plainMd = (s: string) => s.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

export const STACK_FOOTER =
  "Not affiliated with Gearfire or RetailBI. Not 4473 software. Not a register.";

export const STACK_FAQ: FaqItem[] = [
  faqMd("Do I have to buy every piece of the stack at once?", "No. Most shops start with an owned WooCommerce store on Minute Man or Militia, then move up to Gun Runner, Warlord or FFL Accelerator when they are ready, and those three plans include FFL Firewall Pro at no added cost."),
  faqMd("Does Coriolis ever share or sell my customer list?", "No. Your customer database, order history, and email list live on your own WooCommerce store and belong solely to your shop."),
  faqMd("Do I have to give up my current POS register?", "No. Keep the register your counter staff already uses. Warlord and FFL Accelerator connect WooCommerce to the major 2A counter registers and any POS with a WooCommerce API."),
  faqMd("Does Coriolis handle Form 4473s or bound books?", "No. Your 4473 workflow, NICS checks, and A&D bound book stay inside the licensed counter software you already run."),
];

export type StackNodeId =
  | "product"
  | "brand"
  | "seller"
  | "search"
  | "company"
  | "store"
  | "sensor";

export type StackNode = {
  id: StackNodeId;
  label: string;
  sentence: string;
  hub?: boolean;
  sublabel?: string;
  field: "a" | "b";
  x: string;
  y: string;
};

export type StackEdge = {
  from: StackNodeId;
  to: StackNodeId;
  label: string;
  sublabel?: string;
  join?: boolean;
};

export const STACK_NODES: StackNode[] = [
  {
    id: "product",
    label: "Product",
    sentence: "a live SKU on a store",
    hub: true,
    field: "a",
    x: "38%",
    y: "50%",
  },
  {
    id: "brand",
    label: "Brand",
    sentence: "who made it",
    field: "a",
    x: "20%",
    y: "20%",
  },
  {
    id: "seller",
    label: "Seller",
    sentence: "the FFL listing that SKU (the public shop, not the Coriolis account)",
    sublabel: "not the company file",
    field: "a",
    x: "80%",
    y: "26%",
  },
  {
    id: "search",
    label: "Search",
    sentence: "what someone typed on that store, including a miss",
    field: "a",
    x: "80%",
    y: "78%",
  },
  {
    id: "company",
    label: "Company",
    sentence: "the gun store or range on the plan",
    hub: true,
    sublabel: "not Seller",
    field: "b",
    x: "72%",
    y: "26%",
  },
  {
    id: "store",
    label: "Store",
    sentence: "the WooCommerce site they own",
    field: "b",
    x: "26%",
    y: "42%",
  },
  {
    id: "sensor",
    label: "GunSearchEngine.com writes Search",
    sentence: "GunSearchEngine.com on that site",
    field: "b",
    x: "26%",
    y: "78%",
  },
];

export const STACK_EDGES: StackEdge[] = [
  { from: "brand", to: "product", label: "manufactured by" },
  { from: "seller", to: "product", label: "listed by" },
  {
    from: "search",
    to: "product",
    label: "asked for",
    sublabel: "or asked and missed",
  },
  { from: "company", to: "store", label: "owns" },
  { from: "store", to: "sensor", label: "carries" },
  { from: "sensor", to: "search", label: "writes", join: true },
  { from: "store", to: "seller", label: "publishes", join: true },
];

export const STACK_NEIGHBORS: Record<StackNodeId, StackNodeId[]> = {
  product: ["brand", "seller", "search"],
  brand: ["product"],
  seller: ["product", "store"],
  search: ["product", "sensor"],
  company: ["store"],
  store: ["company", "sensor", "seller"],
  sensor: ["store", "search"],
};
