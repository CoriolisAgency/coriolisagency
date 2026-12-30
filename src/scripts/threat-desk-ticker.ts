  type TickerPost = { title: string; url: string; published: string };
  const TICKER_CACHE_SECONDS = 1800;

  function postUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === "https:" &&
        ["fflfirewall.com", "www.fflfirewall.com"].includes(url.hostname) &&
        /^\/threat-desk\/[^/]+\/?$/.test(url.pathname);
    } catch {
      return false;
    }
  }

  const bar = document.querySelector<HTMLElement>("[data-threat-desk-ticker]");
  if (bar) {
    const viewport = bar.querySelector<HTMLElement>(".td-ticker__viewport")!;
    const track = bar.querySelector<HTMLElement>(".td-ticker__track")!;
    const lists = Array.from(bar.querySelectorAll<HTMLElement>(".td-ticker__list"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0;
    let loading = false;
    let lastChecked = 0;

    const items = () => Array.from(lists[0].querySelectorAll<HTMLElement>(".td-ticker__item"));

    function show(n: number) {
      const current = items();
      if (!current.length) return;
      index = (n + current.length) % current.length;
      current.forEach((el, k) => el.classList.toggle("is-active", k === index));
    }

    function setDuration() {
      if (!bar!.hidden && !reduced.matches) {
        const width = lists[0].getBoundingClientRect().width;
        if (width > 0) bar!.style.setProperty("--td-duration", (width / 50).toFixed(1) + "s");
      }
    }

    function hide() {
      bar!.hidden = true;
    }

    // Bring keyboard-focused headlines into view while the ticker is paused.
    function revealFocusedLink() {
      const focused = document.activeElement;
      if (!(focused instanceof HTMLElement) || !lists[0].contains(focused) || reduced.matches || bar!.hidden) return;
      viewport.scrollLeft = 0;
      const view = viewport.getBoundingClientRect();
      const link = focused.getBoundingClientRect();
      if (link.left >= view.left + 28 && (link.right <= view.right - 40 || link.left <= view.left + 32)) return;

      const animation = track.getAnimations()[0];
      if (!animation) return;
      const item = focused.closest<HTMLElement>(".td-ticker__item");
      const width = lists[0].getBoundingClientRect().width;
      if (!item || width <= 0) return;
      const trackLeft = track.getBoundingClientRect().left;
      const linkOffset = link.left - trackLeft;
      const offset = Math.max(0, Math.min(width, linkOffset - 28));
      const duration = Number(animation.effect?.getTiming().duration);
      if (duration > 0) animation.currentTime = (offset / width) * duration;
      viewport.scrollLeft = 0;
    }

    function render(posts: TickerPost[]) {
      const current = items().map((el) => {
        const a = el.querySelector<HTMLAnchorElement>("a")!;
        return { title: a.textContent ?? "", url: a.href };
      });
      const same = current.length === posts.length &&
        current.every((p, i) => p.title === posts[i].title && p.url === posts[i].url);
      if (!same) {
        lists.forEach((list, n) => {
          const fragment = document.createDocumentFragment();
          posts.forEach((post) => {
            const li = document.createElement("li");
            li.className = "td-ticker__item";
            const a = document.createElement("a");
            a.className = "td-ticker__link";
            a.href = post.url;
            a.textContent = post.title;
            if (n === 1) a.tabIndex = -1;
            li.append(a);
            fragment.append(li);
          });
          list.replaceChildren(fragment);
        });
        index = 0;
      }
      bar!.hidden = posts.length === 0;
      show(index);
      setDuration();
    }

    let deferred: TickerPost[] | null = null;

    async function refresh() {
      if (loading) return;
      loading = true;
      lastChecked = Date.now();
      try {
        const response = await fetch("/api/threat-desk-ticker", {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(12000),
        });
        if (!response.ok) throw new Error("Threat Desk unavailable");
        const data: { posts?: TickerPost[] } = await response.json();
        if (!Array.isArray(data.posts)) throw new Error("Invalid Threat Desk response");
        const posts = data.posts.slice(0, 7);
        if (posts.some((p) => !p || typeof p.title !== "string" || !p.title.trim() ||
          typeof p.url !== "string" || !postUrl(p.url))) {
          throw new Error("Invalid Threat Desk headlines");
        }
        if (posts.length && bar!.contains(document.activeElement)) {
          const current = items();
          const same = current.length === posts.length && current.every((el, i) => {
            const a = el.querySelector<HTMLAnchorElement>("a")!;
            return a.textContent === posts[i].title && a.href === posts[i].url;
          });
          if (!same) {
            deferred = posts;
            return;
          }
        }
        deferred = null;
        render(posts);
      } catch {
        deferred = null;
        hide();
      } finally {
        loading = false;
      }
    }

    show(0);
    setDuration();
    window.addEventListener("resize", setDuration);
    reduced.addEventListener("change", () => {
      viewport.scrollLeft = 0;
      setDuration();
    });
    document.fonts?.ready.then(() => setDuration());
    bar.querySelector("[data-td-prev]")?.addEventListener("click", () => show(index - 1));
    bar.querySelector("[data-td-next]")?.addEventListener("click", () => show(index + 1));

    bar.addEventListener("focusin", () => {
      revealFocusedLink();
      requestAnimationFrame(revealFocusedLink);
    });
    bar.addEventListener("focusout", (event) => {
      if (event.relatedTarget instanceof Node && bar.contains(event.relatedTarget)) return;
      viewport.scrollLeft = 0;
      if (deferred) {
        const next = deferred;
        deferred = null;
        render(next);
      }
    });

    void refresh();
    window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, TICKER_CACHE_SECONDS * 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - lastChecked >= TICKER_CACHE_SECONDS * 1000) void refresh();
    });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted && Date.now() - lastChecked >= TICKER_CACHE_SECONDS * 1000) void refresh();
    });
  }
