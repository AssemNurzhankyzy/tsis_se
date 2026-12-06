# AGENTS.md — AI Collaboration & Engineering Guardrails

## 1. Project Scope & Architecture
- **Deliverable:** Static 4-page personal portfolio (`index.html`, `about.html`, `achievements.html`, `contact.html`, plus `404.html`) for **Assem Nurzhankyzy** (Information Systems, KBTU).
- **Stack:** Semantic HTML5, self-contained precompiled CSS (`assets/css/styles.css` — zero runtime CSS CDN), vanilla ES6 JavaScript (`assets/js/i18n.js`, `assets/js/main.js`), and 4 JSON translation files (`en.json`, `kz.json`, `ru.json`, `tr.json`).

## 2. Privacy & Content Rules (Strict)
- **Publicly Approved Only:** Full name (`Assem Nurzhankyzy`), KBTU Information Systems major, Berdikulov school (Uzynagash), completed/current KBTU course codes & titles with descriptions, IELTS 6.5 (CEFR B2), KBTU & Almaty Marathon volunteering, 2-year high school volleyball, personal interests (hiking, watching series, reading books), ML Engineer goal, and `ass_nurzhankyzy@kbtu.kz`.
- **Forbidden PII:** Never commit or publish Student ID (`[OMITTED_STUDENT_ID]`), home address, phone number, numeric grades/GPA, certificate serial numbers, or unconsented third-party portraits.
- **Image Hygiene:** Strip all EXIF/GPS metadata from JPEGs before adding to `assets/img/`.

## 3. Coding, Localization & Accessibility Standards
- **100% Key Parity:** Every key added to `assets/locales/en.json` must be added simultaneously to `kz.json`, `ru.json`, and `tr.json`.
- **Metadata & Alt Localization:** Localize `<title>` (`data-i18n-title`), `<meta name="description">` (`data-i18n-content`), form placeholders (`data-i18n-placeholder`), ARIA labels (`data-i18n-aria`), and informative image `alt` text (`data-i18n-alt`). Decorative icons use `alt=""`.
- **Safe DOM Updates:** Never use `innerHTML` with dynamic data; use `textContent` and `setAttribute` exclusively.
- **WCAG 2.1 AA:** Maintain `>= 4.5:1` contrast across `[data-theme="light"]` and `[data-theme="dark"]`, link form errors via `aria-describedby` + `aria-invalid`, and respect `@media (prefers-reduced-motion: reduce)`.
