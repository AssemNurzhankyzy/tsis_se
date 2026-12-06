(function () {
  "use strict";

  const STORAGE_KEY = "portfolio_lang";
  const SUPPORTED_LANGS = ["kz", "ru", "en", "tr"];
  const DEFAULT_LANG = "en";
  const HTML_LANG_MAP = {
    kz: "kk",
    ru: "ru",
    en: "en",
    tr: "tr"
  };

  const localeCache = {};
  let currentDict = {};
  let fallbackCache = {};

  function resolveInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) {
        return saved;
      }
    } catch (e) {}
    return DEFAULT_LANG;
  }

  async function fetchLocale(lang) {
    if (localeCache[lang]) {
      return localeCache[lang];
    }
    const response = await fetch(`assets/locales/${lang}.json`, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Failed to load locale: ${lang}`);
    }
    const data = await response.json();
    localeCache[lang] = data;
    return data;
  }

  function applyTranslations(dict, fallbackDict) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        el.setAttribute("aria-label", val);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        el.setAttribute("placeholder", val);
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        el.setAttribute("alt", val);
      }
    });

    /* Fix 3.2: Localize <title> and <meta name="description"> */
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        document.title = val;
      }
    });

    document.querySelectorAll("meta[data-i18n-content]").forEach((el) => {
      const key = el.getAttribute("data-i18n-content");
      const val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
      if (typeof val === "string") {
        el.setAttribute("content", val);
      }
    });
  }

  function updateLanguageButtons(activeLang) {
    document.querySelectorAll(".lang-btn, .lang-btn-compact").forEach((btn) => {
      const isMatch = btn.getAttribute("data-lang") === activeLang;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  }

  function finishLoading() {
    document.documentElement.classList.remove("i18n-loading");
  }

  /* Fix 3.3: Safety timeout so page never stays hidden even if fetch fails/stalls */
  setTimeout(finishLoading, 1500);

  async function setLanguage(lang) {
    const targetLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    try {
      const fallbackDict = await fetchLocale(DEFAULT_LANG);
      fallbackCache = fallbackDict;
      const dict = targetLang === DEFAULT_LANG ? fallbackDict : await fetchLocale(targetLang);
      currentDict = dict;
      applyTranslations(dict, fallbackDict);
      document.documentElement.setAttribute("lang", HTML_LANG_MAP[targetLang] || targetLang);
      updateLanguageButtons(targetLang);

      /* Fix 3.7: Clear stale form validation messages on language switch */
      ["err-name", "err-email", "err-message", "form-feedback", "copy-status"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = "";
      });
      ["sender-name", "sender-email", "sender-message"].forEach((id) => {
        const input = document.getElementById(id);
        if (input) input.removeAttribute("aria-invalid");
      });

      try {
        localStorage.setItem(STORAGE_KEY, targetLang);
      } catch (e) {}
    } catch (err) {
      console.error("i18n error:", err);
    } finally {
      finishLoading();
    }
  }

  /* Fix 3.11: Fallback to English dictionary in t() */
  window.PortfolioI18n = {
    setLanguage,
    t: function (key) {
      if (currentDict[key] !== undefined) return currentDict[key];
      if (fallbackCache[key] !== undefined) return fallbackCache[key];
      return key;
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const initialLang = resolveInitialLang();
    setLanguage(initialLang);

    document.querySelectorAll(".lang-btn, .lang-btn-compact").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-lang");
        setLanguage(chosen);
      });
    });
  });
})();
