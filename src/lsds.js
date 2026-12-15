/**
 * Little Saigon Sacramento Design System (lsds) — JS entry.
 * Auto-wires progressive-enhancement behaviors on DOMContentLoaded,
 * and exports all initializers for dynamic/SPA/Storybook re-runs.
 */

import { initNavShell, initSchemeToggle } from "./patterns/nav-shell/nav-shell.js";
import { initDocScroll, initHeadingAnchors, refreshTocPager } from "./patterns/doc-layout/doc-toc.js";
import { initLangSwitch } from "./patterns/lang-switch/lang-switch.js";
import { initSheets } from "./experimental/sheet/sheet.js";
import { initTocDrawer } from "./experimental/toc-drawer/toc-drawer.js";
import { initTabs } from "./experimental/tabs/tabs.js";
import { initLightbox, openLightbox, closeLightbox } from "./experimental/lightbox/lightbox.js";
import { initFliers } from "./experimental/flier/flier.js";
import { initCheckTrees, syncCheckTree } from "./experimental/check-tree/check-tree.js";

export {
  initNavShell,
  initSchemeToggle,
  initDocScroll,
  initHeadingAnchors,
  refreshTocPager,
  initLangSwitch,
  initSheets,
  initTocDrawer,
  initTabs,
  initLightbox,
  openLightbox,
  closeLightbox,
  initFliers,
  initCheckTrees,
  syncCheckTree,
};

export function initAll(root = document, options = {}) {
  initSchemeToggle(root, options.scheme);
  initNavShell(root);
  initLangSwitch(root, options.lang);
  initSheets(root);
  initTabs(root);
  initLightbox(root);
  initFliers(root);
  initCheckTrees(root);
  if (root.querySelector?.("[data-ls-toc]")) {
    initDocScroll(options.docScroll);
  }
  initTocDrawer(root, options.tocDrawer);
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
    initTocDrawer,
    initTabs,
    initLightbox,
    openLightbox,
    closeLightbox,
    initFliers,
    initCheckTrees,
    syncCheckTree,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initAll(document), { once: true });
  } else {
    initAll(document);
  }
}
