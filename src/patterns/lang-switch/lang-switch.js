/**
 * LSDS lang-switch — EN/VI toggle with localStorage persistence + custom event.
 * Dispatches `ls:lang-change` on document with `{ detail: { lang } }`.
 */

const VALID_LANGS = new Set(["en", "vi"]);

export function initLangSwitch(root = document, options = {}) {
  const storageKey = options.storageKey || "lsds-lang";
  const buttons = [...root.querySelectorAll("[data-ls-lang-toggle]")];
  if (!buttons.length) return null;

  function detectLang() {
    const attr = (document.documentElement.lang || "").toLowerCase().slice(0, 2);
    if (VALID_LANGS.has(attr)) return attr;
    try {
      const saved = localStorage.getItem(storageKey);
      if (VALID_LANGS.has(saved)) return saved;
    } catch {
      /* ignore */
    }
    return "en";
  }

  function apply(lang, emit = false) {
    const next = VALID_LANGS.has(lang) ? lang : "en";
    document.documentElement.lang = next;
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      /* ignore */
    }
    for (const btn of buttons) {
      const code = btn.querySelector(".ls-lang-code");
      if (code) code.textContent = next.toUpperCase();
      btn.setAttribute(
        "aria-label",
        next === "en" ? "Chuyển sang tiếng Việt" : "Switch to English",
      );
      btn.setAttribute("aria-pressed", next === "vi" ? "true" : "false");
    }
    if (emit) {
      document.dispatchEvent(new CustomEvent("ls:lang-change", { detail: { lang: next } }));
    }
  }

  apply(detectLang(), false);

  for (const btn of buttons) {
    if (btn.dataset.lsLangBound) continue;
    btn.dataset.lsLangBound = "1";
    btn.addEventListener("click", () => {
      const cur = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
      apply(cur === "vi" ? "en" : "vi", true);
    });
  }

  return { apply };
}
