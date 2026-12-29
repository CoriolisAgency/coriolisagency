/**
 * Clock-drift check for api/shot-show-intake.ts.
 * A start time in the future (visitor clock runs fast) must be forwarded.
 * Client elapsed_ms wins when present. Genuine too-fast submits stay dropped.
 * Every silent drop logs a structured line with the reason and no PII.
 * Ops is mocked; nothing leaves this machine.
 * Run: node --experimental-strip-types scripts/test-shot-intake-clock.mjs
 */
import assert from "node:assert/strict";
import { POST } from "../api/shot-show-intake.ts";

const calls = [];
globalThis.fetch = async (url) => {
  calls.push(String(url));
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
process.env.CORIOLIS_OS_URL = "https://ops.example.test";
process.env.FORM_INTAKE_SECRET = "dummy-secret-not-production";

let ipSeq = 0;
async function submit(over = {}) {
  ipSeq += 1;
  const body = {
    kind: "followup",
    name: "Neo Test Clock Skew",
    company: "TEST - delete",
    email: "clock-test@example.com",
    phone: "555-0100",
    company_url: "",
    started_at: Date.now() - 10_000,
    page: "/shot-show",
    ...over,
  };
  const res = await POST(
    new Request("https://www.coriolisagency.com/api/shot-show-intake", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://www.coriolisagency.com",
        host: "www.coriolisagency.com",
        "x-forwarded-for": `203.0.113.${ipSeq}`,
      },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, json: await res.json() };
}

const warns = [];
const originalWarn = console.warn;
console.warn = (...a) => warns.push(a.map(String).join(" "));
const originalInfo = console.info;
console.info = () => {};

let passed = 0;
async function check(name, fn) {
  await fn();
  passed += 1;
  console.log("ok", name);
}

await check("normal submit is forwarded", async () => {
  const before = calls.length;
  const out = await submit();
  assert.equal(out.status, 200);
  assert.equal(calls.length, before + 1);
});

await check("future started_at (fast device clock) is forwarded", async () => {
  const before = calls.length;
  const out = await submit({ started_at: Date.now() + 60_000 });
  assert.equal(out.status, 200);
  assert.equal(calls.length, before + 1);
});

await check("client elapsed_ms wins over a future started_at", async () => {
  const before = calls.length;
  await submit({ started_at: Date.now() + 60_000, elapsed_ms: 9_000 });
  assert.equal(calls.length, before + 1);
});

await check("fast elapsed_ms is still dropped and logged", async () => {
  const before = calls.length;
  const w = warns.length;
  const out = await submit({ started_at: Date.now() - 60_000, elapsed_ms: 300 });
  assert.equal(out.status, 200);
  assert.equal(calls.length, before);
  const line = JSON.parse(warns[w]);
  assert.equal(line.event, "lead_silent_drop");
  assert.equal(line.reason, "too_fast");
  assert.equal(line.site, "www.coriolisagency.com");
});

await check("too-fast, missing-start and honeypot drops are logged without PII", async () => {
  const before = calls.length;
  const w = warns.length;
  await submit({ started_at: Date.now() });
  await submit({ started_at: undefined });
  await submit({ company_url: "https://spam.example" });
  assert.equal(calls.length, before);
  const lines = warns.slice(w).map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => l.reason), ["too_fast", "missing_start", "honeypot"]);
  for (const l of warns.slice(w)) {
    assert.doesNotMatch(l, /clock-test@example\.com|Neo Test|TEST - delete|555-0100|203\.0\.113/);
  }
});

console.warn = originalWarn;
console.info = originalInfo;
console.log(`shot-show intake clock-drift checks passed (${passed})`);
