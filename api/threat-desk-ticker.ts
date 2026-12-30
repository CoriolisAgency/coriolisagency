import { createTickerLoader, TICKER_CACHE_SECONDS } from "../src/lib/threat-desk-ticker.mjs";

const load = createTickerLoader();

export async function GET(): Promise<Response> {
  try {
    const { posts, fetchedAt } = await load();
    const remaining = Math.max(0, Math.floor((fetchedAt + TICKER_CACHE_SECONDS * 1000 - Date.now()) / 1000));
    const cache = remaining > 0 ? "public, max-age=0, s-maxage=" + remaining + ", must-revalidate" : "no-store";
    return new Response(JSON.stringify({ posts, fetchedAt }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": cache,
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return new Response(JSON.stringify({ posts: [] }), {
      status: 503,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  }
}
