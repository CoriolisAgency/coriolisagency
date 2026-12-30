(() => {
  try {
    const position = JSON.parse(sessionStorage.getItem("ca-threat-desk-ticker:position:v1") || "null");
    const feed = JSON.parse(sessionStorage.getItem("ca-threat-desk-ticker:feed:v1") || "null");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (position && Number.isFinite(position.progress)) {
      const p = ((position.progress % 1) + 1) % 1;
      const duration = Number.isFinite(position.duration) && position.duration > 0 ? position.duration : 90;
      if (!reduced) {
        const style = document.createElement("style");
        style.textContent =
          "aside.td-ticker[data-threat-desk-ticker]{--td-duration:" + duration + "s}" +
          "@media (prefers-reduced-motion:no-preference){" +
          "aside.td-ticker[data-threat-desk-ticker] .td-ticker__track{" +
          "--td-delay:" + (-p * duration) + "s;transform:translateX(" + (-50 * p) + "%)}}";
        document.head.appendChild(style);
      }
    }
    if (feed && Array.isArray(feed.posts) && feed.posts.length <= 7 &&
        feed.posts.every(p => {
          try {
            const u = new URL(p.url);
            return typeof p.title === "string" && p.title.trim() &&
              u.protocol === "https:" &&
              ["www.fflfirewall.com", "fflfirewall.com"].includes(u.hostname) &&
              /^\/threat-desk\/[^/]+\/?$/.test(u.pathname);
          } catch { return false; }
        })) {
      const observer = new MutationObserver(() => {
        const bar = document.querySelector("[data-threat-desk-ticker]");
        if (!bar || !bar.querySelector(".td-ticker__all")) return;
        observer.disconnect();
        const lists = Array.from(bar.querySelectorAll(".td-ticker__list"));
        lists.forEach((list, n) => {
          const links = Array.from(list.querySelectorAll("a"));
          const same = links.length === feed.posts.length && links.every((a, i) =>
            a.textContent === feed.posts[i].title && a.href === feed.posts[i].url);
          if (same) return;
          const fragment = document.createDocumentFragment();
          feed.posts.forEach((post, i) => {
            const li = document.createElement("li");
            const active = position && Number.isInteger(position.index) ? position.index : 0;
            li.className = "td-ticker__item" + (i === active ? " is-active" : "");
            const a = document.createElement("a");
            a.className = "td-ticker__link";
            a.href = post.url;
            a.target = "_blank";
            a.rel = "noopener";
            a.textContent = post.title;
            if (n === 1) a.tabIndex = -1;
            li.append(a);
            fragment.append(li);
          });
          list.replaceChildren(fragment);
        });
        bar.hidden = feed.posts.length === 0;
      });
      observer.observe(document.body, { childList: true, subtree: true });
      document.addEventListener("DOMContentLoaded", () => observer.disconnect(), { once: true });
    }
  } catch {
    // Keep the server-rendered ticker if session storage is unavailable.
  }
})();