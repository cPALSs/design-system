/**
 * EXPERIMENTAL: lightbox — full-screen viewer for images, uploaded video, and YouTube.
 *
 * Declarative triggers (static sites):
 *   <a href="flyer.jpg" data-ls-lightbox data-ls-lightbox-caption="2025 flier">…</a>
 *   <button data-ls-lightbox data-ls-lightbox-src="flyer.jpg" data-ls-lightbox-alt="Flier">…</button>
 *   <button data-ls-lightbox data-ls-lightbox-video="clip.mp4">…</button>
 *   <button data-ls-lightbox data-ls-lightbox-youtube="VIDEO_ID">…</button>
 * Captions accept plain text (data-ls-lightbox-caption) or trusted HTML (data-ls-lightbox-caption-html).
 * Triggers sharing `data-ls-lightbox-group="name"` form one gallery (prev/next).
 *
 * Programmatic (SPA / custom UI): `openLightbox(items, index, { trigger, renderChrome })`.
 * Items: { src, alt, caption, captionHtml, video, poster, youtube } (youtube = ID or URL; captionHtml = trusted HTML).
 */

const DIALOG_ID = "ls-lightbox";
const bound = new WeakSet();
let hooks = { renderChrome: null };
let ui = null;

const LABELS = {
  en: {
    close: "Close",
    previous: "Previous",
    next: "Next",
    viewer: "Image viewer",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom",
  },
  vi: {
    close: "Đóng",
    previous: "Trước",
    next: "Tiếp",
    viewer: "Trình xem hình ảnh",
    zoomIn: "Phóng to",
    zoomOut: "Thu nhỏ",
    zoomReset: "Đặt lại thu phóng",
  },
};

const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_ZOOM_IN =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>';
const ICON_ZOOM_OUT =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12"/></svg>';
const ICON_PREV =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg>';
const ICON_NEXT =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg>';

function youtubeId(value) {
  const v = String(value || "").trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/);
  return m ? m[1] : "";
}

function labelsFor() {
  const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  return LABELS[lang] || LABELS.en;
}

function build(labels) {
  const dialog = document.createElement("dialog");
  dialog.id = DIALOG_ID;
  dialog.className = "ls-lightbox";
  dialog.setAttribute("aria-label", labels.viewer);
  dialog.innerHTML = `
    <div class="ls-lightbox-stage">
      <img class="ls-lightbox-img" alt="" hidden />
      <video class="ls-lightbox-video" controls playsinline preload="metadata" hidden></video>
      <iframe class="ls-lightbox-youtube" hidden allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title=""></iframe>
      <button type="button" class="ls-lightbox-nav ls-lightbox-prev" hidden>${ICON_PREV}</button>
      <button type="button" class="ls-lightbox-nav ls-lightbox-next" hidden>${ICON_NEXT}</button>
    </div>
    <div class="ls-lightbox-bar">
      <div class="ls-lightbox-meta">
        <p class="ls-lightbox-caption" hidden></p>
        <p class="ls-lightbox-counter" hidden></p>
      </div>
      <div class="ls-lightbox-actions" hidden></div>
    </div>
    <div class="ls-lightbox-top">
      <div class="ls-lightbox-zoom-group" hidden>
        <button type="button" class="ls-lightbox-zoom-btn ls-lightbox-zoom-out">${ICON_ZOOM_OUT}</button>
        <button type="button" class="ls-lightbox-zoom-btn ls-lightbox-zoom-reset">100%</button>
        <button type="button" class="ls-lightbox-zoom-btn ls-lightbox-zoom-in">${ICON_ZOOM_IN}</button>
      </div>
      <button type="button" class="ls-lightbox-close">${ICON_CLOSE}</button>
    </div>
  `;
  document.body.appendChild(dialog);

  const q = (sel) => dialog.querySelector(sel);
  const parts = {
    dialog,
    stage: q(".ls-lightbox-stage"),
    img: q(".ls-lightbox-img"),
    video: q(".ls-lightbox-video"),
    youtube: q(".ls-lightbox-youtube"),
    prev: q(".ls-lightbox-prev"),
    next: q(".ls-lightbox-next"),
    caption: q(".ls-lightbox-caption"),
    counter: q(".ls-lightbox-counter"),
    actions: q(".ls-lightbox-actions"),
    zoomGroup: q(".ls-lightbox-zoom-group"),
    zoomOut: q(".ls-lightbox-zoom-out"),
    zoomReset: q(".ls-lightbox-zoom-reset"),
    zoomIn: q(".ls-lightbox-zoom-in"),
    close: q(".ls-lightbox-close"),
    zoom: { scale: 1, tx: 0, ty: 0 },
    session: null,
  };

  parts.close.addEventListener("click", () => dialog.close());
  parts.prev.addEventListener("click", () => step(parts, -1));
  parts.next.addEventListener("click", () => step(parts, 1));
  parts.zoomIn.addEventListener("click", () => setZoom(parts, parts.zoom.scale + 0.5));
  parts.zoomOut.addEventListener("click", () => setZoom(parts, parts.zoom.scale - 0.5));
  parts.zoomReset.addEventListener("click", () => resetZoom(parts));

  // Image click toggles 1x <-> 2x; pointer drag pans while zoomed; two-pointer pinch zooms (touch/pen).
  let drag = null;
  let dragged = false;
  const pointers = new Map();
  let pinch = null;
  const pinchMetrics = () => {
    const [a, b] = [...pointers.values()];
    return {
      dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  };
  const startDrag = (id, x, y) => {
    drag = { id, x, y, tx: parts.zoom.tx, ty: parts.zoom.ty };
    parts.img.classList.add("ls-is-dragging");
  };
  parts.img.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    parts.img.setPointerCapture?.(event.pointerId);
    dragged = false;
    if (pointers.size === 2) {
      // Second finger: switch to pinch, anchored on the current scale and midpoint.
      const m = pinchMetrics();
      pinch = {
        dist: m.dist,
        mid: m.mid,
        scale: parts.zoom.scale,
        tx: parts.zoom.tx,
        ty: parts.zoom.ty,
      };
      drag = null;
      dragged = true;
      return;
    }
    if (parts.zoom.scale > 1) startDrag(event.pointerId, event.clientX, event.clientY);
  });
  parts.img.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch && pointers.size >= 2) {
      const m = pinchMetrics();
      const next = Math.min(4, Math.max(1, pinch.scale * (m.dist / pinch.dist)));
      parts.zoom.scale = next;
      parts.zoom.tx = pinch.tx + (m.mid.x - pinch.mid.x);
      parts.zoom.ty = pinch.ty + (m.mid.y - pinch.mid.y);
      if (next <= 1) {
        parts.zoom.tx = 0;
        parts.zoom.ty = 0;
      }
      applyZoom(parts);
      return;
    }
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragged = true;
    parts.zoom.tx = drag.tx + dx;
    parts.zoom.ty = drag.ty + dy;
    applyZoom(parts);
  });
  const endPointer = (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pinch) {
      // Pinch ended with a finger still down: keep panning with the remaining finger.
      pinch = null;
      const [rest] = [...pointers.entries()];
      if (rest && parts.zoom.scale > 1) startDrag(rest[0], rest[1].x, rest[1].y);
      return;
    }
    if (drag && event.pointerId === drag.id) {
      drag = null;
      parts.img.classList.remove("ls-is-dragging");
    }
  };
  parts.img.addEventListener("pointerup", endPointer);
  parts.img.addEventListener("pointercancel", endPointer);
  parts.img.addEventListener("click", (event) => {
    event.stopPropagation();
    if (dragged) {
      dragged = false;
      return;
    }
    setZoom(parts, parts.zoom.scale > 1 ? 1 : 2);
  });
  parts.stage.addEventListener(
    "wheel",
    (event) => {
      if (parts.img.hidden) return;
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      setZoom(parts, parts.zoom.scale + delta);
    },
    { passive: false },
  );

  // Clicks on the empty stage or the dialog frame (not on media/controls) dismiss.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target === parts.stage) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.target.closest?.("video, iframe")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(parts, -1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(parts, 1);
    } else if (!parts.img.hidden && (event.key === "+" || event.key === "=")) {
      event.preventDefault();
      setZoom(parts, parts.zoom.scale + 0.5);
    } else if (!parts.img.hidden && (event.key === "-" || event.key === "_")) {
      event.preventDefault();
      setZoom(parts, parts.zoom.scale - 0.5);
    } else if (!parts.img.hidden && event.key === "0") {
      event.preventDefault();
      resetZoom(parts);
    }
  });
  dialog.addEventListener("close", () => onClose(parts));

  return parts;
}

function ensure(labels) {
  if (ui && ui.dialog.isConnected) {
    applyLabels(ui, labels);
    return ui;
  }
  ui = build(labels);
  return ui;
}

function applyLabels(parts, labels) {
  parts.dialog.setAttribute("aria-label", labels.viewer);
  parts.close.setAttribute("aria-label", labels.close);
  parts.prev.setAttribute("aria-label", labels.previous);
  parts.next.setAttribute("aria-label", labels.next);
  parts.zoomIn.setAttribute("aria-label", labels.zoomIn);
  parts.zoomOut.setAttribute("aria-label", labels.zoomOut);
  parts.zoomReset.setAttribute("aria-label", labels.zoomReset);
}

function applyZoom(parts) {
  const { scale, tx, ty } = parts.zoom;
  const zoomed = scale > 1;
  parts.img.classList.toggle("ls-is-zoomed", zoomed);
  parts.img.style.transform = zoomed ? `translate(${tx}px, ${ty}px) scale(${scale})` : "";
  parts.zoomReset.textContent = `${Math.round(scale * 100)}%`;
  parts.zoomOut.disabled = scale <= 1;
  parts.zoomReset.disabled = !zoomed;
  parts.zoomIn.disabled = scale >= 4;
}

function setZoom(parts, nextScale) {
  const clamped = Math.min(4, Math.max(1, Math.round(nextScale * 4) / 4));
  parts.zoom.scale = clamped;
  if (clamped <= 1) {
    parts.zoom.tx = 0;
    parts.zoom.ty = 0;
  }
  applyZoom(parts);
}

function resetZoom(parts) {
  parts.zoom.scale = 1;
  parts.zoom.tx = 0;
  parts.zoom.ty = 0;
  applyZoom(parts);
}

function stopMedia(parts) {
  parts.video.pause();
  parts.video.removeAttribute("src");
  parts.video.removeAttribute("poster");
  parts.video.load();
  parts.youtube.removeAttribute("src");
}

function render(parts) {
  const { items, index, renderChrome } = parts.session;
  const item = items[index];
  stopMedia(parts);

  const isVideo = Boolean(item.video);
  const ytId = youtubeId(item.youtube);
  const isYoutube = !isVideo && Boolean(ytId);
  const isImage = !isVideo && !isYoutube;

  parts.img.hidden = !isImage;
  parts.zoomGroup.hidden = !isImage;
  resetZoom(parts);
  if (isImage) {
    parts.img.src = item.src || "";
    parts.img.alt = item.alt || "";
  } else {
    parts.img.removeAttribute("src");
  }

  parts.video.hidden = !isVideo;
  if (isVideo) {
    parts.video.src = item.video;
    if (item.poster) parts.video.poster = item.poster;
  }

  parts.youtube.hidden = !isYoutube;
  if (isYoutube) {
    parts.youtube.title = item.alt || item.caption || "Video";
    parts.youtube.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0&autoplay=1`;
  }

  const multi = items.length > 1;
  parts.prev.hidden = !multi;
  parts.next.hidden = !multi;

  if (item.captionHtml) {
    parts.caption.innerHTML = item.captionHtml; // trusted site content only
  } else {
    parts.caption.textContent = item.caption || "";
  }
  parts.caption.hidden = !(item.captionHtml || item.caption);
  parts.counter.textContent = multi ? `${index + 1} / ${items.length}` : "";
  parts.counter.hidden = !multi;

  parts.actions.replaceChildren();
  const chrome = renderChrome || hooks.renderChrome;
  if (typeof chrome === "function") chrome(item, parts.actions, { index, total: items.length });
  parts.actions.hidden = parts.actions.childElementCount === 0;
}

function step(parts, delta) {
  const s = parts.session;
  if (!s || s.items.length < 2) return;
  s.index = (s.index + delta + s.items.length) % s.items.length;
  render(parts);
}

function onClose(parts) {
  stopMedia(parts);
  resetZoom(parts);
  document.documentElement.classList.remove("ls-lightbox-open");
  const session = parts.session;
  parts.session = null;
  parts.actions.replaceChildren();
  const trigger = session?.trigger;
  if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
    trigger.focus({ preventScroll: true });
  }
}

/** Open the viewer on `items[index]`. */
export function openLightbox(items, index = 0, options = {}) {
  const list = (Array.isArray(items) ? items : [items]).filter((i) => i && (i.src || i.video || youtubeId(i.youtube)));
  if (!list.length) return;
  const labels = options.labels || labelsFor();
  const parts = ensure(labels);
  parts.session = {
    items: list,
    index: Math.min(Math.max(0, index), list.length - 1),
    renderChrome: typeof options.renderChrome === "function" ? options.renderChrome : null,
    trigger: options.trigger || null,
  };
  render(parts);
  document.documentElement.classList.add("ls-lightbox-open");
  if (!parts.dialog.open) parts.dialog.showModal();
  parts.close.focus({ preventScroll: true });
}

/** Close the viewer if it is open. */
export function closeLightbox() {
  if (ui?.dialog.open) ui.dialog.close();
}

function itemFromTrigger(trigger) {
  const ds = trigger.dataset;
  const img = trigger.querySelector?.("img");
  const href = trigger.tagName === "A" ? trigger.getAttribute("href") : "";
  const src = ds.lsLightboxSrc || href || img?.getAttribute("src") || "";
  const video = ds.lsLightboxVideo || "";
  const youtube = ds.lsLightboxYoutube || "";
  if (!src && !video && !youtube) return null;
  return {
    src,
    video,
    youtube,
    poster: ds.lsLightboxPoster || "",
    alt: ds.lsLightboxAlt || img?.getAttribute("alt") || "",
    caption: ds.lsLightboxCaption || "",
    captionHtml: ds.lsLightboxCaptionHtml || "",
  };
}

function onTriggerClick(event, root) {
  const trigger = event.target.closest?.("[data-ls-lightbox]");
  if (!trigger || !root.contains(trigger)) return;
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const item = itemFromTrigger(trigger);
  if (!item) return;
  event.preventDefault();

  const group = trigger.dataset.lsLightboxGroup;
  if (!group) {
    openLightbox([item], 0, { trigger });
    return;
  }
  const pairs = [...root.querySelectorAll("[data-ls-lightbox][data-ls-lightbox-group]")]
    .filter((t) => t.dataset.lsLightboxGroup === group)
    .map((t) => ({ t, item: itemFromTrigger(t) }))
    .filter((p) => p.item);
  const index = pairs.findIndex((p) => p.t === trigger);
  openLightbox(
    pairs.map((p) => p.item),
    Math.max(0, index),
    { trigger },
  );
}

/**
 * Wire `[data-ls-lightbox]` triggers under `root`. Safe to call repeatedly.
 * options.renderChrome(item, container, { index, total }) adds extra actions (e.g. Share).
 */
export function initLightbox(root = document, options = {}) {
  if (!root?.querySelectorAll) return;
  if (typeof options.renderChrome === "function") hooks.renderChrome = options.renderChrome;
  if (bound.has(root)) return;
  bound.add(root);
  root.addEventListener("click", (event) => onTriggerClick(event, root));
}
