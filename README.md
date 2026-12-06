# Personal Portfolio Website — Assem Nurzhankyzy

Teacher-Supervised Individual Study #01 — Software Engineering (KBTU).

## Overview
A responsive, accessible (WCAG 2.1 AA), multilingual personal website built with semantic HTML5, self-contained production CSS, and vanilla ES6 JavaScript.

### Supported Languages (249-Key Parity)
- **Kazakh (`kz` / `kk`)**
- **Russian (`ru`)**
- **English (`en`)**
- **Turkish (`tr`)** *(Bonus 4th locale)*

## Repository & Directory Structure
- `index.html` — Hero portrait at KBTU, ML Engineering career focus, and core pillars
- `about.html` — KBTU Information Systems, Berdikulov school (Uzynagash), core technical course descriptions, completed/current KBTU subjects (grades omitted), extracurriculars, and photo gallery
- `achievements.html` — Skills & academic projects, KBTU & Almaty Marathon volunteering (with event photo), IELTS 6.5 (CEFR B2), and STEM certificates
- `contact.html` — Public academic contact (`ass_nurzhankyzy@kbtu.kz`), dedicated Privacy Statement, clipboard copy, and validated `mailto:` form
- `404.html` — Custom static fallback page
- `AGENTS.md` — AI collaboration rules, privacy guardrails, and accessibility standards
- `assets/css/styles.css` — Self-contained production stylesheet (zero runtime CSS CDN), Light/Dark theme tokens, error contrast tokens, and reduced-motion rules
- `assets/js/i18n.js` — Client-side JSON localization engine with zero-flash `i18n-loading` guard and English fallback
- `assets/js/main.js` — Theme switcher, mobile drawer controller, progressive scroll reveal, clipboard fallback, and accessible form validation
- `assets/locales/*.json` — Normalized translation dictionaries (`en.json`, `kz.json`, `ru.json`, `tr.json`)
- `assets/img/*` — EXIF-stripped personal photos and original vector SVGs

## Licenses & Third-Party Credits
- **Utility CSS Architecture & Conventions:** Inspired by Tailwind CSS (**MIT License**)
- **Typography (`Inter` & `Plus Jakarta Sans`):** Google Fonts (**SIL Open Font License 1.1**)
- **Theme Toggle Icons (Sun & Moon):** Adapted from Feather Icons (**MIT License**)
- **Original Badges (`cert-badge.svg`) & Personal Photographs:** Created and owned by Assem Nurzhankyzy (all 19 JPEGs are EXIF-stripped).
- **KBTU Logo (`kbtu-logo.png`):** Official emblem of Kazakh-British Technical University (KBTU), used solely for academic identification on the student portfolio.

## Local Preview
```bash
python3 -m http.server 8080
```
Open `http://localhost:8080/index.html`.
