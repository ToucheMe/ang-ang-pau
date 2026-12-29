(() => {
  'use strict';

  // Google Maps place ChIJu4NdYpGzzTER_dRvSvNMZWk, in MapLibre's longitude/latitude order.
  const center = [101.6041126, 3.0298845];
  const camera = { center, zoom: 16, bearing: 0, pitch: 0 };
  const slot = document.querySelector('.map-slot');
  const panel = slot.querySelector('.map-panel');
  const dialog = document.querySelector('.map-dialog');
  const expand = panel.querySelector('.expand-map');
  const close = panel.querySelector('.dialog-close');
  const relocate = panel.querySelector('.relocate');
  const status = panel.querySelector('.map-status');
  const caption = panel.querySelector('.map-caption');
  caption.append(document.querySelector('#contact address').cloneNode(true));
  let map;

  // Reuse the canvas so expanding and closing preserve the visitor's camera.
  expand.addEventListener('click', () => {
    dialog.append(panel);
    dialog.showModal();
    close.focus({ preventScroll: true });
    map.cooperativeGestures.disable();
    map.resize();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    slot.append(panel);
    map.cooperativeGestures.enable();
    map.resize();
    expand.focus({ preventScroll: true });
  });
  relocate.addEventListener('click', () => map.easeTo({ ...camera, duration: 650 }));

  function loadAsset(element, integrity) {
    return new Promise((resolve, reject) => {
      element.crossOrigin = 'anonymous';
      element.integrity = 'sha384-' + integrity;
      element.onload = resolve;
      element.onerror = reject;
      document.head.append(element);
    });
  }

  async function loadMap() {
    const base = 'https://unpkg.com/maplibre-gl@5.16.0/dist/maplibre-gl.';
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = base + 'css';
    const script = document.createElement('script');
    script.src = base + 'js';
    await Promise.all([
      loadAsset(css, 'mnM9NG1099tBMNxdDQNDKIxYcn/fmqQXFJvbT5l1MsrWvzfxBEffceBsw75/cW2R'),
      loadAsset(script, '5uuCMpJARJvc0qchRj0Pde4DdOKngxlNuLm0fOVAnr3Pa7WpHN9/fnrwZVXomOGe'),
    ]);

    map = new maplibregl.Map({
      container: 'business-map',
      style: 'https://tiles.openfreemap.org/styles/liberty',
      ...camera,
      cooperativeGestures: true,
      attributionControl: { compact: true },
    });
    map.setPadding({ top: 0, bottom: 64, left: 0, right: 0 });
    new maplibregl.Marker({ color: '#b52e1c', scale: 1.15 }).setLngLat(center).addTo(map);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
    map.once('load', () => {
      clearTimeout(timeout);
      status.hidden = true;
      expand.disabled = relocate.disabled = false;
    });
  }

  function unavailable() {
    status.textContent = 'Interactive map unavailable. ';
    status.append(document.querySelector('.directions').cloneNode(true));
  }

  let timeout;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    timeout = setTimeout(unavailable, 15000);
    loadMap().catch(() => {
      clearTimeout(timeout);
      unavailable();
    });
  }, { rootMargin: '600px' });
  observer.observe(slot);
})();
