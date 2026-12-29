(() => {
  'use strict';

  const { products, categories, contacts, search, readSelection, enquiryText, whatsappLink } = window.AngAngCatalog;
  const byId = new Map(products.map(product => [product.id, product]));
  const storageKey = 'ang-ang.enquiry.v1';
  const grid = document.querySelector('#products');
  const query = document.querySelector('#search');
  const clearSearch = document.querySelector('#clear-search');
  const filters = document.querySelectorAll('[data-filter]');
  const results = document.querySelector('#results-status');
  const overlays = document.querySelector('#overlays');
  const selected = new Set();
  let category = 'all';
  let returnFocus;

  try {
    readSelection(localStorage.getItem(storageKey)).forEach(id => selected.add(id));
  } catch {
    // Storage can be unavailable in a private window or when opened as a local file.
  }

  const icons = {
    phone: 'M6 3H3a18 18 0 0 0 18 18v-5l-5-2-2 2a15 15 0 0 1-6-6l2-2-2-5Z',
    plus: 'M12 5v14M5 12h14',
    check: 'M5 12l4 4L19 6',
    close: 'M6 6l12 12M6 18 18 6',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    down: 'M6 9l6 6 6-6',
    bag: 'M5 7h14l1 14H4L5 7Zm4 2V6a3 3 0 0 1 6 0v3',
    trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    star: 'M12 2.5l2.9 5.9 6.6 1-4.8 4.7 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-1Z',
    chat: 'M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.5-4.7A9 9 0 1 1 21 11.5ZM9 7.8c.4 3.6 3.1 6.3 6.7 6.7',
  };

  function icon(name) {
    return `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
      fill="${name === 'star' ? 'currentColor' : 'none'}" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
  }

  // All template values come from the local catalogue. Search input is only ever
  // passed to the filter, and the prepared message is written as plain text.
  function photo(product, { detail = false, eager = detail } = {}) {
    const alt = detail ? product.name + ' in a bamboo steamer' : '';
    return `<span class="product-photo">
      <img src="${product.photo}" width="800" height="800" alt="${alt}"
        loading="${eager ? 'eager' : 'lazy'}" decoding="${detail ? 'sync' : 'async'}">
    </span>`;
  }

  function badge(product) {
    return product.featured ? `<span class="featured">${icon('star')} Featured</span>` : '';
  }

  function priceLabel(product) {
    return `<span class="price">${product.price}</span>`;
  }

  document.querySelector('#sales-contacts').innerHTML = contacts.map(({ label, number }) => `
    <div class="contact-line">
      <a href="tel:${number}">${icon('phone')}${label}</a>
      <a class="btn btn-outline" href="${whatsappLink('Hi Ang Ang, I’d like to ask about wholesale orders.', number).href}"
        target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${label}">${icon('chat')} WhatsApp</a>
    </div>`).join('');

  const closeButton = `<button type="button" class="dialog-close" aria-label="Close" autofocus>
    ${icon('close')}</button>`;

  overlays.innerHTML = `
    <p id="selection-status" class="sr-only" role="status"></p>
    <dialog id="product-dialog" class="product-dialog" aria-labelledby="detail-name"
      aria-describedby="detail-description"></dialog>
    <dialog id="enquiry-dialog" class="enquiry-dialog" aria-labelledby="enquiry-title">
      <div class="enquiry-header">
        <h2 id="enquiry-title">Enquiry list <span data-enquiry-count>0</span></h2>
        ${closeButton}
      </div>
      <div class="enquiry-empty">
        ${icon('bag')}
        <h3>Your list is empty</h3>
        <p>Add dishes from the menu to request wholesale prices and pack sizes.</p>
        <a class="btn btn-primary" href="#menu">Explore menu ${icon('arrow')}</a>
      </div>
      <div class="enquiry-body" hidden>
        <ul class="enquiry-items"></ul>
        <details class="enquiry-preview">
          <summary>Preview message ${icon('down')}</summary>
          <textarea id="enquiry-message" aria-label="Enquiry message" readonly rows="5"></textarea>
        </details>
      </div>
      <div class="enquiry-footer" hidden>
        <label class="enquiry-note">Send to
          <select id="recipient">
            ${contacts.map(({ number, label }) => `<option value="${number}">${label}</option>`).join('')}
          </select>
        </label>
        <div class="enquiry-actions">
          <a class="btn btn-primary enquiry-whatsapp" target="_blank" rel="noopener noreferrer">
            ${icon('chat')} Enquire on WhatsApp
          </a>
          <button type="button" class="btn btn-outline enquiry-copy">${icon('copy')} Copy enquiry</button>
        </div>
        <p class="enquiry-status" role="status"></p>
      </div>
    </dialog>`;

  const details = document.querySelector('#product-dialog');
  const drawer = document.querySelector('#enquiry-dialog');
  const list = drawer.querySelector('.enquiry-items');
  const preview = drawer.querySelector('.enquiry-preview');
  const message = drawer.querySelector('#enquiry-message');
  const copyStatus = drawer.querySelector('.enquiry-status');
  const shareLink = drawer.querySelector('.enquiry-whatsapp');
  const recipient = drawer.querySelector('#recipient');
  function updateShareLink() {
    if (message.value) shareLink.href = whatsappLink(message.value, recipient.value).href;
    else shareLink.removeAttribute('href');
  }
  recipient.addEventListener('change', updateShareLink);

  function syncToggle(button) {
    const { id, name } = byId.get(button.dataset.toggleId);
    const active = selected.has(id);
    const label = active ? `Remove ${name} from enquiry list` : `Add ${name} to enquiry list`;
    button.setAttribute('aria-pressed', String(active));
    if (button.classList.contains('product-toggle')) {
      button.setAttribute('aria-label', label);
      button.title = label;
      button.innerHTML = icon(active ? 'check' : 'plus');
      button.closest('.product-card').classList.toggle('is-selected', active);
    } else {
      button.innerHTML = active ? icon('check') + ' Remove from list' : icon('plus') + ' Add to enquiry';
    }
  }

  function syncCount() {
    document.querySelectorAll('[data-enquiry-count]').forEach(count => {
      count.textContent = selected.size;
    });
  }

  function renderMenu() {
    const matches = search(query.value, category);
    clearSearch.hidden = !query.value;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter.dataset.filter === category)));
    results.textContent = `${matches.length} ${matches.length === 1 ? 'item' : 'items'} found`;
    if (!matches.length) {
      grid.innerHTML = `<div class="no-results">
        <h3>No matching dishes</h3>
        <p>Try another name or see the full menu.</p>
        <button type="button" class="btn btn-outline">Reset menu</button>
      </div>`;
      return;
    }
    grid.innerHTML = matches.map((product, index) => {
      const startGroup = (category === 'all' || category === 'featured') &&
        matches[index - 1]?.category !== product.category;
      return `
      ${startGroup ? `<h3 class="category-heading">${categories[product.category]}</h3>` : ''}
      <article class="product-card" data-category="${product.category}">
        <button type="button" class="product-open" data-product-id="${product.id}" aria-haspopup="dialog">
          <span class="product-image">${photo(product, { eager: index < 4 })}${badge(product)}</span>
          <span class="product-name">${product.name}</span>
          <span class="product-zh" lang="zh">${product.zh}</span>
          ${priceLabel(product)}
        </button>
        <button type="button" class="product-toggle" data-toggle-id="${product.id}"></button>
      </article>`;
    }).join('');
    grid.querySelectorAll('.product-toggle').forEach(syncToggle);
  }

  function resetMenu() {
    category = 'all';
    query.value = '';
    renderMenu();
  }

  function showProduct(opener) {
    const product = byId.get(opener.dataset.productId);
    if (!product) return;
    returnFocus = opener;
    details.dataset.category = product.category;
    details.innerHTML = `
      ${closeButton}
      <div class="detail-image">${photo(product, { detail: true })}${badge(product)}</div>
      <div class="detail-info">
        <p class="detail-category">${categories[product.category]}</p>
        <h2 id="detail-name">${product.name}</h2>
        <p class="detail-zh" lang="zh">${product.zh}</p>
        ${priceLabel(product)}
        <p class="detail-description" id="detail-description">${product.description}</p>
        <div class="detail-actions">
          <button type="button" class="btn btn-primary detail-toggle" data-toggle-id="${product.id}"></button>
          <button type="button" class="btn btn-text" data-open-enquiry aria-haspopup="dialog">
            View enquiry list ${icon('arrow')}
          </button>
        </div>
      </div>`;
    syncToggle(details.querySelector('.detail-toggle'));
    details.showModal();
    details.scrollTop = 0;
  }

  function renderEnquiry() {
    const empty = !selected.size;
    drawer.querySelector('.enquiry-empty').hidden = !empty;
    drawer.querySelector('.enquiry-body').hidden = empty;
    drawer.querySelector('.enquiry-footer').hidden = empty;
    copyStatus.textContent = '';
    message.value = enquiryText(selected);
    list.innerHTML = Array.from(selected, id => {
      const product = byId.get(id);
      return `<li class="enquiry-item">
        ${photo(product)}
        <div><strong>${product.name}</strong><span lang="zh">${product.zh}</span>${priceLabel(product)}</div>
        <button type="button" class="enquiry-remove" data-remove-id="${id}"
          aria-label="Remove ${product.name} from enquiry list">${icon('trash')}</button>
      </li>`;
    }).join('');
    updateShareLink();
  }

  function showEnquiry(opener) {
    // A product can lead straight to the list. Keep the original card or hero
    // as the return target, so closing the drawer never focuses a hidden dialog.
    if (details.open) details.close();
    else returnFocus = opener;
    preview.open = false;
    renderEnquiry();
    drawer.showModal();
    drawer.scrollTop = 0;
    drawer.querySelector('.enquiry-body').scrollTop = 0;
  }

  function toggle(id) {
    const active = !selected.has(id);
    if (active) selected.add(id);
    else selected.delete(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...selected]));
    } catch {
      // Continue with the in-memory selection if the browser blocks storage.
    }
    syncCount();
    document.querySelectorAll(`[data-toggle-id="${id}"]`).forEach(syncToggle);
    if (!details.open && !drawer.open) {
      document.querySelector('#selection-status').textContent = byId.get(id).name +
        (active ? ' added to enquiry list.' : ' removed from enquiry list.');
    }
  }

  function removeItem(button) {
    const index = [...selected].indexOf(button.dataset.removeId);
    toggle(button.dataset.removeId);
    renderEnquiry();
    const remaining = list.querySelectorAll('button');
    const next = remaining[index] || remaining[index - 1] || drawer.querySelector('.enquiry-empty a');
    next.focus();
  }

  async function copyEnquiry() {
    const text = message.value;
    copyStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
      if (message.value === text) copyStatus.textContent = 'Enquiry copied.';
    } catch {
      if (!drawer.open || message.value !== text) return;
      preview.open = true;
      message.focus();
      message.select();
      message.scrollIntoView({ block: 'nearest' });
      copyStatus.textContent = 'Use your device’s Copy command on the highlighted message.';
    }
  }

  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    renderMenu();
  }));
  query.addEventListener('input', renderMenu);
  clearSearch.addEventListener('click', () => {
    query.value = '';
    renderMenu();
    query.focus();
  });

  // Delegation also handles the hero caption, whose product ID changes on each slide.
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.productId) showProduct(button);
    else if (button.hasAttribute('data-open-enquiry')) showEnquiry(button);
    else if (button.dataset.toggleId) toggle(button.dataset.toggleId);
    else if (button.dataset.removeId) removeItem(button);
    else if (button.classList.contains('dialog-close')) button.closest('dialog').close();
    else if (button.classList.contains('enquiry-copy')) copyEnquiry();
    else if (button.closest('.no-results')) {
      resetMenu();
      query.focus();
    }
  });

  drawer.querySelector('.enquiry-empty a').addEventListener('click', () => {
    returnFocus = null;
    drawer.close();
    resetMenu();
  });
  preview.addEventListener('toggle', () => {
    if (preview.open) message.scrollIntoView({ block: 'nearest' });
  });

  for (const dialog of [details, drawer]) {
    dialog.addEventListener('close', () => {
      if (!details.open && !drawer.open) {
        returnFocus?.focus({ preventScroll: true });
        returnFocus = null;
      }
    });
    // Dismiss on a backdrop click, never on empty space inside the panel or
    // a drag that started inside the message field and ended outside it.
    const outside = event => {
      const box = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < box.left || event.clientX >= box.right ||
        event.clientY < box.top || event.clientY >= box.bottom);
    };
    let onBackdrop = false;
    dialog.addEventListener('pointerdown', event => { onBackdrop = outside(event); });
    dialog.addEventListener('click', event => {
      if (onBackdrop && outside(event)) dialog.close();
      onBackdrop = false;
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button, a[href], summary, textarea, select')]
        .filter(control => control.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  renderMenu();
  syncCount();
})();
