import { closeOnPageHide } from "../page-settle/page-settle.js";

/**
 * EXPERIMENTAL: ls-sheet bottom sheet controller.
 * Wires [data-ls-sheet-open="<id>"], [data-ls-sheet-close], and [data-ls-sheet-overlay="<id>"].
 */

export function initSheets(root = document) {
  const sheets = [...root.querySelectorAll("[data-ls-sheet]")];
  const controllers = [];

  for (const sheet of sheets) {
    if (sheet.dataset.lsSheetBound) continue;
    sheet.dataset.lsSheetBound = "1";
    const id = sheet.id || sheet.getAttribute("data-ls-sheet");
    const overlay = id
      ? root.querySelector(`[data-ls-sheet-overlay="${id}"]`)
      : null;
    let lastTrigger = null;

    function setOpen(open, trigger = null, { restoreFocus = true } = {}) {
      const next = Boolean(open);
      if (trigger) lastTrigger = trigger;
      sheet.classList.toggle("ls-is-open", next);
      sheet.setAttribute("aria-hidden", String(!next));
      if (overlay) overlay.hidden = !next;
      if (id) {
        root.querySelectorAll(`[data-ls-sheet-open="${id}"]`).forEach((btn) => {
          btn.setAttribute("aria-expanded", String(next));
        });
      }
      if (!next && lastTrigger) {
        if (restoreFocus) lastTrigger.focus?.();
        lastTrigger = null;
      }
    }

    if (id) {
      root.querySelectorAll(`[data-ls-sheet-open="${id}"]`).forEach((btn) => {
        btn.addEventListener("click", () => {
          setOpen(!sheet.classList.contains("ls-is-open"), btn);
        });
      });
    }

    sheet.querySelectorAll("[data-ls-sheet-close]").forEach((btn) => {
      btn.addEventListener("click", () => setOpen(false));
    });

    overlay?.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sheet.classList.contains("ls-is-open")) {
        event.preventDefault();
        setOpen(false);
      }
    });

    // Leaving the page closes the sheet, so Back doesn't bring it back open.
    closeOnPageHide(() => {
      if (sheet.classList.contains("ls-is-open")) setOpen(false, null, { restoreFocus: false });
    });

    controllers.push({ sheet, setOpen, close: () => setOpen(false) });
  }

  return controllers;
}
