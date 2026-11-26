/**
 * LSDS nav-shell + scheme toggle behavior.
 * Progressive enhancement for [data-ls-nav] and [data-ls-scheme-toggle].
 * Supports native `inert` on <main> while mobile drawer is open, Escape key,
 * focus restoration, and desktop breakpoint sync.
 */

const VALID_SCHEMES = new Set(["auto", "light", "dark"]);
const STORED_SCHEMES = new Set(["light", "dark"]);

function resolvedAppearance(scheme) {
  if (scheme === "light" || scheme === "dark") return scheme;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function schemeIconSvg(appearance) {
  if (appearance === "dark") {
    return (
      '<svg class="ls-theme-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>' +
      "</svg>"
    );
  }
  return (
    '<svg class="ls-theme-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" ' +
    'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>' +
    "</svg>"
  );
}

export function initSchemeToggle(root = document, options = {}) {
  const storageKey = options.storageKey || "lsds-scheme";
  const mirrorLegacyAttr = options.mirrorDataTheme !== false;
  const target = document.documentElement;
  const toggles = [...root.querySelectorAll("[data-ls-scheme-toggle]")];

  function loadStored() {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (STORED_SCHEMES.has(saved)) return saved;
    } catch {
      /* ignore */
    }
    return target.getAttribute("data-ls-scheme") || options.defaultScheme || "dark";
  }

  function apply(scheme) {
    const next = VALID_SCHEMES.has(scheme) ? scheme : "auto";
    target.setAttribute("data-ls-scheme", next);
    if (mirrorLegacyAttr) {
      target.setAttribute("data-theme", next);
    }
    const appearance = resolvedAppearance(next);
    const labelMap = { auto: "System", light: "Light", dark: "Dark" };
    const label = `Color theme: ${labelMap[next] || "System"}`;
    for (const btn of toggles) {
      btn.innerHTML = `${schemeIconSvg(appearance)}<span class="ls-sr-only">${label}</span>`;
      btn.setAttribute("aria-label", label);
    }
  }

  function setScheme(scheme) {
    const next = STORED_SCHEMES.has(scheme) ? scheme : "auto";
    apply(next);
    try {
      if (STORED_SCHEMES.has(next)) sessionStorage.setItem(storageKey, next);
      else sessionStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
  }

  apply(loadStored());

  for (const btn of toggles) {
    if (btn.dataset.lsSchemeBound) continue;
    btn.dataset.lsSchemeBound = "1";
    btn.addEventListener("click", () => {
      const cur = resolvedAppearance(target.getAttribute("data-ls-scheme") || "auto");
      setScheme(cur === "dark" ? "light" : "dark");
    });
  }

  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", () => {
    if ((target.getAttribute("data-ls-scheme") || "auto") === "auto") {
      apply("auto");
    }
  });

  return { apply, setScheme };
}

export function initNavShell(root = document) {
  const navs = [...root.querySelectorAll("[data-ls-nav], .ls-nav")];
  const controllers = [];

  for (const nav of navs) {
    if (nav.dataset.lsNavBound) continue;
    nav.dataset.lsNavBound = "1";

    const toggle = nav.querySelector("[data-ls-nav-toggle], .ls-nav-toggle");
    const drawer = nav.querySelector("[data-ls-nav-drawer], .ls-nav-drawer");
    const backdrop = nav.querySelector("[data-ls-nav-backdrop], .ls-nav-backdrop");
    const srLabel = toggle?.querySelector(".ls-sr-only, .sr-only");
    if (!toggle || !drawer) continue;

    const bp = nav.getAttribute("data-ls-nav-breakpoint") || "880px";
    const desktopQuery = window.matchMedia(`(min-width: ${bp})`);
    const inertSelector = nav.getAttribute("data-ls-nav-inert") || "main";
    let lastTrigger = null;

    function setInert(isOpen) {
      for (const el of document.querySelectorAll(inertSelector)) {
        if (!nav.contains(el)) {
          el.inert = isOpen;
        }
      }
    }

    function setOpen(open, trigger = null) {
      if (trigger) lastTrigger = trigger;
      if (desktopQuery.matches) {
        nav.classList.remove("ls-is-open", "is-open");
        toggle.setAttribute("aria-expanded", "false");
        drawer.setAttribute("aria-hidden", "false");
        if (backdrop) {
          backdrop.hidden = true;
          backdrop.setAttribute("aria-hidden", "true");
        }
        document.body.classList.remove("ls-nav-open", "nav-open");
        setInert(false);
        if (srLabel) srLabel.textContent = toggle.dataset.openLabel || "Open menu";
        return;
      }

      const next = Boolean(open);
      nav.classList.toggle("ls-is-open", next);
      nav.classList.toggle("is-open", next);
      toggle.setAttribute("aria-expanded", next ? "true" : "false");
      drawer.setAttribute("aria-hidden", next ? "false" : "true");
      if (backdrop) {
        backdrop.hidden = !next;
        backdrop.setAttribute("aria-hidden", next ? "false" : "true");
      }
      document.body.classList.toggle("ls-nav-open", next);
      document.body.classList.toggle("nav-open", next);
      setInert(next);
      if (srLabel) {
        srLabel.textContent = next
          ? toggle.dataset.closeLabel || "Close menu"
          : toggle.dataset.openLabel || "Open menu";
      }
      if (!next && lastTrigger) {
        lastTrigger.focus?.();
        lastTrigger = null;
      }
    }

    toggle.addEventListener("click", () => {
      setOpen(!nav.classList.contains("ls-is-open"), toggle);
    });

    backdrop?.addEventListener("click", () => setOpen(false));

    nav.querySelectorAll(".ls-nav-links a, .ls-nav-drawer-footer a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("ls-is-open")) {
        event.preventDefault();
        setOpen(false);
      }
    });

    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) setOpen(false);
    });

    if (desktopQuery.matches) {
      drawer.setAttribute("aria-hidden", "false");
    }

    controllers.push({ nav, setOpen, close: () => setOpen(false) });
  }

  return controllers;
}
