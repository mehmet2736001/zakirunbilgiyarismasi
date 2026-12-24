/**
 * ZAKIRUN CROSS-DOMAIN THEME & NAVIGATION SYNC ENGINE
 * Synchronizes Dark (Kozmik Leyl) / Light (Nur) theme mode and Accent color
 * seamlessly between zakirun.com (zakirun2) and ogren.zakirun.com.
 * Loaded synchronously in <head> for zero FOUC.
 */
(function () {
  var VALID_THEMES = { dark: true, light: true };
  var VALID_ACCENTS = { emerald: true, cyan: true, amber: true };
  var ALLOWED_MAIN_HOSTS = {
    'zakirun.com': true,
    'www.zakirun.com': true,
    'zakirun2.asliortabakan40.workers.dev': true
  };
  var DEFAULT_MAIN_ORIGIN = 'https://zakirun.com';

  function readCookie(name) {
    try {
      var parts = (document.cookie || '').split(';');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].trim().split('=');
        if (kv[0] === name && kv[1]) {
          return decodeURIComponent(kv.slice(1).join('='));
        }
      }
    } catch (e) {}
    return null;
  }

  function writeSharedCookie(name, value) {
    try {
      var host = (window.location.hostname || '').toLowerCase();
      var domainAttr =
        host === 'zakirun.com' || host.endsWith('.zakirun.com')
          ? '; domain=.zakirun.com'
          : '';
      var secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie =
        name +
        '=' +
        encodeURIComponent(value) +
        domainAttr +
        '; path=/; max-age=31536000; SameSite=Lax' +
        secureAttr;
    } catch (e) {}
  }

  function sanitizeMainOrigin(candidate) {
    if (!candidate) return null;
    try {
      var u = new URL(candidate);
      if (u.protocol === 'https:' && ALLOWED_MAIN_HOSTS[u.hostname.toLowerCase()]) {
        return u.origin;
      }
    } catch (e) {}
    return null;
  }

  function getMainOrigin() {
    try {
      var stored =
        sessionStorage.getItem('zakirun_main_origin') ||
        localStorage.getItem('zakirun_main_origin');
      var valid = sanitizeMainOrigin(stored);
      if (valid) return valid;
    } catch (e) {}
    return DEFAULT_MAIN_ORIGIN;
  }

  function saveMainOrigin(origin) {
    var valid = sanitizeMainOrigin(origin);
    if (!valid) return;
    try {
      sessionStorage.setItem('zakirun_main_origin', valid);
      localStorage.setItem('zakirun_main_origin', valid);
    } catch (e) {}
  }

  function resolveInitialState() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      params = null;
    }

    var urlTheme = params ? params.get('theme') : null;
    var urlAccent = params ? params.get('accent') : null;
    var urlFrom = params ? params.get('from') : null;

    if (urlFrom) {
      saveMainOrigin(urlFrom);
    } else if (document.referrer) {
      saveMainOrigin(document.referrer);
    }

    var theme = null;
    if (urlTheme && VALID_THEMES[urlTheme]) {
      theme = urlTheme;
    } else {
      var cookieTheme = readCookie('zakirun_theme');
      if (cookieTheme && VALID_THEMES[cookieTheme]) {
        theme = cookieTheme;
      } else {
        try {
          var lsTheme = localStorage.getItem('zakirun_theme');
          if (lsTheme && VALID_THEMES[lsTheme]) theme = lsTheme;
        } catch (e) {}
      }
    }
    if (!theme) theme = 'dark';

    var accent = null;
    if (urlAccent && VALID_ACCENTS[urlAccent]) {
      accent = urlAccent;
    } else {
      var cookieAccent = readCookie('zakirun_accent');
      if (cookieAccent && VALID_ACCENTS[cookieAccent]) {
        accent = cookieAccent;
      } else {
        try {
          var lsAccent = localStorage.getItem('zakirun_accent');
          if (lsAccent && VALID_ACCENTS[lsAccent]) accent = lsAccent;
        } catch (e) {}
      }
    }
    if (!accent) accent = 'emerald';

    // Strip sync params cleanly from the address bar
    if (params && (params.has('theme') || params.has('accent') || params.has('from'))) {
      try {
        params.delete('theme');
        params.delete('accent');
        params.delete('from');
        var nextQs = params.toString();
        var cleanUrl =
          window.location.pathname +
          (nextQs ? '?' + nextQs : '') +
          window.location.hash;
        window.history.replaceState({}, '', cleanUrl);
      } catch (e) {}
    }

    return { theme: theme, accent: accent };
  }

  var state = resolveInitialState();

  function applyTheme(theme, accent, persist) {
    var safeTheme = VALID_THEMES[theme] ? theme : 'dark';
    var safeAccent = VALID_ACCENTS[accent] ? accent : 'emerald';
    state.theme = safeTheme;
    state.accent = safeAccent;

    var root = document.documentElement;
    if (safeTheme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      root.setAttribute('data-theme', 'dark');
    }
    root.setAttribute('data-accent', safeAccent);

    if (persist) {
      try {
        localStorage.setItem('zakirun_theme', safeTheme);
        localStorage.setItem('zakirun_accent', safeAccent);
      } catch (e) {}
      writeSharedCookie('zakirun_theme', safeTheme);
      writeSharedCookie('zakirun_accent', safeAccent);
    }

    syncToggleButtons();
    syncMainSiteLinks();
  }

  function buildMainSiteHref(tab) {
    var base = getMainOrigin();
    var q =
      'theme=' +
      encodeURIComponent(state.theme) +
      '&accent=' +
      encodeURIComponent(state.accent);
    if (tab === 'tefekkur') {
      return base + '/tefekkur-tv?' + q;
    }
    if (tab === 'ezberle') {
      return base + '/?tab=ezberle&' + q;
    }
    return base + '/?' + q;
  }

  function syncMainSiteLinks() {
    try {
      var ret = document.getElementById('zakirun-main-return-link');
      if (ret) ret.setAttribute('href', buildMainSiteHref('oku'));

      var navLinks = document.querySelectorAll('[data-zakirun-nav]');
      for (var i = 0; i < navLinks.length; i++) {
        var el = navLinks[i];
        var targetTab = el.getAttribute('data-zakirun-nav');
        if (targetTab === 'oku' || targetTab === 'ezberle' || targetTab === 'tefekkur') {
          el.setAttribute('href', buildMainSiteHref(targetTab));
        }
      }
    } catch (e) {}
  }

  function createToggleIconHtml(isDark) {
    if (isDark) {
      return (
        '<svg class="zk-theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4"></circle>' +
        '<path d="M12 2v2"></path><path d="M12 20v2"></path>' +
        '<path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>' +
        '<path d="M2 12h2"></path><path d="M20 12h2"></path>' +
        '<path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>' +
        '</svg>'
      );
    }
    return (
      '<svg class="zk-theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>' +
      '</svg>'
    );
  }

  function syncToggleButtons() {
    var isDark = state.theme !== 'light';
    var btns = document.querySelectorAll('.zk-theme-toggle-btn');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      btn.innerHTML = createToggleIconHtml(isDark);
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute(
        'title',
        isDark ? 'Aydınlık Temaya Geç (Nûr)' : 'Karanlık Temaya Geç (Kozmik Leyl)'
      );
      btn.setAttribute(
        'aria-label',
        isDark ? 'Aydınlık Temaya Geç (Nûr)' : 'Karanlık Temaya Geç (Kozmik Leyl)'
      );
    }
  }

  function injectHeaderThemeToggle() {
    if (document.querySelector('.zk-theme-toggle-btn')) {
      syncToggleButtons();
      return;
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'zakirun-theme-toggle-btn';
    btn.className = 'zk-theme-toggle-btn';
    btn.addEventListener('click', function () {
      window.ZakirunTheme.toggleTheme();
    });

    // Prefer inserting right beside #sfxBtn if present
    var sfxBtn = document.getElementById('sfxBtn');
    if (sfxBtn && sfxBtn.parentElement) {
      sfxBtn.parentElement.insertBefore(btn, sfxBtn);
    } else {
      // Otherwise attach cleanly into the right-most container inside <header>
      var header = document.querySelector('header');
      if (header) {
        var inner = header.firstElementChild || header;
        var lastChild = inner.lastElementChild;
        if (lastChild && lastChild.tagName === 'DIV') {
          lastChild.appendChild(btn);
        } else {
          inner.appendChild(btn);
        }
      }
    }
    syncToggleButtons();
  }

  // Apply immediately in <head> before paint (zero FOUC)
  applyTheme(state.theme, state.accent, true);

  window.ZakirunTheme = {
    getTheme: function () {
      return state.theme;
    },
    setTheme: function (mode) {
      applyTheme(mode, state.accent, true);
    },
    toggleTheme: function () {
      applyTheme(state.theme === 'light' ? 'dark' : 'light', state.accent, true);
    },
    getAccent: function () {
      return state.accent;
    },
    setAccent: function (accent) {
      applyTheme(state.theme, accent, true);
    },
    getMainOrigin: getMainOrigin,
    buildMainSiteHref: buildMainSiteHref
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectHeaderThemeToggle();
    syncMainSiteLinks();
  });
})();
