import { menuData } from './productsData.js';

let activeCategory = menuData[0].category;

const CATEGORY_COLORS = {
  'Beers'    : 'var(--gold)',
  'Cocktails': 'var(--copper)',
  'Food'     : 'var(--irish)',
  'Merch'    : 'rgba(242,232,213,.4)',
  'Tickets'  : '#7B4FD4',
};

/* ── Helpers ─────────────────────────────────────── */

function getDisplayPrice(item) {
  if (item.price === 0) return 'Free entry';
  if (item.sizes && item.sizes.length > 0) {
    return `$ ${item.sizes[0].price.toLocaleString('es-CO')}`;
  }
  if (typeof item.price === 'number') {
    return `$ ${item.price.toLocaleString('es-CO')}`;
  }
  return 'Ask us';
}

function getStarsMarkup(item) {
  if (!item.stars || item.stars < 1) return '';
  const filled = Math.round(item.stars);
  const empty  = 5 - filled;
  return `
    <div class="menu-card-stars">
      ${'★'.repeat(filled)}<span class="star-empty">${'☆'.repeat(empty)}</span>
    </div>
  `;
}

function getSizesMarkup(item) {
  if (!item.sizes || item.sizes.length === 0) return '';
  return `
    <div class="sizes">
      ${item.sizes.map(s => `
        <span class="size-badge">${s.name} — $ ${s.price.toLocaleString('es-CO')}</span>
      `).join('')}
    </div>
  `;
}

function getTagsMarkup(item) {
  if (!item.tags || item.tags.length === 0) return '';
  return `
    <div class="tags">
      ${item.tags.map(t => `<span class="tag">${t}</span>`).join('')}
    </div>
  `;
}

function getImageMarkup(item) {
  const pixelMode = localStorage.getItem('e500_pixelmode') === 'true';
  const src = pixelMode
    ? (item.imagePixel || item.image || '/public/img/default.jpg')
    : (item.image      || '/public/img/default.jpg');
  return `
    <div class="menu-card-image">
      <img src="${src}" alt="${item.name}" loading="lazy">
    </div>
  `;
}

function getFeaturedMarkup(item) {
  return item.featured ? `<span class="featured-badge">⭐ Popular</span>` : '';
}

function getAvailabilityMarkup(item) {
  return item.available === false
    ? `<span class="unavailable-badge">Sold Out</span>`
    : '';
}

/* Fecha + cupos — solo visible en Tickets */
function getTicketInfoMarkup(item) {
  if (!item.ticketDate) return '';
  const spotsColor = item.ticketSpots <= 10 ? '#C8843A' : 'rgba(242,232,213,.35)';
  return `
    <div class="ticket-info">
      <span class="ticket-date">📅 ${item.ticketDate}</span>
      <span class="ticket-spots" style="color:${spotsColor}">
        ${item.ticketSpots <= 0 ? 'Sold out' : `${item.ticketSpots} spots left`}
      </span>
    </div>
  `;
}

/* ── Render ──────────────────────────────────────── */

function renderTabs() {
  const container = document.getElementById('tabsContainer');
  container.innerHTML = '';

  menuData.forEach(section => {
    const btn = document.createElement('button');
    btn.classList.add('tab-button');
    btn.textContent = section.category;
    if (section.category === activeCategory) btn.classList.add('active');

    btn.addEventListener('click', () => {
      activeCategory = section.category;
      renderTabs();
      renderMenu();
    });

    container.appendChild(btn);
  });
}

function renderMenu() {
  const container = document.getElementById('menuContainer');
  container.innerHTML = '';

  const section = menuData.find(s => s.category === activeCategory);

  if (!section || section.items.length === 0) {
    container.innerHTML = `
      <div class="empty-message">
        No items available in this category right now.
      </div>
    `;
    return;
  }

  section.items.forEach(item => {
    const card = document.createElement('article');
    card.classList.add('menu-card');
    if (item.available === false) card.classList.add('is-unavailable');

    const accentColor = CATEGORY_COLORS[activeCategory] || 'var(--gold)';
    card.style.setProperty('--accent-bar', accentColor);

    card.innerHTML = `
      ${getImageMarkup(item)}
      <div class="menu-card-content">
        <div class="menu-card-top">
          <div class="menu-card-badges">
            ${getFeaturedMarkup(item)}
            ${getAvailabilityMarkup(item)}
          </div>
        </div>
        <h3>${item.name}</h3>
        ${getStarsMarkup(item)}
        ${getTicketInfoMarkup(item)}
        <div class="price">${getDisplayPrice(item)}</div>
        <p>${item.description}</p>
        ${getSizesMarkup(item)}
        ${getTagsMarkup(item)}
      </div>
    `;

    container.appendChild(card);
  });
}

function initMenu() {
  renderTabs();
  renderMenu();
}

initMenu();