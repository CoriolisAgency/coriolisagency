(() => {
  const FEED_KEY = "ca-threat-desk-ticker:feed:v1";
  const POSITION_KEY = "ca-threat-desk-ticker:position:v1";

  function postUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" &&
        ["fflfirewall.com", "www.fflfirewall.com"].includes(url.hostname) &&
        /^\/threat-desk\/[^/]+\/?$/.test(url.pathname);
    } catch {
      return false;
    }
  }

  function validPosts(posts) {
    return Array.isArray(posts) && !posts.some((p) =>
      !p || typeof p.title !== "string" || !p.title.trim() ||
      typeof p.url !== "string" || !postUrl(p.url));
  }

  function load(key) {
    try {
      const value = window.sessionStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  }

  function store(key, value) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The ticker still works when session storage is unavailable.
    }
  }

  const bar = document.querySelector("[data-threat-desk-ticker]");
  if (!bar) return;

  const viewport = bar.querySelector(".td-ticker__viewport");
  const track = bar.querySelector(".td-ticker__track");
  const lists = Array.from(bar.querySelectorAll(".td-ticker__list"));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let progress = 0;
  let deferred = null;

  const items = () => Array.from(lists[0].querySelectorAll(".td-ticker__item"));
  const currentPosts = () => items().map((el) => {
    const a = el.querySelector("a");
    return { title: a.textContent || "", url: a.href };
  });
  const samePosts = (a, b) => a.length === b.length &&
    a.every((p, i) => p.title === b[i].title && p.url === b[i].url);
  const normalize = (n) => ((n % 1) + 1) % 1;

  function animation() {
    return track.getAnimations ? track.getAnimations()[0] : undefined;
  }

  function currentProgress() {
    if (reduced.matches || bar.hidden) return progress;
    const anim = animation();
    if (!anim) return progress;
    const duration = Number(anim.effect.getTiming().duration);
    const time = Number(anim.currentTime);
    const delay = Number(anim.effect.getTiming().delay) || 0;
    return duration > 0 && Number.isFinite(time) ? normalize((time - delay) / duration) : progress;
  }

  function seek(value) {
    progress = normalize(value);
    if (reduced.matches || bar.hidden) return;
    const anim = animation();
    if (!anim) return;
    const duration = Number(anim.effect.getTiming().duration);
    if (duration > 0) anim.currentTime = progress * duration + (Number(anim.effect.getTiming().delay) || 0);
  }

  function savePosition() {
    progress = currentProgress();
    const width = reduced.matches ? 0 : lists[0].getBoundingClientRect().width;
    store(POSITION_KEY, { offset: progress * width, progress: progress, index: index,
      duration: parseFloat(bar.style.getPropertyValue("--td-duration")) || 90 });
  }

  function show(n) {
    const current = items();
    if (!current.length) return;
    index = (n + current.length) % current.length;
    current.forEach((el, k) => el.classList.toggle("is-active", k === index));
  }

  function setDuration() {
    if (!bar.hidden && !reduced.matches) {
      const previous = currentProgress();
      const width = lists[0].getBoundingClientRect().width;
      if (width > 0) {
        bar.style.setProperty("--td-duration", (width / 50).toFixed(1) + "s");
        seek(previous);
      }
    }
  }

  function render(posts) {
    const previous = currentProgress();
    if (!samePosts(currentPosts(), posts)) {
      lists.forEach((list, n) => {
        const fragment = document.createDocumentFragment();
        posts.forEach((post) => {
          const li = document.createElement("li");
          li.className = "td-ticker__item";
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
      index = 0;
    }
    bar.hidden = posts.length === 0;
    show(index);
    if (!bar.hidden && !reduced.matches) {
      const width = lists[0].getBoundingClientRect().width;
      if (width > 0) bar.style.setProperty("--td-duration", (width / 50).toFixed(1) + "s");
      seek(previous);
    }
  }

  // Bring keyboard-focused headlines into view while the ticker is paused.
  function revealFocusedLink() {
    const focused = document.activeElement;
    if (!(focused instanceof HTMLElement) || !lists[0].contains(focused) || reduced.matches || bar.hidden) return;
    viewport.scrollLeft = 0;
    const view = viewport.getBoundingClientRect();
    const link = focused.getBoundingClientRect();
    if (link.left >= view.left + 28 && (link.right <= view.right - 40 || link.left <= view.left + 32)) return;

    const width = lists[0].getBoundingClientRect().width;
    if (width <= 0) return;
    const linkOffset = link.left - track.getBoundingClientRect().left;
    const offset = Math.max(0, Math.min(width, linkOffset - 28));
    seek(offset / width);
    viewport.scrollLeft = 0;
  }

  const savedFeed = load(FEED_KEY);
  const savedPosition = load(POSITION_KEY);
  const hasSavedFeed = !!savedFeed && validPosts(savedFeed.posts);
  if (hasSavedFeed) render(savedFeed.posts.slice(0, 7));

  if (savedPosition && Number.isFinite(savedPosition.progress)) {
    index = Number.isInteger(savedPosition.index) ? savedPosition.index : 0;
    progress = normalize(savedPosition.progress);
  }
  show(index);
  // Set the starting point declaratively so it also applies if styles arrive later.
  if (savedPosition && Number.isFinite(savedPosition.progress) && !reduced.matches) {
    const width = lists[0].getBoundingClientRect().width;
    const styled = getComputedStyle(track).animationName === "td-scroll";
    const duration = styled && width > 0
      ? Number((width / 50).toFixed(1))
      : (savedPosition.duration > 0 ? savedPosition.duration : 90);
    bar.style.setProperty("--td-duration", duration + "s");
    track.style.setProperty("--td-delay", (-progress * duration) + "s");
    const anim = animation();
    if (anim) anim.currentTime = 0;
  }
  // Keep the restored position visible while the browser starts the CSS animation.
  if (savedPosition && Number.isFinite(savedPosition.progress)) {
    bar.style.setProperty("--td-restored-transform", "translateX(" + (-50 * progress) + "%)");
    bar.setAttribute("data-td-restored", "");
  }
  setDuration();

  async function refresh() {
    try {
      const response = await fetch("/api/threat-desk-ticker", {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error("Threat Desk unavailable");
      const data = await response.json();
      if (!data || !validPosts(data.posts)) throw new Error("Invalid Threat Desk response");
      const posts = data.posts.slice(0, 7).map((p) => ({
        title: p.title, url: p.url, published: p.published
      }));
      store(FEED_KEY, { posts: posts });
      if (posts.length && bar.contains(document.activeElement) && !samePosts(currentPosts(), posts)) {
        deferred = posts;
        return;
      }
      render(posts);
      savePosition();
    } catch {
      deferred = null;
      bar.hidden = true;
    }
  }

  window.addEventListener("resize", setDuration);
  reduced.addEventListener("change", () => {
    viewport.scrollLeft = 0;
    setDuration();
    seek(progress);
    savePosition();
  });

  if (document.fonts) document.fonts.ready.then(() => setDuration());
  const prev = bar.querySelector("[data-td-prev]");
  const next = bar.querySelector("[data-td-next]");
  if (prev) prev.addEventListener("click", () => { show(index - 1); savePosition(); });
  if (next) next.addEventListener("click", () => { show(index + 1); savePosition(); });

  bar.addEventListener("focusin", () => {
    revealFocusedLink();
    requestAnimationFrame(revealFocusedLink);
  });
  bar.addEventListener("focusout", (event) => {
    if (event.relatedTarget instanceof Node && bar.contains(event.relatedTarget)) return;
    viewport.scrollLeft = 0;
    if (deferred) {
      const nextPosts = deferred;
      deferred = null;
      render(nextPosts);
    }
  });

  window.addEventListener("pagehide", savePosition);
  window.addEventListener("beforeunload", savePosition);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) savePosition();
  });
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a[href]")) savePosition();
  }, true);
  window.setInterval(() => {
    if (!document.hidden) savePosition();
  }, 250);

  if (!hasSavedFeed) void refresh();
})();
