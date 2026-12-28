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
 * Zoom: the viewer grows out of the trigger's <img> (FLIP, uniform scale + cover clip, so a
 * round or square thumbnail never squeezes) and shrinks back into it on close (button, backdrop,
 * Esc). Point the trigger's href / data-ls-lightbox-src at the full original; the thumbnail can
 * be a cropped copy. Reduced motion, video, or no thumbnail on screen: a short fade instead.
 * Crop-aware zoom: when the thumbnail shows a region of the full image (a separate cropped file),
 * put that region on the trigger as fractions of the full image, `data-ls-lightbox-crop="x y w h"`,
 * and the viewer grows out of exactly that region and closes back into it (position, scale,
 * visible area and corner shape together, no pop). Without it, the region is worked out from the
 * <img>'s object-fit / object-position (cover: the visible part; contain: the fitted picture inside
 * the box), which is right whenever the thumbnail file is the full image itself.
 * `.ls-lightbox-thumb` (+ `--round`) and `.ls-lightbox-chip` style the trigger (lightbox.css).
 *
 * Programmatic (SPA / custom UI): `openLightbox(items, index, { trigger, renderChrome })`.
 * Items: { src, alt, caption, captionHtml, video, poster, youtube } (youtube = ID or URL; captionHtml = trusted HTML).
 */

const DIALOG_ID = "ls-lightbox";
const bound = new WeakSet();
let hooks = { renderChrome: null };

/**
 * Site options, all off by default. Set once with configureLightbox():
 *   preview   open on the thumbnail already on the page, then swap in the sharper file.
 *             Only for uncropped thumbnail files: a cropped one would jump to a new shape.
 *   viewSrc   (fullSrc) => screen-size file to show; the full file loads only on zoom.
 *             A trigger's own data-ls-lightbox-view="…" names that file directly and wins.
 *   viewWidth (fullSrc) => pixel width of that file, so the preview is sized before it arrives.
 *   upscale   grow media smaller than the screen to fill it.
 *   autoplay  start videos muted.
 */
const config = { preview: false, viewSrc: null, viewWidth: null, upscale: false, autoplay: false };
export function configureLightbox(options = {}) {
  for (const key of Object.keys(config)) if (key in options) config[key] = options[key];
}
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
    loading: "Loading image",
  },
  vi: {
    close: "Đóng",
    previous: "Trước",
    next: "Tiếp",
    viewer: "Trình xem hình ảnh",
    zoomIn: "Phóng to",
    zoomOut: "Thu nhỏ",
    zoomReset: "Đặt lại thu phóng",
    loading: "Đang tải hình",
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
      <div class="ls-lightbox-loading" hidden>
        <span class="ls-lightbox-spinner" aria-hidden="true"></span>
        <span class="ls-sr-only ls-lightbox-loading-label"></span>
      </div>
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
    loading: q(".ls-lightbox-loading"),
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
    viewSize: null,
    videoSize: null,
    videoToken: "",
    loadingTimer: 0,
  };
  window.addEventListener("resize", () => {
    if (parts.dialog.open) sizeLightboxPreview(parts);
  });

  parts.close.addEventListener("click", () => requestClose(parts));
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
    if (event.target === dialog || event.target === parts.stage) requestClose(parts);
  });
  // Esc: animate back to the thumbnail instead of the browser's instant close.
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    requestClose(parts);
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
  applyLabels(ui, labels);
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
  parts.loading.querySelector(".ls-lightbox-loading-label").textContent = labels.loading || LABELS.en.loading;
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
  if (zoomed) loadLightboxFull(parts);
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

  // A video opened from a thumbnail zooms its still first; the player takes over when that ends.
  const deferVideo = Boolean(parts.deferVideo && isVideo);

  parts.img.hidden = !(isImage || deferVideo);
  parts.zoomGroup.hidden = !isImage;
  parts.img.classList.remove("ls-is-preview", "ls-is-full");
  clearLightboxPreviewSize(parts);
  setLightboxLoading(parts, false);
  parts.fullSrc = "";
  parts.viewSize = null;
  resetZoom(parts);
  if (isImage || deferVideo) {
    const fullSrc = deferVideo ? item.poster || item.src || "" : item.src || "";
    const viewSrc = deferVideo ? fullSrc : viewSrcFor(fullSrc, item);
    const previewSrc = config.preview ? previewSrcFor(item, parts.session.trigger, fullSrc, viewSrc) : "";
    const upgrading = !deferVideo && Boolean(previewSrc && viewSrc && previewSrc !== viewSrc);
    parts.fullSrc = fullSrc;
    parts.viewSize =
      cachedNaturalSize(viewSrc) || viewSizeFromMeta(fullSrc, previewAspect(item, parts.session.trigger, fullSrc));
    parts.img.classList.toggle("ls-is-preview", upgrading);
    parts.img.src = previewSrc || viewSrc || fullSrc;
    parts.img.alt = item.alt || "";
    sizeLightboxPreview(parts);
    const onSettled = () => {
      if (parts.fullSrc !== fullSrc) return;
      if (!upgrading) setLightboxLoading(parts, false);
      if (!parts.viewSize) {
        parts.viewSize = viewSizeFromMeta(fullSrc, { width: parts.img.naturalWidth, height: parts.img.naturalHeight });
      }
      sizeLightboxPreview(parts);
    };
    const ready = parts.img.complete;
    if (upgrading) {
      upgradeLightboxImage(parts, viewSrc);
    } else {
      parts.img.classList.add("ls-is-full");
      if (!ready) setLightboxLoading(parts, true);
    }
    if (ready) onSettled();
    else {
      parts.img.addEventListener("load", onSettled, { once: true });
      parts.img.addEventListener("error", onSettled, { once: true });
    }
  } else {
    parts.img.removeAttribute("src");
  }

  parts.video.hidden = !isVideo || deferVideo;
  parts.videoSize = null;
  parts.videoToken = "";
  if (isVideo) {
    parts.video.muted = config.autoplay;
    parts.video.defaultMuted = config.autoplay;
    parts.video.preload = config.autoplay ? "auto" : "metadata";
    parts.video.src = item.video;
    if (item.poster) parts.video.poster = item.poster;
    bindLightboxVideoSize(parts, item);
    if (!deferVideo) autoplayVideo(parts);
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

/** The file render() puts up first for an image item: its stand-in preview, else the screen-size file. */
function firstImageSrc(parts, item) {
  const fullSrc = item.src || "";
  const viewSrc = viewSrcFor(fullSrc, item);
  const previewSrc = config.preview ? previewSrcFor(item, parts.session?.trigger, fullSrc, viewSrc) : "";
  return previewSrc || viewSrc || fullSrc;
}

function isImageItem(item) {
  return Boolean(item && !item.video && !youtubeId(item.youtube) && item.src);
}

function showIndex(parts, index) {
  const s = parts.session;
  parts.deferVideo = false;
  clearAnims(parts.anims);
  parts.anims = null;
  parts.img.style.visibility = "";
  showThumb(parts);
  s.index = index;
  s.pending = null;
  render(parts);
}

/**
 * Prev / next. The current picture stays up until the next one is loaded and decoded, so the swap is one
 * frame: no blank, and no old picture at the new size. Quick repeated presses count from the last one asked
 * for and land there.
 */
function step(parts, delta) {
  const s = parts.session;
  if (!s || s.items.length < 2) return;
  const from = s.pending ? s.pending.index : s.index;
  const index = (from + delta + s.items.length) % s.items.length;
  const item = s.items[index];
  if (!isImageItem(item) || typeof Image !== "function") {
    showIndex(parts, index);
    return;
  }
  const src = firstImageSrc(parts, item);
  const loader = new Image();
  loader.decoding = "async";
  const token = { index };
  s.pending = token;
  setLightboxLoading(parts, true);
  const swap = () => {
    if (parts.session !== s || s.pending !== token) return;
    showIndex(parts, index);
  };
  loader.addEventListener("load", () => {
    if (typeof loader.decode === "function") loader.decode().then(swap, swap);
    else swap();
  }, { once: true });
  loader.addEventListener("error", swap, { once: true });
  loader.src = src;
  if (loader.complete && loader.naturalWidth) {
    if (typeof loader.decode === "function") loader.decode().then(swap, swap);
    else swap();
  }
}

function onClose(parts) {
  showThumb(parts);
  parts.deferVideo = false;
  parts.closing = false;
  stopMedia(parts);
  setLightboxLoading(parts, false);
  clearLightboxPreviewSize(parts);
  parts.fullSrc = "";
  parts.viewSize = null;
  parts.videoSize = null;
  parts.videoToken = "";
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
  const wasOpen = parts.dialog.open;
  const start = Math.min(Math.max(0, index), list.length - 1);
  const first = list[start];
  parts.deferVideo = !wasOpen && Boolean(first.video && (first.poster || first.src) && options.trigger);
  parts.session = {
    items: list,
    index: start,
    renderChrome: typeof options.renderChrome === "function" ? options.renderChrome : null,
    trigger: options.trigger || null,
    pending: null,
  };
  render(parts);
  document.documentElement.classList.add("ls-lightbox-open");
  if (!wasOpen) parts.dialog.showModal();
  sizeLightboxPreview(parts);
  parts.close.focus({ preventScroll: true });
  if (!wasOpen) zoomIn(parts);
}

/** Close the viewer if it is open. */
export function closeLightbox() {
  if (ui?.dialog.open) requestClose(ui);
}

// --- Zoom from the thumbnail -------------------------------------------------
// Ported from littlesaigonsac.town (2026-12-12/13). FLIP on the viewer image itself: it is
// laid out at its final place, then animated from the trigger thumbnail's box
// (border-radius morphs from the thumbnail's, e.g. a circle). Backdrop and
// chrome fade alongside. Reduced motion: a short fade. No thumbnail on screen,
// video, or a full image that hasn't loaded within LOAD_WAIT_MS: plain fade.
const ZOOM_MS = 280;
const FADE_MS = 160;
const LOAD_WAIT_MS = 450;
const ZOOM_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
function reducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
/** "x y w h" fractions of the full image, or null. */
function cropFromAttr(trigger) {
  const raw = trigger?.dataset?.lsLightboxCrop;
  if (!raw) return null;
  const [x, y, w, h] = raw.trim().split(/[\s,]+/).map(Number);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
  return { x, y, w, h };
}
/**
 * Where the picture actually sits inside the <img> box (object-fit + object-position), and which
 * part of the file it shows. Returns { box, crop } with crop in fractions of the file, or null.
 */
function fittedRegion(img, box) {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  if (!nw || !nh) return null;
  const cs = getComputedStyle(img);
  const fit = cs.objectFit || "fill";
  const [px, py] = (cs.objectPosition || "50% 50%").split(/\s+/).map((v, i) => {
    if (v.endsWith("%")) return parseFloat(v) / 100;
    const len = parseFloat(v);
    return Number.isFinite(len) ? { px: len, axis: i } : 0.5;
  });
  const frac = (p, free) => (typeof p === "object" ? (free ? p.px / free : 0) : p);
  if (fit === "contain" || fit === "scale-down") {
    let s = Math.min(box.width / nw, box.height / nh);
    if (fit === "scale-down") s = Math.min(1, s);
    const w = nw * s;
    const h = nh * s;
    const fx = frac(px, box.width - w);
    const fy = frac(py, box.height - h);
    return {
      box: { left: box.left + (box.width - w) * fx, top: box.top + (box.height - h) * fy, width: w, height: h },
      crop: { x: 0, y: 0, w: 1, h: 1 },
      contained: true,
    };
  }
  if (fit === "cover") {
    const s = Math.max(box.width / nw, box.height / nh);
    const vw = box.width / s / nw;
    const vh = box.height / s / nh;
    const fx = frac(px, nw * s - box.width);
    const fy = frac(py, nh * s - box.height);
    return { box, crop: { x: (1 - vw) * fx, y: (1 - vh) * fy, w: vw, h: vh } };
  }
  return null;
}
function thumbFor(trigger) {
  // The picture, not a decorative copy (e.g. a blurred backdrop marked aria-hidden).
  const img = trigger?.querySelector?.("img:not([aria-hidden='true'])") || trigger?.querySelector?.("img");
  if (!img || !img.isConnected) return null;
  const rect = img.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) return null;
  let radius = 0;
  for (let el = img; el && el !== trigger.parentElement; el = el.parentElement) {
    const raw = getComputedStyle(el).borderTopLeftRadius;
    const px = raw.endsWith("%") ? parseFloat(raw) / 100 * el.getBoundingClientRect().width : parseFloat(raw) || 0;
    if (px) {
      radius = px;
      break;
    }
  }
  // Land on the picture itself (content box), not the thumbnail's border or padding.
  const cs = getComputedStyle(img);
  const l = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0);
  const r = (parseFloat(cs.borderRightWidth) || 0) + (parseFloat(cs.paddingRight) || 0);
  const t = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.paddingTop) || 0);
  const bt = (parseFloat(cs.borderBottomWidth) || 0) + (parseFloat(cs.paddingBottom) || 0);
  let box = { left: rect.left + l, top: rect.top + t, width: Math.max(1, rect.width - l - r), height: Math.max(1, rect.height - t - bt) };
  radius = Math.max(0, radius - Math.max(l, t));
  // Declared crop wins (the thumbnail is a separate cropped file). Otherwise read object-fit:
  // only when the thumbnail file is the full image, so the visible part maps onto it.
  let crop = cropFromAttr(trigger);
  if (!crop && sameImage(img, trigger)) {
    const fitted = fittedRegion(img, box);
    if (fitted) {
      crop = fitted.crop;
      if (fitted.contained) {
        box = fitted.box;
        radius = 0; // a fitted picture sits inside the frame, not clipped by its corners
      }
    }
  }
  return { img, rect: box, radius, crop };
}
/** True when the thumbnail <img> shows the same file the viewer opens (not a cropped copy). */
function sameImage(img, trigger) {
  const href = trigger.dataset.lsLightboxSrc || (trigger.tagName === "A" ? trigger.getAttribute("href") : "") || "";
  if (!href) return true;
  const strip = (u) => {
    try {
      const url = new URL(u, location.href);
      return url.pathname.replace(/\.(\d+)\.webp$|\.webp$|\.jpe?g$|\.png$/i, "");
    } catch {
      return u;
    }
  };
  return strip(img.currentSrc || img.src) === strip(href);
}
function chromeOf(parts) {
  return [parts.dialog.querySelector(".ls-lightbox-top"), parts.dialog.querySelector(".ls-lightbox-bar"), parts.prev, parts.next].filter(Boolean);
}
function fade(parts, from, to, ms) {
  const opts = { duration: ms, easing: "ease-out", fill: "both" };
  const anims = [];
  try {
    anims.push(parts.dialog.animate({ opacity: [from, to] }, { ...opts, pseudoElement: "::backdrop" }));
  } catch {}
  for (const el of [...chromeOf(parts), parts.stage]) anims.push(el.animate({ opacity: [from, to] }, opts));
  return anims;
}
function fadeChrome(parts, from, to, ms) {
  const opts = { duration: ms, easing: "ease-out", fill: "both" };
  const anims = [];
  try {
    anims.push(parts.dialog.animate({ opacity: [from, to] }, { ...opts, pseudoElement: "::backdrop" }));
  } catch {}
  for (const el of chromeOf(parts)) anims.push(el.animate({ opacity: [from, to] }, opts));
  return anims;
}
function clearAnims(list) {
  for (const a of list || []) a.cancel();
}
function flipKeyframes(parts, thumb) {
  const img = parts.img;
  const to = img.getBoundingClientRect();
  if (!to.width || !to.height) return null;
  const endRadius = parseFloat(getComputedStyle(img).borderTopLeftRadius) || 0;
  if (thumb.crop) return cropKeyframes(to, thumb, endRadius);
  // One uniform scale plus a clip (cover crop) so a square or round thumbnail can grow
  // into a wider or taller photo without stretching (LSS 2026-12-13).
  const s = Math.max(thumb.rect.width / to.width, thumb.rect.height / to.height);
  const ix = Math.max(0, (to.width - thumb.rect.width / s) / 2);
  const iy = Math.max(0, (to.height - thumb.rect.height / s) / 2);
  const dx = thumb.rect.left + thumb.rect.width / 2 - (to.left + to.width / 2);
  const dy = thumb.rect.top + thumb.rect.height / 2 - (to.top + to.height / 2);
  return [
    { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px round ${thumb.radius / s}px)` },
    { transform: "translate(0px, 0px) scale(1)", clipPath: `inset(0px 0px round ${endRadius}px)` }
  ];
}
/**
 * Crop-aware FLIP (LSS 2026-12-25): the region { x, y, w, h } of the full image (fractions) lands
 * exactly on the thumbnail box. Uniform scale about the image centre, translate, and an inset
 * clip in the image's own pixels; the corner radius is divided by the scale so a circle stays a
 * circle all the way. If the region and the box differ slightly in shape, cover-fit inside it.
 */
function cropKeyframes(to, thumb, endRadius) {
  const c = thumb.crop;
  const cw = c.w * to.width;
  const ch = c.h * to.height;
  if (!cw || !ch) return null;
  const s = Math.max(thumb.rect.width / cw, thumb.rect.height / ch);
  const vw = thumb.rect.width / s;
  const vh = thumb.rect.height / s;
  const left = c.x * to.width + (cw - vw) / 2;
  const top = c.y * to.height + (ch - vh) / 2;
  const right = Math.max(0, to.width - left - vw);
  const bottom = Math.max(0, to.height - top - vh);
  const pcx = to.left + left + vw / 2;
  const pcy = to.top + top + vh / 2;
  const ccx = to.left + to.width / 2;
  const ccy = to.top + to.height / 2;
  const dx = thumb.rect.left + thumb.rect.width / 2 - ccx - s * (pcx - ccx);
  const dy = thumb.rect.top + thumb.rect.height / 2 - ccy - s * (pcy - ccy);
  const r = thumb.radius / s;
  return [
    { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${r}px)` },
    { transform: "translate(0px, 0px) scale(1)", clipPath: `inset(0px 0px 0px 0px round ${endRadius}px)` }
  ];
}
function hideThumb(parts, thumb) {
  showThumb(parts);
  thumb.img.style.visibility = "hidden";
  parts.hiddenThumb = thumb.img;
}
function showThumb(parts) {
  if (parts.hiddenThumb) parts.hiddenThumb.style.visibility = "";
  parts.hiddenThumb = null;
}
function whenLoaded(img, ms) {
  if (img.complete && img.naturalWidth) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = (ok) => {
      clearTimeout(timer);
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onErr);
      resolve(ok);
    };
    const onLoad = () => done(true);
    const onErr = () => done(false);
    const timer = setTimeout(() => done(false), ms);
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onErr);
  });
}
function autoplayVideo(parts) {
  if (!config.autoplay) return;
  const play = parts.video.play();
  if (play && typeof play.catch === "function") play.catch(() => {});
}
function finishVideoIntro(parts, session) {
  if (!parts.deferVideo || parts.closing || parts.session !== session) return;
  parts.deferVideo = false;
  parts.img.hidden = true;
  parts.img.style.visibility = "";
  clearLightboxMediaSize(parts.img);
  setLightboxLoading(parts, false);
  parts.video.hidden = false;
  sizeLightboxPreview(parts);
  autoplayVideo(parts);
}
async function zoomIn(parts) {
  const session = parts.session;
  if (!session) return;
  if (reducedMotion()) {
    finishVideoIntro(parts, session);
    parts.anims = fade(parts, 0, 1, FADE_MS);
    return;
  }
  const thumb = parts.img.hidden ? null : thumbFor(session.trigger);
  if (!thumb) {
    finishVideoIntro(parts, session);
    parts.anims = fade(parts, 0, 1, FADE_MS);
    return;
  }
  parts.img.style.visibility = "hidden";
  hideThumb(parts, thumb);
  parts.anims = fadeChrome(parts, 0, 1, ZOOM_MS);
  const loaded = await whenLoaded(parts.img, LOAD_WAIT_MS);
  if (parts.session !== session || parts.closing) return;
  sizeLightboxPreview(parts);
  parts.img.style.visibility = "";
  const frames = loaded ? flipKeyframes(parts, thumb) : null;
  if (!frames) {
    showThumb(parts);
    finishVideoIntro(parts, session);
    parts.anims.push(parts.stage.animate({ opacity: [0, 1] }, { duration: FADE_MS, easing: "ease-out" }));
    return;
  }
  const prevTransition = parts.img.style.transition;
  parts.img.style.transition = "none";
  const anim = parts.img.animate(frames, { duration: ZOOM_MS, easing: ZOOM_EASE });
  parts.anims.push(anim);
  anim.finished.catch(() => {}).finally(() => {
    parts.img.style.transition = prevTransition;
    if (parts.session === session && !parts.closing) {
      showThumb(parts);
      finishVideoIntro(parts, session);
    }
  });
}
function requestClose(parts) {
  const dialog = parts.dialog;
  if (!dialog.open || parts.closing) return;
  parts.closing = true;
  clearAnims(parts.anims);
  const finish = () => {
    clearAnims(parts.anims);
    parts.anims = null;
    if (dialog.open) dialog.close();
  };
  if (reducedMotion()) {
    parts.anims = fade(parts, 1, 0, FADE_MS);
    setTimeout(finish, FADE_MS);
    return;
  }
  const thumb = parts.img.hidden || parts.zoom.scale !== 1 ? null : thumbFor(parts.session?.trigger);
  const frames = thumb && parts.img.naturalWidth ? flipKeyframes(parts, thumb) : null;
  if (!frames) {
    parts.anims = fade(parts, 1, 0, FADE_MS);
    setTimeout(finish, FADE_MS);
    return;
  }
  hideThumb(parts, thumb);
  parts.img.style.transition = "none";
  parts.anims = fadeChrome(parts, 1, 0, ZOOM_MS);
  const anim = parts.img.animate([...frames].reverse(), { duration: ZOOM_MS, easing: ZOOM_EASE, fill: "forwards" });
  parts.anims.push(anim);
  anim.finished.catch(() => {}).finally(() => {
    parts.img.style.transition = "";
    finish();
  });
}
// Start fetching the full image as soon as a pointer or focus lands on a trigger,
// so the zoom rarely waits on the network.
const prefetched = new Set();
function viewSrcFor(fullSrc, item) {
  if (!fullSrc) return "";
  return item?.view || config.viewSrc?.(fullSrc) || fullSrc;
}
function prefetch(event, root) {
  const trigger = event.target.closest?.("[data-ls-lightbox]");
  if (!trigger || !root.contains(trigger)) return;
  const item = itemFromTrigger(trigger);
  if (!item?.src || item.video || item.youtube) return;
  const viewSrc = viewSrcFor(item.src, item);
  if (!viewSrc || prefetched.has(viewSrc)) return;
  prefetched.add(viewSrc);
  const img = new Image();
  img.decoding = "async";
  img.src = viewSrc;
}
function triggerMatchesItem(trigger, fullSrc) {
  // The trigger's own file: data-ls-lightbox-src, else its href. In a gallery the opening trigger is not
  // every item's trigger, so another item must not borrow its picture as a stand-in.
  const triggerSrc = trigger?.dataset?.lsLightboxSrc || (trigger?.tagName === "A" ? trigger.getAttribute?.("href") || "" : "");
  return !triggerSrc || !fullSrc || triggerSrc === fullSrc;
}
function previewSrcFor(item, trigger, fullSrc, viewSrc) {
  // A declared crop means the thumbnail is a cut-out: opening on it would jump to the new shape.
  if (cropFromAttr(trigger)) return "";
  if (item?.thumb && item.thumb !== fullSrc && item.thumb !== viewSrc) return item.thumb;
  if (!triggerMatchesItem(trigger, fullSrc)) return "";
  const img = trigger?.querySelector?.("img");
  const shown = img?.currentSrc || img?.getAttribute("src") || "";
  if (shown && shown !== fullSrc && shown !== viewSrc) return shown;
  if (shown && shown !== fullSrc) return shown;
  return "";
}
function previewAspect(item, trigger, fullSrc) {
  if (triggerMatchesItem(trigger, fullSrc)) {
    const img = trigger?.querySelector?.("img");
    if (img?.naturalWidth && img?.naturalHeight) return { width: img.naturalWidth, height: img.naturalHeight };
  }
  return null;
}
function cachedNaturalSize(src) {
  if (!src) return null;
  const probe = new Image();
  probe.src = src;
  if (probe.complete && probe.naturalWidth && probe.naturalHeight) {
    return { width: probe.naturalWidth, height: probe.naturalHeight };
  }
  return null;
}
function viewSizeFromMeta(fullSrc, aspect) {
  const viewW = config.viewWidth?.(fullSrc);
  if (!viewW || !aspect?.width || !aspect?.height) return null;
  return { width: viewW, height: viewW * aspect.height / aspect.width };
}
function lightboxStageBox(stage) {
  const cs = getComputedStyle(stage);
  const width = stage.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  const height = stage.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
  return { width: Math.max(1, width), height: Math.max(1, height) };
}
function fitLightboxSize(nw, nh, box) {
  if (!nw || !nh) return null;
  const scale = Math.min(box.width / nw, box.height / nh, config.upscale ? Infinity : 1);
  return { width: nw * scale, height: nh * scale };
}
function clearLightboxMediaSize(el) {
  if (!el) return;
  el.style.width = "";
  el.style.height = "";
}
function clearLightboxPreviewSize(parts) {
  clearLightboxMediaSize(parts.img);
  clearLightboxMediaSize(parts.video);
}
function applyLightboxMediaSize(el, nw, nh, stage) {
  if (!el || !nw || !nh) return;
  const box = lightboxStageBox(stage);
  if (box.width < 32 || box.height < 32) return;
  const fitted = fitLightboxSize(nw, nh, box);
  if (!fitted) return;
  el.style.width = `${fitted.width}px`;
  el.style.height = `${fitted.height}px`;
}
function sizeLightboxPreview(parts) {
  const img = parts.img;
  if (img && !img.hidden) {
    const previewW = img.naturalWidth;
    const previewH = img.naturalHeight;
    const target = parts.viewSize || (previewW && previewH ? { width: previewW, height: previewH } : null);
    if (target) applyLightboxMediaSize(img, target.width, target.height, parts.stage);
  } else {
    clearLightboxMediaSize(img);
  }
  const video = parts.video;
  if (video && !video.hidden) {
    const nw = video.videoWidth || parts.videoSize?.width;
    const nh = video.videoHeight || parts.videoSize?.height;
    if (nw && nh) applyLightboxMediaSize(video, nw, nh, parts.stage);
  } else {
    clearLightboxMediaSize(video);
  }
}
function bindLightboxVideoSize(parts, item) {
  const session = parts.session;
  const video = parts.video;
  const token = item.video || "";
  parts.videoToken = token;
  const applyVideoSize = () => {
    if (parts.session !== session || parts.videoToken !== token) return;
    if (video.videoWidth && video.videoHeight) {
      parts.videoSize = { width: video.videoWidth, height: video.videoHeight };
      if (!video.hidden) sizeLightboxPreview(parts);
    }
  };
  video.addEventListener("loadedmetadata", applyVideoSize, { once: true });
  if (video.readyState >= 1) applyVideoSize();
  const posterSrc = item.poster || item.src || "";
  if (!posterSrc) return;
  const poster = new Image();
  const applyPoster = () => {
    if (parts.session !== session || parts.videoToken !== token) return;
    if (video.videoWidth && video.videoHeight) return;
    if (poster.naturalWidth && poster.naturalHeight) {
      parts.videoSize = { width: poster.naturalWidth, height: poster.naturalHeight };
      if (!video.hidden) sizeLightboxPreview(parts);
    }
  };
  poster.addEventListener("load", applyPoster, { once: true });
  poster.src = posterSrc;
  if (poster.complete) applyPoster();
}
function setLightboxLoading(parts, loading) {
  if (!parts.loading) return;
  clearTimeout(parts.loadingTimer);
  parts.loadingTimer = 0;
  if (!loading) {
    parts.loading.hidden = true;
    parts.dialog.removeAttribute("aria-busy");
    parts.stage.classList.remove("ls-is-loading");
    return;
  }
  parts.dialog.setAttribute("aria-busy", "true");
  parts.stage.classList.add("ls-is-loading");
  parts.loadingTimer = setTimeout(() => {
    if (parts.dialog.getAttribute("aria-busy") === "true") parts.loading.hidden = false;
  }, 160);
}
function finishLightboxUpgrade(parts) {
  parts.img.classList.remove("ls-is-preview");
  parts.img.classList.add("ls-is-full");
  if (parts.img.naturalWidth && parts.img.naturalHeight) {
    parts.viewSize = { width: parts.img.naturalWidth, height: parts.img.naturalHeight };
  }
  sizeLightboxPreview(parts);
  setLightboxLoading(parts, false);
}
function upgradeLightboxImage(parts, nextSrc) {
  const session = parts.session;
  const token = parts.fullSrc;
  if (!nextSrc) return;
  setLightboxLoading(parts, true);
  const loader = new Image();
  loader.decoding = "async";
  const apply = () => {
    if (parts.session !== session || parts.fullSrc !== token) return;
    if (loader.naturalWidth && loader.naturalHeight) {
      parts.viewSize = { width: loader.naturalWidth, height: loader.naturalHeight };
      sizeLightboxPreview(parts);
    }
    if (parts.img.getAttribute("src") === nextSrc) {
      finishLightboxUpgrade(parts);
      return;
    }
    const onReady = () => finishLightboxUpgrade(parts);
    parts.img.addEventListener("load", onReady, { once: true });
    parts.img.src = nextSrc;
  };
  loader.addEventListener("load", () => {
    if (typeof loader.decode === "function") loader.decode().then(apply).catch(apply);
    else apply();
  }, { once: true });
  loader.addEventListener("error", () => {
    if (parts.session !== session || parts.fullSrc !== token) return;
    if (nextSrc !== parts.fullSrc) upgradeLightboxImage(parts, parts.fullSrc);
    else setLightboxLoading(parts, false);
  }, { once: true });
  loader.src = nextSrc;
}
function loadLightboxFull(parts) {
  const fullSrc = parts.fullSrc;
  if (!fullSrc) return;
  const current = parts.img.getAttribute("src") || "";
  if (current === fullSrc) return;
  upgradeLightboxImage(parts, fullSrc);
}


function itemFromTrigger(trigger) {
  const ds = trigger.dataset;
  const img = trigger.querySelector?.("img");
  const href = trigger.tagName === "A" ? trigger.getAttribute("href") : "";
  const src = ds.lsLightboxSrc || href || img?.getAttribute("src") || "";
  const video = ds.lsLightboxVideo || "";
  const youtube = ds.lsLightboxYoutube || "";
  if (!src && !video && !youtube) return null;
  const shown = img?.currentSrc || img?.getAttribute("src") || "";
  return {
    src,
    view: ds.lsLightboxView || "",
    thumb: shown && shown !== src ? shown : "",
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
  // A site showing previews needs no head start, so it waits for a press and saves the download.
  for (const type of ["pointerover", "focusin", "pointerdown", "touchstart"]) {
    root.addEventListener(
      type,
      (event) => {
        if (config.preview && (type === "pointerover" || type === "focusin")) return;
        prefetch(event, root);
      },
      { passive: true },
    );
  }
}

/** Pure helpers, exported for tests only (not part of the public API). */
export const __lightboxTest = { cropKeyframes, viewSrcFor, cropFromAttr, previewSrcFor, triggerMatchesItem, step, firstImageSrc };
