(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.nav-toggle');
  const links = [...header.querySelectorAll('.site-nav a')];
  const sections = links.map(link => document.querySelector(link.hash));

  function showNavigation(open) {
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  toggle.addEventListener('click', () => {
    const open = !header.classList.contains('nav-open');
    showNavigation(open);
    if (open) links[0].focus();
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      showNavigation(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (header.classList.contains('nav-open') && !toggle.contains(event.target)) {
      showNavigation(false);
    }
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) showNavigation(false);
  });

  let currentLink = links[0];
  function updateSection() {
    const bottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    const y = header.offsetHeight + 30;
    const current = bottom ? links.at(-1) : links[sections.findLastIndex(section =>
      section.getBoundingClientRect().top <= y
    )] || links[0];
    if (current !== currentLink) {
      currentLink.removeAttribute('aria-current');
      current.setAttribute('aria-current', 'location');
      currentLink = current;
    }
    header.classList.toggle('scrolled', window.scrollY > 4);
  }
  window.addEventListener('scroll', updateSection, { passive: true });
  window.addEventListener('resize', updateSection);
  updateSection();

  const feature = document.querySelector('.hero-feature');
  const photo = feature.querySelector('#hero-photo');
  const caption = feature.querySelector('#dish-label');
  const details = feature.querySelector('[data-product-id]');
  const number = feature.querySelector('#slide-number');
  const status = feature.querySelector('#hero-status');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dishes = ['110', '90', '107'].map(id =>
    window.AngAngCatalog.products.find(item => item.id === id)
  );
  let index = 0;

  function step(direction) {
    index = (index + direction + dishes.length) % dishes.length;
    const { id, name } = dishes[index];
    photo.src = 'assets/hero/' + id + '.webp';
    photo.alt = name + ' in a bamboo steamer';
    caption.textContent = name;
    details.dataset.productId = id;
    number.textContent = String(index + 1).padStart(2, '0');
    status.textContent = name + ', ' + (index + 1) + ' of ' + dishes.length;

    if (!reduceMotion.matches) {
      photo.getAnimations().forEach(animation => animation.cancel());
      photo.animate([
        { transform: 'translateX(' + direction * 18 + 'px) scale(.965)', opacity: .65 },
        { transform: 'none', opacity: 1 }
      ], { duration: 370, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }

  feature.querySelectorAll('[data-direction]').forEach(control => {
    control.addEventListener('click', () => step(Number(control.dataset.direction)));
  });
  feature.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // The photograph and caption share one accessible button. A tap opens the
  // dish, a horizontal swipe changes dishes, and vertical scrolling stays native.
  let touch;
  let swiped = false;
  details.addEventListener('pointerdown', event => {
    swiped = false;
    touch = event.isPrimary && event.pointerType === 'touch' ? event : null;
  });
  details.addEventListener('pointercancel', () => { touch = null; });
  // Keep a sideways swipe from starting browser momentum that consumes the
  // next tap. Leave vertical gestures and multi-touch zoom to the browser.
  details.addEventListener('touchmove', event => {
    if (!touch || !event.cancelable || event.touches.length !== 1) return;
    const dx = Math.abs(event.touches[0].clientX - touch.clientX);
    const dy = Math.abs(event.touches[0].clientY - touch.clientY);
    if (dx > Math.max(5, 1.5 * dy)) event.preventDefault();
  }, { passive: false });
  details.addEventListener('pointerup', event => {
    if (touch?.pointerId !== event.pointerId) return;
    const dx = event.clientX - touch.clientX;
    const dy = event.clientY - touch.clientY;
    touch = null;
    swiped = Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy));
    if (swiped) step(dx < 0 ? 1 : -1);
  });
  details.addEventListener('click', event => {
    if (swiped && event.detail) event.stopPropagation();
    swiped = false;
  });
})();
