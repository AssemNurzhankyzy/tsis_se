(function () {
  try {
    var savedTheme = localStorage.getItem("an_portfolio_theme");
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute("data-theme", savedTheme || (prefersDark ? "dark" : "light"));

    var savedLang = localStorage.getItem("an_portfolio_lang");
    if (savedLang && /^(en|kk|ru|tr)$/.test(savedLang)) {
      document.documentElement.lang = savedLang;
    }
  } catch (e) {}
})();
