/**
 * login.js
 * Validación del formulario de login.
 * Cuando el backend esté listo, reemplaza el TODO
 * con un fetch() POST a /api/auth/login
 */

const form     = document.getElementById('loginForm');
const emailIn  = document.getElementById('email');
const passIn   = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');

/* ── Helpers ─────────────────────────────────── */

function showError(inputEl, errorId) {
  inputEl.classList.add('is-error');
  document.getElementById(errorId).classList.add('visible');
}

function clearError(inputEl, errorId) {
  inputEl.classList.remove('is-error');
  document.getElementById(errorId).classList.remove('visible');
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/* ── Validación en tiempo real ────────────────── */

emailIn.addEventListener('input', () => {
  if (isValidEmail(emailIn.value)) clearError(emailIn, 'emailError');
});

passIn.addEventListener('input', () => {
  if (passIn.value.length > 0) clearError(passIn, 'passwordError');
});

/* ── Submit ───────────────────────────────────── */

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;

  if (!isValidEmail(emailIn.value)) {
    showError(emailIn, 'emailError');
    valid = false;
  } else {
    clearError(emailIn, 'emailError');
  }

  if (passIn.value.trim().length === 0) {
    showError(passIn, 'passwordError');
    valid = false;
  } else {
    clearError(passIn, 'passwordError');
  }

  if (!valid) return;

  /* ── Estado de carga ─────────────────────────── */
  loginBtn.disabled    = true;
  loginBtn.textContent = 'Signing in…';

  try {
    /* TODO: reemplazar con fetch real cuando el backend esté listo
    const res  = await fetch('/api/auth/login', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({
        email   : emailIn.value.trim(),
        password: passIn.value,
      }),
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Login failed');

    localStorage.setItem('e500_token', data.token);
    localStorage.setItem('e500_user',  JSON.stringify(data.user));
    window.location.href = '/index.html';
    */

    /* Simulación temporal — quitar cuando haya backend */
    await new Promise(r => setTimeout(r, 800));
    console.log('[login.js] Credentials:', emailIn.value);
    alert('Backend not connected yet — login simulated.');

  } catch (err) {
    console.error('[login.js]', err);
    alert(err.message || 'Something went wrong. Please try again.');
  } finally {
    loginBtn.disabled    = false;
    loginBtn.textContent = 'Sign in →';
  }
});