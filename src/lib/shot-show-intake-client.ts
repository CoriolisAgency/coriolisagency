/** Browser helpers for SHOT Show follow-up and promo intake forms. */

export const SHOT_UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const STORE_KEY = "ca_shot_attr_v1";
const LF_KEY = "lf_touch_v1";

export interface ShotAttribution {
  entry_door: string;
  pos_register: string;
  utm: Record<string, string>;
}

function safeParse(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim().slice(0, 120) : "";
}

/**
 * Reads UTM, entry door, and POS register from the URL, keeps them for the visit
 * (sessionStorage), and falls back to the shared lead-form first touch.
 */
export function readShotAttribution(): ShotAttribution {
  const out: ShotAttribution = { entry_door: "", pos_register: "", utm: {} };
  if (typeof window === "undefined") return out;
  let q = new URLSearchParams();
  try {
    q = new URLSearchParams(window.location.search);
  } catch {}

  let stored: Record<string, unknown> = {};
  try {
    stored = safeParse(window.sessionStorage.getItem(STORE_KEY)) ?? {};
  } catch {}

  const lf = (() => {
    try {
      return safeParse(window.localStorage.getItem(LF_KEY)) ?? {};
    } catch {
      return {};
    }
  })();
  const lfTouch = (lf.last && typeof lf.last === "object" ? lf.last : lf.first && typeof lf.first === "object" ? lf.first : lf) as Record<string, unknown>;

  for (const key of SHOT_UTM_KEYS) {
    const v = str(q.get(key)) || str(stored[key]) || str(lfTouch[key]) || str(lf[key]);
    if (v) out.utm[key] = v;
  }
  out.pos_register = str(q.get("pos_register")) || str(q.get("pos")) || str(stored.pos_register);
  let door = str(q.get("entry_door")) || str(stored.entry_door);
  if (!door) {
    const medium = (out.utm.utm_medium || "").toLowerCase();
    if (medium === "booth_tablet") door = "booth_tablet";
    else if (medium === "qr_sticker") door = "qr_sticker";
  }
  out.entry_door = door || "shot_show_followup";

  try {
    window.sessionStorage.setItem(
      STORE_KEY,
      JSON.stringify({ ...out.utm, pos_register: out.pos_register, entry_door: door }),
    );
  } catch {}
  return out;
}

export function bindShotIntakeForm(
  form: HTMLFormElement,
  opts: {
    statusSelector: string;
    submitSelector: string;
    successText: string;
    buildPayload: (data: FormData) => Record<string, unknown>;
    onSuccess?: () => void;
  },
): void {
  if (form.dataset.shotIntakeReady === "1") return;
  form.dataset.shotIntakeReady = "1";
  const startedAt = Date.now();
  // Monotonic clock: elapsed time is immune to a device clock that runs fast or jumps.
  const startedPerf =
    typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : null;
  const status = form.querySelector<HTMLElement>(opts.statusSelector);
  const button = form.querySelector<HTMLButtonElement>(opts.submitSelector);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload: Record<string, unknown> = {
      ...opts.buildPayload(data),
      name: String(data.get("name") || ""),
      company: String(data.get("company") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      company_url: String(data.get("company_url") || ""),
      started_at: startedAt,
      elapsed_ms:
        startedPerf === null ? undefined : Math.max(0, Math.round(performance.now() - startedPerf)),
      page: window.location.pathname + window.location.search,
    };
    if (button) button.disabled = true;
    if (status) status.textContent = "Sending...";
    try {
      const res = await fetch(form.dataset.intakeAction || "/api/shot-show-intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error || "Could not send. Try again.");
      if (status) status.textContent = opts.successText;
      form.reset();
      opts.onSuccess?.();
    } catch (err) {
      // Server validation errors carry a message. A network failure (fetch rejects
      // with a TypeError) shows the same neutral retry line, never a success.
      const serverMessage =
        err instanceof Error && !(err instanceof TypeError) && err.message ? err.message : "";
      if (status) status.textContent = serverMessage || "Could not send. Try again.";
    } finally {
      if (button) button.disabled = false;
      form.dispatchEvent(new CustomEvent("shot-intake-settled"));
    }
  });
}
