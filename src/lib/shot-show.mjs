/** SHOT Show 2027 landing helpers. Shared by the page build and the test script. */

export const SHOT_SHOW_BANNER_HIDE_AT = "2027-01-19T00:00:00-08:00";
export const SHOT_SHOW_COUNTDOWN_AT = "2027-01-19T10:00:00-08:00";
export const SHOT_SHOW_LEAD_TAG = "shot-show-2027 / booth-qr";

/**
 * Accept only a non-empty https URL. Anything else hides the Calendly button.
 * @param {unknown} raw
 * @returns {string}
 */
export function calendlyShotUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

/**
 * Build-time banner default. Query-param overrides run in the browser.
 * @param {unknown} override
 * @param {number} [now]
 * @returns {boolean}
 */
export function shotShowBannerHidden(override, now = Date.now()) {
  const value = String(override ?? "").trim().toLowerCase();
  if (value === "hide") return true;
  if (value === "show") return false;
  return now >= Date.parse(SHOT_SHOW_BANNER_HIDE_AT);
}

/**
 * Remaining time until the show floor opens. Clamps at zero.
 * @param {number} [now]
 * @param {number} [target]
 */
export function shotShowCountdownParts(now = Date.now(), target = Date.parse(SHOT_SHOW_COUNTDOWN_AT)) {
  const remaining = Math.max(0, target - now);
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return {
    open: remaining <= 0,
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}
