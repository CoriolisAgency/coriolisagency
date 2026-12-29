/**
 * SHOT-ENV-AND-CONVERSION-POLISH: SHOT Show 2027 booth follow-up requests and
 * Jan 1 to 31 $0 setup promo requests. Self-contained on purpose: Vercel api/
 * functions 500 if they import local modules.
 *
 * The browser posts same-origin here; this function forwards server-to-server to
 * Coriolis OS (CORIOLIS_OS_URL + FORM_INTAKE_SECRET, POST /api/forms/lead), the
 * same Ops intake the shared lead form uses. Tags ride in notes and source.
 * Loud failure: when the Ops intake env is not set, or Ops rejects or errors,
 * the visitor gets a non-2xx status with a generic error so the form shows an
 * error instead of "received". The miss is logged server-side (no personal data logged).
 * Sends no email.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_CHARS = 16_384;
const OS_TIMEOUT_MS = 8000;
const MIN_FILL_MS = 1500;

export const SHOT_SHOW_PROMO_CODE = "shot-show";
export const CLAUSE_VERSION = "COR-SHOT-PROMO-1223-final-2026-12-26";

const KINDS = new Set(["followup", "promo"]);
const ENTRY_DOORS = new Set([
  "shot_show_followup",
  "shot_show_promo",
  "booth_tablet",
  "qr_sticker",
  "booth_demo",
  "card_drop",
]);
const SLOTS = new Set(["booth_15min", "after_show_15min"]);
const INTERESTS = new Set([
  "Ecommerce hosting",
  "FFL Accelerator",
  "POS integration",
  "FFL Firewall",
  "FFL Messenger",
  "Not sure yet",
]);
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** Waived setup by setup + plan. Only these pairings qualify for the promo. */
const WAIVERS: Record<string, { setup: string; plan: string; sku: string; cents: number }> = {
  "basic|gun-runner": { setup: "basic", plan: "gun-runner", sku: "basic_setup", cents: 50_000 },
  "basic|warlord": { setup: "basic", plan: "warlord", sku: "basic_setup", cents: 50_000 },
  "retail|ffl-accelerator": { setup: "retail", plan: "ffl-accelerator", sku: "retail_setup", cents: 250_000 },
};

function json(status: number, payload: Record<string, unknown>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function clean(value: unknown, max: number): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function token(value: unknown, max = 120): string {
  return clean(value, max).replace(/[^A-Za-z0-9._:\-]/g, "");
}

function tagSafe(value: string): string {
  return value.replace(/[·\n\r]/g, " ").trim();
}

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim().slice(0, 80) || "unknown";
  return request.headers.get("x-real-ip")?.trim().slice(0, 80) || "unknown";
}

function requestSite(request: Request): string {
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "")
    .split(",")[0]!
    .trim()
    .toLowerCase();
  return host || "unknown";
}

// Structured, no PII: the site host and the drop reason only.
function logSilentDrop(request: Request, reason: string): void {
  console.warn(JSON.stringify({ event: "lead_silent_drop", endpoint: "shot-show-intake", reason, site: requestSite(request) }));
}

function readNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Fill-time check. elapsed_ms (client monotonic clock) wins when present.
 * Otherwise started_at is compared with server time; a start in the future
 * means the visitor's clock runs fast, not a bot, so it is accepted.
 */
function fillTimeDropReason(body: Record<string, unknown>, now: number): string | null {
  const elapsed = readNumber(body.elapsed_ms);
  if (elapsed !== null && elapsed >= 0) return elapsed < MIN_FILL_MS ? "too_fast" : null;
  const started = readNumber(body.started_at);
  if (started === null) return "missing_start";
  const delta = now - started;
  if (delta < 0) return null;
  return delta < MIN_FILL_MS ? "too_fast" : null;
}

function isForeignOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "")
    .split(",")[0]!
    .trim()
    .toLowerCase();
  try {
    const originHost = new URL(origin).host.toLowerCase();
    if (!host) return true;
    return originHost !== host && !originHost.startsWith(host + ":");
  } catch {
    return true;
  }
}

const hits = new Map<string, number[]>();
function rateLimited(ip: string, now: number): boolean {
  const windowMs = 10 * 60_000;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= 20) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(request: Request): Promise<Response> {
  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: "Could not read the request." });
  }
  if (raw.length > MAX_BODY_CHARS) return json(400, { ok: false, error: "Request too large." });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Could not read the request." });
  }

  // Honeypot and too-fast submits: answer ok, forward nothing. Each drop is logged.
  if (clean(body.company_url, 200)) {
    logSilentDrop(request, "honeypot");
    return json(200, { ok: true });
  }
  const now = Date.now();
  const timingDrop = fillTimeDropReason(body, now);
  if (timingDrop) {
    logSilentDrop(request, timingDrop);
    return json(200, { ok: true });
  }

  if (isForeignOrigin(request)) return json(403, { ok: false, error: "Could not send the request." });
  if (rateLimited(clientIp(request), now)) {
    return json(429, { ok: false, error: "Too many requests. Try again in a few minutes." });
  }

  const kind = clean(body.kind, 20);
  if (!KINDS.has(kind)) return json(400, { ok: false, error: "Unknown request type." });

  const name = clean(body.name, 200);
  const company = clean(body.company, 200);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 80);
  if (!name || !company) return json(400, { ok: false, error: "Add your name and store name." });
  if (!email || !EMAIL_RE.test(email)) return json(400, { ok: false, error: "Check the email address." });

  let entryDoor = token(body.entry_door, 40);
  if (!ENTRY_DOORS.has(entryDoor)) entryDoor = kind === "promo" ? "shot_show_promo" : "shot_show_followup";
  if (kind === "promo") entryDoor = "shot_show_promo";

  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const v = token(body[key]);
    if (v) utm[key] = v;
  }
  const posRegister = token(body.pos_register, 80);
  const page = clean(body.page, 300).split("?")[0] ?? "";

  const tags: string[] = [`kind=${kind}`, `entry_door=${entryDoor}`];
  for (const key of UTM_KEYS) tags.push(`${key}=${utm[key] ?? ""}`);
  tags.push(`pos_register=${posRegister}`);

  let interest = clean(body.product_interest, 60);
  if (!INTERESTS.has(interest)) interest = "";
  let setup = "";
  let plan = "";
  let waivedCents = 0;
  let consentLog: Record<string, unknown> | null = null;

  if (kind === "followup") {
    let slot = token(body.slot, 40);
    if (!SLOTS.has(slot)) slot = "booth_15min";
    const preferred = clean(body.preferred_time, 160);
    tags.push(`slot=${slot}`);
    if (preferred) tags.push(`preferred_time=${tagSafe(preferred)}`);
    tags.push(`product_interest=${tagSafe(interest)}`);
  } else {
    setup = token(body.setup, 20);
    plan = token(body.plan, 40);
    const waiver = WAIVERS[`${setup}|${plan}`];
    if (!waiver) {
      return json(400, {
        ok: false,
        error: "The SHOT Show setup waiver applies to Basic Setup with Gun Runner or Warlord, or Retail Setup with FFL Accelerator.",
      });
    }
    // Affirmative consent is required. Reject unless the flag is exactly true.
    if (body.consent !== true) {
      return json(400, {
        ok: false,
        error: "Check the box to agree to the SHOT Show 2027 Promotion Terms before sending your request.",
      });
    }
    waivedCents = waiver.cents;
    const nowIso = new Date(now).toISOString();
    const sessionId = token(body.session_id, 80) || crypto.randomUUID();
    consentLog = {
      consent_timestamp_utc: nowIso,
      ip_address: clientIp(request),
      session_id: sessionId,
      promo_code: SHOT_SHOW_PROMO_CODE,
      selected_plan: plan,
      setup_package_waived: waiver.sku,
      amount_due_today: 0,
      clause_version: CLAUSE_VERSION,
      // Stripper metadata keys for the promo subscription record.
      promo: "shot-show",
      waived_setup_sku: waiver.sku,
      waived_setup_amount: String(waiver.cents),
      promo_enrolled_at: nowIso,
      // No Stripe Checkout session is created on this route (no live Stripe changes).
      // This id ties the consent log to this intake request.
      setup_checkout_session_id: `intake_${crypto.randomUUID()}`,
    };
    if (!interest) interest = plan === "ffl-accelerator" ? "FFL Accelerator" : "Ecommerce hosting";
    tags.push(`product_interest=${tagSafe(interest)}`);
    tags.push(`setup=${setup}`, `plan=${plan}`);
    for (const [k, v] of Object.entries(consentLog ?? {})) tags.push(`${k}=${tagSafe(String(v))}`);
    tags.push("promo_consent=yes");
  }

  const message = clean(body.message, 2000);
  const headline =
    kind === "promo"
      ? "SHOT Show 2027 promo request: $0 setup waiver"
      : "SHOT Show 2027 follow-up request (15 minutes)";
  const notes = [
    "door=coriolisagency",
    "pillar=Ecommerce",
    phone ? `phone=${tagSafe(phone)}` : "",
    headline,
    tags.join(" · "),
    message ? tagSafe(message) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const source: Record<string, unknown> = {
    door: "coriolisagency",
    site: "www.coriolisagency.com",
    page: page || (kind === "promo" ? "/get-started" : "/shot-show"),
    entry_door: entryDoor,
    kind,
    pos_register: posRegister || null,
    product_interest: interest || null,
    ...utm,
  };
  if (kind === "promo") {
    source.setup = setup;
    source.plan = plan;
    Object.assign(source, consentLog ?? {});
    source.promo_consent = true;
  }

  if (consentLog) {
    // Server-side consent log. No name, email, or phone is written here.
    console.info("shot-show-intake consent", JSON.stringify(consentLog));
  }

  const osUrl = process.env.CORIOLIS_OS_URL?.trim().replace(/\/$/, "") ?? "";
  const secret = process.env.FORM_INTAKE_SECRET?.trim() ?? "";
  if (!osUrl || !secret) {
    console.error(`shot-show-intake: Ops intake not configured; ${kind} request not forwarded`);
    return json(503, { ok: false, forwarded: false, error: "Could not send. Try again." });
  }

  try {
    const ops = await fetch(`${osUrl}/api/forms/lead`, {
      method: "POST",
      redirect: "manual",
      headers: { Authorization: `Bearer ${secret}`, "content-type": "application/json" },
      body: JSON.stringify({
        email,
        name,
        companyName: company,
        intent: "sell",
        website: null,
        phone: phone || null,
        notes,
        source,
      }),
      signal: AbortSignal.timeout(OS_TIMEOUT_MS),
    });
    await ops.arrayBuffer().catch(() => {});
    if (!ops.ok) {
      console.error(`shot-show-intake: Ops intake rejected ${kind} request`, ops.status);
      return json(502, { ok: false, forwarded: false, error: "Could not send. Try again." });
    }
  } catch (err) {
    console.error("shot-show-intake: Ops intake failed", err instanceof Error ? err.name : "error");
    return json(502, { ok: false, forwarded: false, error: "Could not send. Try again." });
  }
  return json(200, { ok: true, forwarded: true });
}
