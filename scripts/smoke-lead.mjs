// Post-deploy smoke: POST /api/lead with the smoke header and expect 2xx.
// The smoke header makes the handler load and answer without forwarding to Ops
// or sending a notification. Without the matching LEAD_SMOKE_SECRET the header
// is ignored and the request is handled as an ordinary lead, so this script
// refuses to run without the secret and sends an empty body.
const base = (process.env.SMOKE_BASE_URL || "https://www.coriolisagency.com").replace(/\/$/, "");
const secret = (process.env.LEAD_SMOKE_SECRET || "").trim();
if (!secret) {
  console.error("lead smoke: LEAD_SMOKE_SECRET is not set; refusing to POST");
  process.exit(1);
}
const res = await fetch(base + "/api/lead", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-coriolis-smoke": secret,
  },
  body: "{}",
  redirect: "manual",
});
const text = await res.text();
let body = null;
try { body = JSON.parse(text); } catch {}
if (res.status >= 200 && res.status < 300 && body && body.ok === true && body.smoke === true) {
  console.log("lead smoke: ok " + res.status);
  process.exit(0);
}
console.error("lead smoke: failed HTTP " + res.status + (body && body.smoke ? "" : " (no smoke marker; handler did not take the smoke path)"));
process.exit(1);
