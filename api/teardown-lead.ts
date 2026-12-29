/**
 * FX-05: keep offer=teardown on the Ops lead without changing @coriolis/lead-form.
 * The shared handler only forwards known fields. Extra tags already ride in the
 * message (same pattern as TalkSection segment=). This wrapper:
 * - detects offer=teardown on the body or in the message
 * - requires a store website
 * - fills company when the store name is left blank (handler requires company)
 * - writes offer=teardown into the message so Ops notes keep the tag
 */
import { POST as handleLead } from "@coriolis/lead-form/handler";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEARDOWN_TAG = "offer=teardown";

const ERRORS = {
  website: "Add your store's web address so we know which site to review.",
  email: "Check the email address, since that's where we'll send the video.",
} as const;

function json(status: number, error: string): Response {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function isTeardown(body: Record<string, unknown>): boolean {
  const offer = typeof body.offer === "string" ? body.offer.trim() : "";
  const message = typeof body.message === "string" ? body.message : "";
  return offer === "teardown" || /(?:^|[\s\n])offer=teardown(?:\s|$)/.test(message);
}

function hostnameFromWebsite(website: string): string {
  try {
    const url = new URL(website);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * Post-deploy smoke mode. A request carrying x-coriolis-smoke equal to
 * LEAD_SMOKE_SECRET loads this module and answers 2xx without forwarding to Ops
 * and without sending a notification. If the secret is unset, or the header does
 * not match, the header is ignored and the request is handled as a normal lead.
 */
function smokeAuthorized(request: Request): boolean {
  const secret = process.env.LEAD_SMOKE_SECRET?.trim() ?? "";
  const given = request.headers.get("x-coriolis-smoke") ?? "";
  if (!secret || !given || given.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) {
    diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
  }
  return diff === 0;
}

export async function postLead(request: Request): Promise<Response> {
  if (smokeAuthorized(request)) {
    return new Response(JSON.stringify({ ok: true, smoke: true }), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }
  const raw = await request.text();
  let serialized = raw;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
      const body = parsed as Record<string, unknown>;
      if (isTeardown(body)) {
        const website = typeof body.website === "string" ? body.website.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim() : "";
        if (!website) return json(400, ERRORS.website);
        if (!email || !EMAIL_RE.test(email)) return json(400, ERRORS.email);

        const company = typeof body.company === "string" ? body.company.trim() : "";
        if (!company) {
          body.company = hostnameFromWebsite(website) || "Ecommerce audit request";
        }

        let message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message) {
          message = "Free 10-Minute FFL Store Speed & Bot Ecommerce Audit request.";
        }
        if (!message.includes(TEARDOWN_TAG)) {
          message = `${message}\n\n${TEARDOWN_TAG}`;
        }
        body.message = message;
        body.offer = "teardown";
      }
      serialized = JSON.stringify(body);
    }
  } catch {
    serialized = raw;
  }

  const headers = new Headers(request.headers);
  headers.delete("content-length");
  return handleLead(
    new Request(request.url, {
      method: request.method,
      headers,
      body: serialized,
    }),
  );
}
