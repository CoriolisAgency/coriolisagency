export type NavChild = {
  href: string;
  label: string;
  external?: boolean;
};

export type NavItem = {
  href: string;
  label: string;
  external?: boolean;
  /** CA-HEADER-NAV-CTA: render as the yellow primary CTA button instead of a pill. */
  cta?: boolean;
  children?: readonly NavChild[];
};

export const MAIN_NAV: readonly NavItem[] = [
  // CA-FFL-SOVEREIGNTY (Paul 2026-11-16 8:30 PM ET via Chief): FFL Ecommerce is a
  // dropdown. Paul 2026-12-23 12:57 PM ET: children are Case Studies, Hosting
  // Plans, and Managed Ecommerce, alphabetical. Managed Ecommerce keeps the
  // /ecommerce href. The top-level label stays FFL Ecommerce.
  {
    href: "ecommerce",
    label: "FFL Ecommerce",
    children: [
      { href: "case-studies", label: "Case Studies" },
      { href: "ecommerce#plans", label: "Hosting Plans" },
      { href: "ecommerce", label: "Managed Ecommerce" },
    ],
  },
  // CA-NAV-DROPSHIP-DROPDOWN (Paul 2026-11-17 12:52 PM ET via Chief): FFL
  // Dropshipping is a dropdown. The first child keeps the existing
  // firearms-dropshipping href. The second child is FFL Cockpit.
  {
    href: "firearms-dropshipping",
    label: "FFL Dropshipping",
    children: [
      { href: "firearms-dropshipping", label: "FFL Dropshipping" },
      { href: "ffl-cockpit", label: "FFL Cockpit" },
    ],
  },
  // CA-HEADER-NAV-CTA (Paul 2026-11-27 5:50 PM ET via Chief 5:51): the plugins
  // dropdown (and its link under FFL Ecommerce) and the news item left the header.
  // Both live in SiteChrome's footer links now.
  {
    href: "gun-store-pos",
    label: "Gun Store POS",
    children: [
      { href: "aim-pos", label: "WooCommerce for AIM" },
      { href: "rapid-gun-systems-pos", label: "WooCommerce for Rapid" },
      { href: "microbiz-pos", label: "WooCommerce for MicroBiz" },
      { href: "trident-1-pos", label: "WooCommerce for Trident 1" },
    ],
  },
  // CA-WEBSITE-PLANS-PAGE (Paul 2026-11-27 4:56 PM ET via Chief 4:57): the old third-party header item is swapped for
  // Website Plans (/website-plans, same tab). The footer family links stay (D-N3/D-N4).
  // CA-GET-STARTED (Paul 2026-12-25 11:32 AM ET): Website Plans is a normal nav pill.
  { href: "website-plans", label: "Website Plans" },
  // CA-GET-STARTED: gold CTA to /get-started, rendered to the right of Talk to Coriolis.
  { href: "get-started", label: "Get Started", cta: true },
];
