/**
 * events.js
 * Renderiza los eventos y maneja el formulario ligero.
 */

import { eventsData, CATEGORY_COLORS } from './eventData.js';

/* ── Helpers ─────────────────────────────────── */

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month  : 'long',
    day    : 'numeric',
  });
}

function getSpotsLabel(event) {
  if (event.spotsLeft <= 0)  return { text: 'Sold Out',      cls: 'spots-none' };
  if (event.spotsLeft <= 10) return { text: `${event.spotsLeft} spots left`, cls: 'spots-low' };
  return { text: `${event.spotsLeft} spots available`, cls: 'spots-ok' };
}

function getPriceLabel(event) {
  return event.free ? 'Free entry' : `$ ${event.price.toLocaleString('es-CO')}`;
}

/* ── Render events ───────────────────────────── */

function buildEventCard(event) {
  const accentColor = CATEGORY_COLORS[event.category] || 'var(--gold)';
  const spots       = getSpotsLabel(event);
  const soldOut     = event.spotsLeft <= 0;

  return `
    <article class="event-card ${soldOut ? 'is-sold-out' : ''}"
             style="--event-accent: ${accentColor}">

      <div class="event-card-image">
        <img src="${event.image}" alt="${event.name}" loading="lazy">
        <span class="event-category-badge">${event.category}</span>
        ${soldOut ? '<span class="event-soldout-overlay">Sold Out</span>' : ''}
      </div>

      <div class="event-card-body">

        <div class="event-meta">
          <span class="event-date">📅 ${formatDate(event.date)}</span>
          <span class="event-time">🕐 ${event.time}</span>
        </div>

        <h3 class="event-name">${event.name}</h3>
        <p class="event-description">${event.description}</p>

        <div class="event-tags">
          ${event.tags.map(t => `<span class="event-tag">${t}</span>`).join('')}
        </div>

        <div class="event-footer">
          <div class="event-price-spots">
            <span class="event-price">${getPriceLabel(event)}</span>
            <span class="event-spots ${spots.cls}">${spots.text}</span>
          </div>
          <a href="/src/pages/products.html"
             class="event-btn ${soldOut ? 'event-btn--disabled' : ''}"
             ${soldOut ? 'aria-disabled="true" tabindex="-1"' : ''}>
            ${soldOut ? 'Sold Out' : 'Get Ticket →'}
          </a>
        </div>

      </div>
    </article>
  `;
}

function renderEvents() {
  const container = document.getElementById('eventsContainer');
  if (!container) return;
  container.innerHTML = eventsData.map(buildEventCard).join('');
}

/* ── Lightweight form ────────────────────────── */

function initLightweightForm() {
  const form      = document.getElementById('lightForm');
  const submitBtn = document.getElementById('lightFormBtn');
  if (!form) return;

  function showError(id) {
    document.getElementById(id).classList.add('visible');
    document.getElementById(id.replace('Error', 'Input'))?.classList.add('is-error');
  }
  function clearError(id) {
    document.getElementById(id).classList.remove('visible');
    document.getElementById(id.replace('Error', 'Input'))?.classList.remove('is-error');
  }
  function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  /* Real-time */
  document.getElementById('lightName')?.addEventListener('input', e => {
    if (e.target.value.trim()) clearError('lightNameError');
  });
  document.getElementById('lightEmail')?.addEventListener('input', e => {
    if (isValidEmail(e.target.value)) clearError('lightEmailError');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameVal  = document.getElementById('lightName').value.trim();
    const emailVal = document.getElementById('lightEmail').value.trim();
    const interests = [...document.querySelectorAll('.interest-check:checked')]
                        .map(cb => cb.value);

    let valid = true;

    if (!nameVal) { showError('lightNameError');  valid = false; }
    else           clearError('lightNameError');

    if (!isValidEmail(emailVal)) { showError('lightEmailError'); valid = false; }
    else                           clearError('lightEmailError');

    if (!valid) return;

    submitBtn.disabled    = true;
    submitBtn.textContent = 'Joining…';

    try {
      /* TODO: fetch('/api/community/join', { method: 'POST', ... }) */
      await new Promise(r => setTimeout(r, 700));

      /* Success state */
      form.innerHTML = `
        <div class="light-form-success">
          <span class="success-icon">🍺</span>
          <h3>You're in!</h3>
          <p>We'll keep you posted on events, discounts and everything happening at Error 500.</p>
        </div>
      `;
    } catch (err) {
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Join the community 🍺';
      alert('Something went wrong. Please try again.');
    }
  });
}

/* ── Init ────────────────────────────────────── */

renderEvents();
initLightweightForm();