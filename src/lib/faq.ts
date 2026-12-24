
import { faqMd } from "./md";

export interface FaqItem {
  q: string;
  /** Plain text, used for FAQPage JSON-LD. */
  a: string;
  /** Optional rendered answer with inline links (SEO-REFRESH-P1). */
  html?: string;
}

export const FAQ_ECOMMERCE: FaqItem[] = [
  faqMd("What is FFL website design?", "FFL website design is a WooCommerce store a licensed dealer owns, on their own domain, with the catalog, FFL checkout, and the option to dropship or connect the register you already run. Coriolis builds it, hosts it and supports it."),
  faqMd("How long does an FFL website take?", "It depends on your catalog and where you're coming from. We'll give you a timeline after we see your current site."),
  faqMd("Can I sell on GunBroker from the site?", "Yes. Militia and above include marketplace integrations, with GunBroker.com and AmmoSeek.com on the list."),
  faqMd("I'm a brick-and-mortar gun store that wants to sell online. Can you build the store?", "Yes, if you have a valid FFL. We build WooCommerce on your domain, and FFL dropshipping can add distributor stock you don't keep on the shelf."),
  faqMd("What is FFL Accelerator?", "It is the $569 a month Coriolis plan for a gun store that wants the site built, hosted, and run for you on a domain you own, with catalogs and checkout connected."),
  faqMd("What do I pay to start?", "Setup is $500 for a clean launch or $2,500 for the full custom site and email. Monthly plans are Minute Man $169, Militia $269, Gun Runner $369, Warlord $469, and Accelerator $569, with no annual contract, and if you walk, you take the website."),
  faqMd("Can you use WooCommerce to sell guns?", "Yes, when a licensed FFL owns the store and checkout is built for dealer transfer. Coriolis builds that WooCommerce store on your domain, with FFL Cockpit catalogs and FFL Checkout, and serialized firearms ship to a receiving FFL. This is not legal advice. We do not run 4473, NICS, or the bound book."),
  faqMd("Is WooCommerce good for firearms?", "It is the stack we use because you own the site. Template platforms (AmmoReady, Gearfire) put your inventory on pages you do not write. WooCommerce on your domain lets you write the titles and the page copy. Militia ($269/mo) adds dropshipping. The plan we put dealers on is FFL Accelerator ($569/mo)."),
  faqMd("Can I sell guns I do not stock?", "Yes. FFL Cockpit streams twenty-one distributor catalogs, a serialized firearm ships to a receiving FFL, and you can still sell what is in the safe."),
  faqMd("I already have a register. Do I throw it out?", "No. Bring the register you already run. Warlord and Accelerator connect any POS that works with WooCommerce, such as AIM, MicroBiz, Rapid Gun Systems or Trident 1."),
  faqMd("I'm on AmmoReady or Gearfire. Can you replace the site without going dark?", "Yes. We build WooCommerce on your domain first, move what ranks, test a live cart, then cut DNS. Do not give notice until the new store is ready."),
  faqMd("Do I own it?", "Yes. It is WooCommerce on your domain, and if you cancel, the site goes with you."),
  faqMd("What about Shopify?", "Coriolis builds WooCommerce you own. We do not sell a Shopify gun-store product. FFL Cockpit and FFL Checkout are WooCommerce plugins. See the [WooCommerce vs Shopify](/woocommerce-vs-shopify-for-gun-stores) page for the ownership difference."),
];

/** Agency home (SEO-U4). Facts and prices as FAQ_ECOMMERCE states them. */
export const FAQ_HOME: FaqItem[] = [
  faqMd("What does Coriolis actually own vs. what does my shop own?", "Your shop owns the domain, the WordPress and WooCommerce site files, the product database, and the entire customer list. Coriolis builds, hosts, and supports it month to month, and you can export the whole site whenever you want."),
  faqMd("What does an FFL website cost?", "One-time setup is $500 for Basic Setup or $2,500 for Retail Setup with custom pages and automated email flows. Monthly hosting plans run from Minute Man at $169 to FFL Accelerator at $569, with no annual contract."),
  faqMd("Can I leave AmmoReady or Gearfire without my site going dark?", "Yes. We build and test the new WooCommerce store on a staging environment before you give notice, carry over your URL redirects so rankings hold, and flip DNS once checkout clears. Read our step-by-step guides for [leaving AmmoReady](/leave-ammoready) and [leaving Gearfire](/leave-gearfire)."),
  faqMd("Does it work with the POS register on my counter?", "Yes. Warlord ($469/mo) and FFL Accelerator ($569/mo) sync WooCommerce directly with leading gun-store registers (including AIM, MicroBiz, Trident 1, and Rapid Gun Systems) so your floor stock and website stay aligned."),
  faqMd("Do you file 4473s or run NICS?", "No. Your Form 4473s, NICS checks, and A&D bound book stay inside the licensed counter software you already run, while online firearm orders route to a receiving FFL through FFL Checkout."),
];

export const FAQ_DROPSHIP: FaqItem[] = [
  faqMd("What is firearms dropshipping for an FFL?", "It lets a licensed FFL list a wholesale distributor's catalog, take the order on their own site, and have the distributor ship it. Serialized firearms go to a receiving FFL for transfer, and accessories or ammo go to the customer where the destination allows it."),
  faqMd("Is firearms dropshipping legal?", "Yes, when a licensed FFL runs the store, follows federal, state, and local rules, and ships every serialized firearm to a receiving FFL for transfer. Your 4473s, NICS checks, and bound book stay in the counter software you already use; this is general information, not legal advice."),
  faqMd("Do I need an FFL to dropship firearms?", "Yes. Only a licensed dealer can sell firearms this way, and serialized firearms ship to another FFL for transfer, not to the buyer's door."),
  faqMd("Can I dropship ammunition and accessories to the customer?", "Yes, where the destination allows it. Non-serialized goods often ship to the customer. What ships where is the distributor's rule, and state and local rules still apply at checkout."),
  faqMd("What does FFL dropshipping cost on a store I own?", "Coriolis Militia is $269 a month. It includes the FFL Cockpit and FFL Checkout licenses, 21 distributor catalogs and hosting, and setup is $500 or $2,500. There is no contract and you can cancel at any time."),
  faqMd("Can a brick-and-mortar gun store dropship guns from a distributor?", "Yes. A licensed brick-and-mortar store can list a distributor's catalog on its own website and have the distributor ship each order. Serialized firearms go to the receiving FFL for transfer, which can be your own store if the buyer picks you, and you log the transfer in the bound book you already use. This is not legal advice."),
  faqMd("What if I also stock my own inventory?", "Run both. Minute Man ($169/mo) is own-inventory WooCommerce, and Militia ($269/mo) adds dropshipping on top. Brick-and-mortar stores usually want Warlord, so the register and the site stay in sync. See [connecting the register you already run](/gun-store-pos)."),
  faqMd("How does firearms wholesale dropship work?", "Your store lists a wholesale distributor's catalog online, the customer orders and pays on your site, and the distributor ships the item. Serialized firearms ship FFL to FFL, and on a Coriolis store FFL Cockpit sends the order to the lowest-cost or fastest distributor that has it."),
  faqMd("Can I dropship gun accessories from a wholesale distributor?", "Yes. Optics, magazines, holsters, parts and most gun accessories can ship from the wholesale distributor to the buyer, and ammo can too where the destination allows it. Each distributor sets its own shipping rules, and we confirm them with you at setup."),
  faqMd("What do I need to start gun accessories wholesale dropship?", "You need a valid FFL, dealer accounts with the distributors you want to sell from, and a merchant account approved for firearms. From there we build WooCommerce on your domain, turn on the catalogs through FFL Cockpit, and test a mixed cart before launch."),
];

export const FAQ_COCKPIT: FaqItem[] = [
  faqMd("What is FFL Cockpit?", "FFL Cockpit is a firearms plugin for distributor catalogs, FFL Checkout and dropshipping automation. It runs on WooCommerce or BigCommerce. Licenses live on [fflcockpit.com](https://www.fflcockpit.com/)."),
  faqMd("Is FFL Cockpit a website?", "No. It's the plugin behind the store, so you still need a WooCommerce storefront, and Coriolis builds and hosts that storefront."),
  faqMd("Do I buy FFL Cockpit from Coriolis?", "Licenses live on fflcockpit.com. Militia ($269/mo) and every plan above it include the FFL Cockpit and FFL Checkout licenses, and we configure them at setup."),
  faqMd("What is FFL Cockpit setup?", "It's connecting the plugin to your WooCommerce store: licenses, distributor catalogs, pricing rules, FFL Checkout and marketplaces, then a test order. On a Coriolis build, we do it at setup."),
  faqMd("Who hosts FFL Cockpit on WooCommerce?", "You pick the host. FFL Cockpit plugs into your site and doesn't host it. Coriolis hosts every store we build on WP Engine, backed by a 99.95% uptime SLA."),
  faqMd("What does FFL Cockpit hosting cost, DIY vs with Coriolis?", "DIY, FFL Cockpit Premium lists at $84.99 a month on WooCommerce, plus your own hosting and build. With Coriolis, Militia is $269 a month with the licenses, 21 catalogs and hosting included, and setup is $500 or $2,500."),
  faqMd("I already have FFL Cockpit. Can you just build the site?", "Yes. That's the usual job: custom WooCommerce on your domain, Cockpit configured, and hosting and support from Coriolis."),
  faqMd("Who is the FFL Cockpit hosting partner for brick-and-mortar gun stores?", "Coriolis builds, hosts and supports WooCommerce stores for independent brick-and-mortar gun stores that run FFL Cockpit. We set up the plugin, connect your distributor catalogs and host the store on WP Engine, and the store stays on your domain and belongs to you."),
  faqMd("Can you host my FFL Cockpit store if I already have the plugin?", "Yes. If you already license FFL Cockpit, bring your licenses and we'll build the WooCommerce store around them, or move your current site onto our hosting. Your distributor accounts and pricing rules carry over, and we test a mixed cart before the domain points to the new store."),
  faqMd("Does FFL Cockpit work with the register in my gun store?", "FFL Cockpit can pull in-store stock into the online catalog from supported registers, and the plugin maker lists which ones on fflcockpit.com. On our Warlord and FFL Accelerator plans, we connect the register you already run to your WooCommerce store, so the counter and the site share one inventory."),
  faqMd("Can I get a free review of my current FFL Cockpit store?", "Yes. Send us your store's web address, and we'll record a free 10-minute video on how fast it loads, how checkout works on a phone, and how much bot traffic is hitting it, with a one-page score sheet of the top three fixes."),
];

export const FAQ_AMMOREADY: FaqItem[] = [
  faqMd("What is a good AmmoReady alternative for a brick-and-mortar gun store?", "For a storefront gun store, a good AmmoReady alternative is a website on your own domain where you write the titles, slugs and page copy. Coriolis builds that as WooCommerce, connects 21 distributor catalogs through FFL Cockpit, and keeps the register you already run at the counter."),
  faqMd("Is Coriolis a hosted AmmoReady clone?", "No. Coriolis builds WooCommerce you own on your domain, with FFL Cockpit for distributor catalogs, and the store leaves with you if you cancel."),
  faqMd("How do I switch from AmmoReady to WooCommerce without going dark?", "Keep your domain and let us build the WooCommerce store on it before you give notice. We map the catalog, redirect the URLs that already rank, wire FFL Checkout, payments and taxes, test a mixed cart, and connect the register only if you want the counter and the site in sync. Then we cut DNS, and you leave with the site. The full checklist is on [how to leave AmmoReady](/leave-ammoready)."),
  faqMd("What stays mine when I leave AmmoReady?", "Your domain stays in your name, and the WooCommerce store belongs to you. Your customer list, orders and product data come with you as far as your current export allows, and your register, 4473s and bound book stay where they are."),
  faqMd("Can I keep my register if I leave AmmoReady?", "Yes. Your counter hardware stays right where it is, and Warlord or FFL Accelerator wires AIM, MicroBiz, Rapid Gun Systems, Trident 1, or another WooCommerce-ready POS straight into your new store."),
  faqMd("What does setup cost?", "Setup is $500 or $2,500. Monthly hosting starts after we talk, and FFL Accelerator is $569 a month."),
  faqMd("Do I own it?", "Yes. It is WordPress, and if you cancel, the site goes with you."),
  faqMd("Do you run my 4473?", "No. That work stays with the register and the systems licensed for it."),
  faqMd("What about Gearfire?", "If you're leaving Gearfire, see the [Gearfire alternative](/gearfire-alternative) page, which uses the same owned WooCommerce model."),
];

export const FAQ_GEARFIRE: FaqItem[] = [
  faqMd("What is a good Gearfire alternative for a brick-and-mortar gun store?", "For a storefront gun store, a good Gearfire alternative is a website on your own domain where you write the titles, slugs and page copy. Coriolis builds that as WooCommerce, connects 21 distributor catalogs through FFL Cockpit, and keeps the register you already run at the counter."),
  faqMd("Can I leave Gearfire without my store going dark?", "Yes. Keep your domain, and we build WooCommerce on it before you give notice. We map the catalog, redirect the URLs that already rank, test a mixed cart, then cut DNS, and your Gearfire shop stays live until the new store is ready."),
  faqMd("How do I switch from Gearfire to WooCommerce?", "The move runs in five steps: keep your domain, map the catalog and redirect the pages that rank, wire FFL Checkout, payments and taxes, connect the register only if you want it synced, then cut DNS. The ordered list is above, and the full checklist is on [the switch-order checklist for leaving Gearfire](/leave-gearfire)."),
  faqMd("What stays mine when I leave Gearfire?", "Your domain stays in your name, and the WooCommerce store belongs to you. Your customer list, orders and product data come with you as far as your current export allows, and your register, 4473s and bound book stay where they are."),
  faqMd("Can I keep my register if I leave Gearfire?", "Yes. Keep the register you already run at the counter, whether that's AIM, MicroBiz, Rapid Gun Systems, Trident 1 or another POS that works with WooCommerce. Warlord and FFL Accelerator connect it to the site."),
  faqMd("How does Coriolis pricing compare with Gearfire?", "Put your current Gearfire monthly statement next to our flat plans: Minute Man at $169, Militia at $269, Gun Runner at $369, Warlord at $469, and FFL Accelerator at $569, plus $500 or $2,500 one-time setup with no annual contract."),
  faqMd("Is Coriolis another closed FFL network?", "No. It is open WooCommerce on your domain, and if you cancel, the site goes with you."),
  faqMd("Is Coriolis affiliated with Gearfire or RetailBI?", "No. Marks belong to their owners, and we do not sell Gearfire's sales data."),
  faqMd("Do you run my 4473?", "No. Coriolis builds and supports your WooCommerce website, while your 4473s, NICS checks, and bound book stay in your counter POS or dedicated ATF record software."),
  faqMd("What about AmmoReady?", "The same owned WooCommerce model. See [how Coriolis compares with AmmoReady](/ammoready-alternative)."),
];

export const FAQ_EMAIL: FaqItem[] = [
  faqMd("What email is included with FFL Accelerator?", "Capture, list management, and the welcome, back in stock, browse abandonment, thank you for purchase and abandoned cart flows, and we run them for you."),
  faqMd("What if I want the full email build at setup?", "Retail Setup ($2,500) includes the complete email marketing setup, platform integration, a custom brand kit and template, the welcome and abandoned cart series, back-in-stock notifications and deliverability work. Basic Setup ($500) includes email capture only."),
  faqMd("Can a gun store use Mailchimp?", "Jim's Armory sends its email through Mailchimp. Check the current policy for what you sell before you import a list, and this is not legal advice."),
  faqMd("Can I send SMS about guns?", "Be careful. Klaviyo's policy bars firearms content in SMS and MMS on US and Canadian short code and toll-free numbers, so check your platform's policy before you text a list."),
  faqMd("Do I have to stay on Coriolis to keep the list?", "No. The site is yours. Cancel and the website goes with you, and email platform accounts you own stay yours."),
];

export const FAQ_WOO_SELL_GUNS: FaqItem[] = [
  faqMd("Can you use WooCommerce to sell guns?", "Yes. WooCommerce is open-source, and a licensed FFL can run a gun store on it when it is self-hosted. You need a payment processor that accepts firearms, a host that allows them, and a checkout that ships every gun to a receiving FFL. This is not legal advice."),
  faqMd("Does WooPayments allow firearms?", "No. WooPayments lists firearms and ammunition as prohibited. Use a merchant account approved for firearms and connect it through a gateway: GOAT Payments, or bring your own."),
  faqMd("Can I use Stripe, Square, or PayPal for a gun store?", "Square and PayPal prohibit firearm sales. Stripe moved legal firearms to a restricted category in late 2025 and asks those businesses to contact its sales team, so expect a review before approval."),
  faqMd("Can I host a WooCommerce gun store on WordPress.com?", "No. WordPress.com prohibits selling firearms, parts, accessories, and ammunition on its hosted sites. It does not prohibit firearms merchants from running the WooCommerce software on another host."),
  faqMd("Do guns sold online have to ship to an FFL?", "When an unlicensed buyer orders from out of state, the gun ships to a licensed dealer in the buyer's home state, who handles the transfer. Your checkout should only offer FFL shipping for firearms. This is not legal advice."),
  faqMd("What plugin adds an FFL dealer selector to WooCommerce?", "FFL Checkout from FFL Cockpit, Automatic FFL, and FFL Bridge all add a dealer search to checkout, and Coriolis includes FFL Checkout on Militia and above."),
  faqMd("Can WooCommerce block shipments to restricted states?", "Yes, with shipping rules and an FFL plugin that has state restriction settings. California, for example, requires ammunition bought online to go to a licensed ammunition vendor, and someone has to keep those rules current."),
  faqMd("Does Coriolis handle background checks or the bound book?", "No. Coriolis builds, hosts, and supports your WooCommerce storefront, while 4473s, NICS checks, and bound books stay in the counter POS or ATF record software you already run."),
  faqMd("What happens if the cart has a gun and a range bag?", "The firearm should go through ship-to-FFL checkout, and the range bag should follow the normal shipping path, unless ammo or state rules apply to other items in the same cart. Test that split before you launch. The setup steps are in the [ship-to-FFL shipping guide](https://docs.coriolisagency.com/woocommerce/shipping-and-ship-to-ffl)."),
];

export const FAQ_SHOPIFY: FaqItem[] = [
  faqMd("Does Coriolis build Shopify gun stores?", "No. Coriolis builds WooCommerce you own. FFL Cockpit and FFL Checkout are WooCommerce plugins."),
  faqMd("Why WooCommerce instead of Shopify for an FFL?", "On WooCommerce you own the storefront, run a firearms-approved merchant account, and connect FFL Cockpit and your counter POS without worrying about a platform policy change pulling your store offline."),
  faqMd("Can WooCommerce sell guns?", "Yes, when a licensed FFL owns the store and checkout is built for dealer transfer. Serialized firearms ship FFL-to-FFL. This is not legal advice."),
  faqMd("Can you sell guns on Shopify?", "Shopify Payments bars firearms, holsters, ammunition, and weapons, and the Shop channel carries similar bans. Merchants who try to work around those limits with third-party gateways still operate under Shopify's Terms of Service, so check their current policy pages before building there."),
  faqMd("How do I move my gun store from Shopify to WooCommerce?", "Keep your domain, and we build the WooCommerce store on it while your Shopify store stays live. We bring over your export, redirect the pages that rank, test a mixed cart, and switch the domain over only when the new store is ready."),
  faqMd("What about BigCommerce?", "A BigCommerce migration follows the same steps. See the [BigCommerce alternative](/bigcommerce-alternative) for the checklist and what stays yours."),
];

/** FX-10: /coreware-alternative. */
export const FAQ_COREWARE: FaqItem[] = [
  faqMd("What is a good Coreware alternative for a brick-and-mortar gun store?", "For a storefront gun store, a good Coreware alternative is a website on your own domain that works alongside the counter systems you already run. Coriolis builds that as WooCommerce, connects 21 distributor catalogs through FFL Cockpit, and connects your register on Warlord and FFL Accelerator."),
  faqMd("How does a Coreware migration work without my store going dark?", "Keep your domain, and we build the WooCommerce store on it while your current storefront stays live. We export what Coreware allows, redirect the pages that rank, test a mixed cart, and cut DNS only when the new store is ready."),
  faqMd("Can I keep my register and bound book if I move off Coreware?", "Yes, if they're systems you want to keep. Coriolis replaces the website and can connect a register that works with WooCommerce, while your 4473s and bound book stay with the systems licensed for them."),
  faqMd("What stays mine when I leave Coreware?", "Your domain stays in your name, and the WooCommerce store belongs to you. Your customers, orders and products come with you as far as your current export allows, and we'll tell you up front what can be exported."),
  faqMd("How much does Coreware cost compared with Coriolis?", "Pull your current Coreware monthly statement (including per-location fees and feed add-ons) and compare it to our flat plans ($169 to $569 a month, plus $500 or $2,500 setup) on [FFL Ecommerce](/ecommerce). We will walk through the side-by-side numbers with you on a quick call."),
  faqMd("Do I own the website?", "Yes. It's WooCommerce on your domain, and if you cancel, the site goes with you."),
  faqMd("Do you run my 4473?", "No. That work stays with the register and the systems licensed for it."),
];

/** FX-11: /bigcommerce-alternative. */
export const FAQ_BIGCOMMERCE: FaqItem[] = [
  faqMd("What is a good BigCommerce alternative for a gun store?", "For a brick-and-mortar gun store, a good BigCommerce alternative is WooCommerce on your own domain, with FFL Checkout for dealer selection and FFL Cockpit for distributor catalogs. Coriolis builds, hosts and supports that store, and you own it."),
  faqMd("Can you sell guns on BigCommerce?", "BigCommerce markets a firearms and tactical setup, and its acceptable use policy lists firearms and ammunition among highly regulated products. Check the current policy for what you sell, and this is not legal advice."),
  faqMd("How do I migrate from BigCommerce to WooCommerce without going dark?", "Keep your domain, and we build the WooCommerce store on it while your BigCommerce store stays live. We bring over your export, redirect the pages that rank, test a mixed cart, and switch the domain over only when the new store is ready."),
  faqMd("Can I move my products and customers from BigCommerce?", "Yes. BigCommerce lets you export products, customers and orders, and we map that export into WooCommerce, including categories, images and prices."),
  faqMd("Can I keep the register at my counter?", "Yes. Keep the register you already run. Warlord and FFL Accelerator connect any POS that works with WooCommerce, such as AIM, MicroBiz, Rapid Gun Systems or Trident 1."),
  faqMd("Can you migrate a gun store off Shopify too?", "Yes. A Shopify migration follows the same steps, and [WooCommerce vs Shopify for gun stores](/woocommerce-vs-shopify-for-gun-stores) covers how the two platforms differ on ownership."),
  faqMd("Do I own the website?", "Yes. It's WooCommerce on your domain, and if you cancel, the site goes with you."),
];

export const FAQ_BEST: FaqItem[] = [
  faqMd("What is the best FFL ecommerce platform?", "It depends on what you want to own. Pick a hosted storefront, a POS-first suite, plugins on a WooCommerce site you already run, or a managed WooCommerce build you own, then score ownership, catalogs, POS, listed price and exit, and pick the type that matches how you sell."),
  faqMd("What is the best ecommerce platform for a gun store?", "Start with your register. If you like it, keep it and ask how it connects. AIM, MicroBiz, Rapid and Trident 1 all connect to WooCommerce; see [how we connect the register you already run](/gun-store-pos). If you want a new register and website together, look at the POS-first suites."),
  faqMd("Should I pick a hosted platform or WooCommerce I own?", "Hosted is faster to launch, and you usually don't take a full website with you when you leave. Owned WooCommerce means you write the pages and keep the site, and you still need firearms checkout and catalogs, through plugins or a builder."),
  faqMd("How do the listed starting prices compare?", "See the table. Plugins list lowest because they cover only the plugin, not a site or hosting. Hosted platforms and POS suites include the site. Read the source links for what each price covers."),
  faqMd("Can I keep my POS and still change websites?", "If your POS connects to WooCommerce, you can change the website and keep the counter. Coriolis connects AIM, MicroBiz, Rapid, Trident 1 and other WooCommerce-ready registers on Warlord."),
  faqMd("What happens if I leave?", "Ask before you sign. On a hosted platform, you export what they allow and rebuild. On WooCommerce you own, the site goes with you. With Coriolis, there's no contract and you take the website."),
  faqMd("Can I use WooCommerce to sell guns?", "Yes, when a licensed FFL owns the store and checkout is built for dealer transfer. See [Can you use WooCommerce to sell guns?](/can-you-use-woocommerce-to-sell-guns)."),
];

export const FAQ_DI_VS_RETAILBI: FaqItem[] = [
  faqMd("How is Demand Intelligence different from RetailBI?", "RetailBI tells you what sold, guns that rang at the register or checked out online, including a monthly Index of same-store new firearm sales. Demand Intelligence tells you what people typed when they searched, including empty searches."),
  faqMd("Is Demand Intelligence a RetailBI replacement?", "No. Keep the Index for what sold at the register, and add what people typed, including empty searches. We do not sell Gearfire's sales data."),
  faqMd("I searched retailbi alternative. Do I rip out sell-through?", "No. Searching \"alternative\" often means you want a second number, not to take out what sold. Add Demand Intelligence beside what sold."),
  faqMd("Is Coriolis affiliated with Gearfire or RetailBI?", "No, and we do not sell their sales data."),
  faqMd("Do you sell Gearfire's sales data?", "No. RetailBI sales data is theirs. Demand Intelligence is anonymized searches from GunSearchEngine.com, including on dealer sites, and related search tools."),
  faqMd("Is this ATF / 4473 software?", "No. The 4473 sentence is in the section above."),
  faqMd("How do I see guns and ammo people searched for but could not find?", "That is empty-search demand: they looked, and nothing matched. [Request a Demand Intelligence demo](/contact), or [see Unmet Demand](https://www.gunsearchengine.com/oem-firearms-demand-analytics?utm_source=coriolisagency&utm_medium=referral&utm_campaign=demand-intelligence-vs-retailbi&utm_content=unmet-demand-faq#unmet). Dealer sites can also write empty searches down with [GunSearchEngine.com](https://www.gunsearchengine.com/for-dealers?utm_source=coriolisagency&utm_medium=referral&utm_campaign=demand-intelligence-vs-retailbi&utm_content=dealer-program)."),
  faqMd("What should brands use instead of only NICS or what sold?", "Use the three numbers without mixing them: NICS is background-check counts, not sales; the RetailBI Index is sold units at the same stores; search intent is what people typed, including empties. Keep what sold, and add the ask."),
];

/** /demand-intelligence (SEO-U24, D-N16). Ported word for word from the GSE page's FAQS. */
export const FAQ_DEMAND_INTELLIGENCE: FaqItem[] = [
  faqMd("Do I only see my brand and three competitors?", "No. Every plan includes full-market anonymized demand, the whole category, not a tiny competitor-only view. Optional brand pins help dashboards and digests highlight your labels; they do not hide the rest of the market."),
  faqMd("How do the three plans differ?", "Insight is full-market demand for brand managers who don't have a data team, with up to 30 Eastern Time days of what's rising, and no session list or export. Growth adds privacy-safe sessions, CSV, and a longer lookback. Platform is the full feed for analysts: export, inventory search when linked, and an assistant hook if you want it. Dealer market pulse is a separate 7-day view."),
  faqMd("How do team seats work?", "Every plan includes one free Client Admin seat. Additional named users, Client Users or extra admins, are purchased through Coriolis during onboarding or expansion. Seat headcount is enforced in the portal Team page."),
  faqMd("What are rising totals vs sessions vs export?", "Rising totals are aggregates, calibers, brands and loads going up. Sessions are privacy-safe journey rows, with no emails or session ids. Export packages those rows as CSV and, on Platform, JSON for data teams. Full-market rising totals are on every plan; depth and portability increase with Growth and Platform."),
  faqMd("How fresh is the data?", "Sessions are captured as shoppers search, including dealer embeds. Dashboard and API windows use Eastern Time calendar ranges. Short windows use a live sample; multi-day windows use saved daily totals where available."),
  faqMd("What do I get via API?", "REST with secure keys. All plans get demand endpoints within your max lookback. Growth and Platform add the sessions list. Growth includes CSV export. Platform includes JSON and CSV export with optional search-event detail. Docs: [gunsearchengine.com/docs/enterprise-api](https://www.gunsearchengine.com/docs/enterprise-api?utm_source=coriolisagency&utm_medium=referral&utm_campaign=demand-intelligence&utm_content=api-docs-faq)."),
  faqMd("How do I request a demo?", "Request a demo on any plan. We capture company, contact, phone, and email, then follow up to schedule a demo. Portal and API keys open after review."),
  faqMd("Is this a RetailBI replacement?", "No. RetailBI reports what sold. This reports what people asked for. We are not affiliated with Gearfire or RetailBI."),
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /ffl-website-cost. */
export const FAQ_COST: FaqItem[] = [
  faqMd("How much does an FFL website cost?", "An FFL website at Coriolis is a one-time setup of $500 or $2,500, plus a monthly plan from $169 to $569. Plans start with Minute Man at $169 for the website on your own domain and go up to FFL Accelerator at $569, which includes a webmaster, and there's no annual contract."),
  faqMd("What's the difference between the $500 and $2,500 setup?", "Basic Setup is $500 for a clean launch, and extra custom pages are $125 each. Retail Setup is $2,500 for the full custom site and email, with up to ten custom pages."),
  faqMd("Is there a contract?", "No. There's no annual contract, and you can cancel any time, and if you walk, you take the website."),
  faqMd("What does it cost to connect my register to the website?", "Connecting your register is the Warlord plan at $469 a month. It syncs the site both ways with any POS that works with WooCommerce, such as AIM, MicroBiz, Rapid Gun Systems or Trident 1. FFL Accelerator at $569 includes it too, and your register subscription stays with the company you buy it from."),
  faqMd("What isn't included in the monthly price?", "Three things aren't in the plan price: card processing, your register subscription, and the 4473, NICS, and bound-book tools you already use. We install the payment gateway at setup, or you bring your own, and the merchant account and its fees are yours. Support on Minute Man is $125 per incident, and Militia and up include email support."),
  faqMd("Who is Coriolis?", "Coriolis builds and hosts WooCommerce websites for independent brick-and-mortar gun shops, shooting ranges, gunsmiths, and firearms instructors. We serve 100+ clients with a 5-star Google rating, and we are members of NSSF, Firearms Policy Coalition, and Gun Owners of America. Our founder built and ran AmmoReady for nine years. Call (279) 258-6771."),
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /leave-ammoready. */
export const FAQ_LEAVE_AMMOREADY: FaqItem[] = [
  faqMd("Can I leave AmmoReady without my site going offline?", "Yes, if you go in order. Get the domain in your name, build the new store on it, redirect the pages that rank, then switch DNS."),
  faqMd("When should I give AmmoReady notice?", "Not until the new store is ready. We build it on your domain first, so you give notice with the new site already standing."),
  faqMd("Do I keep my domain?", "Yes, once the registrar account is in your name. Find out who holds it and fix that first, because everything else depends on it, and then we build the new WooCommerce store on your domain before you give notice."),
  faqMd("Will I lose my Google rankings?", "Nobody can promise rankings, but you protect them by redirecting the pages that bring you traffic. Google Search Console shows which product, category and info pages those are, and each one gets redirected to its page on the new store."),
  faqMd("Can I keep selling distributor products after I leave AmmoReady?", "Yes. Distributor catalogs run through FFL Cockpit, starting with the Militia plan at $269 a month, which includes 21 distributor catalogs. If you only sell your own stock, Minute Man at $169 covers it."),
  faqMd("What does it cost to switch from AmmoReady?", "Setup is $500 or $2,500, then $169 to $569 a month, with no annual contract. We don't publish AmmoReady's prices, so put your current invoice next to our plan ladder."),
  faqMd("Can my gun store keep selling while I leave AmmoReady?", "Yes. The AmmoReady shop stays live while we build the new WooCommerce store on your domain, so your counter and your online orders carry on until the day the domain points to the new site."),
  faqMd("Should I get an ecommerce audit of my AmmoReady store before I switch?", "It's a good idea, because the video shows how fast your current site loads, how checkout works on a phone and how much bot traffic reaches it. That gives you a before picture, and the score sheet lists the three fixes we'd make first on the new store."),
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /leave-gearfire. */
export const FAQ_LEAVE_GEARFIRE: FaqItem[] = [
  faqMd("Can I leave Gearfire without going offline?", "Yes, if you do it in order. Get your domain in your name, build WooCommerce on it, redirect the pages that rank, test a mixed cart, then switch DNS."),
  faqMd("Do I keep my domain if I leave Gearfire?", "Yes, once the registrar account is in your name. Find out who holds it and fix that first, because everything else depends on it, and then we build WooCommerce on your domain before you give notice."),
  faqMd("When should I tell Gearfire I'm leaving?", "Not until the new store is ready. We build it on your domain first, then you give notice."),
  faqMd("What happens to the pages that rank on Google now?", "You redirect each one to its new page, so the links Google already has still land somewhere. Google Search Console shows which product, category and info pages bring you traffic, and nobody can promise rankings after a move."),
  faqMd("Can I connect my register to the new site?", "Yes, if you want the floor and the site in sync. That's the Warlord plan at $469 a month or FFL Accelerator at $569."),
  faqMd("How does the cost compare with Gearfire?", "Line up your current Gearfire monthly statement against our published plans: $500 or $2,500 one-time setup and $169 to $569 a month flat, with no annual contract and full ownership of your WooCommerce site."),
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /ai-studio. */
export const FAQ_AI_STUDIO: FaqItem[] = [
  faqMd("What can AI do for a gun store?", "It can do the daily jobs you'd rather not do by hand: a morning count of last night's orders and what's on the shelf, sales and accounting answers from QuickBooks, and read-only answers about what your FastBound book says. It can also schedule policy-safe Facebook posts and report site problems to support for you."),
  faqMd("Will AI touch my 4473s or my bound book?", "It never touches a 4473, and it only reads your bound book. FastBound is read only, so it can tell you what the book says but never writes a disposition, and it doesn't change your hosting, DNS or billing either."),
  faqMd("What does it cost to get started with AI?", "You buy your own Cursor or xAI seat, at prices they set, and we don't add a monthly bill from us for the starting work. For a bigger custom build, bring the brief and the budget."),
  faqMd("Can you build a custom app or AI agent for my business?", "Yes. Bring the brief and the budget. Botopticon.com, GunSearchEngine.com, Demand Intelligence and Gun Store Game are live work we already shipped."),
  faqMd("Do I have to host my website with you to use it?", "No. You don't have to host with us to start this work. If you want a dealer website, start on our [FFL ecommerce](/ecommerce) page."),
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /grok-bot-setup. */
export const FAQ_GROK_BOT: FaqItem[] = [
  {
    q: "Is Grok Bot a chatbot for my gun store?",
    a: "It isn't a chat widget for your website. It's an AI assistant set up for you and your staff to do shop jobs: a morning count of last night's orders and what's on the shelf, answers to accounting questions, scheduled Facebook posts, and a support bot for site problems.",
  },
  {
    q: "What does Grok Bot setup cost?",
    a: "It isn't a monthly bill from us. That covers a one-hour consult, then a second meeting where we build it, test it and sit with you until you can run it.",
  },
  {
    q: "What else do I have to pay for?",
    a: "Your own Cursor or xAI seat, at their prices. Today those are Cursor Teams Premium at $120 per seat per month, Cursor Ultra at $200 a month, or SuperGrok Heavy at $300 a month (x.ai/bot). They set those prices and can change them, and we set Grok Bot up on your seat, never ours.",
  },
  {
    q: "What tools does Grok Bot connect to?",
    a: "QuickBooks, FastBound and Facebook, the tools you already own. QuickBooks answers sales and accounting questions, FastBound is read only, and Facebook gets scheduled, policy-safe posts with no comments and no ads. We hook up what you already own. We don't sell you the tool.",
  },
  {
    q: "What won't Grok Bot do?",
    a: "It won't touch a 4473, and it never writes a disposition in FastBound. It doesn't change your hosting, DNS or billing, and it doesn't run your register.",
  },
  {
    q: "What support do I get after setup?",
    a: "On-demand support when you need it. It's not 24/7, and it's not a retainer.",
  },
];

/** SEO-U5 PR B (Brandy FINAL, 10/21): /ffl-analytics. */
export const FAQ_FFL_ANALYTICS: FaqItem[] = [
  faqMd("What is FFL Analytics?", "FFL Analytics is a free site-search report showing what shoppers typed on your website, which queries returned zero results, and which sites sent those buyers. You can read it inside your GSE dealer dashboard or in a daily morning email."),
  faqMd("Is FFL Analytics free?", "Yes. FFL Analytics is included at no cost with any GSE dealer account, including free GSE Basic, with no monthly fee. GSE Pro is completely optional."),
  faqMd("How is FFL Analytics different from Google Analytics?", "Google Analytics counts page views and traffic sources, while FFL Analytics tells you the exact guns, calibers, and brands shoppers typed into your search bar, including models you missed. Run both side by side; FFL Analytics is not affiliated with Google."),
  faqMd("What's in the FFL Analytics morning email?", "Every morning around 6:30 AM Eastern, you get a 24-hour rollup of sessions, total searches, and the top calibers, brands, and firearm types shoppers looked for on your store. Turn it on in your dealer settings once the script is active."),
  faqMd("What do I have to install?", "Just the lightweight GSE script on your website. You do not need to list inventory on GunSearchEngine.com to use the dashboard or receive the morning digest."),
];

/** SEO-U32 /ffl-seo FAQ (Brandy FINAL plus PAUL-0901: not a paid service). */
export const FAQ_FFL_SEO: FaqItem[] = [
  faqMd("What is FFL SEO?", "Search engine optimization for gun stores and FFL dealers: getting your own website found on Google when shoppers search for what you sell. FFL Search Console, free with any GSE dealer account, shows what to fix and the Google searches that find you."),
  faqMd("Is there free SEO help for gun stores?", "Yes. FFL Search Console is free with any GSE dealer account, including free GSE Basic, with no Pro required. It gives you a weekly fix list and shows the Google searches that find you. GSE Basic also includes the backlinks and Seller page named above."),
  faqMd("What does FFL Search Console show?", "Four tabs: a weekly fix list, the Google searches that find you, what shoppers asked for over the last 7 days, and how your GSE listing showed on Google over the last 28 days. The full list is on [the FFL Search Console page](/ffl-search-console)."),
  faqMd("Do I have to connect my Google account?", "No. Two tabs work without it: what shoppers ask for, and how your GSE listing shows on Google. Connect Google Search Console to see the searches that find your own website."),
  faqMd("Can it change my website or my Google account?", "No. It's read-only, and you decide what to fix."),
  faqMd("Can I do SEO on a template FFL website?", "Only a little, because on template platforms you don't control the title tag, the slugs or the markup. A WooCommerce site on your own domain gives you your slugs, your content and your schema."),
  faqMd("Which terms should I start with, and what should I not buy?", "Start with your company name, your differentiators, and local terms you can actually win. Leave \"Glock 19\" and \"AR-15\" alone until you have a reason and a way to measure the work, and do not buy a packaged list of instant backlinks."),
];

/** SEO-U32 /ffl-search-console FAQ (Brandy FINAL). */
export const FAQ_FFL_SEARCH_CONSOLE: FaqItem[] = [
  faqMd("Is FFL Search Console free?", "Yes. FFL Search Console is free with any GSE dealer account, including free GSE Basic. No Pro required."),
  faqMd("Do I have to connect Google?", "No. Two tabs work without it: what shoppers ask for, and how your GSE listing shows on Google. Connect Google Search Console to see the searches that find your own website."),
  faqMd("Can it change my site or my Google account?", "No. It's read-only. It reads and shows, and you decide what to fix."),
  faqMd("Does FFL Search Console update live every minute?", "No. It pulls your Google data on a schedule: a starting baseline, then regular snapshots and updates. The weekly fix list is capped at one check per week."),
];

/** SEO-U30 /ffl-payment-processing FAQ (Brandy FINAL plus PAUL-0901: slots filled from Paul's 10/21 answers). */
export const FAQ_PAYMENTS: FaqItem[] = [
  faqMd("What is FFL payment processing?", "A merchant account that allows firearm sales, connected to your website through a payment gateway. The gateway moves the card data, and the merchant account is the part that gets approved for your business."),
  faqMd("Why do payment processors turn down gun stores?", "Many mainstream processors and store payment add-ons list firearms and ammunition as prohibited, and the card industry generally treats firearms as high-risk. Dealers use a merchant account underwritten for firearms by a bank or processor that accepts FFLs."),
  faqMd("What does Coriolis set up for payments?", "We work with GOAT Payments and Payroc, so we can provide the gateway, help you set it up, or put your own firearms-approved gateway on checkout. Installation is part of setup, on Basic Setup ($500) or Retail Setup ($2,500). We enable it, run a small live authorization and void it, then you test a non-firearm order, and a firearm order once ship-to-FFL is on."),
  faqMd("Who owns the merchant account, and who pays the fees?", "You do. The merchant account is in your store's legal name, and its fees are yours, as in the opening."),
  faqMd("What payments can my store take?", "Cards, through your merchant account and the gateway on your checkout, and it isn't cards-only, as in the setup section above."),
  faqMd("Can Coriolis get my store approved?", "No one can promise approval, because the processor decides. Make sure the account is approved for what you sell, and get that approval in writing before you launch."),
  faqMd("Does the payment step handle the 4473 or the transfer?", "No. The 4473 sentence is in the section above."),
];

/** SEO-U31 /websites-for-ranges-gunsmiths-instructors FAQ (Brandy FINAL, Chief 8:57 AM ET). One FAQPage from all three. */
export const FAQ_RANGES: FaqItem[] = [
  {
    q: "Do you build websites for shooting ranges?",
    a: "Yes. Coriolis designs and hosts managed WordPress and WooCommerce sites for indoor and outdoor ranges, including retail counters and training facilities.",
  },
  {
    q: "Who owns my range website?",
    a: "Your business owns the domain, content, and WordPress installation outright; if you ever move hosting, the finished site leaves with you.",
  },
];

export const FAQ_GUNSMITHS: FaqItem[] = [
  {
    q: "Do you build websites for gunsmiths?",
    a: "Yes. We build fast sites for custom gunsmiths and machine shops so local shooters can view services, submit inquiries, and order parts online.",
  },
  {
    q: "What does a gunsmith website cost?",
    a: "One-time setup is $500 for Basic Setup or $2,500 for Retail Setup, followed by month-to-month managed plans from $169 to $569.",
  },
];

export const FAQ_INSTRUCTORS: FaqItem[] = [
  {
    q: "Do you build websites for firearms and CCW instructors?",
    a: "Yes, and an FFL is not required. Training academies and independent CCW instructors can run a full Coriolis site for class pages and student sign-ups.",
  },
  {
    q: "What does an instructor website cost?",
    a: "Plans start at $169 a month after a one-time $500 Basic Setup or $2,500 Retail Setup, billed month to month with zero long-term lock-in.",
  },
];

export const FAQ_HOSTING: FaqItem[] = [
  faqMd("What is gun-friendly hosting?", "Web hosting whose terms allow a firearms business. A gun store needs it, because some hosted platforms, including WordPress.com, prohibit selling firearms, parts, accessories and ammunition."),
  faqMd("Can a gun store use any web host?", "No. Check the host's terms before you build. WordPress.com prohibits selling firearms on its hosted sites, but it doesn't stop firearms merchants from running WooCommerce on another host, and Coriolis runs every dealer store on WP Engine."),
  faqMd("Where does Coriolis host dealer websites?", "On WP Engine, every one of them. Coriolis is a WP Engine agency partner, and we manage the hosting for you, with security updates, uptime monitoring and support."),
  faqMd("What does FFL website hosting cost?", "Hosting is part of every plan, from $169 to $569 a month. Setup is $500 (Basic Setup) or $2,500 (Retail Setup), and there's no annual contract."),
  faqMd("Is there an uptime SLA?", "Every store runs on WP Engine, so every plan is backed by WP Engine's 99.95% uptime SLA, with 24×7 uptime monitoring on top."),
  faqMd("Do I own the website?", "Yes. When setup is done, you own the WooCommerce site files and database, exportable at any time, and if you cancel, the site goes with you."),
  faqMd("Can you move my site without going dark?", "Yes. We build WooCommerce on your domain first, move what ranks, test a live cart, then switch DNS, and you shouldn't give notice until the new store is ready."),
  faqMd("Does hosting cover card payments?", "No. Payments run through a merchant account approved for firearms, connected to checkout through a payment gateway. Coriolis installs the gateway at setup, and the merchant account and its fees are yours."),
];

/** /ffl-messenger-enterprise. Brandy mock, Paul approved. First item opens in the accordion. */
export const FAQ_FFL_MESSENGER_ENTERPRISE: FaqItem[] = [
  faqMd("What's the difference between Pro and Enterprise?", "Pro adds employee and rep seats, Tickets and fixed ticket rules. Enterprise adds the API, an MCP server, SSO, the Workflow builder and custom work by Coriolis."),
  faqMd("Who can get Enterprise?", "Any verified FFL that wants Enterprise features, one counter or many."),
  faqMd("Can you read our messages?", "No. Messages, documents and tickets are end-to-end encrypted. Custom integrations run on your side as your own connected FFL."),
  faqMd("Can we see the DPA before we sign?", "Yes. The DPAs are pre-planned, and you review them during scoping."),
  faqMd("Where are you on SOC 2?", "SOC 2 readiness planning is part of scoping. We walk your IT lead through it."),
  faqMd("Why do you need our FFL number?", "Everyone on FFL Messenger holds a license. Your FFL license is a public document, so we match the number to the ATF record and check that you run the shop."),
];
