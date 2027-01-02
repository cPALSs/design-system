/**
 * EXPERIMENTAL: side-by-side lightbox (`.ls-lightbox--aside`), a variant of the lightbox for slides whose text
 * matters as much as the picture: a person with a bio, an artwork with its story, a place with a write-up.
 *
 *   openAsideLightbox(items, index, { trigger, label, labels })
 *
 * Items: {
 *   src, view?, alt,           picture (view = screen-size file, as in openLightbox)
 *   title,                     plain text, shown big above the text
 *   tagHtml?,                  trusted HTML beside the title (a chip, a role)
 *   logo?: { src, round?, bg?, pad? }   small circle above the title; decorative (empty alt); bg a CSS color,
 *                              pad a length or percentage inside the circle
 *   text?,                     trusted HTML; or
 *   loadText?: () => Promise<string>    fetched when the slide (or the next one) comes up
 *   action?: { href, label }   a link under the text ("See full profile"); stays in view when the text scrolls
 * }
 *
 * Rules (Bao 2027-01-02, from the Little Saigon Sactown People slideshow):
 * - Picture and text sit side by side with a fixed gap and a fixed text column. A picture narrower or shorter than
 *   its room moves so picture and text stay centered together.
 * - The arrows sit outside both, in their own lanes, and nothing covers them. It stops at both ends (no loop).
 * - On phones the text sits under the picture with a small fixed gap; the picture keeps to the bottom of its area.
 * - Long text scrolls in its own area with a fade where there is more; the action stays in view.
 * - No zoom. Only the close button or Escape closes it (a click on the backdrop, picture or text does nothing).
 * - A slide with no text shows the picture alone with its title and tag centered under it.
 */
import { openLightbox } from "./lightbox.js";

const PHONE = "(max-width: 760px)";

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Text for a slide: the item's own, or what loadText gives (once; failures give none). */
const textCache = new WeakMap();
function loadText(item) {
  if (!item) return Promise.resolve("");
  if (typeof item.text === "string") return Promise.resolve(item.text);
  if (typeof item.loadText !== "function") return Promise.resolve("");
  if (!textCache.has(item)) {
    const p = Promise.resolve()
      .then(() => item.loadText())
      .then((html) => (typeof html === "string" ? html : ""))
      .catch(() => "");
    p.then((html) => {
      p.settled = { html };
    });
    textCache.set(item, p);
  }
  return textCache.get(item);
}
function textReady(item) {
  if (typeof item?.text === "string") return { html: item.text };
  if (typeof item?.loadText !== "function") return { html: "" };
  return textCache.get(item)?.settled || null;
}

function headHtml(item) {
  return `<span class="ls-lightbox-aside-title">${esc(item.title || item.alt || "")}</span>${item.tagHtml ? ` <span class="ls-lightbox-aside-tag">${item.tagHtml}</span>` : ""}`;
}
function logoHtml(item) {
  const logo = item.logo;
  if (!logo?.src) return "";
  const style = [logo.bg ? `--ls-lightbox-logo-bg:${logo.bg}` : "", logo.pad ? `--ls-lightbox-logo-pad:${logo.pad}` : ""].filter(Boolean).join(";");
  return `<span class="ls-lightbox-aside-logo${logo.round ? " ls-lightbox-aside-logo--round" : ""}"${style ? ` style="${esc(style)}"` : ""}><img src="${esc(logo.src)}" alt=""></span>`;
}
function actionHtml(item) {
  const a = item.action;
  if (!a?.href) return "";
  return `<a class="ls-btn ls-btn--secondary ls-btn--pill ls-lightbox-aside-action" href="${esc(a.href)}" data-ls-lightbox-action>${esc(a.label || "")}</a>`;
}

/**
 * Open the side-by-side lightbox at `index`. Resolves once it is open. Site-specific extras (class names for the
 * site's own styling) go in `options.className`.
 */
export async function openAsideLightbox(items, index = 0, options = {}) {
  if (!Array.isArray(items) || !items.length) return;
  const first = Math.min(Math.max(0, index), items.length - 1);
  // Wait briefly for the first slide's text, so it opens with its column instead of jumping to it.
  await Promise.race([loadText(items[first]), new Promise((r) => setTimeout(r, 1200))]);
  const lightboxItems = items.map((item) => ({
    src: item.src,
    view: item.view,
    alt: item.alt || item.title || "",
    captionHtml: headHtml(item) + actionHtml(item),
  }));
  let at = { index: first, total: items.length };
  let aside = null;
  const label = options.label || "";
  const extra = String(options.className || "").split(/\s+/).filter(Boolean);
  const dialog = () => document.getElementById("ls-lightbox");

  const fade = () => {
    const text = aside?.querySelector(".ls-lightbox-aside-text");
    if (text) aside.classList.toggle("ls-has-more", text.scrollHeight - text.scrollTop - text.clientHeight > 4);
  };

  /**
   * Desktop: every picture starts at the same height and the label's top lines up with it; title and text are
   * centered on the picture's middle, never above the label. A narrower picture shifts picture and text left
   * together, a shorter one drops them together, so the pair stays centered between the arrows.
   */
  const place = () => {
    const main = aside?.querySelector(".ls-lightbox-aside-main");
    if (!main) return;
    const dlg = dialog();
    main.style.marginTop = "";
    main.style.maxHeight = "";
    aside.querySelector(".ls-lightbox-aside-label")?.style.removeProperty("margin-top");
    dlg?.style.removeProperty("--ls-lightbox-shift");
    dlg?.style.removeProperty("--ls-lightbox-drop");
    if (window.matchMedia(PHONE).matches) return;
    const img = dlg?.querySelector(".ls-lightbox-img");
    if (!img || img.hidden) return;
    const stage = dlg.querySelector(".ls-lightbox-stage");
    const cs = getComputedStyle(stage);
    const stageLeft = stage.getBoundingClientRect().left + parseFloat(cs.paddingLeft);
    // The picture's laid-out box, not its drawn one: opened from a thumbnail it is still zooming (a transform)
    // when this runs, and getBoundingClientRect would measure that frame.
    const layoutBox = () => {
      const r = stage.getBoundingClientRect();
      const top = r.top + img.offsetTop;
      return { left: r.left + img.offsetLeft, top, height: img.offsetHeight, bottom: top + img.offsetHeight };
    };
    const photo = layoutBox();
    dlg.style.setProperty("--ls-lightbox-shift", `${Math.round(Math.max(0, photo.left - stageLeft) / 2)}px`);
    const sr = stage.getBoundingClientRect();
    const room = sr.bottom - parseFloat(cs.paddingBottom) - (sr.top + parseFloat(cs.paddingTop));
    dlg.style.setProperty("--ls-lightbox-drop", `${Math.max(0, Math.round((room - photo.height) / 2))}px`);
    const kicker = aside.querySelector(".ls-lightbox-aside-label");
    if (kicker) kicker.style.marginTop = "0px";
    const box = aside.getBoundingClientRect();
    const floor = main.getBoundingClientRect().top;
    const labelTop0 = kicker ? kicker.getBoundingClientRect().top : floor;
    const labelBlock = floor - labelTop0;
    const drop = parseFloat(dlg.style.getPropertyValue("--ls-lightbox-drop")) || 0;
    const laid = layoutBox();
    const photoNow = { top: laid.top + drop, bottom: laid.bottom + drop };
    const bottom = box.bottom - parseFloat(getComputedStyle(aside).paddingBottom);
    main.style.maxHeight = `${Math.max(120, bottom - floor)}px`;
    const h = main.getBoundingClientRect().height;
    const mid = (photoNow.top + photoNow.bottom) / 2;
    const top = Math.max(floor, Math.min(mid - h / 2, bottom - h));
    const labelTop = Math.max(labelTop0, Math.min(photoNow.top, top - labelBlock));
    if (kicker) kicker.style.marginTop = `${Math.round(labelTop - labelTop0)}px`;
    main.style.marginTop = `${Math.round(top - (labelTop + labelBlock))}px`;
    main.style.maxHeight = `${Math.max(120, bottom - top)}px`;
    fade();
  };

  /** Fill the text column; a slide with no text centers the picture with its title under it. */
  const show = (item, html) => {
    const dlg = dialog();
    if (!dlg || !aside) return;
    const had = dlg.classList.contains("ls-has-aside");
    dlg.classList.toggle("ls-has-aside", Boolean(html));
    aside.hidden = !html;
    aside.innerHTML = html
      ? `${label ? `<p class="ls-lightbox-aside-label">${esc(label)}</p>` : ""}<div class="ls-lightbox-aside-main">${logoHtml(item)}<div class="ls-lightbox-aside-head">${headHtml(item)}</div><div class="ls-lightbox-aside-text" tabindex="0">${html}</div>${actionHtml(item)}</div>`
      : "";
    const text = aside.querySelector(".ls-lightbox-aside-text");
    if (text) {
      text.scrollTop = 0;
      text.addEventListener("scroll", fade, { passive: true });
      requestAnimationFrame(fade);
    }
    if (had !== Boolean(html)) window.dispatchEvent(new Event("resize"));
    requestAnimationFrame(place);
  };

  const renderChrome = (_item, _actions, { index: i, total }) => {
    at = { index: i, total };
    const dlg = dialog();
    if (!dlg) return;
    if (!aside) {
      dlg.classList.add("ls-lightbox--aside", ...extra);
      aside = document.createElement("aside");
      aside.className = "ls-lightbox-aside";
      aside.lang = document.documentElement.lang || "en";
      dlg.querySelector(".ls-lightbox-stage").after(aside);
    }
    // No loop: no previous arrow at the first slide, no next arrow at the last.
    dlg.querySelector(".ls-lightbox-prev").hidden = i === 0;
    dlg.querySelector(".ls-lightbox-next").hidden = i === total - 1;
    const item = items[i];
    const done = textReady(item);
    if (done) show(item, done.html);
    else {
      show(item, "");
      loadText(item).then((html) => {
        if (at.index === i) show(item, html);
      });
    }
    const next = items[i + 1];
    if (next) {
      if (next.src && !String(next.src).startsWith("data:")) new Image().src = next.view || next.src;
      loadText(next);
    }
  };

  openLightbox(lightboxItems, first, { trigger: options.trigger || null, renderChrome });
  const dlg = dialog();
  if (!dlg) return;
  const atEnd = (dir) => (dir < 0 ? at.index === 0 : at.index === at.total - 1);
  const inside = (event) => dlg.contains(event.target);
  // Window listeners in the capture phase run before the lightbox's own, so this variant turns zoom and
  // click-to-close off without changing the image-focused lightbox.
  const onKey = (event) => {
    if (!inside(event)) return;
    const dir = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if ((dir && atEnd(dir)) || (!dir && ["+", "=", "-", "_", "0"].includes(event.key) && !event.target.closest("input, textarea"))) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  const onClick = (event) => {
    if (!inside(event)) return;
    const t = event.target;
    if (t === dlg || t.classList.contains("ls-lightbox-stage") || t.closest(".ls-lightbox-img")) {
      event.stopPropagation();
      event.preventDefault();
    }
  };
  const onWheel = (event) => {
    if (inside(event) && event.target.closest(".ls-lightbox-stage")) event.stopPropagation();
  };
  let start = null;
  const onDown = (event) => {
    if (!inside(event)) return;
    start = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
    if (event.target.closest(".ls-lightbox-img")) event.stopPropagation();
  };
  const onUp = (event) => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    // A mostly vertical move (reading the text) is not a swipe.
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const dir = dx < 0 ? 1 : -1;
    if (!atEnd(dir)) dlg.querySelector(dir > 0 ? ".ls-lightbox-next" : ".ls-lightbox-prev")?.click();
  };
  const onCancel = () => (start = null);
  const onResize = () => requestAnimationFrame(place);
  const listeners = [
    ["keydown", onKey],
    ["click", onClick],
    ["dblclick", onClick],
    ["wheel", onWheel],
    ["pointerdown", onDown],
    ["pointerup", onUp],
    ["pointercancel", onCancel],
  ];
  const active = new Set(["wheel", "keydown", "click", "dblclick"]);
  for (const [type, fn] of listeners) window.addEventListener(type, fn, { capture: true, passive: !active.has(type) });
  window.addEventListener("resize", onResize);
  dlg.querySelector(".ls-lightbox-img")?.addEventListener("load", onResize);
  dlg.addEventListener(
    "close",
    () => {
      dlg.classList.remove("ls-lightbox--aside", "ls-has-aside", ...extra);
      dlg.style.removeProperty("--ls-lightbox-shift");
      dlg.style.removeProperty("--ls-lightbox-drop");
      aside?.remove();
      aside = null;
      for (const [type, fn] of listeners) window.removeEventListener(type, fn, { capture: true });
      window.removeEventListener("resize", onResize);
      dlg.querySelector(".ls-lightbox-img")?.removeEventListener("load", onResize);
    },
    { once: true },
  );
}

export const __asideTest = { esc, headHtml, logoHtml, actionHtml };
