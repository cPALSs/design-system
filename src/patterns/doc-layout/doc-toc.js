/**
 * LSDS doc-toc — unified TOC scroll-spy, viewport paging, hash sync,
 * pin-on-click, and heading copy links.
 * Combines EGLNY's cached-height measurement + Krewe's sticky-top budget fallback.
 */

const tocPagers = [];

function defaultScrollSpyOffsetPx() {
  const nav = document.querySelector("[data-ls-nav], .ls-nav, #site-nav");
  const navHeight = nav?.getBoundingClientRect().height || 52;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return navHeight + rem;
}

function chevronSvg(dir) {
  const d = dir === "up" ? "M4 10.5 L8 6.5 L12 10.5" : "M4 6.5 L8 10.5 L12 6.5";
  return (
    '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
    `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
}

function outerHeight(el) {
  if (!el || el.hidden) return 0;
  const style = getComputedStyle(el);
  if (style.display === "none") return 0;
  return (
    el.offsetHeight +
    (parseFloat(style.marginTop) || 0) +
    (parseFloat(style.marginBottom) || 0)
  );
}

function enhanceTocPager(nav, desktopQuery) {
  const label = nav.querySelector(
    ".ls-doc-toc-label:not(.ls-doc-toc-label--section), .site-doc-toc-label:not(.site-doc-toc-label--section), .host-doc-toc-label, .toc-label",
  );
  if (!label) return null;

  let head = nav.querySelector(":scope > .ls-doc-toc-head, :scope > .toc-head");
  if (!head) {
    head = document.createElement("div");
    head.className = "ls-doc-toc-head toc-head";
    label.parentNode.insertBefore(head, label);
    head.appendChild(label);
  }

  let pager = head.querySelector(".ls-doc-toc-pager, .toc-pager");
  let prevBtn;
  let nextBtn;
  if (!pager) {
    pager = document.createElement("div");
    pager.className = "ls-doc-toc-pager toc-pager";
    pager.hidden = true;
    pager.setAttribute("role", "group");
    pager.setAttribute("aria-label", "Table of contents pages");

    prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "ls-doc-toc-page-btn toc-page-btn toc-page-btn--prev";
    prevBtn.setAttribute("aria-label", "Previous headings");
    prevBtn.innerHTML = chevronSvg("up");

    nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "ls-doc-toc-page-btn toc-page-btn toc-page-btn--next";
    nextBtn.setAttribute("aria-label", "Next headings");
    nextBtn.innerHTML = chevronSvg("down");

    pager.appendChild(prevBtn);
    pager.appendChild(nextBtn);
    head.appendChild(pager);
  } else {
    prevBtn = pager.querySelector(".toc-page-btn--prev");
    nextBtn = pager.querySelector(".toc-page-btn--next");
  }

  let items = Array.from(nav.children).filter(
    (el) =>
      el.hasAttribute("data-toc-target") ||
      el.classList.contains("ls-doc-toc-label--section") ||
      el.classList.contains("site-doc-toc-label--section"),
  );

  let list = nav.querySelector(":scope > .ls-doc-toc-list, :scope > .toc-list");
  if (!list && items.length) {
    list = document.createElement("div");
    list.className = "ls-doc-toc-list toc-list";
    nav.insertBefore(list, items[0]);
    items.forEach((el) => list.appendChild(el));
  } else if (list) {
    items = Array.from(list.children);
  }
  if (!items.length) return null;

  let pageIndex = 0;
  let measureTimer = null;
  let lastHeights = null;
  let followTargetId = null;
  const desktopMq = window.matchMedia(desktopQuery);

  function visibleItems() {
    return items.filter((el) => !el.hidden);
  }

  function listBudget() {
    const style = getComputedStyle(nav);
    const padBottom = parseFloat(style.paddingBottom) || 0;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const foot = nav.querySelector(":scope > .ls-doc-toc-foot, :scope > .toc-foot");
    const listTop = list
      ? list.getBoundingClientRect().top
      : nav.getBoundingClientRect().top + outerHeight(head);
    let reserve = padBottom + rem;
    if (foot && !foot.hidden && getComputedStyle(foot).display !== "none") {
      reserve += outerHeight(foot);
    }
    const rectBudget = window.innerHeight - listTop - reserve;
    if (rectBudget > 0) return rectBudget;

    // Fallback (Krewe sticky-top calculation when nav is not yet positioned in viewport)
    const stickyTop = parseFloat(style.top) || 0;
    const padY = (parseFloat(style.paddingTop) || 0) + padBottom;
    const back = nav.querySelector(".ls-doc-toc-back, .site-doc-toc-back, .toc-back");
    let chrome = padY + outerHeight(head);
    if (back) chrome += outerHeight(back);
    if (foot && !foot.hidden) chrome += outerHeight(foot);
    return Math.max(0, window.innerHeight - stickyTop - rem - chrome);
  }

  function applyPage(vis, start, count) {
    const end = start + count;
    vis.forEach((el, i) => {
      const off = i < start || i >= end;
      el.classList.toggle("ls-doc-toc-page-off", off);
      el.classList.toggle("is-toc-page-off", off);
    });
  }

  function measure(opts = {}) {
    const vis = visibleItems();
    const shouldUnhide = opts.unhide !== false || !lastHeights || lastHeights.length !== vis.length;

    if (shouldUnhide) {
      vis.forEach((el) => el.classList.remove("ls-doc-toc-page-off", "is-toc-page-off"));
    }

    const tocVisible =
      desktopMq.matches &&
      getComputedStyle(nav).display !== "none" &&
      getComputedStyle(nav).position === "sticky";

    if (!tocVisible || vis.length <= 1) {
      pager.hidden = true;
      nav.classList.remove("is-toc-paged");
      pageIndex = 0;
      lastHeights = null;
      return;
    }

    const heights = shouldUnhide ? vis.map(outerHeight) : lastHeights;
    lastHeights = heights;
    let total = 0;
    for (let i = 0; i < heights.length; i++) total += heights[i];

    const budget = listBudget();
    if (total <= budget) {
      pager.hidden = true;
      nav.classList.remove("is-toc-paged");
      vis.forEach((el) => el.classList.remove("ls-doc-toc-page-off", "is-toc-page-off"));
      pageIndex = 0;
      return;
    }

    const pages = [];
    let idx = 0;
    while (idx < vis.length) {
      let sum = 0;
      let count = 0;
      while (idx + count < vis.length) {
        const h = heights[idx + count];
        if (count > 0 && sum + h > budget) break;
        sum += h;
        count++;
      }
      pages.push({ start: idx, count: Math.max(1, count) });
      idx += Math.max(1, count);
    }

    if (pages.length <= 1) {
      pager.hidden = true;
      nav.classList.remove("is-toc-paged");
      vis.forEach((el) => el.classList.remove("ls-doc-toc-page-off", "is-toc-page-off"));
      pageIndex = 0;
      return;
    }

    if (followTargetId) {
      const targetPos = vis.findIndex((el) => el.getAttribute("data-toc-target") === followTargetId);
      if (targetPos !== -1) {
        for (let p = 0; p < pages.length; p++) {
          if (targetPos >= pages[p].start && targetPos < pages[p].start + pages[p].count) {
            pageIndex = p;
            break;
          }
        }
      }
    }

    pageIndex = Math.max(0, Math.min(pageIndex, pages.length - 1));
    pager.hidden = false;
    nav.classList.add("is-toc-paged");
    applyPage(vis, pages[pageIndex].start, pages[pageIndex].count);
    prevBtn.disabled = pageIndex === 0;
    nextBtn.disabled = pageIndex >= pages.length - 1;
  }

  function scheduleMeasure() {
    clearTimeout(measureTimer);
    measureTimer = setTimeout(() => measure({ unhide: true }), 40);
  }

  prevBtn.addEventListener("click", () => {
    followTargetId = null;
    pageIndex = Math.max(0, pageIndex - 1);
    measure({ unhide: false });
  });

  nextBtn.addEventListener("click", () => {
    followTargetId = null;
    pageIndex += 1;
    measure({ unhide: false });
  });

  window.addEventListener("resize", scheduleMeasure, { passive: true });
  desktopMq.addEventListener("change", scheduleMeasure);
  if (document.fonts?.ready) {
    document.fonts.ready.then(scheduleMeasure);
  }

  const controller = {
    nav,
    measure: (opts) => measure(opts),
    follow(targetId) {
      followTargetId = targetId || null;
      measure({ unhide: false });
    },
  };
  tocPagers.push(controller);
  measure({ unhide: true });
  return controller;
}

export function initHeadingAnchors(root = document) {
  const containers = root.querySelectorAll(".ls-doc-main, .site-doc-main");
  containers.forEach((container) => {
    container.querySelectorAll("h2[id], h3[id], h4[id]").forEach((heading) => {
      if (heading.querySelector(".ls-doc-heading-anchor, .doc-heading-anchor")) return;
      heading.classList.add("ls-doc-heading", "doc-heading");
      const id = heading.getAttribute("id");
      if (!id) return;

      const a = document.createElement("a");
      a.className = "ls-doc-heading-anchor doc-heading-anchor";
      a.href = `#${encodeURIComponent(id)}`;
      a.textContent = "#";
      a.setAttribute("aria-label", `Copy link to ${heading.textContent.trim()}`);
      a.addEventListener("click", async (event) => {
        event.preventDefault();
        const url = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(id)}`;
        try {
          await navigator.clipboard.writeText(url);
          a.classList.remove("ls-is-copy-failed", "is-copy-failed");
          a.classList.add("ls-is-copied", "is-copied");
          window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
        } catch {
          a.classList.remove("ls-is-copied", "is-copied");
          a.classList.add("ls-is-copy-failed", "is-copy-failed");
        }
        setTimeout(() => {
          a.classList.remove("ls-is-copied", "is-copied", "ls-is-copy-failed", "is-copy-failed");
        }, 1600);
      });
      heading.appendChild(a);
    });
  });
}

export function initDocScroll(options = {}) {
  const navSelector = options.navSelector || "[data-ls-toc], .ls-doc-toc, .site-doc-toc";
  const desktopQuery = options.desktopQuery || "(min-width: 1100px)";
  const syncHash = options.syncHash !== false;
  const nav = typeof navSelector === "string" ? document.querySelector(navSelector) : navSelector;
  if (!nav) return null;

  initHeadingAnchors(document);
  const pager = enhanceTocPager(nav, desktopQuery);

  const links = [...nav.querySelectorAll("[data-toc-target]")];
  if (!links.length) return { pager };

  let pinnedId = null;
  let pinTimer = null;

  function setActive(targetId) {
    for (const link of links) {
      const match = link.getAttribute("data-toc-target") === targetId;
      link.classList.toggle("ls-is-active", match);
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    pager?.follow(targetId);
  }

  function resolveCurrent() {
    const offset = options.offsetPx ?? defaultScrollSpyOffsetPx();
    let current = links[0].getAttribute("data-toc-target");
    for (const link of links) {
      const id = link.getAttribute("data-toc-target");
      const target = id ? document.getElementById(id) : null;
      if (!target) continue;
      if (target.getBoundingClientRect().top <= offset + 12) {
        current = id;
      }
    }
    return current;
  }

  let rafPending = false;
  function onScroll() {
    if (pinnedId) return;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const id = resolveCurrent();
      setActive(id);
      if (syncHash && id && window.location.hash !== `#${id}`) {
        try {
          window.history.replaceState(null, "", `#${id}`);
        } catch {
          /* ignore */
        }
      }
    });
  }

  function scrollToSection(id, behavior = "smooth") {
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    target.scrollIntoView({ behavior, block: "start" });
  }

  function navigateToSection(id, behavior = "smooth") {
    if (!id) return;
    pinnedId = id;
    setActive(id);
    scrollToSection(id, behavior);
    if (syncHash) {
      try {
        window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
      } catch {
        /* ignore */
      }
    }
    clearTimeout(pinTimer);
    pinTimer = setTimeout(() => {
      pinnedId = null;
    }, 900);
  }

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("data-toc-target");
      if (!id) return;
      pinnedId = id;
      setActive(id);
      clearTimeout(pinTimer);
      pinTimer = setTimeout(() => {
        pinnedId = null;
      }, 900);
    });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  setActive(window.location.hash.replace(/^#/, "") || resolveCurrent());

  return {
    pager,
    scrollToSection,
    navigateToSection,
    refresh() {
      pager?.measure({ unhide: true });
      setActive(resolveCurrent());
    },
  };
}

export function refreshTocPager() {
  for (const p of tocPagers) {
    p.measure({ unhide: true });
  }
}
