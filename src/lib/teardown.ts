/**
 * FX-05: Free 10-Minute FFL Store Speed & Bot Teardown.
 * Customer-facing strings from Brandy's Wave 1 copy pack (2026-12-21).
 */

export const TEARDOWN_OFFER = "teardown";
export const TEARDOWN_TAG = "offer=teardown";
export const TEARDOWN_MESSAGE =
  "Free 10-Minute FFL Store Speed & Bot Teardown request.";

export const TEARDOWN_OFFER_HEADING =
  "Free 10-Minute FFL Store Speed & Bot Teardown";

export const TEARDOWN_SHORT =
  "We'll record a 10-minute video on your store's speed, mobile checkout and bot traffic, and send it with a one-page score sheet of the top three fixes. Brick-and-mortar FFL stores pay nothing for it.";

export const TEARDOWN_CTA_HEADING = "A second set of eyes on your store";

export const TEARDOWN_CTA_TEXT =
  "Send us your store's web address, and we'll record a free 10-minute video on how fast your site loads, how checkout works on a phone, and how much bot traffic is hitting it. You'll get the video and a one-page score sheet with the top three fixes, and there's no obligation to hire us.";

export const TEARDOWN_CTA_BUTTON = "Get my free teardown";

/** FX-05 switcher variant, word for word (FX-08 / FX-09 / FX-11). */
export const TEARDOWN_SWITCHER_CTA_TEXT =
  "Thinking about switching? Send us your current store's web address before you move, and we'll record a free 10-minute video on how fast your site loads, how checkout works on a phone, and how much bot traffic is hitting it. You'll get the video and a one-page score sheet with the top three fixes, and there's no obligation to hire us.";

export const TEARDOWN_SWITCHER_SECONDARY = "We'll move your store. Talk to Coriolis.";

export const TEARDOWN_CONTACT_HREF = "/contact?offer=teardown";

/** FX-13 "run it for me" bridge. Clean B2B link, no UTM. */
export const FFLA_RUN_IT_HEADING = "Want us to run it for you?";

export const FFLA_RUN_IT_BODY =
  "If you'd rather hand off the website and spend your time at the counter, FFL Accelerator is the managed ecommerce plan where Paul and Joel run the store for you. It includes premium hosting, updates and backups, managed email marketing, and the register you already run connected to the site.";

export const FFLA_RUN_IT_LINK = "See how FFL Accelerator runs it for you";

export const FFLA_RUN_IT_CARD =
  "Want us to run it for you? FFL Accelerator is our managed ecommerce plan, where Paul and Joel run the store for you.";

export const FFLA_HREF = "https://fflaccelerator.com/";

export const TEARDOWN_FORM = {
  website: "Store website (required)",
  name: "Your name (required)",
  email: "Email (required)",
  phone: "Phone (optional)",
  company: "Store name (optional)",
  submit: "Send my teardown request",
  footnote: "Goes to Coriolis. We'll email your Loom video and score sheet.",
  placeholder: "https://",
} as const;

export const TEARDOWN_CONFIRM_HEADING = "Thanks, we've got your store.";

export const TEARDOWN_CONFIRM_BODY =
  "We'll review your load times, your phone checkout and your bot traffic, then email you the 10-minute Loom recording along with the score sheet listing the three fixes we'd make first. If anything in the video raises a question, reply to that email and Paul or Joel will answer it.";

export const TEARDOWN_CONFIRM_LINK = "See our FFL website plans";

export const TEARDOWN_ERRORS = {
  website: "Add your store's web address so we know which site to review.",
  email: "Check the email address, since that's where we'll send the video.",
  send: "That didn't go through. Try again, or call us at (279) 258-6771.",
} as const;
