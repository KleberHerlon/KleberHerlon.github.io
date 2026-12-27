(function () {
  'use strict';

  var isEn = /^en/i.test(document.documentElement.lang || '');
  var i18n = isEn ? {
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    lightboxLabel: 'Enlarged dashboard preview',
    closeLightbox: 'Close preview',
    defaultCaption: 'Dashboard preview',
    openFull: 'Open full size ↗'
  } : {
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    lightboxLabel: 'Visualização ampliada do dashboard',
    closeLightbox: 'Fechar visualização',
    defaultCaption: 'Visualização do dashboard',
    openFull: 'Abrir em tamanho real ↗'
  };

  /* ---------- Menu mobile acessível ---------- */
  var nav = document.querySelector('.site-nav');
  var navBtn = document.querySelector('.nav-toggle');

  function closeNav() {
    if (!nav || !navBtn) return;
    nav.classList.remove('open');
    navBtn.setAttribute('aria-expanded', 'false');
    navBtn.setAttribute('aria-label', i18n.openMenu);
  }

  if (nav && navBtn) {
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navBtn.setAttribute('aria-label', open ? i18n.closeMenu : i18n.openMenu);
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

  /* ---------- Lightbox acessível para prints de dashboards e telas da SASYRA ---------- */
  var dashImgs = document.querySelectorAll('.dash-thumb img, .screen-shot img');
  if (dashImgs.length) {
    var modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', i18n.lightboxLabel);

    var inner = document.createElement('div');
    inner.className = 'lightbox-inner';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', i18n.closeLightbox);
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
    newTab.textContent = i18n.openFull;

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
      modalImg.alt = img.alt || i18n.defaultCaption;
      caption.textContent = img.alt || i18n.defaultCaption;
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
})();
