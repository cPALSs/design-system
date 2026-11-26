/**
 * Little Saigon Sacramento Design System (lsds) — JS entry.
 * Auto-wires progressive-enhancement behaviors on DOMContentLoaded,
 * and exports all initializers for dynamic/SPA/Storybook re-runs.
 */

import { initNavShell, initSchemeToggle } from "./patterns/nav-shell/nav-shell.js";
import { initDocScroll, initHeadingAnchors, refreshTocPager } from "./patterns/doc-layout/doc-toc.js";
import { initLangSwitch } from "./patterns/lang-switch/lang-switch.js";
import { initSheets } from "./experimental/sheet/sheet.js";

export {
  initNavShell,
  initSchemeToggle,
  initDocScroll,
  initHeadingAnchors,
  refreshTocPager,
  initLangSwitch,
  initSheets,
};

export function initAll(root = document, options = {}) {
  initSchemeToggle(root, options.scheme);
  initNavShell(root);
  initLangSwitch(root, options.lang);
  initSheets(root);
  if (root.querySelector?.("[data-ls-toc]")) {
    initDocScroll(options.docScroll);
  }
}

if (typeof window !== "undefined") {
  window.LSDS = {
    initAll,
    initNavShell,
    initSchemeToggle,
    initDocScroll,
    initHeadingAnchors,
    refreshTocPager,
    initLangSwitch,
    initSheets,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initAll(document), { once: true });
  } else {
    initAll(document);
  }
}
