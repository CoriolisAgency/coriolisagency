export const THREAT_DESK_URL = "https://www.fflfirewall.com/threat-desk";
export const THREAT_DESK_FEED = THREAT_DESK_URL + "/feed.xml";
export const TICKER_CACHE_SECONDS = 1800;

/** @typedef {{ title: string, url: string, published: string }} TickerPost */

/** @param {string} value */
function decode(value) {
  return value.split(/(<!\[CDATA\[[\s\S]*?\]\]>)/g).map((part) => {
    if (part.startsWith("<![CDATA[")) return part.slice(9, -3);
    return part.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (all, hex, dec, name) => {
      if (name) {
        /** @type {Record<string, string>} */
        const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
        return Object.hasOwn(entities, name) ? entities[name] : all;
      }
      const code = hex ? parseInt(hex, 16) : parseInt(dec, 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "\uFFFD";
    });
  }).join("");
}

/** @param {string} value */
export function postUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["fflfirewall.com", "www.fflfirewall.com"].includes(url.hostname)) return null;
    if (url.username || url.password || url.port) return null;
    const match = url.pathname.match(/^\/threat-desk\/([^/]+)\/?$/);
    if (!match || ["about", "topic", "feed", "feed.xml", "index", "badge"].includes(match[1])) return null;
    return "https://www.fflfirewall.com/threat-desk/" + match[1];
  } catch {
    return null;
  }
}

/** @param {string} xml */
export function parseFeed(xml) {
  // Mask comments without deleting their length, so surrounding text is never joined.
  const clean = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->/g,
    (token) => token.startsWith("<!--") ? " ".repeat(token.length) : token);
  if (!/<rss(?:\s|>)/i.test(clean) || !/<\/rss>\s*$/i.test(clean)) {
    throw new Error("Invalid Threat Desk feed");
  }
  /** @type {(TickerPost & { time: number })[]} */
  const posts = [];
  const seen = new Set();
  for (const item of clean.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const field = (/** @type {string} */ name) => {
      const match = item[1].match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + name + ">", "i"));
      return match ? decode(match[1]).trim() : "";
    };
    const title = field("title");
    const url = postUrl(field("link"));
    const time = Date.parse(field("pubDate"));
    if (!title || !url || !Number.isFinite(time) || seen.has(url)) continue;
    seen.add(url);
    posts.push({ title, url, published: new Date(time).toISOString(), time });
  }
  return posts;
}

/** @param {string} html @returns {Map<string, number>} */
export function parseIndexOrder(html) {
  /** @type {Map<string, number>} */
  const order = new Map();
  const featured = [];
  let rank = 0;
  for (const tag of html.matchAll(/<div\b[^>]*\bdata-slug="([^"]+)"[^>]*>/gi)) {
    const url = postUrl(THREAT_DESK_URL + "/" + tag[1]);
    if (!url) continue;
    const classes = tag[0].match(/\bclass="([^"]*)"/i)?.[1].split(/\s+/) ?? [];
    if (classes.includes("tdm-lead")) featured.push(url);
    else if (classes.includes("tdm-side") || classes.includes("tdm-gc")) {
      if (!order.has(url)) order.set(url, rank++);
    }
  }
  // The featured analysis is fixed at the top of the index, not chosen by date.
  for (const url of featured) {
    if (!order.has(url)) order.set(url, Number.MAX_SAFE_INTEGER);
  }
  return order;
}

/**
 * @param {string} xml
 * @param {string} [indexHtml]
 * @returns {TickerPost[]}
 */
export function selectPosts(xml, indexHtml = "") {
  const posts = parseFeed(xml);
  const order = parseIndexOrder(indexHtml);
  const rank = (/** @type {string} */ url, /** @type {number} */ i) => order.get(url) ?? (100000 + i);
  return posts
    .map((post, i) => ({ post, rank: order.size ? rank(post.url, i) : i }))
    .sort((a, b) => b.post.time - a.post.time || a.rank - b.rank)
    .slice(0, 7)
    .map(({ post: { title, url, published } }) => ({ title, url, published }));
}

/**
 * @param {(url: string, init?: RequestInit) => Promise<Response>} fetcher
 * @param {() => number} now
 */
export function createTickerLoader(fetcher = (url, init) => fetch(url, init), now = () => Date.now()) {
  /** @type {{ posts: TickerPost[], fetchedAt: number } | null} */
  let cached = null;
  /** @type {Promise<{ posts: TickerPost[], fetchedAt: number }> | null} */
  let pending = null;

  async function get(/** @type {string} */ url, /** @type {string} */ accept) {
    const response = await fetcher(url, {
      headers: { Accept: accept },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Threat Desk returned HTTP " + response.status);
    return response.text();
  }

  return async function load() {
    if (cached && now() - cached.fetchedAt < TICKER_CACHE_SECONDS * 1000) return cached;
    if (pending) return pending;
    pending = (async () => {
      try {
        const [xml, index] = await Promise.all([
          get(THREAT_DESK_FEED, "application/rss+xml, application/xml, text/xml"),
          // The index only breaks ties between posts published on the same day.
          get(THREAT_DESK_URL, "text/html").catch(() => ""),
        ]);
        const posts = selectPosts(xml, index);
        cached = { posts, fetchedAt: now() };
        return cached;
      } catch (error) {
        cached = null;
        throw error;
      } finally {
        pending = null;
      }
    })();
    return pending;
  };
}

const loader = createTickerLoader();

export async function loadInitialTickerPosts() {
  try {
    return (await loader()).posts;
  } catch {
    return [];
  }
}
