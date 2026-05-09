/* Level Egypt Theme JS */
(function() {
  'use strict';

  /* === Hero Slider === */
  function initHeroSlider() {
    const slider = document.querySelector('[data-hero-slider]');
    if (!slider) return;
    const track = slider.querySelector('[data-hero-track]');
    const slides = track.querySelectorAll('.hero-slider__slide');
    const dots = slider.querySelectorAll('[data-hero-dot]');
    const prevBtn = slider.querySelector('[data-hero-prev]');
    const nextBtn = slider.querySelector('[data-hero-next]');
    let current = 0;
    const total = slides.length;
    if (total < 2) return;

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    }

    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));
    dots.forEach(dot => dot.addEventListener('click', () => goTo(+dot.dataset.heroDot)));

    // Autoplay
    let interval = setInterval(() => goTo(current + 1), 5000);
    slider.addEventListener('mouseenter', () => clearInterval(interval));
    slider.addEventListener('mouseleave', () => { interval = setInterval(() => goTo(current + 1), 5000); });
  }

  /* === Announcement Bar Rotation === */
  function initAnnouncement() {
    const container = document.querySelector('[data-announcement]');
    const el = document.querySelector('[data-announcement-text]');
    if (!container || !el) return;
    const text1 = container.dataset.text1 || '';
    const text2 = container.dataset.text2 || '';
    const texts = [text1, text2].filter(Boolean);
    if (texts.length < 2) return;
    let i = 0;
    setInterval(() => {
      el.style.opacity = '0';
      setTimeout(() => {
        i = (i + 1) % texts.length;
        el.textContent = texts[i];
        el.style.opacity = '1';
      }, 400);
    }, 3500);
  }

  /* === Product Quantity === */
  function initQuantity() {
    document.querySelectorAll('[data-qty-minus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.product-page__qty-wrap')?.querySelector('[data-qty-input]');
        if (input && +input.value > 1) input.value = +input.value - 1;
      });
    });
    document.querySelectorAll('[data-qty-plus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.product-page__qty-wrap')?.querySelector('[data-qty-input]');
        if (input) input.value = +input.value + 1;
      });
    });
  }

  /* === Product Thumbnails === */
  function initThumbs() {
    const thumbs = document.querySelectorAll('[data-thumb-index]');
    const mainImg = document.getElementById('product-main-img');
    if (!thumbs.length || !mainImg) return;
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
        const src = thumb.dataset.thumbSrc;
        if (src) mainImg.src = src;
      });
    });
  }

  /* === Product Variant Selection === */
  function initVariants() {
    const optionBtns = document.querySelectorAll('.product-page__option-btn');
    const variantSelect = document.querySelector('[data-variant-select]');
    if (!optionBtns.length || !variantSelect) return;

    function getSelectedOptions() {
      const selected = [];
      document.querySelectorAll('.product-page__option').forEach(opt => {
        const active = opt.querySelector('.product-page__option-btn.is-active');
        if (active) selected.push(active.dataset.optionValue);
      });
      return selected;
    }

    function updateVariant() {
      const selected = getSelectedOptions();
      const options = Array.from(variantSelect.options);
      const match = options.find(opt => {
        const variantOpts = (opt.dataset.variantOptions || '').split(',');
        return selected.every((v, i) => variantOpts[i] === v);
      });
      if (match) {
        variantSelect.value = match.value;
        // Update price if available in data attributes
        const priceEl = document.querySelector('.product-page__price-current');
        // Extract price from option text
        const priceMatch = match.textContent.match(/[\d.,]+/g);
        if (priceEl && priceMatch) {
          // Keep existing format if parse fails
        }
      }
      // Update selected value display
      document.querySelectorAll('.product-page__option').forEach((opt, idx) => {
        const active = opt.querySelector('.product-page__option-btn.is-active');
        const display = opt.querySelector('[data-selected-value]');
        if (active && display) display.textContent = active.dataset.optionValue;
      });
    }

    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const position = btn.dataset.optionPosition;
        // Deactivate siblings in same option group
        btn.parentElement.querySelectorAll('.product-page__option-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        updateVariant();
      });
    });
  }

  /* === Add to Cart (AJAX) === */
  function initAddToCart() {
    document.querySelectorAll('form[action="/cart/add"]').forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('[type="submit"]');
        const origText = btn.textContent;
        btn.textContent = 'Adding...';
        btn.disabled = true;
        try {
          const formData = new FormData(form);
          await fetch('/cart/add.js', { method: 'POST', body: formData });
          btn.textContent = 'Added ✓';
          // Update cart count
          const res = await fetch('/cart.js');
          const cart = await res.json();
          document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = cart.item_count);
          setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 2000);
        } catch {
          btn.textContent = 'Error';
          setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 2000);
        }
      });
    });
  }

  /* === Mobile Drawer === */
  function initDrawer() {
    const openBtn = document.querySelector('[data-drawer-open]');
    const drawer = document.querySelector('[data-drawer]');
    const backdrop = document.querySelector('[data-drawer-backdrop]');
    const closeButtons = document.querySelectorAll('[data-drawer-close]');
    if (!openBtn || !drawer) return;

    function open() { drawer.classList.add('is-open'); backdrop?.classList.add('is-open'); document.body.style.overflow = 'hidden'; }
    function close() { drawer.classList.remove('is-open'); backdrop?.classList.remove('is-open'); document.body.style.overflow = ''; }

    openBtn.addEventListener('click', open);
    closeButtons.forEach(btn => btn.addEventListener('click', close));
    backdrop?.addEventListener('click', close);

    // Accordion sub-menus
    drawer.querySelectorAll('[data-drawer-accordion]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.drawer-menu__item');
        const isOpen = item.classList.contains('is-open');
        drawer.querySelectorAll('.drawer-menu__item.is-open').forEach(i => i.classList.remove('is-open'));
        drawer.querySelectorAll('[data-drawer-accordion]').forEach(b => b.removeAttribute('data-open'));
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('data-open', 'true');
        }
      });
    });
  }

  /* === Section Tabs === */
  function initSectionTabs() {
    document.querySelectorAll('[data-section-tabs]').forEach(tabsContainer => {
      const section = tabsContainer.closest('section');
      if (!section) return;
      const tabs = tabsContainer.querySelectorAll('.section-tabs__tab');
      const panels = section.querySelectorAll('[data-tab-panel]');
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.tabTarget;
          tabs.forEach(t => t.classList.remove('is-active'));
          tab.classList.add('is-active');
          panels.forEach(p => {
            p.classList.toggle('is-active', p.dataset.tabPanel === target);
          });
        });
      });
    });
  }

  /* === Deals Countdown === */
  function initCountdown() {
    document.querySelectorAll('[data-countdown]').forEach(el => {
      const endAttr = el.dataset.end;
      if (!endAttr) return;
      const endTime = new Date(endAttr).getTime();
      if (isNaN(endTime)) return;

      const daysEl = el.querySelector('[data-count-days]');
      const hoursEl = el.querySelector('[data-count-hours]');
      const minsEl = el.querySelector('[data-count-mins]');
      const secsEl = el.querySelector('[data-count-secs]');

      function pad(n) { return String(n).padStart(2, '0'); }

      function tick() {
        const now = Date.now();
        const diff = endTime - now;
        if (diff <= 0) {
          if (daysEl) daysEl.textContent = '00';
          if (hoursEl) hoursEl.textContent = '00';
          if (minsEl) minsEl.textContent = '00';
          if (secsEl) secsEl.textContent = '00';
          return;
        }
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        if (daysEl) daysEl.textContent = pad(d);
        if (hoursEl) hoursEl.textContent = pad(h);
        if (minsEl) minsEl.textContent = pad(m);
        if (secsEl) secsEl.textContent = pad(s);
      }

      tick();
      setInterval(tick, 1000);
    });
  }

  /* === Init === */
  document.addEventListener('DOMContentLoaded', () => {
    initHeroSlider();
    initAnnouncement();
    initQuantity();
    initThumbs();
    initVariants();
    initAddToCart();
    initDrawer();
    initSectionTabs();
    initCountdown();
  });
})();
