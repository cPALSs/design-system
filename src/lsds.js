/**
 * Little Saigon Sacramento Design System (lsds) — JS entry.
 * Auto-wires progressive-enhancement behaviors on DOMContentLoaded,
 * and exports all initializers for dynamic/SPA/Storybook re-runs.
 */

import { initNavShell, initSchemeToggle } from "./patterns/nav-shell/nav-shell.js";
import { initDocScroll, initHeadingAnchors, refreshTocPager } from "./patterns/doc-layout/doc-toc.js";
import { initLangSwitch } from "./patterns/lang-switch/lang-switch.js";
import { PAGE_SETTLE_CLASS, PAGE_SETTLE_HEAD, initPageSettle, closeOnPageHide } from "./experimental/page-settle/page-settle.js";
import { initSheets } from "./experimental/sheet/sheet.js";
import { initTocDrawer } from "./experimental/toc-drawer/toc-drawer.js";
import { initTabs } from "./experimental/tabs/tabs.js";
import { initLightbox, configureLightbox, openLightbox, closeLightbox } from "./experimental/lightbox/lightbox.js";
import { openAsideLightbox } from "./experimental/lightbox/lightbox-aside.js";
import { initFliers } from "./experimental/flier/flier.js";
import { initCheckTrees, syncCheckTree } from "./experimental/check-tree/check-tree.js";
import { initCarousels } from "./experimental/carousel/carousel.js";

export {
  initNavShell,
  initSchemeToggle,
  initDocScroll,
  initHeadingAnchors,
  refreshTocPager,
  initLangSwitch,
  PAGE_SETTLE_CLASS,
  PAGE_SETTLE_HEAD,
  initPageSettle,
  closeOnPageHide,
  initSheets,
  initTocDrawer,
  initTabs,
  initLightbox,
  configureLightbox,
  openLightbox,
  closeLightbox,
  openAsideLightbox,
  initFliers,
  initCheckTrees,
  syncCheckTree,
  initCarousels,
};

export function initAll(root = document, options = {}) {
  initPageSettle(root.ownerDocument || document);
  initSchemeToggle(root, options.scheme);
  initNavShell(root);
  initLangSwitch(root, options.lang);
  initSheets(root);
  initTabs(root);
  initLightbox(root);
  initFliers(root);
  initCheckTrees(root);
  initCarousels(root);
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
    initPageSettle,
    closeOnPageHide,
    initSheets,
    initTocDrawer,
    initTabs,
    initLightbox,
  configureLightbox,
    openLightbox,
    closeLightbox,
    openAsideLightbox,
    initFliers,
    initCheckTrees,
    syncCheckTree,
    initCarousels,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initAll(document), { once: true });
  } else {
    initAll(document);
  }
}
