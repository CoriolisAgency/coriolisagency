// SHOT-ENV-AND-CONVERSION-POLISH: promo window boundaries. Ops is mocked.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { POST, isShotPromoActive, SHOT_PROMO_START, SHOT_PROMO_END } from "../api/shot-show-intake.ts";
import { routeShotPromo } from "../middleware.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const start = Date.parse("2027-01-01T05:00:00Z");
const end = Date.parse("2027-02-01T05:00:00Z");
assert.equal(SHOT_PROMO_START, "2027-01-01T05:00:00Z");
assert.equal(SHOT_PROMO_END, "2027-02-01T05:00:00Z");

const cases = [
  ["before", "2026-12-30T18:30:00Z", false],
  ["1 ms before start", start - 1, false],
  ["start", start, true],
  ["1 ms after start", start + 1, true],
  ["during", "2027-01-19T18:00:00Z", true],
  ["1 ms before end", end - 1, true],
  ["end", end, false],
  ["1 ms after end", end + 1, false],
  ["after", "2027-03-01T12:00:00Z", false],
];

const forwarded = [];
const realFetch = globalThis.fetch;
const realNow = Date.now;
const realInfo = console.info;
const savedEnv = {
  url: process.env.CORIOLIS_OS_URL,
  secret: process.env.FORM_INTAKE_SECRET,
};
process.env.CORIOLIS_OS_URL = "https://ops.example.test";
process.env.FORM_INTAKE_SECRET = "dummy-secret-not-production";
let ip = 0;

async function submit(now, over = {}) {
  Date.now = () => now;
  ip += 1;
  const res = await POST(new Request("https://www.coriolisagency.com/api/shot-show-intake", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://www.coriolisagency.com",
      host: "www.coriolisagency.com",
      "x-forwarded-for": "203.0.113." + ip,
      date: new Date(start).toUTCString(),
    },
    body: JSON.stringify({
      kind: "promo",
      name: "TEST",
      company: "TEST",
      email: "promo-test@example.com",
      setup: "retail",
      plan: "minute-man",
      promo_version: "SHOT-PROMO-SWAP-2026-12-29",
      elapsed_ms: 10000,
      ...over,
    }),
  }));
  return { status: res.status, body: await res.json() };
}

const route = (p, now) => routeShotPromo(new Request("https://www.coriolisagency.com" + p), now);
const destination = (res) => {
  const value = res.headers.get("x-middleware-rewrite");
  return value ? new URL(value) : null;
};

const dist = path.join(root, "dist");
const hasDist = fs.existsSync(path.join(dist, "_shot-promo"));
const html = (name) => fs.readFileSync(path.join(dist, name, "index.html"), "utf8");

function renderGetStarted(page, search) {
  const tag = page.match(/<div id="gs-root"[^>]*>/)?.[0];
  assert.ok(tag, "get-started root exists");
  const attrs = new Map([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const script = page.match(/<div id="gs-root"[^>]*>\s*<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "initial get-started script exists");
  const url = new URL("https://www.coriolisagency.com/get-started" + search);
  const location = {
    get search() { return url.search; },
    get pathname() { return url.pathname; },
    get hash() { return url.hash; },
  };
  const history = {
    state: null,
    replaceState(_s, _t, next) { url.href = new URL(next, url).href; },
  };
  const element = {
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
  };
  // A misleading browser clock must not enable or disable the promotion.
  class WrongDate extends Date { static now() { return start + 1000; } }
  vm.runInNewContext(script, {
    document: { getElementById: () => element },
    location, history, URLSearchParams, parseInt, Date: WrongDate,
  });
  return { attrs, url };
}

try {
  globalThis.fetch = async (_url, init) => {
    forwarded.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  console.info = () => {};

  for (const [label, time, expected] of cases) {
    const now = typeof time === "string" ? Date.parse(time) : time;
    assert.equal(isShotPromoActive(now), expected, label + ": window");

    for (const p of ["/shot-show", "/shot-show/", "/shot-show/index.html"]) {
      const res = route(p, now);
      assert.equal(Boolean(destination(res)), expected, label + ": " + p);
      if (expected) assert.equal(destination(res).pathname, "/_shot-promo/shot-show");
    }

    const promoPath = "/get-started?promo=shot-show&setup=retail&plan=minute-man";
    const promo = route(promoPath, now);
    assert.equal(Boolean(destination(promo)), expected, label + ": promo get-started");
    if (expected) {
      assert.equal(destination(promo).pathname, "/_shot-promo/get-started");
      assert.equal(destination(promo).search, "?promo=shot-show&setup=retail&plan=minute-man");
    }
    assert.equal(destination(route("/get-started", now)), null, label + ": normal get-started");
    assert.equal(destination(route("/get-started?promo=other", now)), null);

    assert.equal(destination(route("/_shot-promo/shot-show", now))?.pathname ?? null,
      expected ? null : "/shot-show", label + ": direct active page");
    assert.equal(destination(route("/_shot-promo/get-started?promo=shot-show", now))?.pathname ?? null,
      expected ? null : "/get-started", label + ": direct active get-started");

    const before = forwarded.length;
    const out = await submit(now, expected ? {} : {
      now: new Date(start).toISOString(),
      promo_enrolled_at: new Date(start).toISOString(),
      setup_discount_amount: "50000",
    });
    if (expected) {
      assert.equal(out.status, 200, label + ": promo accepted");
      assert.equal(forwarded.length, before + 1);
      assert.equal(forwarded.at(-1).source.setup_discount_amount, "50000");
      assert.equal(forwarded.at(-1).source.setup_final_amount, "200000");
    } else {
      assert.equal(out.status, 403, label + ": promo refused");
      assert.equal(out.body.forwarded, false);
      assert.equal(forwarded.length, before, label + ": no discount forwarded");
    }

    const follow = await submit(now, { kind: "followup" });
    assert.equal(follow.status, 200, label + ": follow-up remains available");

    if (hasDist) {
      const shot = destination(route("/shot-show", now)) ? html("_shot-promo/shot-show") : html("shot-show");
      assert.equal(shot.includes('href="/get-started?promo=shot-show"'), expected, label + ": served SHOT link");
      assert.ok(shot.includes("The $500 Retail setup savings applies to sign-ups from January 1 to January 31, 2027, and the offer is subject to change."));
      assert.equal((shot.match(/href="https:\/\/calendly\.com\/coriolisagency\/shot-show-meeting"/g) ?? []).length, 2);

      const served = expected ? html("_shot-promo/get-started") : html("get-started");
      const rendered = renderGetStarted(served, "?promo=shot-show&setup=retail&plan=minute-man");
      const normal = renderGetStarted(html("get-started"), "?setup=retail&plan=minute-man");
      if (expected) {
        assert.equal(rendered.attrs.get("data-promo"), "shot-show");
      } else {
        assert.deepEqual([...rendered.attrs], [...normal.attrs], label + ": same as normal get-started");
        assert.equal(rendered.url.search, normal.url.search);
      }
    }
    console.log("ok  " + label);
  }
  assert.equal(isShotPromoActive(NaN), false);
} finally {
  globalThis.fetch = realFetch;
  Date.now = realNow;
  console.info = realInfo;
  if (savedEnv.url === undefined) delete process.env.CORIOLIS_OS_URL;
  else process.env.CORIOLIS_OS_URL = savedEnv.url;
  if (savedEnv.secret === undefined) delete process.env.FORM_INTAKE_SECRET;
  else process.env.FORM_INTAKE_SECRET = savedEnv.secret;
}
console.log("ok  shot promo window");
