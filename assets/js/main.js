(function () {
  'use strict';

  /* ---------- Menu mobile acessível ---------- */
  var nav = document.querySelector('.site-nav');
  var navBtn = document.querySelector('.nav-toggle');

  function closeNav() {
    if (!nav || !navBtn) return;
    nav.classList.remove('open');
    navBtn.setAttribute('aria-expanded', 'false');
    navBtn.setAttribute('aria-label', 'Abrir menu');
  }

  if (nav && navBtn) {
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });

    Array.prototype.forEach.call(nav.querySelectorAll('.nav-menu a'), function (a) {
      a.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) closeNav();
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target)) closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 780) closeNav();
    });
  }

  /* ---------- Link ativo na navegação ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var secObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var active = navLinks.find(function (a) {
          return a.getAttribute('href') === '#' + entry.target.id;
        });
        if (active) active.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -52% 0px' });

    sections.forEach(function (sec) { secObserver.observe(sec); });
  }

  /* ---------- Fallback limpo do retrato ---------- */
  var portraitFrame = document.querySelector('.portrait-frame');
  var portraitImg = document.getElementById('portraitImg');

  if (portraitFrame && portraitImg) {
    var showPhoto = function () {
      if (portraitImg.naturalWidth > 0) {
        portraitFrame.classList.add('has-photo');
        portraitFrame.classList.remove('has-fallback');
      } else {
        portraitFrame.classList.add('has-fallback');
        portraitFrame.classList.remove('has-photo');
      }
    };

    var showFallback = function () {
      portraitFrame.classList.add('has-fallback');
      portraitFrame.classList.remove('has-photo');
    };

    portraitImg.addEventListener('load', showPhoto);
    portraitImg.addEventListener('error', showFallback);

    if (portraitImg.complete) {
      if (portraitImg.naturalWidth > 0) showPhoto();
      else showFallback();
    }
  }

  /* ---------- Lightbox acessível para prints de dashboards ---------- */
  var dashImgs = document.querySelectorAll('.dash-thumb img');
  if (dashImgs.length) {
    var modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Visualização ampliada do dashboard');

    var inner = document.createElement('div');
    inner.className = 'lightbox-inner';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', 'Fechar visualização');
    closeBtn.innerHTML = '&times;';

    var modalImg = document.createElement('img');
    modalImg.className = 'lightbox-img';
    modalImg.alt = '';

    var caption = document.createElement('div');
    caption.className = 'lightbox-caption';

    var actions = document.createElement('div');
    actions.className = 'lightbox-actions';

    var newTab = document.createElement('a');
    newTab.className = 'lightbox-link';
    newTab.target = '_blank';
    newTab.rel = 'noopener';
    newTab.textContent = 'Abrir em tamanho real ↗';

    actions.appendChild(newTab);
    inner.appendChild(closeBtn);
    inner.appendChild(modalImg);
    inner.appendChild(caption);
    inner.appendChild(actions);
    modal.appendChild(inner);
    document.body.appendChild(modal);

    var lastFocused = null;

    var closeLightbox = function () {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    var openLightbox = function (img) {
      lastFocused = document.activeElement;
      modalImg.src = img.src;
      modalImg.alt = img.alt || 'Print do dashboard';
      caption.textContent = img.alt || 'Visualização do dashboard';
      newTab.href = img.src;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };

    Array.prototype.forEach.call(dashImgs, function (img) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.addEventListener('click', function (e) {
        e.preventDefault();
        openLightbox(img);
      });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(img);
        }
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeLightbox();
    });
  }

  /* ---------- Estante de leituras (colapsável + filtros) ---------- */
  var booksToggle = document.getElementById('booksToggle');
  var booksPanel = document.getElementById('booksPanel');

  if (booksToggle && booksPanel) {
    booksToggle.addEventListener('click', function () {
      var willOpen = booksPanel.hasAttribute('hidden');
      if (willOpen) {
        booksPanel.removeAttribute('hidden');
      } else {
        booksPanel.setAttribute('hidden', '');
      }
      booksToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  }

  var filterBtns = document.querySelectorAll('.fbtn');
  var bookCards = document.querySelectorAll('.book');

  Array.prototype.forEach.call(filterBtns, function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-cat');
      Array.prototype.forEach.call(filterBtns, function (b) {
        var on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      Array.prototype.forEach.call(bookCards, function (card) {
        card.classList.toggle('hide', cat !== 'todas' && card.getAttribute('data-cat') !== cat);
      });
    });
  });

  /* ---------- Analytics de visitas (Supabase + #admin) ---------- */
  var CFG = window.KLEBER_VISITS || {};
  var cfgOk = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  var OWNER_KEY = 'kleber_vis_owner';
  var VID_KEY = 'kleber_vid';
  var SESSION_KEY = 'kleber_vis_sent';

  function isOwner() {
    try { return localStorage.getItem(OWNER_KEY) === '1'; } catch (e) { return false; }
  }

  function adminLiberado() {
    try {
      if (location.hash === '#admin') {
        localStorage.setItem(OWNER_KEY, '1');
        sessionStorage.setItem('kleber_vis_admin', '1');
        return true;
      }
      return sessionStorage.getItem('kleber_vis_admin') === '1' || localStorage.getItem(OWNER_KEY) === '1';
    } catch (e) {
      return location.hash === '#admin';
    }
  }

  function visitorId() {
    try {
      var v = localStorage.getItem(VID_KEY);
      if (!v) {
        v = (crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(VID_KEY, v);
      }
      return v;
    } catch (e) { return 'v-anon'; }
  }

  function originLabel() {
    try {
      var u = new URL(location.href);
      var src = u.searchParams.get('utm_source') || u.searchParams.get('source') ||
                u.searchParams.get('fbclid') || u.searchParams.get('igshid') ||
                u.searchParams.get('li_fat_id') || u.searchParams.get('gclid');
      if (src) return src;
    } catch (e) {}
    try {
      var r = document.referrer;
      if (r) {
        var h = new URL(r).hostname;
        if (h && h !== location.hostname) return h;
      }
    } catch (e) {}
    return 'direto';
  }

  function utmParam(name) {
    try { return new URL(location.href).searchParams.get(name) || ''; } catch (e) { return ''; }
  }

  function parseUA() {
    var ua = navigator.userAgent || '';
    var browser = 'Outro';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera/.test(ua)) browser = 'Opera';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Chrome\//.test(ua) && !/CriOS/.test(ua)) browser = 'Chrome';
    else if (/CriOS/.test(ua)) browser = 'Chrome iOS';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    else if (/linkedin|bot|crawler|spider|curl|wget|python|lighthouse/i.test(ua)) browser = 'Bot/Script';

    var os = 'Outro';
    if (/Windows NT/.test(ua)) os = 'Windows';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/Mac OS X|Macintosh/.test(ua)) os = 'macOS';
    else if (/Linux/.test(ua)) os = 'Linux';

    var device = 'Desktop';
    if (/Mobi|Android.*Mobile|iPhone|iPod/.test(ua)) device = 'Mobile';
    else if (/iPad|Android|Tablet/.test(ua)) device = 'Tablet';

    return { browser: browser, os: os, device: device };
  }

  function fetchGeo() {
    return new Promise(function (resolve) {
      if (typeof AbortController === 'undefined') { resolve({}); return; }
      var ctl = new AbortController();
      var t = setTimeout(function () { ctl.abort(); resolve({}); }, 4000);
      fetch('https://ipwho.is/', { signal: ctl.signal })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(t);
          if (!j || j.success === false) { resolve({}); return; }
          resolve({
            ip: j.ip || '',
            city: j.city || '',
            region: j.region || '',
            country: j.country || '',
            org: (j.connection && (j.connection.org || j.connection.isp)) || '',
            asn: (j.connection && j.connection.asn) ? String(j.connection.asn) : ''
          });
        })
        .catch(function () { clearTimeout(t); resolve({}); });
    });
  }

  function rest(path, opts) {
    opts = opts || {};
    var headers = Object.assign({
      'apikey': CFG.SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + CFG.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    }, opts.headers || {});
    return fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + path, Object.assign({}, opts, { headers: headers }));
  }

  function novoUuid() {
    try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  var sessaoId = null;
  var sessaoInicio = 0;

  function armazenarSessao(id) {
    sessaoId = id;
    sessaoInicio = Date.now();
  }

  function track() {
    if (!cfgOk) return;
    if (isOwner() || adminLiberado()) return;
    try { if (sessionStorage.getItem(SESSION_KEY) === '1') return; } catch (e) {}

    var ua = parseUA();
    var visId = novoUuid();
    var payload = {
      id: visId,
      visitor_id: visitorId(),
      path: location.pathname,
      referrer: document.referrer || '',
      origin_label: originLabel(),
      utm_source: utmParam('utm_source'),
      utm_medium: utmParam('utm_medium'),
      utm_campaign: utmParam('utm_campaign'),
      browser: ua.browser,
      os: ua.os,
      device: ua.device,
      language: navigator.language || '',
      timezone: (Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || '',
      screen: (window.innerWidth || '') + 'x' + (window.innerHeight || '')
    };

    fetchGeo().then(function (geo) {
      Object.assign(payload, geo);
      return rest('/rest/v1/visits', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(payload)
      });
    }).then(function (res) {
      if (!res || !res.ok) return;
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
      armazenarSessao(visId);
    }).catch(function () {});
  }

  function fecharSessao() {
    if (!sessaoId || !cfgOk) return;
    var seg = Math.round((Date.now() - sessaoInicio) / 1000);
    if (seg < 3) return;
    fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/visitas_close', {
      method: 'POST',
      keepalive: true,
      headers: {
        'apikey': CFG.SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + CFG.SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ p_id: sessaoId, p_seconds: seg })
    }).catch(function () {});
  }

  window.addEventListener('pagehide', fecharSessao);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') fecharSessao();
  });

  var badge = document.getElementById('visBadge');
  var booted = false;

  function fmtDt(ts) {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
      }).format(new Date(ts));
    } catch (e) { return new Date(ts).toLocaleString(); }
  }

  function fmtDur(ms) {
    if (ms == null || isNaN(ms)) return '—';
    var s = Math.round(ms / 1000);
    if (s < 60) return s + 's';
    var m = Math.floor(s / 60);
    return m + 'm' + (s % 60 ? (s % 60) + 's' : '');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function topCount(rows, keyFn, n) {
    var m = {};
    rows.forEach(function (r) {
      var k = keyFn(r);
      if (!k) return;
      m[k] = (m[k] || 0) + 1;
    });
    return Object.keys(m).map(function (k) { return { k: k, n: m[k] }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, n || 6);
  }

  function renderChips(el, items) {
    if (!el) return;
    el.innerHTML = items.length
      ? items.map(function (i) { return '<span class="vis-chip">' + esc(i.k) + ' <b>' + i.n + '</b></span>'; }).join('')
      : '<span class="vis-chip">— sem dados —</span>';
  }

  function localDe(r) {
    var partes = [];
    if (r.city) partes.push(r.city);
    if (r.region && r.region !== r.city) partes.push(r.region);
    if (r.country) partes.push(r.country);
    return partes.join(', ') || '—';
  }

  function carregarDados() {
    var status = document.getElementById('visStatus');
    var boxData = document.getElementById('visData');
    var boxSetup = document.getElementById('visSetup');
    if (!status || !boxData || !boxSetup) return;

    try {
      var raw = localStorage.getItem('kleber_vis_v1');
      var localEl = document.getElementById('visLocal');
      if (localEl) localEl.textContent = raw ? (JSON.parse(raw).n || 0) : 0;
    } catch (e) {}

    if (!cfgOk) {
      boxSetup.hidden = false;
      boxData.hidden = true;
      status.textContent = 'backend não configurado';
      return;
    }

    boxSetup.hidden = true;
    status.textContent = 'carregando…';

    rest('/rest/v1/rpc/visitas_admin_get', {
      method: 'POST',
      body: JSON.stringify({ p_key: CFG.ADMIN_KEY || '', p_limit: 300 })
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (rows) {
      rows = rows || [];
      var hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      var uniques = {};
      var durSum = 0;
      var durN = 0;
      rows.forEach(function (r) {
        uniques[r.visitor_id] = 1;
        if (r.duration_ms != null) { durSum += r.duration_ms; durN++; }
      });

      document.getElementById('kTotal').textContent = rows.length;
      document.getElementById('kUniq').textContent = Object.keys(uniques).length;
      document.getElementById('kToday').textContent = rows.filter(function (r) {
        return new Date(r.ts) >= hoje;
      }).length;
      document.getElementById('kAvg').textContent = durN ? fmtDur(durSum / durN) : '—';

      renderChips(document.getElementById('visOrgs'), topCount(rows, function (r) { return r.org; }, 8));
      renderChips(document.getElementById('visLocs'), topCount(rows, function (r) {
        return [r.city, r.country].filter(Boolean).join(', ');
      }, 8));
      renderChips(document.getElementById('visRefs'), topCount(rows, function (r) { return r.origin_label; }, 8));

      document.getElementById('visRows').innerHTML = rows.slice(0, 150).map(function (r) {
        var disp = [r.browser, r.os, r.device].filter(Boolean).join(' · ') || '—';
        return '<tr>' +
          '<td>' + esc(fmtDt(r.ts)) + '</td>' +
          '<td>' + esc(localDe(r)) + '</td>' +
          '<td' + (r.org ? '' : ' class="mut"') + '>' + esc(r.org || '—') + '</td>' +
          '<td>' + esc(r.origin_label || '—') + '</td>' +
          '<td class="mut">' + esc(disp) + '</td>' +
          '<td>' + esc(fmtDur(r.duration_ms)) + '</td>' +
          '</tr>';
      }).join('');

      boxData.hidden = false;
      status.textContent = rows.length + ' registro(s) · ' + fmtDt(Date.now());
    }).catch(function (err) {
      var msg = (err && err.message) || 'fetch';
      status.textContent = 'erro: ' + msg;
      boxData.hidden = true;
    });
  }

  function bootAdmin() {
    if (booted || !badge) return;
    booted = true;
    badge.removeAttribute('hidden');
    carregarDados();

    var toggle = document.getElementById('visToggle');
    var body = document.getElementById('visBody');
    var refresh = document.getElementById('visRefresh');

    if (toggle && body) {
      toggle.addEventListener('click', function () {
        var open = body.hasAttribute('hidden');
        if (open) {
          body.removeAttribute('hidden');
          toggle.setAttribute('aria-expanded', 'true');
          carregarDados();
        } else {
          body.setAttribute('hidden', '');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !body.hasAttribute('hidden')) {
          body.setAttribute('hidden', '');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    if (refresh) refresh.addEventListener('click', carregarDados);
  }

  if (adminLiberado()) bootAdmin();
  else window.addEventListener('hashchange', function () { if (adminLiberado()) bootAdmin(); });

  track();
})();
