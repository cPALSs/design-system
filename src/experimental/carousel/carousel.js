/**
 * EXPERIMENTAL: carousel — arrows and dots for a native scroll row.
 *
 *   <div class="ls-carousel" data-ls-carousel>
 *     <ul class="ls-carousel-track" aria-label="Festival photos">
 *       <li class="ls-carousel-item" data-ls-carousel-label="Lion dance">…</li>
 *     </ul>
 *   </div>
 *
 * The controls are added here, so the row still swipes with no JS. Up to 8 items get dots; more
 * get a progress bar. When the active item changes, the root fires `ls:carousel-change` with
 * detail { index, item, total } (use it to update a caption or stop a video).
 */

const DOTS_MAX = 8;
let seq = 0;

const LABELS = {
  en: { previous: "Previous", next: "Next", show: (n, total) => `Show ${n} of ${total}` },
  vi: { previous: "Trước", next: "Tiếp", show: (n, total) => `Xem ${n} trên ${total}` },
};

const chevron = (d) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function buildControls(track, items) {
  const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  const labels = LABELS[lang] || LABELS.en;
  const button = (className, label) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = className;
    el.setAttribute("aria-label", label);
    el.setAttribute("aria-controls", track.id);
    return el;
  };
  const controls = document.createElement("div");
  controls.className = "ls-carousel-controls";
  const prev = button("ls-carousel-arrow", labels.previous);
  prev.innerHTML = chevron("M15 5l-7 7 7 7");
  const next = button("ls-carousel-arrow", labels.next);
  next.innerHTML = chevron("M9 5l7 7-7 7");

  const indicator = document.createElement("div");
  let dots = [];
  if (items.length <= DOTS_MAX) {
    indicator.className = "ls-carousel-dots";
    dots = items.map((item, i) =>
      button("ls-carousel-dot", item.dataset.lsCarouselLabel || labels.show(i + 1, items.length)),
    );
    indicator.append(...dots);
  } else {
    indicator.className = "ls-carousel-progress";
    indicator.setAttribute("aria-hidden", "true");
    indicator.innerHTML = '<span class="ls-carousel-progress-fill"></span>';
  }
  controls.append(prev, indicator, next);
  return { controls, prev, next, dots, indicator };
}

function wire(root) {
  const track = root.querySelector(".ls-carousel-track");
  if (!track || root.dataset.lsCarouselReady) return;
  const items = [...track.children];
  if (!items.length) return;
  root.dataset.lsCarouselReady = "true";
  if (!track.id) track.id = `ls-carousel-${++seq}`;
  // Keyboard users scroll the row with the arrow keys.
  if (!track.hasAttribute("tabindex")) track.tabIndex = 0;

  const { controls, prev, next, dots, indicator } = buildControls(track, items);
  root.append(controls);

  const behavior = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const offset = (i) => items[i].offsetLeft - items[0].offsetLeft;
  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const goTo = (i) => track.scrollTo({ left: offset(Math.min(items.length - 1, Math.max(0, i))), behavior: behavior() });

  let active = -1;
  let queued = false;
  const nearest = () => {
    const left = track.scrollLeft;
    let best = 0;
    for (let i = 1; i < items.length; i++) {
      if (Math.abs(offset(i) - left) < Math.abs(offset(best) - left)) best = i;
    }
    return best;
  };
  const update = () => {
    queued = false;
    const end = max();
    const left = track.scrollLeft;
    const index = end > 2 && left >= end - 2 ? items.length - 1 : nearest();
    dots.forEach((dot, i) => dot.setAttribute("aria-current", i === index ? "true" : "false"));
    prev.disabled = left <= 2;
    next.disabled = left >= end - 2;
    indicator.style.setProperty("--ls-carousel-progress", end ? String(left / end) : "1");
    root.classList.toggle("ls-is-static", end <= 2);
    if (index !== active) {
      const first = active === -1;
      active = index;
      if (!first) {
        root.dispatchEvent(
          new CustomEvent("ls:carousel-change", { bubbles: true, detail: { index, item: items[index], total: items.length } }),
        );
      }
    }
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  track.addEventListener("scroll", queue, { passive: true });
  if (typeof ResizeObserver === "function") new ResizeObserver(queue).observe(track);
  else window.addEventListener("resize", queue);
  prev.addEventListener("click", () => goTo(nearest() - 1));
  next.addEventListener("click", () => goTo(nearest() + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
  update();
}

/** Wire every `[data-ls-carousel]` under `root`. Safe to call repeatedly. */
export function initCarousels(root = document) {
  if (root?.matches?.("[data-ls-carousel]")) wire(root);
  root?.querySelectorAll?.("[data-ls-carousel]").forEach(wire);
}
