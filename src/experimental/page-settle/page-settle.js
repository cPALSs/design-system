/**
 * EXPERIMENTAL: page settle. One rule for every drawer, sheet and panel: no transition while the
 * page loads, leaves, or returns from the back-forward cache (page-settle.css).
 *
 * The class must be on <html> before the first paint, so it is set by an inline script in <head>,
 * not by this bundle (which loads deferred). Paste PAGE_SETTLE_HEAD into every page's <head>.
 * It adds the class at once, removes it two frames after DOMContentLoaded, adds it again on
 * pagehide, and removes it two frames after a pageshow from the back-forward cache.
 */

export const PAGE_SETTLE_CLASS = "ls-page-settling";

export const PAGE_SETTLE_HEAD =
  "<script>(function(r,c){var on=function(){r.classList.add(c)},off=function(){requestAnimationFrame(function(){requestAnimationFrame(function(){r.classList.remove(c)})})};" +
  "on();document.addEventListener(\"DOMContentLoaded\",off,{once:true});addEventListener(\"pagehide\",on);addEventListener(\"pageshow\",function(e){if(e.persisted)off()})})" +
  "(document.documentElement,\"ls-page-settling\")</script>";

/** Runs the same behaviour from script, for pages that can't take the inline snippet (later than first paint). */
let settleBound = false;
export function initPageSettle(doc = document) {
  if (settleBound) return;
  settleBound = true;
  const root = doc.documentElement;
  const off = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove(PAGE_SETTLE_CLASS)));
  addEventListener("pagehide", () => root.classList.add(PAGE_SETTLE_CLASS));
  addEventListener("pageshow", (event) => { if (event.persisted) off(); });
  if (root.classList.contains(PAGE_SETTLE_CLASS)) off();
}

/**
 * A modal drawer or sheet is never kept open across leaving the page: close it on pagehide, so a
 * page restored by Back (back-forward cache) comes back closed, with no slide (the page is settling).
 */
export function closeOnPageHide(close) {
  addEventListener("pagehide", () => close());
}
