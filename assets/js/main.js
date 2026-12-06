(function () {
  "use strict";

  const THEME_KEY = "portfolio_theme";
  const ACCENT_KEY = "portfolio_accent";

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
        window.dispatchEvent(new CustomEvent("portfolio:themechange"));
      });
    });
  }

  function initAccentTheme() {
    const dots = document.querySelectorAll(".accent-dot");
    if (!dots.length) return;

    function applyAccent(val) {
      const accent = ["indigo", "glacier", "theatre"].includes(val) ? val : "indigo";
      if (accent === "indigo") {
        document.documentElement.removeAttribute("data-accent");
      } else {
        document.documentElement.setAttribute("data-accent", accent);
      }
      dots.forEach((d) => {
        d.setAttribute("aria-pressed", d.getAttribute("data-accent-val") === accent ? "true" : "false");
      });
      try {
        localStorage.setItem(ACCENT_KEY, accent);
      } catch (e) {}
      window.dispatchEvent(new CustomEvent("portfolio:themechange"));
    }

    let saved = "indigo";
    try {
      saved = localStorage.getItem(ACCENT_KEY) || "indigo";
    } catch (e) {}
    applyAccent(saved);

    dots.forEach((dot) => {
      dot.addEventListener("click", () => applyAccent(dot.getAttribute("data-accent-val")));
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
      link.addEventListener("click", closeMenu);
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
    const waves = document.querySelectorAll(".wave-divider");

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      waves.forEach((w) => w.classList.add("is-drawn"));
      return;
    }

    if (items.length) {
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

    if (waves.length) {
      const waveObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-drawn");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      waves.forEach((w) => waveObs.observe(w));
    }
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
        if (elapsed < 1) requestAnimationFrame(step);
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
    const lbRef = document.getElementById("lightbox-reflection");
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
      const refKey = card.getAttribute("data-reflection-key");
      if (img && lbImg) {
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.getAttribute("alt") || "";
      }
      if (lbCap) {
        lbCap.textContent = capEl ? capEl.textContent : "";
      }
      if (lbRef) {
        lbRef.textContent =
          refKey && window.PortfolioI18n ? window.PortfolioI18n.t(refKey) : "";
      }
    }

    function openLightbox(card, triggerEl) {
      visibleCards = getVisibleCards();
      let idx = visibleCards.indexOf(card);
      if (idx < 0) {
        visibleCards = cards;
        idx = cards.indexOf(card);
      }
      lastTrigger = triggerEl || card;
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
      card.addEventListener("click", () => openLightbox(card, card));
    });

    // Skyline peak triggers
    document.querySelectorAll("[data-skyline-img]").forEach((peakBtn) => {
      peakBtn.addEventListener("click", () => {
        const targetSrc = peakBtn.getAttribute("data-skyline-img");
        const matched = cards.find((c) => {
          const im = c.querySelector("img");
          return im && im.getAttribute("src") === targetSrc;
        });
        if (matched) openLightbox(matched, peakBtn);
      });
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

  function initCommandPalette() {
    const backdrop = document.getElementById("cmd-palette");
    const input = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    const emptyMsg = document.getElementById("cmd-empty");
    const closeBtn = document.getElementById("cmd-close");
    const openBtns = document.querySelectorAll("[data-cmd-open]");
    if (!backdrop || !input || !list) return;

    const items = Array.from(list.querySelectorAll(".cmd-item"));
    let lastFocus = null;

    function openPalette() {
      lastFocus = document.activeElement;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      input.value = "";
      filterItems("");
      setTimeout(() => input.focus(), 20);
    }

    function closePalette() {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    function filterItems(query) {
      const q = query.trim().toLowerCase();
      let visibleCount = 0;
      items.forEach((btn) => {
        const match = !q || btn.textContent.toLowerCase().includes(q);
        btn.classList.toggle("hidden", !match);
        if (match) visibleCount++;
      });
      if (emptyMsg) emptyMsg.classList.toggle("hidden", visibleCount > 0);
    }

    openBtns.forEach((b) => b.addEventListener("click", openPalette));
    if (closeBtn) closeBtn.addEventListener("click", closePalette);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closePalette();
    });

    input.addEventListener("input", () => filterItems(input.value));

    items.forEach((btn) => {
      btn.addEventListener("click", () => {
        const href = btn.getAttribute("data-href");
        closePalette();
        if (href) window.location.href = href;
      });
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.classList.contains("is-open")) closePalette();
        else openPalette();
      } else if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closePalette();
      }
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


  function initGreetingPill() {
    const splash = document.getElementById("welcome-splash");
    const wordEl = document.getElementById("splash-word");
    if (!splash || !wordEl) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const words = ["Сәлем!", "Привет!", "Hello!", "Merhaba!"];
    let i = 0;

    requestAnimationFrame(() => {
      splash.classList.add("is-active");
    });

    const cycler = setInterval(() => {
      i = (i + 1) % words.length;
      wordEl.textContent = words[i];
    }, 850);

    setTimeout(() => {
      clearInterval(cycler);
      splash.classList.remove("is-active");
      splash.classList.add("is-leaving");
      setTimeout(() => {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }, 650);
    }, 3600);
  }

  function initCardSpotlightAndTilt() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    document.querySelectorAll("article.surface-card, .life-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    const heroCard = document.querySelector(".hero-card");
    if (heroCard) {
      heroCard.addEventListener("mousemove", (e) => {
        const rect = heroCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        heroCard.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      heroCard.addEventListener("mouseleave", () => {
        heroCard.style.transform = "";
      });
    }
  }


  function initFlipCards() {
    document.querySelectorAll(".flip-card").forEach((card) => {
      function toggle() {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", flipped ? "true" : "false");
      }
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function initMagneticAndRippleButtons() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buttons = document.querySelectorAll(".btn-primary, .btn-secondary");
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      if (!prefersReduced) {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.16;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      }

      btn.addEventListener("click", (e) => {
        if (prefersReduced) return;
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  function initParallaxLayers() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.innerWidth < 768) return;

    const layers = Array.from(document.querySelectorAll(".parallax-layer"));
    const galCards = Array.from(document.querySelectorAll(".gallery-card"));
    if (!layers.length && !galCards.length) return;

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const vh = window.innerHeight || 800;
        layers.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const offset = (rect.top - vh / 2) * (parseFloat(el.getAttribute("data-parallax-speed")) || 0.05);
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
        galCards.forEach((card, idx) => {
          if (card.classList.contains("is-hidden")) return;
          const rect = card.getBoundingClientRect();
          const colSpeed = (idx % 3 === 1) ? -0.025 : 0.018;
          const offset = Math.max(-14, Math.min(14, (rect.top - vh / 2) * colSpeed));
          card.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initFlipCards();
    initMagneticAndRippleButtons();
    initParallaxLayers();
    initGreetingPill();
    initCardSpotlightAndTilt();
    initAccentTheme();
    initMobileMenu();
    initScrollProgressAndTop();
    initRevealObserver();
    initStatCounters();
    initCourseFilters();
    initGalleryAndLightbox();
    initCommandPalette();
    initCopyEmail();
    initContactForm();
  });
})();
