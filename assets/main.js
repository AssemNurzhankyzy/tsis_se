(function () {
  if (typeof window.APP_I18N === "undefined") {
    console.error("i18n.js must load before main.js");
    return;
  }

  const TRANSLATIONS = window.APP_I18N;
  const STORAGE_LANG = "an_portfolio_lang";
  const STORAGE_THEME = "an_portfolio_theme";

  let currentLang = "en";

  function getTargetEmail() {
    const mailLink = document.getElementById("mailto-link");
    return mailLink ? mailLink.textContent.trim() : "ass_nurzhankyzy@kbtu.kz";
  }

  function applyLanguage(lang) {
    if (!TRANSLATIONS[lang]) lang = "en";
    currentLang = lang;
    document.documentElement.lang = lang;

    const dict = TRANSLATIONS[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-content]").forEach((metaEl) => {
      const key = metaEl.getAttribute("data-i18n-content");
      if (dict[key]) {
        metaEl.setAttribute("content", dict[key]);
      }
    });

    if (dict["meta.title"]) {
      document.title = dict["meta.title"];
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isSelected = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    const mailLink = document.getElementById("mailto-link");
    if (mailLink) {
      const targetEmail = getTargetEmail();
      const subj = encodeURIComponent((dict["mail.subject"] || "Portfolio Inquiry").trim());
      mailLink.href = `mailto:${targetEmail}?subject=${subj}`;
    }

    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch (_) {}
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? "dark" : "light");
    } catch (_) {}
  }

  function initPreferences() {
    let savedLang = "en";
    let savedTheme = "light";
    try {
      savedLang = localStorage.getItem(STORAGE_LANG) || "en";
      savedTheme =
        localStorage.getItem(STORAGE_THEME) ||
        (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    } catch (_) {}

    applyLanguage(savedLang);
    applyTheme(savedTheme);
  }

  function syncHeaderHeight() {
    const header = document.getElementById("site-header");
    if (header) {
      document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
    }
  }

  function initNavigation() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const menuIcon = document.getElementById("menu-icon");
    const navMenu = document.getElementById("nav-menu");

    function setMenuState(isOpen) {
      if (!menuBtn || !navMenu) return;
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      navMenu.classList.toggle("open", isOpen);
      if (window.innerWidth <= 860) {
        navMenu.setAttribute("aria-hidden", String(!isOpen));
      } else {
        navMenu.removeAttribute("aria-hidden");
      }
      if (menuIcon) {
        menuIcon.textContent = isOpen ? "✕" : "☰";
      }
    }

    if (menuBtn && navMenu) {
      setMenuState(false);

      menuBtn.addEventListener("click", () => {
        const expanded = menuBtn.getAttribute("aria-expanded") === "true";
        setMenuState(!expanded);
      });

      navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          setMenuState(false);
        });
      });
    }

    window.addEventListener("resize", () => {
      syncHeaderHeight();
      if (window.innerWidth > 860) {
        setMenuState(false);
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.getAttribute("data-lang"));
        syncHeaderHeight();
      });
    });

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

      const nameInput = document.getElementById("sender-name");
      const emailInput = document.getElementById("sender-email");
      const msgInput = document.getElementById("sender-message");

      const errName = document.getElementById("err-name");
      const errEmail = document.getElementById("err-email");
      const errMsg = document.getElementById("err-message");
      const status = document.getElementById("form-status");

      [nameInput, emailInput, msgInput].forEach((inp) => inp.removeAttribute("aria-invalid"));
      errName.textContent = "";
      errEmail.textContent = "";
      errMsg.textContent = "";
      status.textContent = "";

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      let firstInvalid = null;
      if (!nameVal) {
        errName.textContent = dict["err.name"];
        nameInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || nameInput;
      }
      if (!emailVal || !emailRegex.test(emailVal)) {
        errEmail.textContent = dict["err.email"];
        emailInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || emailInput;
      }
      if (!msgVal) {
        errMsg.textContent = dict["err.message"];
        msgInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || msgInput;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const targetEmail = getTargetEmail();
      const baseSubject = (dict["mail.subject"] || "Portfolio Inquiry").trim();
      const subject = encodeURIComponent(`${baseSubject} ${nameVal}`);
      const body = encodeURIComponent(
        `From: ${nameVal} (${emailVal})\n\n${msgVal}`
      );
      const mailtoUrl = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

      status.textContent =
        mailtoUrl.length > 1800
          ? `${dict["status.opening"]} (${dict["status.lengthWarn"]})`
          : dict["status.opening"];

      window.location.href = mailtoUrl;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreferences();
    syncHeaderHeight();
    initNavigation();
    initReveal();
    initContactForm();
  });
})();
