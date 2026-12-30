// Vercel Routing Middleware: chooses the SHOT Show promo variant on every request.
const START = Date.parse("2027-01-01T05:00:00Z");
const END = Date.parse("2027-02-01T05:00:00Z");
const CACHE = {
  "cache-control": "private, no-store, max-age=0, must-revalidate",
};

export function routeShotPromo(request: Request, now = Date.now()): Response {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const active = now >= START && now < END;
  const headers = { ...CACHE, "x-shot-promo": active ? "active" : "inactive" };
  const next = (extra: Record<string, string> = {}) =>
    new Response(null, { headers: { "x-middleware-next": "1", ...extra } });
  const rewrite = (targetPath: string) => {
    const target = new URL(url.href);
    target.pathname = targetPath;
    return new Response(null, { headers: { "x-middleware-rewrite": target.href, ...headers } });
  };

  if (pathname === "/_shot-promo" || pathname.startsWith("/_shot-promo/")) {
    const internal = pathname.match(/^\/_shot-promo\/(shot-show|get-started)(?:\/|\/index\.html|\.html)?$/);
    if (!internal) return new Response("Not found", { status: 404, headers: CACHE });
    const name = internal[1];
    const allowed = active && (name === "shot-show" || url.searchParams.get("promo") === "shot-show");
    return allowed ? next({ ...headers, "x-robots-tag": "noindex" }) : rewrite("/" + name);
  }

  const page = pathname.match(/^\/(shot-show|get-started)(?:\/|\/index\.html|\.html)?$/);
  if (!page) return next();
  const name = page[1];
  const wantsPromo = name === "shot-show" || url.searchParams.get("promo") === "shot-show";
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  if (active && wantsPromo) return rewrite("/_shot-promo/" + name);
  return next(wantsPromo ? headers : {});
}

export default function middleware(request: Request): Response {
  return routeShotPromo(request);
}

export const config = {
  runtime: "nodejs",
  matcher: [
    "/shot-show",
    "/shot-show/:path*",
    "/shot-show.html",
    "/get-started",
    "/get-started/:path*",
    "/get-started.html",
    "/_shot-promo/:path*",
  ],
};
