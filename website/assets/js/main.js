(function () {
  "use strict";

  const THEME_KEY = "portfolio_theme";

  function initTheme() {
    const toggleBtns = [
      document.getElementById("theme-toggle"),
      document.getElementById("theme-toggle-mobile")
    ].filter(Boolean);

    toggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
      });
    });
  }

  function initMobileMenu() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const menuDrawer = document.getElementById("mobile-menu");
    if (!menuBtn || !menuDrawer) return;

    function updateMenuLabel(isOpen) {
      if (!window.PortfolioI18n) return;
      const key = isOpen ? "nav.ariaMenuClose" : "nav.ariaMenu";
      menuBtn.setAttribute("aria-label", window.PortfolioI18n.t(key));
    }

    function closeMenu() {
      menuDrawer.classList.add("hidden");
      menuBtn.setAttribute("aria-expanded", "false");
      updateMenuLabel(false);
    }

    menuBtn.addEventListener("click", () => {
      const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
      const nextOpen = !isExpanded;
      menuBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      menuDrawer.classList.toggle("hidden");
      updateMenuLabel(nextOpen);
    });

    menuDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  function initScrollProgressAndTop() {
    const bar = document.getElementById("scroll-progress");
    const topBtn = document.getElementById("back-to-top");
    if (!bar && !topBtn) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function updateOnScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        bar.style.width = `${pct}%`;
      }
      if (topBtn) {
        topBtn.classList.toggle("is-visible", scrollTop > 320);
      }
    }

    window.addEventListener("scroll", updateOnScroll, { passive: true });
    updateOnScroll();

    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }
  }

  function initRevealObserver() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("js-reveal-ready");

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initStatCounters() {
    const counters = document.querySelectorAll("[data-count-target]");
    if (!counters.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) return;

    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute("data-count-target"), 10);
      if (isNaN(target)) return;
      const suffix = el.getAttribute("data-count-suffix") || "";
      const duration = 900;
      const start = performance.now();

      function step(now) {
        const elapsed = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString("en-US") + suffix;
        if (elapsed < 1) {
          requestAnimationFrame(step);
        }
      }
      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => obs.observe(c));
  }

  function initCourseFilters() {
    const filterBar = document.getElementById("course-filters");
    const semesterCards = document.querySelectorAll("[data-semester-status]");
    if (!filterBar || !semesterCards.length) return;

    const buttons = filterBar.querySelectorAll(".filter-pill");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        semesterCards.forEach((card) => {
          const status = card.getAttribute("data-semester-status");
          const show = filter === "all" || status === filter;
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  function initGalleryAndLightbox() {
    const filterBar = document.getElementById("gallery-filters");
    const cards = Array.from(document.querySelectorAll(".gallery-card"));
    const lightbox = document.getElementById("gallery-lightbox");
    if (!cards.length) return;

    if (filterBar) {
      const buttons = filterBar.querySelectorAll(".filter-pill");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.getAttribute("data-gallery-filter");
          buttons.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
          cards.forEach((card) => {
            const cardCat = card.getAttribute("data-category");
            card.classList.toggle("is-hidden", cat !== "all" && cardCat !== cat);
          });
        });
      });
    }

    if (!lightbox) return;
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
    const lbClose = document.getElementById("lightbox-close");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");
    let visibleCards = cards;
    let activeIndex = 0;
    let lastTrigger = null;

    function getVisibleCards() {
      return cards.filter((c) => !c.classList.contains("is-hidden"));
    }

    function renderSlide(idx) {
      if (!visibleCards.length) return;
      activeIndex = (idx + visibleCards.length) % visibleCards.length;
      const card = visibleCards[activeIndex];
      const img = card.querySelector("img");
      const capEl = card.querySelector("[data-gallery-caption]");
      if (img && lbImg) {
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.getAttribute("alt") || "";
      }
      if (lbCap) {
        lbCap.textContent = capEl ? capEl.textContent : "";
      }
    }

    function openLightbox(card) {
      visibleCards = getVisibleCards();
      const idx = visibleCards.indexOf(card);
      lastTrigger = card;
      renderSlide(idx >= 0 ? idx : 0);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      if (lastTrigger) lastTrigger.focus();
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => openLightbox(card));
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => renderSlide(activeIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => renderSlide(activeIndex + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderSlide(activeIndex - 1);
      else if (e.key === "ArrowRight") renderSlide(activeIndex + 1);
    });
  }

  function fallbackCopyText(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    const emailEl = document.getElementById("public-email");
    const statusEl = document.getElementById("copy-status");
    if (!copyBtn || !emailEl || !statusEl) return;

    copyBtn.addEventListener("click", async () => {
      const emailText = emailEl.textContent.trim();
      const copiedLabel = window.PortfolioI18n
        ? window.PortfolioI18n.t("contact.copiedMsg")
        : "Email copied to clipboard.";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(emailText);
          statusEl.textContent = copiedLabel;
        } else if (fallbackCopyText(emailText)) {
          statusEl.textContent = copiedLabel;
        } else {
          statusEl.textContent = emailText;
        }
      } catch (e) {
        statusEl.textContent = fallbackCopyText(emailText) ? copiedLabel : emailText;
      }
    });
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const nameInput = document.getElementById("sender-name");
    const emailInput = document.getElementById("sender-email");
    const msgInput = document.getElementById("sender-message");

    const errName = document.getElementById("err-name");
    const errEmail = document.getElementById("err-email");
    const errMsg = document.getElementById("err-message");
    const feedback = document.getElementById("form-feedback");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errName.textContent = "";
      errEmail.textContent = "";
      errMsg.textContent = "";
      feedback.textContent = "";
      [nameInput, emailInput, msgInput].forEach((el) => el.removeAttribute("aria-invalid"));

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();

      let firstInvalid = null;

      if (nameVal.length < 2) {
        errName.textContent = window.PortfolioI18n
          ? window.PortfolioI18n.t("contact.errName")
          : "Please enter at least 2 characters.";
        nameInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || nameInput;
      }

      if (!emailPattern.test(emailVal)) {
        errEmail.textContent = window.PortfolioI18n
          ? window.PortfolioI18n.t("contact.errEmail")
          : "Please enter a valid email address.";
        emailInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || emailInput;
      }

      if (msgVal.length < 10) {
        errMsg.textContent = window.PortfolioI18n
          ? window.PortfolioI18n.t("contact.errMessage")
          : "Please enter at least 10 characters.";
        msgInput.setAttribute("aria-invalid", "true");
        firstInvalid = firstInvalid || msgInput;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const subjectPrefix = window.PortfolioI18n
        ? window.PortfolioI18n.t("contact.mailSubjectPrefix")
        : "Portfolio Inquiry from";
      const fromPrefix = window.PortfolioI18n
        ? window.PortfolioI18n.t("contact.mailFromPrefix")
        : "From:";

      const subject = encodeURIComponent(`${subjectPrefix} ${nameVal}`);
      const body = encodeURIComponent(`${fromPrefix} ${nameVal} (${emailVal})\n\n${msgVal}`);
      feedback.textContent = window.PortfolioI18n
        ? window.PortfolioI18n.t("contact.readyMsg")
        : "Opening your email client...";

      window.location.href = `mailto:ass_nurzhankyzy@kbtu.kz?subject=${subject}&body=${body}`;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initScrollProgressAndTop();
    initRevealObserver();
    initStatCounters();
    initCourseFilters();
    initGalleryAndLightbox();
    initCopyEmail();
    initContactForm();
  });
})();
