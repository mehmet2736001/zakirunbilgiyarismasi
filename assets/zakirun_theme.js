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
  var OGREN_ORIGIN = 'https://ogren.zakirun.com';
  var EZBERLE_ORIGIN = 'https://ezberle.zakirun.com';
  var SSO_TOKEN_STORAGE_KEY = 'zakirun_fb_idtoken_v1';
  var SSO_TOKEN_MAX_AGE_MS = 50 * 60 * 1000;

  function isLocalDevHost() {
    var host = (window.location.hostname || '').toLowerCase();
    return host === '127.0.0.1' || host === 'localhost';
  }

  function isSameOriginMainSite() {
    var host = (window.location.hostname || '').toLowerCase();
    return !!ALLOWED_MAIN_HOSTS[host];
  }

  function syncSameOriginMainAuth() {
    if (!isSameOriginMainSite()) return;
    try {
      var hasMainAccounts = localStorage.getItem('zakirun_offline_accounts_v1');
      if (!hasMainAccounts) return;
      var isAuth = localStorage.getItem('zakirun_session_authenticated_v1') === 'true';
      if (!isAuth) {
        var rawHash = window.location.hash || '';
        if (rawHash.indexOf('zakirun_sso=') === -1) {
          localStorage.removeItem('zakirun_user');
          clearSsoToken();
        }
        return;
      }
      if (!localStorage.getItem('zakirun_user')) {
        var activeId = localStorage.getItem('zakirun_active_user_id_v1');
        var accounts = JSON.parse(hasMainAccounts);
        if (Array.isArray(accounts) && activeId && activeId !== 'usr_guest') {
          for (var i = 0; i < accounts.length; i++) {
            var acc = accounts[i];
            if (acc && acc.id === activeId && !acc.isGuest) {
              localStorage.setItem(
                'zakirun_user',
                JSON.stringify({
                  id: acc.id,
                  name: acc.displayName || acc.username || 'Kullanıcı',
                  email: acc.email || '',
                  avatar_url: acc.avatarUrl || '',
                  hifz_tier: 'Mutavassıt'
                })
              );
              break;
            }
          }
        }
      }
    } catch (e) {}
  }

  function saveSsoToken(token) {
    if (!token) return;
    try {
      sessionStorage.setItem(
        SSO_TOKEN_STORAGE_KEY,
        JSON.stringify({ token: token, savedAt: Date.now() })
      );
    } catch (e) {}
  }

  function getFreshSsoToken() {
    try {
      var raw = sessionStorage.getItem(SSO_TOKEN_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.token && Date.now() - Number(parsed.savedAt || 0) < SSO_TOKEN_MAX_AGE_MS) {
        return String(parsed.token);
      }
      sessionStorage.removeItem(SSO_TOKEN_STORAGE_KEY);
    } catch (e) {}
    return null;
  }

  function clearSsoToken() {
    try {
      sessionStorage.removeItem(SSO_TOKEN_STORAGE_KEY);
    } catch (e) {}
  }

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
    if (isSameOriginMainSite()) {
      if (tab === 'tefekkur') return '/tefekkur-tv';
      if (tab === 'ogren') return '/ogren';
      if (tab === 'ezberle') return '/ezberle';
      return '/';
    }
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
      return buildPortalHref('ezberle');
    }
    return base + '/?' + q;
  }

  function buildPortalHref(tab) {
    if (isSameOriginMainSite()) {
      if (tab === 'ogren') return '/ogren';
      if (tab === 'ezberle') return '/ezberle';
      if (tab === 'tefekkur') return '/tefekkur-tv';
      return '/';
    }

    if (tab === 'oku' || tab === 'tefekkur') {
      return buildMainSiteHref(tab);
    }

    if (isLocalDevHost()) {
      return tab === 'ogren' ? '/ogren' : '/ezberle';
    }

    var targetOrigin = tab === 'ogren' ? OGREN_ORIGIN : EZBERLE_ORIGIN;
    if ((window.location.origin || '').toLowerCase() === targetOrigin) {
      return '/';
    }

    var q =
      'theme=' +
      encodeURIComponent(state.theme) +
      '&accent=' +
      encodeURIComponent(state.accent) +
      '&from=' +
      encodeURIComponent(getMainOrigin());

    var ssoToken = getFreshSsoToken();
    var hash = ssoToken ? '#zakirun_sso=' + encodeURIComponent(ssoToken) : '';
    return targetOrigin + '/?' + q + hash;
  }

  function getLoginUrl(mode) {
    var safeMode = mode === 'register' ? 'register' : 'login';
    var returnTo = window.location.origin + window.location.pathname;
    if (isSameOriginMainSite()) {
      return (
        '/?auth=' +
        encodeURIComponent(safeMode) +
        '&return_to=' +
        encodeURIComponent(returnTo)
      );
    }
    var base = getMainOrigin();
    return (
      base +
      '/?auth=' +
      encodeURIComponent(safeMode) +
      '&return_to=' +
      encodeURIComponent(returnTo) +
      '&theme=' +
      encodeURIComponent(state.theme) +
      '&accent=' +
      encodeURIComponent(state.accent)
    );
  }

  function getLogoutUrl() {
    var returnPath = (window.__ZAKIRUN_BASE__ || '/');
    var returnTo = window.location.origin + returnPath;
    if (isSameOriginMainSite()) {
      return '/?auth=logout&return_to=' + encodeURIComponent(returnTo);
    }
    var base = getMainOrigin();
    return (
      base +
      '/?auth=logout&return_to=' +
      encodeURIComponent(returnTo) +
      '&theme=' +
      encodeURIComponent(state.theme) +
      '&accent=' +
      encodeURIComponent(state.accent)
    );
  }

  function getCurrentUser() {
    try {
      var raw = localStorage.getItem('zakirun_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function getActivePlayerName() {
    var u = getCurrentUser();
    return (u && u.name && String(u.name).trim()) || 'Siz (Yarışmacı)';
  }

  function dispatchAuthUpdated(user) {
    try {
      window.dispatchEvent(new CustomEvent('zakirun_auth_updated', { detail: user || null }));
    } catch (e) {}
  }

  function consumeIncomingSsoHash() {
    try {
      var rawHash = window.location.hash || '';
      if (!rawHash || rawHash.length < 2) return;
      var hashStr = rawHash.charAt(0) === '#' ? rawHash.slice(1) : rawHash;
      var hashParams = new URLSearchParams(hashStr);
      var hasSso =
        hashParams.has('zakirun_sso') ||
        hashParams.has('zakirun_sso_logout') ||
        hashParams.has('zakirun_sso_guest');
      if (!hasSso) return;

      var ssoToken = hashParams.get('zakirun_sso');
      var isLogout = hashParams.get('zakirun_sso_logout') === '1';
      var isGuest = hashParams.get('zakirun_sso_guest') === '1';

      // Immediately strip sensitive SSO token from URL hash
      hashParams.delete('zakirun_sso');
      hashParams.delete('zakirun_sso_logout');
      hashParams.delete('zakirun_sso_guest');
      var remainingHash = hashParams.toString();
      var cleanUrl =
        window.location.pathname +
        window.location.search +
        (remainingHash ? '#' + remainingHash : '');
      window.history.replaceState({}, '', cleanUrl);

      if (isLogout || isGuest) {
        localStorage.removeItem('zakirun_user');
        clearSsoToken();
        dispatchAuthUpdated(null);
        return;
      }

      if (ssoToken) {
        fetch('/api/auth/firebase-sso', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: ssoToken })
        })
          .then(function (res) {
            return res.ok ? res.json() : null;
          })
          .then(function (data) {
            if (data && data.success && data.user) {
              try {
                localStorage.setItem('zakirun_user', JSON.stringify(data.user));
              } catch (e) {}
              saveSsoToken(ssoToken);
              dispatchAuthUpdated(data.user);
            }
          })
          .catch(function () {});
      }
    } catch (e) {}
  }

  function syncMainSiteLinks() {
    try {
      var ret = document.getElementById('zakirun-main-return-link');
      if (ret) ret.setAttribute('href', buildMainSiteHref('oku'));

      var loginBtn = document.getElementById('btn-nav-login');
      if (loginBtn) loginBtn.setAttribute('href', getLoginUrl('login'));

      var portalAuthBtn = document.getElementById('portal-auth-btn');
      if (portalAuthBtn && !getCurrentUser()) {
        portalAuthBtn.setAttribute('href', getLoginUrl('login'));
      }

      var navLinks = document.querySelectorAll('[data-zakirun-nav]');
      for (var i = 0; i < navLinks.length; i++) {
        var el = navLinks[i];
        var targetTab = el.getAttribute('data-zakirun-nav');
        if (
          targetTab === 'ogren' ||
          targetTab === 'oku' ||
          targetTab === 'ezberle' ||
          targetTab === 'tefekkur'
        ) {
          el.setAttribute('href', buildPortalHref(targetTab));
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

  // Apply immediately in <head> before paint (zero FOUC) & consume SSO hash
  applyTheme(state.theme, state.accent, true);
  syncSameOriginMainAuth();
  consumeIncomingSsoHash();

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
    buildMainSiteHref: buildMainSiteHref,
    buildPortalHref: buildPortalHref,
    getLoginUrl: getLoginUrl,
    getLogoutUrl: getLogoutUrl,
    clearSsoToken: clearSsoToken,
    getCurrentUser: getCurrentUser,
    getActivePlayerName: getActivePlayerName
  };

  window.addEventListener('zakirun_auth_updated', function () {
    syncMainSiteLinks();
  });

  document.addEventListener('DOMContentLoaded', function () {
    injectHeaderThemeToggle();
    syncMainSiteLinks();
  });
})();
