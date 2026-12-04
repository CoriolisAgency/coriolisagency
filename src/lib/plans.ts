import { md } from "./md";

export type PlanId =
  | "minute-man"
  | "militia"
  | "gun-runner"
  | "warlord"
  | "ffl-accelerator";

/**
 * A feature is plain text, a label with sub-items, or trusted inline HTML from approved copy
 * (`html` is rendered with set:html; `text` is the plain-text form).
 */
export type PlanFeature = string | { label: string; items: string[] } | { html: string; text: string };

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  hook: string;
  featured?: boolean;
  badge?: string;
  includesFrom?: string;
  description?: string;
  bullets?: "bullet-holes";
  features: PlanFeature[];
  /**
   * One outbound link on the plan card to the site that owns the offer name
   * (SEO S3.1, Paul 2026-10-07). Organic only: no UTMs, no nofollow.
   */
  offerSite?: { href: string; label: string };
}

/** Monthly hosting ladder. Checkout is contact / onboarding — no Stripe buy buttons. */
export const PLANS: Plan[] = [
  {
    id: "minute-man",
    name: "Minute Man",
    price: 169,
    hook: "Your inventory",
    bullets: "bullet-holes",
    features: [
      "Custom website design",
      "Your custom domain",
      "Unlimited hosting",
      "Unlimited storage",
      "Unlimited bandwidth",
      "Unlimited products",
      "Unlimited orders",
      "24×7 uptime monitoring",
      "99.95% uptime SLA from WP Engine",
      "On-demand paid support ($125 per incident)",
    ],
  },
  {
    id: "militia",
    name: "Militia",
    price: 269,
    hook: "Add dropshipping",
    includesFrom: "Minute Man",
    bullets: "bullet-holes",
    features: [
      "FFL Cockpit license",
      "FFL Checkout license",
      "21 distributor catalogs",
      "20-minute inventory updates",
      "Automated dropshipping",
      {
        label: "Marketplace Integrations:",
        items: [
          // CA-MILITIA-GSE-LINK (Paul 2026-12-04 5:27 AM ET via Chief): first; gse-links turns the name into a new-tab link. The other entries stay plain text.
          "GunSearchEngine.com",
          "GunBroker.com",
          "AmmoSeek.com",
          "Gun.Deals",
          "WikiArms.com",
          "AmmoBuy.com",
          "ArmsAgora.com",
          "GunAmmo.deals",
          "AmmoBrowser.com",
          "GunMade.com",
          "CaliberKing.com",
          "BulletScout.com",
          "Guns.com",
          "BulletBlaster.com",
        ],
      },
      "Free email support (24-hour response)",
    ],
  },
  {
    id: "gun-runner",
    name: "Gun Runner",
    price: 369,
    hook: "Add VIP Support",
    includesFrom: "Militia",
    bullets: "bullet-holes",
    features: [
      "DNS & Email Administration",
      "SMTP Mail Server",
      "Advanced Search & Filter",
      "Google Analytics Admin",
      {
        label: "VIP Support for:",
        items: ["WordPress", "WooCommerce", "Custom Theme", "All Other Plugins"],
      },
      "Free Email & Chat Support: One Hour Response Time",
    ],
  },
  {
    id: "warlord",
    name: "Warlord",
    price: 469,
    hook: "Add point-of-sale",
    includesFrom: "Gun Runner",
    bullets: "bullet-holes",
    features: [
      {
        label: "API Based POS Integration:",
        items: ["AIM Point of Sale", "MicroBiz POS", "Rapid Gun Systems", "Trident 1 POS", "Any other POS that works with WooCommerce"],
      },
      "Unlimited API Requests",
      "Unlimited Webhooks",
      "Concierge Onboarding",
    ],
  },
  {
    id: "ffl-accelerator",
    name: "FFL Accelerator",
    price: 569,
    hook: "Hand off the store",
    featured: true,
    badge: "Webmaster Included",
    includesFrom: "Warlord",
    offerSite: {
      href: "https://fflaccelerator.com/",
      label: "See the FFL Accelerator offer at FFLAccelerator.com",
    },
    description:
      "Premium hosting with your ecommerce run for you and VIP support included.",
    bullets: "bullet-holes",
    features: [
      "Premium hosting, backed by WP Engine's 99.95% uptime SLA",
      "WordPress and plugin updates, plus backups",
      {
        label: "Managed email marketing:",
        items: [
          "Welcome",
          "Back In Stock",
          "Browse Abandonment",
          "Thank You for Purchase",
          "Abandoned Cart",
        ],
      },
      {
        label: "Analytics monitoring across:",
        items: [
          "Google Analytics",
          "Google Search Console",
          "GunSearchEngine.com",
          "Email & SMS",
        ],
      },
      "Minor site updates as needed",
      "Up to 2 hours of other tech work a month ($250 value at $125/hour)",
      // CA-ECOMMERCE-INCLUDED-FREE (Paul's copy, 2026-11-24 11:42 AM ET via Chief): prices struck through, both included free.
      {
        html: "GunSearchEngine.com Pro Included Free (<s>$99/month</s>)",
        text: "GunSearchEngine.com Pro Included Free ($99/month)",
      },
      {
        html: `${md("[FFL Firewall](https://www.fflfirewall.com/)")} Included: the <s>$79/month</s> version, at no added cost`,
        text: "FFL Firewall Included: the $79/month version, at no added cost",
      },
    ],
  },
];

export const SETUP = [
  {
    id: "basic" as const,
    name: "Basic Setup",
    price: 500,
    hook: "Branded Online Storefront",
    checkoutKey: "checkoutBasic" as const,
    features: [
      "WooCommerce Installation",
      "WooCommerce Configuration",
      "WooCommerce Custom Theme",
      "Custom Homepage Design",
      "Design Review and Revisions",
      "Advanced Search, Sort, and Filtering",
      "Pricing, Taxes, and Shipping Setup",
      "FFL Cockpit License & Configuration",
      "FFL Checkout License & Configuration",
      "Payment Gateway Installation",
      "Email Capture Implementation",
      "GunSearchEngine.com setup (free plan)",
      "DNS Configuration (Launch)",
      "Additional custom pages $125 each",
    ],
  },
  {
    id: "retail" as const,
    name: "Retail Setup",
    price: 2500,
    hook: "Full Custom Website",
    checkoutKey: "checkoutRetail" as const,
    features: [
      "Everything in Basic Setup",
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
    ],
  },
];

export const CAPABILITIES = [
  {
    title: "Own inventory or dropship",
    body: "Sell what you stock, stream up to 21 distributor catalogs, or run both. Automated lowest-cost fulfillment on Militia and above.",
  },
  {
    title: "POS when you need it",
    body: "Warlord and Accelerator connect the register you already run so the floor and the site stay in sync.",
  },
  {
    title: "Feeds that sell",
    body: "AmmoSeek product feed and GunBroker listing automation are included on Militia. They are not a separate project.",
  },
  {
    title: "Betsy on the domain",
    body: "Basic setup includes free GunSearchEngine.com. Accelerator includes Betsy on the shop. Betsy lives on their site and answers search demand. This page is not an OEM product.",
  },
] as const;

export const CLIENTS = [
  { name: "The Range in McKinney", href: "https://store.therangeinmckinney.com/" },
  { name: "Allegheny Arms", href: "https://alleghenyarms.com/" },
  { name: "Down Range Chico", href: "https://downrangechico.com/" },
  { name: "Reynolds Ranch & Farm", href: "https://reynoldsranchandfarm.com/" },
  { name: "Freedom First Ammo", href: "https://freedomfirstammo.com/" },
  { name: "Frontline Firearms", href: "https://frontlinefirearmsco.com/" },
  { name: "Green Mountain Sporting Goods", href: "https://www.gmsgvt.com/" },
  { name: "US AR Parts", href: "https://usarparts.com/" },
  { name: "KNA Accessories", href: "https://knaaccessories.com/" },
] as const;
