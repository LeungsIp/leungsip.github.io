/* Frutiger Aero theme — small, dependency-free interactions */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.getElementById('nav-toggle');
  if (header && toggle) {
    var closeMenu = function () {
      header.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '開啟選單');
    };
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
    });
    header.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('is-open') && !header.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------- Home: fade in the wash as you scroll past the hero ---------- */
  if (document.body.classList.contains('is-home')) {
    var hero = document.querySelector('.hero');
    var ticking = false;
    var updateWash = function () {
      var h = hero ? hero.offsetHeight : window.innerHeight;
      var v = Math.min(1, Math.max(0, window.scrollY / (h * 0.75)));
      root.style.setProperty('--wash', v.toFixed(3));
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateWash); }
    }, { passive: true });
    updateWash();
  }

  /* ---------- Category filters (Blog & Portfolio) ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (bar) {
    var group = bar.getAttribute('data-filter-group');
    var grid = document.querySelector('[data-filter-target="' + group + '"]');
    if (!grid) return;
    var chips = bar.querySelectorAll('.chip');
    var cards = grid.children;
    var empty = grid.nextElementSibling && grid.nextElementSibling.classList.contains('empty-state') ? grid.nextElementSibling : null;

    var matches = function (card, key) {
      if (key === 'all') return true;
      if (card.hasAttribute('data-categories')) {
        return card.getAttribute('data-categories').split('|').indexOf(key) !== -1;
      }
      return card.getAttribute('data-category') === key;
    };

    var apply = function (key, updateHash) {
      var found = false;
      chips.forEach(function (c) {
        var on = c.getAttribute('data-filter') === key;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
        if (on) found = true;
      });
      if (!found) return apply('all', updateHash);

      var visible = 0;
      Array.prototype.forEach.call(cards, function (card) {
        var show = matches(card, key);
        card.hidden = !show;
        if (show) {
          visible++;
          card.classList.add('is-visible');
          if (!reduceMotion && card.animate) {
            card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
              { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
          }
        }
      });
      if (empty) empty.hidden = visible !== 0;
      if (updateHash) {
        history.replaceState(null, '', key === 'all' ? location.pathname : '#' + encodeURIComponent(key));
      }
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { apply(chip.getAttribute('data-filter'), true); });
    });

    var initial = decodeURIComponent(location.hash.slice(1));
    if (initial) apply(initial, false);
    window.addEventListener('hashchange', function () {
      var next = decodeURIComponent(location.hash.slice(1));
      apply(next || 'all', false);
    });
  });

  /* ---------- Reveal cards below the fold ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('.post-card, .project-card, .about').forEach(function (el, i) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('reveal');
        el.style.transitionDelay = (i % 3) * 70 + 'ms';
        io.observe(el);
      }
    });
  }
})();
