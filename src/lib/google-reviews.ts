/**
 * Homepage Google reviews strip.
 * Quotes are from the Google listing (Trustindex Google source).
 * Place ID from the g.page short link. Places API still returns five reviews.
 * Public rating CTA links Trustindex so we do not hardcode a review count.
 */
import { LINKS } from "./links";

export const GOOGLE_PLACE_ID = "ChIJmcphFpSqPYYRr4PGs-CWxdw";
/** "Read on Google" widget link (g.page short URL). */
export const GOOGLE_REVIEWS_HREF = LINKS.googleReviews;
/** Homepage / proof-line rating CTA. */
export const TRUSTINDEX_REVIEWS_HREF =
  "https://www.trustindex.io/reviews/coriolisagency.com";

export const GOOGLE_REVIEW_RATING = 5;

export const GOOGLE_REVIEW_QUOTES = [
  {
    name: "Steve Dyke",
    shop: "Down Range Chico",
    body: "…Paul and his team have taken the time to understand that we are not a simple one-category retail operation… They have been responsive, patient, and willing to work through the details instead of giving us a one-size-fits-all website.…",
  },
  {
    name: "Nightshade Optics",
    shop: "Nightshade Optics",
    body: "…What really stands out is that Paul didn’t just create the site and disappear; he’s been there for us even after launch, offering ongoing support… Highly recommend his work—five stars all the way.",
  },
  {
    name: "Carl Giuffre",
    shop: "Big RanDaddy's",
    body: "…Coriolis agency was the only one able to get it done. Our business has doubled… Got a problem? Email Paul and you will get an immediate response.…",
  },
] as const;
