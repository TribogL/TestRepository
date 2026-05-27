/**
 * reserve.js
 * Validación y envío del formulario de reservas.
 * TODO: conectar con /api/reservations cuando el backend esté listo.
 */

const form       = document.getElementById('reserveForm');
const submitBtn  = document.getElementById('reserveBtn');

/* ── Helpers ─────────────────────────────────── */

function showError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  if (field) field.classList.add('is-error');
  const err = document.getElementById(errorId);
  if (err) err.classList.add('visible');
}

function clearError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  if (field) field.classList.remove('is-error');
  const err = document.getElementById(errorId);
  if (err) err.classList.remove('visible');
}

function isValidPhone(v) {
  return /^[\d\s\+\-]{7,15}$/.test(v.trim());
}

/* ── Validación en tiempo real ────────────────── */

['resName', 'resPhone', 'resTime', 'resGuests'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', () => {
    clearError(id, id + 'Error');
  });
});

document.getElementById('resSection')?.addEventListener('change', () => {
  clearError('resSection', 'resSectionError');
});

/* ── Submit ───────────────────────────────────── */

form?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name    = document.getElementById('resName').value.trim();
  const phone   = document.getElementById('resPhone').value.trim();
  const date    = document.getElementById('resDate').value;
  const time    = document.getElementById('resTime').value;
  const guests  = parseInt(document.getElementById('resGuests').value, 10);
  const section = document.getElementById('resSection').value;
  const note    = document.getElementById('resNote').value.trim();

  /* Section radio */
  const sectionRadio = document.querySelector('input[name="section"]:checked');
  const sectionValue = sectionRadio ? sectionRadio.value : '';

  let valid = true;

  if (!name) {
    showError('resName', 'resNameError'); valid = false;
  } else clearError('resName', 'resNameError');

  if (!isValidPhone(phone)) {
    showError('resPhone', 'resPhoneError'); valid = false;
  } else clearError('resPhone', 'resPhoneError');

  if (!date) {
    showError('resDate', 'resDateError'); valid = false;
  } else clearError('resDate', 'resDateError');

  if (!time) {
    showError('resTime', 'resTimeError'); valid = false;
  } else clearError('resTime', 'resTimeError');

  if (!guests || guests < 1 || guests > 20) {
    showError('resGuests', 'resGuestsError'); valid = false;
  } else clearError('resGuests', 'resGuestsError');

  if (!sectionValue) {
    document.getElementById('resSectionError').classList.add('visible');
    valid = false;
  } else {
    document.getElementById('resSectionError').classList.remove('visible');
  }

  if (!valid) return;

  /* ── Estado de carga ─────────────────────────── */
  submitBtn.disabled    = true;
  submitBtn.textContent = 'Sending request…';

  try {
    /* TODO: reemplazar con fetch real
    const res = await fetch('/api/reservations', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ name, phone, date, time, guests, section: sectionValue, note }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Reservation failed');
    */

    /* Simulación temporal */
    await new Promise(r => setTimeout(r, 900));

    /* Success state — reemplaza el form con confirmación */
    document.getElementById('reserveFormWrapper').innerHTML = `
      <div class="reserve-success">
        <span class="success-icon">🍺</span>
        <h3>Reservation received!</h3>
        <p>
          We'll confirm your table for <strong>${guests} ${guests === 1 ? 'person' : 'people'}</strong>
          on <strong>${new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}</strong>
          at <strong>${time}</strong> in the <strong>${sectionValue}</strong>.
          <br><br>
          We'll reach you at <strong>${phone}</strong> to confirm.
        </p>
      </div>
    `;

  } catch (err) {
    console.error('[reserve.js]', err);
    alert(err.message || 'Something went wrong. Please try again.');
    submitBtn.disabled    = false;
    submitBtn.textContent = 'Request reservation →';
  }
});

/* ── Init ────────────────────────────────────── */
new CalendarPicker({
  inputId  : 'resDate',
  displayId: 'resDateDisplay',
  minDate  : new Date(),
});