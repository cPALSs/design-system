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
 *   thumb?: Element            the slide's thumbnail on the page (its <img> is what the picture grows out of
 *                              and shrinks back into); left out, the slide fades
 *   crop?: "x y w h" | "center"  where the thumbnail's visible part sits in the picture, as fractions (the
 *                              lightbox's data-ls-lightbox-crop); "center": the picture's centered square
 * }
 *
 * Opening from a thumbnail (options.trigger, with an <img>) grows the picture out of that thumbnail,
 * the same crop, size, place and roundness, into its final place in the slide; the text only fades. Closing shrinks
 * it into the thumbnail of the slide shown, or fades if that thumbnail is off screen. Focus goes back to the trigger.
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
  // The tag (a genre, a role) above the title.
  return `${item.tagHtml ? `<span class="ls-lightbox-aside-tag">${item.tagHtml}</span>` : ""}<span class="ls-lightbox-aside-title">${esc(item.title || item.alt || "")}</span>`;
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
// How the reader last acted (keyboard or pointer), for where focus goes on close.
let lastKey = false;
if (typeof window !== "undefined") {
  window.addEventListener("keydown", () => (lastKey = true), true);
  window.addEventListener("pointerdown", () => (lastKey = false), true);
}

export async function openAsideLightbox(items, index = 0, options = {}) {
  const openedByKey = lastKey;
  if (!Array.isArray(items) || !items.length) return;
  const first = Math.min(Math.max(0, index), items.length - 1);
  // Wait briefly for the first slide's text, so it opens with its column instead of jumping to it.
  // And for the title's font, so the slide is centered on the text's real height.
  const titleFont = typeof document !== "undefined" && document.fonts?.load
    ? document.fonts.load(`700 2rem ${getComputedStyle(document.documentElement).getPropertyValue("--ls-lightbox-aside-title-font") || "serif"}`).catch(() => {})
    : null;
  // And for its picture's size, so the slide is laid out at its final size before the zoom aims at it.
  await Promise.race([Promise.all([loadText(items[first]), pictureSize(items[first]), titleFont]), new Promise((r) => setTimeout(r, 1200))]);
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
  const opener = options.trigger || null;
  // Opening grows out of the trigger only (a "Play" button has no picture: the slide fades in); after that, each
  // slide's own thumbnail.
  let opening = true;
  const thumbOf = (i) => (opening ? (opener?.querySelector?.("img") ? opener : null) : items[i]?.thumb || null);
  /*
   * The lightbox grows the picture out of its trigger's <img> (with the trigger's data-ls-lightbox-crop) and
   * shrinks it back into the trigger on close. This stand-in is the thumbnail of the slide shown now, so closing
   * lands on that slide's thumbnail; focus still goes back to the element that opened it.
   */
  const stand = {
    get dataset() {
      return { lsLightboxCrop: thumbOf(at.index) ? cropFor(items[at.index]) : "" };
    },
    querySelector: (sel) => thumbOf(at.index)?.querySelector(sel) || null,
    get parentElement() {
      return thumbOf(at.index)?.parentElement || null;
    },
    tagName: "SPAN",
    getAttribute: () => null,
    get isConnected() {
      return Boolean(opener?.isConnected);
    },
    // Back to the thumbnail of the slide shown last (opened from a thumbnail), else to the trigger. Opened or closed
    // with the mouse or touch, focus returns quietly (no ring until it moves): only keyboard both ways shows it.
    focus: (o) => {
      const el = (opener?.querySelector?.("img") && items[at.index]?.thumb) || opener;
      el?.focus?.(o);
      if (el && !(openedByKey && lastKey)) {
        el.classList.add("ls-lightbox-quiet-focus");
        el.addEventListener("blur", () => el.classList.remove("ls-lightbox-quiet-focus"), { once: true });
      }
    },
  };
  // The text only fades, in its final place, alongside the lightbox's own controls (its zoom is 280ms).
  const still = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const fadeAside = (from, to) => aside?.animate({ opacity: [from, to] }, { duration: still() ? 160 : 280, easing: "ease-out", fill: "both" });
  /*
   * The lightbox aims its zoom at the picture's place when it starts; if the centering then moves the picture (text
   * or picture size settling a frame later), the zoom's thumbnail end moves back by the same amount, so it still
   * starts from (or lands on) the thumbnail exactly.
   */
  const aimedAt = new WeakMap();
  const offset = (dlg) => ({
    x: -(parseFloat(dlg?.style.getPropertyValue("--ls-lightbox-shift")) || 0),
    y: parseFloat(dlg?.style.getPropertyValue("--ls-lightbox-drop")) || 0,
  });
  const zoomAnims = (dlg) =>
    (dlg?.querySelector(".ls-lightbox-img")?.getAnimations?.() || []).filter((a) => a.effect?.getKeyframes?.().some((k) => /scale\(/.test(k.transform || "")));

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
    const dlg = dialog();
    const before = offset(dlg);
    for (const a of zoomAnims(dlg)) if (!aimedAt.has(a)) aimedAt.set(a, before);
    layOut();
    const after = offset(dlg);
    for (const a of zoomAnims(dlg)) {
      const was = aimedAt.get(a);
      const dx = after.x - was.x;
      const dy = after.y - was.y;
      aimedAt.set(a, after);
      if (!dx && !dy) continue;
      a.effect.setKeyframes(
        a.effect.getKeyframes().map((k) => {
          const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\) scale\(([-\d.e]+)\)/.exec(k.transform || "");
          if (!m || +m[3] === 1) return k;
          return { ...k, transform: `translate(${+m[1] - dx}px, ${+m[2] - dy}px) scale(${m[3]})` };
        }),
      );
    }
  };
  const layOut = () => {
    const dlg = dialog();
    dlg?.style.removeProperty("--ls-lightbox-shift");
    dlg?.style.removeProperty("--ls-lightbox-drop");
    const main = aside?.querySelector(".ls-lightbox-aside-main");
    if (!main) return;
    main.style.marginTop = "";
    main.style.maxHeight = "";
    aside.querySelector(".ls-lightbox-aside-label")?.style.removeProperty("margin-top");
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

  /*
   * Sliding between slides: the slide shown (picture, label, logo, tag, title, text, button) moves out to one side
   * as the next comes in from the other; arrows, close button and backdrop stay put. The outgoing slide is a copy
   * (inert, hidden from screen readers) taken just before the lightbox switches; the incoming one is laid out at its
   * final place first, and waits briefly for its picture and text so nothing blank moves in. Reduced motion: a plain
   * switch.
   */
  const SLIDE_MS = 300;
  const SLIDE_EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";
  const phoneNow = () => window.matchMedia(PHONE).matches;
  let slideDir = 0;
  let slideFrom = 0;
  let outgoing = [];
  let moving = null;
  let dragOff = 0;
  // What moves: the picture, the text column (on phones its main block: the label stays pinned), and the caption of
  // a slide with no text.
  const slidePieces = () => {
    const d = dialog();
    const col = phoneNow() ? aside?.querySelector(".ls-lightbox-aside-main") : aside;
    return [d?.querySelector(".ls-lightbox-img"), col, d?.querySelector(".ls-lightbox-caption")].filter((el) => el && !el.hidden && el.getClientRects().length);
  };
  const ghostOf = (el) => {
    const d = dialog();
    const r = el.getBoundingClientRect();
    const copy = el.cloneNode(true);
    for (const n of [copy, ...copy.querySelectorAll("[id]")]) n.removeAttribute("id");
    if (phoneNow()) copy.querySelector(".ls-lightbox-aside-label")?.remove();
    Object.assign(copy.style, {
      position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
      margin: "0", maxHeight: "none", translate: "none", transform: "none", boxSizing: "border-box", pointerEvents: "none", zIndex: "2",
    });
    let node = copy;
    // The text block's styles hang off the column: keep it inside a bare copy of the column.
    if (el.classList.contains("ls-lightbox-aside-main")) {
      node = aside.cloneNode(false);
      Object.assign(node.style, { position: "fixed", inset: "0", padding: "0", margin: "0", width: "auto", height: "auto", transform: "none", translate: "none", pointerEvents: "none", zIndex: "2" });
      node.append(copy);
    }
    node.inert = true;
    node.setAttribute("aria-hidden", "true");
    d.append(node);
    const from = el.querySelector?.(".ls-lightbox-aside-text");
    const to = copy.querySelector?.(".ls-lightbox-aside-text");
    if (from && to) to.scrollTop = from.scrollTop;
    return { node, copy };
  };
  // Finish any move at once (a quick second press, or closing mid-move).
  const settle = () => {
    const m = moving;
    moving = null;
    if (m) {
      for (const a of m.anims) a.finish();
      m.cleanup();
    }
    for (const g of outgoing) g.node.remove();
    outgoing = [];
    slideDir = 0;
    for (const a of zoomAnims(dialog())) a.finish();
  };
  const beginSlide = (dir, from = 0) => {
    if (still() || atEnd(dir)) return;
    settle();
    outgoing = slidePieces().map(ghostOf);
    slideDir = dir;
    slideFrom = from;
    dialog()?.classList.add("ls-is-sliding");
    setTimeout(() => {
      if (slideDir === dir && outgoing.length) settle();
    }, 700);
  };
  const imgReady = (img) =>
    !img || (img.complete && img.naturalWidth)
      ? Promise.resolve()
      : new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
  const slideIn = (item) => {
    const dir = slideDir;
    const from = slideFrom;
    const ghosts = outgoing;
    slideDir = 0;
    outgoing = [];
    const d = dialog();
    place();
    const pieces = slidePieces();
    const dist = window.innerWidth;
    const start = dir * dist + from;
    for (const el of pieces) el.style.transform = `translateX(${start}px)`;
    const m = { anims: [] };
    m.cleanup = () => {
      for (const g of ghosts) g.node.remove();
      for (const el of pieces) el.style.transform = "";
      d?.classList.remove("ls-is-sliding");
    };
    moving = m;
    Promise.race([Promise.all([imgReady(d?.querySelector(".ls-lightbox-img")), loadText(item)]), new Promise((r) => setTimeout(r, 350))]).then(() => {
      if (moving !== m) return;
      place();
      const opts = { duration: SLIDE_MS, easing: SLIDE_EASE };
      for (const el of pieces) {
        el.style.transform = "";
        m.anims.push(el.animate([{ transform: `translateX(${start}px)` }, { transform: "translateX(0px)" }], opts));
      }
      for (const g of ghosts) m.anims.push(g.copy.animate([{ transform: "translateX(0px)" }, { transform: `translateX(${-dir * dist}px)` }], { ...opts, fill: "forwards" }));
      Promise.all(m.anims.map((a) => a.finished)).then(() => {
        if (moving === m) {
          moving = null;
          m.cleanup();
        }
      }, () => {});
    });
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
    pictureSize(item);
    const next = items[i + 1];
    if (next) {
      pictureSize(next);
      loadText(next);
    }
    // The one before too, for sliding back.
    const prev = items[i - 1];
    if (prev) {
      pictureSize(prev);
      loadText(prev);
    }
    if (slideDir) slideIn(item);
  };

  openLightbox(lightboxItems, first, { trigger: stand, renderChrome });
  const dlg = dialog();
  if (!dlg) return;
  // Center the slide now, before the zoom measures where the picture ends up.
  place();
  opening = false;
  fadeAside(0, 1);
  let leaving = false;
  const onLeave = (event) => {
    if (leaving || !dlg.open) return;
    if (event.type === "keydown" && event.key !== "Escape") return;
    if (event.type === "click" && !event.target.closest?.(".ls-lightbox-close")) return;
    leaving = true;
    // Closing mid-move: land the move first, so the picture shrinks from its place onto the thumbnail.
    settle();
    fadeAside(1, 0);
  };
  dlg.addEventListener("keydown", onLeave, true);
  dlg.addEventListener("click", onLeave, true);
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
      return;
    }
    if (dir) beginSlide(dir);
  };
  const onClick = (event) => {
    if (!inside(event)) return;
    const t = event.target;
    const arrow = t.closest?.(".ls-lightbox-next, .ls-lightbox-prev");
    if (arrow && !arrow.hidden && event.type === "click") {
      if (quiet) return;
      beginSlide(arrow.classList.contains("ls-lightbox-next") ? 1 : -1, dragOff);
      dragOff = 0;
      return;
    }
    if (t === dlg || t.classList.contains("ls-lightbox-stage") || t.closest(".ls-lightbox-img")) {
      event.stopPropagation();
      event.preventDefault();
    }
  };
  const onWheel = (event) => {
    if (inside(event) && event.target.closest(".ls-lightbox-stage")) event.stopPropagation();
  };
  /*
   * Touch: the slide follows the finger sideways with the next (or previous) slide attached right behind it, one
   * screen width away, from the first pixel. As soon as a drag picks a side the lightbox switches to that neighbor
   * (already loaded ahead), and a copy of the slide being left rides on the finger; on release both ease on, or
   * ease back and the lightbox switches back. At the first and last slide it gives a little and springs back.
   * A mostly vertical move scrolls the text as usual.
   */
  let start = null;
  let drag = null;
  let quiet = false;
  const arrow = (dir) => dlg.querySelector(dir > 0 ? ".ls-lightbox-next" : ".ls-lightbox-prev");
  // Switch slides with no slide animation of its own (the drag moves them).
  const quietStep = (dir) => {
    quiet = true;
    arrow(dir)?.click();
    quiet = false;
    place();
  };
  const paint = (d) => {
    if (d.peek) {
      for (const g of d.ghosts) g.copy.style.transform = `translateX(${d.dx}px)`;
      for (const el of slidePieces()) el.style.transform = `translateX(${d.dir * d.dist + d.dx}px)`;
    } else for (const el of slidePieces()) el.style.transform = `translateX(${d.dx}px)`;
  };
  const clearPieces = () => {
    for (const el of slidePieces()) el.style.transform = "";
  };
  // Go back to the slide the drag started on, at once (its copy is still showing it in place).
  const unpeek = (d) => {
    clearPieces();
    quietStep(-d.dir);
    for (const g of d.ghosts) g.node.remove();
    d.ghosts = [];
    d.peek = false;
  };
  const peek = (d, dir) => {
    d.ghosts = slidePieces().map(ghostOf);
    d.dir = dir;
    d.peek = true;
    quietStep(dir);
  };
  const ease = (pairs, done) => {
    const m = { anims: [] };
    const opts = { duration: 260, easing: SLIDE_EASE, fill: "forwards" };
    for (const [el, from, to] of pairs) m.anims.push(el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], opts));
    m.cleanup = () => {
      for (const a of m.anims) a.cancel();
      done();
      dlg.classList.remove("ls-is-sliding");
    };
    moving = m;
    Promise.all(m.anims.map((a) => a.finished)).then(() => {
      if (moving === m) {
        moving = null;
        m.cleanup();
      }
    }, () => {});
  };
  const release = (d, goOn) => {
    const pieces = slidePieces();
    if (!d.peek) {
      // Only the current slide moved (at an end, or hardly at all): spring back.
      for (const el of pieces) el.style.transform = "";
      ease(pieces.map((el) => [el, d.dx, 0]), () => {});
      return;
    }
    const ghosts = d.ghosts;
    for (const el of pieces) el.style.transform = "";
    for (const g of ghosts) g.copy.style.transform = "";
    if (goOn)
      ease([...pieces.map((el) => [el, d.dir * d.dist + d.dx, 0]), ...ghosts.map((g) => [g.copy, d.dx, -d.dir * d.dist])], () => {
        for (const g of ghosts) g.node.remove();
      });
    else
      ease([...pieces.map((el) => [el, d.dir * d.dist + d.dx, d.dir * d.dist]), ...ghosts.map((g) => [g.copy, d.dx, 0])], () => {
        unpeek(d);
      });
  };
  const onDown = (event) => {
    if (!inside(event)) return;
    start = event.pointerType === "mouse" || event.target.closest(".ls-lightbox-nav, .ls-lightbox-close") ? null : { x: event.clientX, y: event.clientY, t: performance.now() };
    drag = null;
    // No drag or pinch zoom on the photo.
    if (event.target.closest(".ls-lightbox-img")) event.stopPropagation();
  };
  const onMove = (event) => {
    if (!start || still()) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!drag) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      settle();
      drag = { dx: 0, dist: window.innerWidth + 16, peek: false, ghosts: [], dir: 0 };
      dlg.classList.add("ls-is-sliding");
    }
    const dir = dx < 0 ? 1 : -1;
    // Changed side mid-drag: back to the starting slide first.
    if (drag.peek && dir !== drag.dir) unpeek(drag);
    if (!drag.peek && dx && !atEnd(dir)) peek(drag, dir);
    drag.dx = drag.peek ? dx : dx * 0.25;
    paint(drag);
  };
  const onUp = (event) => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const speed = Math.abs(dx) / Math.max(1, performance.now() - start.t);
    start = null;
    const d = drag;
    drag = null;
    if (!d) {
      // A mostly vertical move (reading the text) is not a swipe; with reduced motion a swipe still steps.
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const dir = dx < 0 ? 1 : -1;
      if (!atEnd(dir)) arrow(dir)?.click();
      return;
    }
    const far = Math.abs(dx) > Math.min(120, window.innerWidth * 0.25) || (speed > 0.45 && Math.abs(dx) > 30);
    release(d, d.peek && far);
  };
  const onCancel = () => {
    start = null;
    if (drag) release(drag, false);
    drag = null;
  };
  const onResize = () => requestAnimationFrame(place);
  const listeners = [
    ["keydown", onKey],
    ["click", onClick],
    ["dblclick", onClick],
    ["wheel", onWheel],
    ["pointerdown", onDown],
    ["pointermove", onMove],
    ["pointerup", onUp],
    ["pointercancel", onCancel],
  ];
  const active = new Set(["wheel", "keydown", "click", "dblclick"]);
  for (const [type, fn] of listeners) window.addEventListener(type, fn, { capture: true, passive: !active.has(type) });
  window.addEventListener("resize", onResize);
  document.fonts?.addEventListener?.("loadingdone", onResize);
  dlg.querySelector(".ls-lightbox-img")?.addEventListener("load", onResize);
  dlg.addEventListener(
    "close",
    () => {
      dlg.removeEventListener("keydown", onLeave, true);
      dlg.removeEventListener("click", onLeave, true);
      settle();
      dlg.classList.remove("ls-lightbox--aside", "ls-has-aside", "ls-is-sliding", ...extra);
      dlg.style.removeProperty("--ls-lightbox-shift");
      dlg.style.removeProperty("--ls-lightbox-drop");
      aside?.remove();
      aside = null;
      for (const [type, fn] of listeners) window.removeEventListener(type, fn, { capture: true });
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener?.("loadingdone", onResize);
      dlg.querySelector(".ls-lightbox-img")?.removeEventListener("load", onResize);
    },
    { once: true },
  );
}

/** A picture's pixel size (the file the lightbox shows), loaded once; also warms the cache for the slide. */
const sizes = new Map();
function pictureSize(item) {
  const src = item?.view || item?.src;
  if (!src) return Promise.resolve(null);
  if (!sizes.has(src)) {
    const entry = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = src;
    }).then((size) => {
      entry.settled = size;
      return size;
    });
    sizes.set(src, entry);
  }
  return sizes.get(src);
}
/** The thumbnail's place in the picture, as the lightbox's "x y w h" crop ("center": the centered square). */
function cropFor(item) {
  if (item?.crop !== "center") return item?.crop || "";
  const size = sizes.get(item.view || item.src)?.settled;
  if (!size?.width || !size?.height) return "";
  const side = Math.min(size.width, size.height);
  return [(size.width - side) / 2 / size.width, (size.height - side) / 2 / size.height, side / size.width, side / size.height].map((n) => n.toFixed(4)).join(" ");
}

export const __asideTest = { esc, headHtml, logoHtml, actionHtml, cropFor, sizes };
