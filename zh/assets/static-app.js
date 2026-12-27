
(function () {
  'use strict';
  document.documentElement.classList.add('static-ready', 'js-enabled', 'hsb-js');

  function closeDrawer() {
    var drawer = document.getElementById('opta-nav-drawer');
    if (!drawer) return;
    if (typeof drawer.close === 'function' && drawer.open) {
      try { drawer.close(); } catch (e) { drawer.removeAttribute('open'); }
    } else {
      drawer.removeAttribute('open');
    }
  }

  function openDrawer() {
    var drawer = document.getElementById('opta-nav-drawer');
    if (!drawer) return;
    if (typeof drawer.showModal === 'function') {
      if (!drawer.open) drawer.showModal();
    } else {
      drawer.setAttribute('open', '');
    }
  }

  function initTimezoneLabel() {
    var offsetMinutes = -new Date().getTimezoneOffset();
    var sign = offsetMinutes >= 0 ? '+' : '-';
    var absolute = Math.abs(offsetMinutes);
    var hours = Math.floor(absolute / 60);
    var minutes = absolute % 60;
    var label = 'GMT ' + sign + hours + (minutes ? ':' + String(minutes).padStart(2, '0') : '');
    document.querySelectorAll('[data-hn12-timezone]').forEach(function (node) {
      node.textContent = label;
    });
  }

  function initLocalMatchTimes() {
    document.querySelectorAll('time.op-match-datetime[datetime]').forEach(function (time) {
      var date = new Date(time.getAttribute('datetime'));
      if (isNaN(date.getTime())) return;
      var day = String(date.getDate()).padStart(2, '0');
      var month = String(date.getMonth() + 1).padStart(2, '0');
      var hours = String(date.getHours()).padStart(2, '0');
      var minutes = String(date.getMinutes()).padStart(2, '0');
      var dateText = day + '/' + month;
      var timeText = hours + ':' + minutes;
      var dateSpan = time.querySelector('[data-match-date]');
      var timeSpan = time.querySelector('[data-match-time]');
      if (dateSpan) dateSpan.textContent = dateText;
      if (timeSpan) timeSpan.textContent = timeText;
      if (!dateSpan && !timeSpan) time.textContent = dateText + ' ' + timeText;
    });
  }

  function initHomeCarousel() {
    var carousel = document.querySelector('[data-home-spotlights]');
    if (!carousel) return;
    var track = carousel.querySelector('[data-home-spotlight-track]');
    var controls = carousel.querySelector('[data-home-spotlight-controls]');
    var position = carousel.querySelector('[data-home-spotlight-position]');
    if (!track || !controls) return;
    var slides = Array.prototype.slice.call(track.querySelectorAll('[data-home-spotlight-slide]'));
    if (!slides.length) return;

    var active = 0;
    var touchStart = null;
    var swipeAt = 0;
    var slots = ['front', 'right', 'left'];

    function updateSlots() {
      slides.forEach(function (slide, index) {
        slide.setAttribute('data-slot', slots[(index - active + slides.length) % slides.length]);
      });
      if (position) {
        var label = slides[active].getAttribute('aria-label') || '免费';
        position.textContent = label + ' · ' + (active + 1) + ' / ' + slides.length;
      }
    }

    function advance(step) {
      active = (active + step + slides.length) % slides.length;
      updateSlots();
    }

    controls.hidden = false;
    controls.addEventListener('click', function (event) {
      var button = event.target.closest('[data-step]');
      if (button) advance(Number(button.getAttribute('data-step')) || 1);
    });

    track.addEventListener('keydown', function (event) {
      if (event.target !== track || ['ArrowLeft', 'ArrowRight'].indexOf(event.key) === -1) return;
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    });

    track.addEventListener('touchstart', function (event) {
      touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });

    track.addEventListener('touchend', function (event) {
      if (!touchStart) return;
      var end = event.changedTouches[0];
      var x = end.clientX - touchStart.clientX;
      var y = end.clientY - touchStart.clientY;
      touchStart = null;
      if (Math.abs(x) < 45 || Math.abs(x) < Math.abs(y) * 1.5) return;
      swipeAt = Date.now();
      advance(x < 0 ? 1 : -1);
    }, { passive: true });

    track.addEventListener('click', function (event) {
      if (swipeAt && Date.now() - swipeAt < 350) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);

    updateSlots();
  }

  function initPricingTrack() {
    var track = document.querySelector('.op-plan-track');
    var card = track && track.querySelector('.op-plan-card--featured');
    if (!track || !card) return;
    function centerFeatured() {
      if (track.scrollWidth <= track.clientWidth + 4) return;
      var trackRect = track.getBoundingClientRect();
      var cardRect = card.getBoundingClientRect();
      track.scrollLeft += cardRect.left - trackRect.left - (trackRect.width - cardRect.width) / 2;
    }
    window.addEventListener('load', centerFeatured);
    window.setTimeout(centerFeatured, 120);
    window.setTimeout(centerFeatured, 600);
  }

  function initSportsbookFilters() {
    document.querySelectorAll('.hsb-show-more').forEach(function (button) {
      var group = button.closest('fieldset') || button.parentElement;
      if (!group) return;
      var extras = Array.prototype.slice.call(group.querySelectorAll('.hsb-chip--extra, .hsb-payment-extra'));
      if (!extras.length) {
        button.style.display = 'none';
        return;
      }
      var count = extras.length;
      extras.forEach(function (item) { item.hidden = true; });
      function render(open) {
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
        button.innerHTML = open
          ? '显示更少 <span aria-hidden="true">⌃</span>'
          : '显示更多 ' + count + ' 个 <span aria-hidden="true">⌄</span>';
      }
      button.addEventListener('click', function (event) {
        event.preventDefault();
        var open = button.getAttribute('aria-expanded') === 'true';
        extras.forEach(function (item) { item.hidden = open; });
        render(!open);
      });
      render(false);
    });
  }

  function initBackToTop() {
    var button = document.getElementById('op-site-back-to-top');
    if (!button) return;
    function update() { button.hidden = window.scrollY < 500; }
    window.addEventListener('scroll', update, { passive: true });
    update();
    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function markInertButtons() {
    document.querySelectorAll('button').forEach(function (button) {
      if (button.hasAttribute('data-opta-drawer-open')) return;
      if (button.hasAttribute('data-opta-bottom-open')) return;
      if (button.closest('#opta-nav-drawer') && button.getAttribute('aria-label') === '关闭导航菜单') return;
      if (button.closest('[data-home-spotlight-controls]')) return;
      if (button.hasAttribute('data-show-more')) return;
      if (button.id === 'op-site-back-to-top') return;
      button.setAttribute('data-static-disabled', 'true');
      button.setAttribute('aria-disabled', 'true');
      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
      }, true);
    });
  }

  document.addEventListener('click', function (event) {
    var disabled = event.target.closest('[data-static-disabled]');
    if (disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    var openBtn = event.target.closest('[data-opta-drawer-open], [data-opta-bottom-open]');
    if (openBtn) {
      event.preventDefault();
      openDrawer();
      return;
    }

    var closeBtn = event.target.closest('[aria-label="关闭导航菜单"], [data-opta-drawer-close]');
    if (closeBtn) {
      event.preventDefault();
      closeDrawer();
      return;
    }

    var drawerLink = event.target.closest('#opta-nav-drawer a');
    if (drawerLink && drawerLink.getAttribute('href') && drawerLink.getAttribute('href') !== '#') {
      closeDrawer();
    }
  });

  document.addEventListener('submit', function (event) {
    if (event.target.closest('form[data-static-form]')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeDrawer();
  });

  initTimezoneLabel();
  initLocalMatchTimes();
  initHomeCarousel();
  initPricingTrack();
  initSportsbookFilters();
  initBackToTop();
  markInertButtons();
})();
