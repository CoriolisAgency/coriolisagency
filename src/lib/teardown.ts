/**
 * FX-05: Free 10-Minute FFL Store Speed & Bot Teardown.
 * Customer-facing strings from Brandy's Wave 1 copy pack (2026-12-21).
 */

export const TEARDOWN_OFFER = "teardown";
/** Public link param since SHOT Show Wave 0+1. Legacy ?offer=teardown links still open the audit form. */
export const TEARDOWN_OFFER_PARAM = "ecommerce-audit";
export const TEARDOWN_OFFER_PARAMS = [TEARDOWN_OFFER_PARAM, TEARDOWN_OFFER] as const;
export const TEARDOWN_TAG = "offer=teardown";
export const TEARDOWN_MESSAGE =
  "Free 10-Minute FFL Store Speed & Bot Ecommerce Audit request.";

export const TEARDOWN_OFFER_HEADING =
  "Free 10-Minute FFL Store Speed & Bot Ecommerce Audit";

export const TEARDOWN_SHORT =
  "Send us your store URL and we'll record a 10-minute Loom walking through your load speed, phone checkout, and bot traffic, plus a one-page sheet showing the three fixes we'd make first. It's free for independent brick-and-mortar FFLs.";

export const TEARDOWN_CTA_HEADING = "See what's slowing down your gun store's website";

export const TEARDOWN_CTA_TEXT =
  "Drop in your store URL and our team will record a free 10-minute video showing how fast your pages load, where mobile checkout stalls, and how much bot traffic is hammering your catalog. You get the recording and a one-page list of the top three fixes with zero obligation to hire us.";

export const TEARDOWN_CTA_BUTTON = "Get my free ecommerce audit";

/** FX-05 switcher variant, word for word (FX-08 / FX-09 / FX-11). */
export const TEARDOWN_SWITCHER_CTA_TEXT =
  "Thinking about moving your store? Send us your current URL before you cancel anything, and we'll record a free 10-minute video checking your load speed, phone checkout, and bot traffic. You get the recording and a one-page list of the three fixes that matter most, with zero pressure to switch.";

export const TEARDOWN_SWITCHER_SECONDARY = "We'll move your store. Talk to Coriolis.";

export const TEARDOWN_CONTACT_HREF = "/contact?offer=ecommerce-audit";

/** FX-13 "run it for me" bridge. Clean B2B link, no UTM. */
export const FFLA_RUN_IT_HEADING = "Want us to run it for you?";

export const FFLA_RUN_IT_BODY =
  "If you'd rather stay at the counter and let our team run the website, FFL Accelerator is our fully managed ecommerce plan. We handle WP Engine hosting, updates, backups, managed email campaigns, and your POS sync while you keep full ownership of your store and domain.";

export const FFLA_RUN_IT_LINK = "See how FFL Accelerator works";

export const FFLA_RUN_IT_CARD =
  "Want our team to run the store for you? FFL Accelerator is our fully managed ecommerce plan.";

export const FFLA_HREF = "https://fflaccelerator.com/";

export const TEARDOWN_FORM = {
  website: "Store website (required)",
  name: "Your name (required)",
  email: "Email (required)",
  phone: "Phone (optional)",
  company: "Store name (optional)",
  submit: "Send my ecommerce audit request",
  footnote: "Goes to Coriolis. We'll email your Loom video and score sheet.",
  placeholder: "https://",
} as const;

export const TEARDOWN_CONFIRM_HEADING = "Thanks, we've got your store.";

export const TEARDOWN_CONFIRM_BODY =
  "We'll review your load times, phone checkout, and bot traffic, then email your 10-minute Loom recording along with a one-page score sheet listing the three fixes we'd make first. If anything in the video raises a question, reply straight to that email and our team will answer it.";

export const TEARDOWN_CONFIRM_LINK = "See our FFL website plans";

export const TEARDOWN_ERRORS = {
  website: "Add your store's web address so we know which site to review.",
  email: "Check the email address, since that's where we'll send the video.",
  send: "That didn't go through. Try again, or call us at (279) 258-6771.",
} as const;
