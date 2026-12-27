/**
 * EXPERIMENTAL: toc-drawer — on mobile, a bottom-right FAB slides the
 * .ls-doc-toc nav in from the left. Opt in with [data-ls-toc-drawer] on
 * .ls-doc-layout. Reuses the existing nav, so doc-toc scroll-spy keeps working.
 */

const ICON_OPEN =
  '<svg class="ls-toc-fab-icon ls-toc-fab-icon--open" viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M9 6h11M9 12h11M9 18h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
  '<circle cx="4.5" cy="6" r="1.4" fill="currentColor"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor"/>' +
  '<circle cx="4.5" cy="18" r="1.4" fill="currentColor"/></svg>';

const ICON_CLOSE =
  '<svg class="ls-toc-fab-icon ls-toc-fab-icon--close" viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

import { closeOnPageHide } from "../page-settle/page-settle.js";

let idCounter = 0;

export function initTocDrawer(root = document, options = {}) {
  const desktopQuery = window.matchMedia(options.desktopQuery || "(min-width: 1100px)");
  const controllers = [];

  for (const layout of root.querySelectorAll(".ls-doc-layout[data-ls-toc-drawer]")) {
    if (layout.dataset.lsTocDrawerBound) continue;
    const nav = layout.querySelector(".ls-doc-toc");
    if (!nav) continue;
    layout.dataset.lsTocDrawerBound = "1";

    if (!nav.id) nav.id = `ls-doc-toc-${++idCounter}`;
    const inertSelector = layout.getAttribute("data-ls-toc-drawer") || ".ls-doc-main";

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "ls-toc-fab";
    fab.setAttribute("aria-controls", nav.id);
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-label", nav.getAttribute("aria-label") || "On this page");
    fab.innerHTML = ICON_OPEN + ICON_CLOSE;

    const overlay = document.createElement("div");
    overlay.className = "ls-toc-drawer-overlay";
    overlay.hidden = true;

    layout.append(overlay, fab);

    function setInert(on) {
      for (const el of layout.querySelectorAll(inertSelector)) el.inert = on;
    }

    function setOpen(open, { restoreFocus = true } = {}) {
      const next = Boolean(open) && !desktopQuery.matches;
      if (next === nav.classList.contains("ls-is-open")) return;
      nav.classList.toggle("ls-is-open", next);
      overlay.hidden = !next;
      fab.setAttribute("aria-expanded", String(next));
      document.documentElement.classList.toggle("ls-toc-drawer-lock", next);
      setInert(next);

      if (next) {
        const target =
          nav.querySelector('[aria-current="location"]') || nav.querySelector("a[href], button");
        target?.scrollIntoView({ block: "nearest" });
        target?.focus({ preventScroll: true });
      } else if (restoreFocus) {
        fab.focus({ preventScroll: true });
      }
    }

    fab.addEventListener("click", () => setOpen(!nav.classList.contains("ls-is-open")));
    overlay.addEventListener("click", () => setOpen(false));

    // Close before the browser follows the hash so the target isn't inert or scroll-locked.
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a[href]") && nav.classList.contains("ls-is-open")) {
        setOpen(false, { restoreFocus: false });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("ls-is-open")) {
        event.preventDefault();
        setOpen(false);
      }
    });

    // Leaving the page closes the drawer, so Back doesn't bring it back open.
    closeOnPageHide(() => setOpen(false, { restoreFocus: false }));

    desktopQuery.addEventListener("change", () => {
      if (desktopQuery.matches) setOpen(false, { restoreFocus: false });
    });

    controllers.push({ layout, nav, fab, open: () => setOpen(true), close: () => setOpen(false) });
  }

  return controllers;
}
