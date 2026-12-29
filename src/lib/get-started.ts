import type { PlanId } from "./plans";

/** Paul's descriptive Step 2 labels. Live Website Plans hooks stay unchanged. */
export const GET_STARTED_HOOKS: Record<PlanId, string> = {
  "minute-man": "Sell Your Inventory",
  militia: "Add Dropshipping",
  "gun-runner": "VIP Support",
  warlord: "Connect POS",
  "ffl-accelerator": "Managed Ecommerce as a Service",
};

export const GET_STARTED_SUMMARIES: Record<PlanId, string> = {
  "minute-man":
    "Minute Man hosts the inventory you already stock, with unlimited products, orders, storage, and bandwidth on WP Engine under your own domain.",
  militia:
    "Militia adds dropshipping to your own inventory, listing products from 21 distributor catalogs that update every 20 minutes and sending those orders to the distributor for you.",
  "gun-runner":
    "Gun Runner adds VIP support for WordPress, WooCommerce, your custom theme, and your other plugins, with email and chat answered within one hour, plus DNS, email, and Google Analytics administration.",
  warlord:
    "Warlord connects your online store to the POS on your counter, including AIM, MicroBiz, Rapid Gun Systems, and Trident 1, with unlimited API requests and webhooks.",
  "ffl-accelerator":
    "FFL Accelerator puts our team on your ecommerce, handling hosting, updates, backups, managed email marketing, and analytics while you keep ownership of the store.",
};

export const SETUP_COPY = {
  basic: {
    kicker: "Custom online storefront",
    summary:
      "Basic Setup gets you a custom online storefront on WooCommerce, with your own theme and homepage design, your payment gateway, and email capture, so you can start selling online. If your store chooses Militia or a higher plan, we also configure FFL Cockpit and FFL Checkout during setup.",
    highlightsTitle: "Key pieces",
    highlights: [
      "WooCommerce custom theme and custom homepage design",
      "Setup of FFL Cockpit and FFL Checkout if you choose Militia or above",
      "Payment gateway installation and email capture",
      "Additional custom pages $125 each",
    ],
    step3Mini:
      "A custom online storefront on WooCommerce with your payment gateway and email capture. For stores on Militia or a higher plan, we also configure FFL Cockpit and FFL Checkout.",
  },
  retail: {
    kicker: "Full custom build",
    summary:
      "Retail Setup is a full custom build that starts with everything in Basic Setup and adds up to ten custom pages, unlimited revisions, and a complete email marketing setup with welcome, abandoned cart, and back-in-stock emails.",
    highlightsTitle: "What the extra $2,000 adds",
    highlights: [
      "Everything in Basic Setup",
      "Up to ten (10) custom pages",
      "Unlimited revisions",
      "Complete email marketing setup, including a custom email template and CRM integration",
      "Welcome, abandoned cart, and back-in-stock emails, plus deliverability optimization",
      "Google Analytics optimization",
    ],
    step3Mini:
      "A full custom build with everything in Basic Setup, up to ten custom pages, unlimited revisions, and complete email marketing setup.",
  },
} as const;

export const PLAN_IDS: readonly PlanId[] = [
  "minute-man",
  "militia",
  "gun-runner",
  "warlord",
  "ffl-accelerator",
];

export function money(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
