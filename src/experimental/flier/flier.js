/**
 * EXPERIMENTAL: flier — a poster or flyer image with desktop zoom, mobile share, and an optional QR hotspot.
 *
 * Markup (static HTML, or rendered by JS and then passed to initFliers):
 *   <figure class="ls-flier" data-ls-flier-title="Star of Spring Mini-Pageant">
 *     <a class="ls-flier-open" href="/flier.jpg" data-ls-flier-alt="Flier" data-ls-flier-caption="Flier">
 *       <img class="ls-flier-img" src="/flier.jpg" alt="…" width="1080" height="1334" loading="lazy" />
 *     </a>
 *     <a class="ls-flier-qr" href="https://example.org/register" target="_blank" rel="noopener"
 *        style="--ls-flier-qr-x:10.1%;--ls-flier-qr-y:75.1%;--ls-flier-qr-w:22.2%;--ls-flier-qr-h:17.5%"
 *        aria-label="Scan QR code to register"></a>
 *   </figure>
 *
 * Above 768px the image opens in the lightbox, with Share (or Copy link) in the top bar, left of close.
 * At 768px and below the image stays inline (pinch-zoom works natively) and a Share button sits over the image.
 * Without Web Share, the action copies the page URL and shows a short toast.
 *
 * The 768px breakpoint is mirrored in flier.css (CSS custom properties cannot drive media queries).
 * Call initFliers() again after rendering new markup; already-bound figures are skipped.
 */

import { openLightbox } from "../lightbox/lightbox.js";

const MOBILE_QUERY = "(max-width: 768px)";
const bound = new WeakSet();
let toastTimer = null;

const LABELS = {
  en: {
    share: "Share",
    copyLink: "Copy link",
    shareAria: "Share {title}",
    copyAria: "Copy link to {title}",
    linkCopied: "Link copied",
    copyFailed: "Could not copy link",
    scanQr: "Scan QR code to register",
  },
  vi: {
    share: "Chia sẻ",
    copyLink: "Sao chép liên kết",
    shareAria: "Chia sẻ {title}",
    copyAria: "Sao chép liên kết {title}",
    linkCopied: "Đã sao chép liên kết",
    copyFailed: "Không thể sao chép liên kết",
    scanQr: "Quét mã QR để đăng ký",
  },
};

const ICON_ZOOM =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/></svg>';
const ICON_SHARE =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const ICON_LINK =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
const ICON_EXTERNAL =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>';

function labelsFor() {
  const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  return LABELS[lang] || LABELS.en;
}

const canWebShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches;

function titleFor(figure, trigger) {
  return figure.dataset.lsFlierTitle || trigger.dataset.lsFlierAlt || "Flier";
}

function shareUrlFor(figure) {
  return figure.dataset.lsFlierShareUrl || window.location.href;
}

function srcFor(trigger) {
  return trigger.dataset.lsFlierSrc || trigger.getAttribute("href") || "";
}

function fileNameFor(src) {
  try {
    const base = new URL(src, window.location.href).pathname.split("/").pop();
    return base && /\.[a-z0-9]+$/i.test(base) ? base : "flier.jpg";
  } catch (_) {
    return "flier.jpg";
  }
}

function showToast(message, anchor) {
  const host = anchor?.closest?.(".ls-lightbox[open]") || document.body;
  let toast = document.querySelector(".ls-flier-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "ls-flier-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
  }
  // Move the toast into the open lightbox so it sits in the top layer above it.
  if (toast.parentNode !== host) host.appendChild(toast);
  toast.textContent = message;
  toast.classList.add("ls-is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("ls-is-visible"), 2200);
}

async function copyLink(url, anchor, L) {
  try {
    await navigator.clipboard.writeText(url);
    showToast(L.linkCopied, anchor);
  } catch (_) {
    showToast(L.copyFailed, anchor);
  }
}

async function shareFlier(src, title, url) {
  if (src && typeof navigator.canShare === "function") {
    try {
      const res = await fetch(new URL(src, window.location.href));
      if (res.ok) {
        const blob = await res.blob();
        const file = new File([blob], fileNameFor(src), { type: blob.type || "image/jpeg" });
        const payload = { files: [file], title, text: title };
        if (navigator.canShare(payload)) {
          await navigator.share(payload);
          return;
        }
      }
    } catch (err) {
      if (err?.name === "AbortError") throw err;
    }
  }
  await navigator.share({ title, text: title, url });
}

async function runAction(figure, trigger, L, anchor) {
  if (anchor.dataset.busy === "1") return;
  anchor.dataset.busy = "1";
  const url = shareUrlFor(figure);
  const title = titleFor(figure, trigger);
  try {
    if (canWebShare()) await shareFlier(srcFor(trigger), title, url);
    else await copyLink(url, anchor, L);
  } catch (err) {
    if (err?.name === "AbortError") return;
    console.warn("Flier share failed", err);
    await copyLink(url, anchor, L);
  } finally {
    delete anchor.dataset.busy;
  }
}

function actionSpec(L, title) {
  return canWebShare()
    ? { icon: ICON_SHARE, label: L.share, aria: L.shareAria.replace("{title}", title) }
    : { icon: ICON_LINK, label: L.copyLink, aria: L.copyAria.replace("{title}", title) };
}

function ensureQrIcon(figure) {
  figure.querySelectorAll(":scope > .ls-flier-qr").forEach((qr) => {
    if (qr.querySelector(":scope > .ls-flier-qr-icon")) return;
    const icon = document.createElement("span");
    icon.className = "ls-flier-qr-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = ICON_EXTERNAL;
    qr.appendChild(icon);
  });
}

function ensureZoomBadge(trigger) {
  if (trigger.querySelector(":scope > .ls-flier-zoom")) return;
  const badge = document.createElement("span");
  badge.className = "ls-flier-zoom";
  badge.setAttribute("aria-hidden", "true");
  badge.innerHTML = ICON_ZOOM;
  trigger.appendChild(badge);
}

function ensureAction(figure, title, L) {
  let btn = figure.querySelector(":scope > .ls-flier-action");
  if (!btn) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ls-flier-action";
    figure.appendChild(btn);
  }
  const spec = actionSpec(L, title);
  btn.innerHTML = spec.icon;
  btn.title = spec.label;
  btn.setAttribute("aria-label", spec.aria);
  return btn;
}

function mountLightboxQrOverlay(figure, dialog) {
  dialog.querySelectorAll(".ls-flier-lightbox-overlay").forEach((el) => el.remove());
  const qrs = [...figure.querySelectorAll(":scope > .ls-flier-qr")];
  if (!qrs.length) return;
  const stage = dialog.querySelector(".ls-lightbox-stage");
  const img = dialog.querySelector(".ls-lightbox-img");
  if (!stage || !img) return;

  const overlay = document.createElement("div");
  overlay.className = "ls-flier-lightbox-overlay";
  qrs.forEach((qr) => overlay.appendChild(qr.cloneNode(true)));
  stage.appendChild(overlay);

  const sync = () => {
    if (!overlay.isConnected || img.hidden) return;
    const sr = stage.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    if (!ir.width || !ir.height) return;
    overlay.style.left = `${ir.left - sr.left}px`;
    overlay.style.top = `${ir.top - sr.top}px`;
    overlay.style.width = `${ir.width}px`;
    overlay.style.height = `${ir.height}px`;
  };

  const mo = new MutationObserver(() => requestAnimationFrame(sync));
  mo.observe(img, { attributes: true, attributeFilter: ["style", "class"] });
  img.addEventListener("load", sync);
  img.addEventListener("transitionend", sync);
  window.addEventListener("resize", sync);
  requestAnimationFrame(sync);

  const cleanup = () => {
    mo.disconnect();
    img.removeEventListener("load", sync);
    img.removeEventListener("transitionend", sync);
    window.removeEventListener("resize", sync);
    overlay.remove();
  };
  dialog.addEventListener("close", cleanup, { once: true });
}

function openInLightbox(figure, trigger, L, title) {
  openLightbox(
    [
      {
        src: srcFor(trigger),
        alt: trigger.dataset.lsFlierAlt || "",
        caption: trigger.dataset.lsFlierCaption || title,
      },
    ],
    0,
    {
      trigger,
      renderChrome: (_item, actionsEl) => {
        // The action lives in the top bar, just left of close. Remove any copy from the previous render first.
        const dialog = actionsEl.closest(".ls-lightbox");
        dialog?.querySelectorAll(".ls-flier-action-chrome").forEach((el) => el.remove());

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ls-lightbox-action ls-flier-action-chrome";
        const spec = actionSpec(L, title);
        btn.innerHTML = spec.icon;
        btn.title = spec.label;
        btn.setAttribute("aria-label", spec.aria);
        btn.addEventListener("click", () => runAction(figure, trigger, L, btn));

        const close = dialog?.querySelector(".ls-lightbox-top .ls-lightbox-close");
        if (close) close.before(btn);
        else actionsEl.appendChild(btn);

        if (dialog) mountLightboxQrOverlay(figure, dialog);
      },
    },
  );
}

/**
 * Bind every .ls-flier under `root` that has not been bound yet.
 * @param {ParentNode} [root=document]
 */
export function initFliers(root = document) {
  root.querySelectorAll?.(".ls-flier").forEach((figure) => {
    if (bound.has(figure)) return;
    const trigger = figure.querySelector(".ls-flier-open");
    if (!trigger) return;
    bound.add(figure);

    const L = labelsFor();
    const title = titleFor(figure, trigger);
    ensureZoomBadge(trigger);
    ensureQrIcon(figure);

    const action = ensureAction(figure, title, L);
    action.addEventListener("click", () => runAction(figure, trigger, L, action));

    trigger.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // On small screens the image stays inline so pinch-zoom works natively.
      if (isMobile()) return;
      openInLightbox(figure, trigger, L, title);
    });
  });
}
