/**
 * register.js
 * Validación del formulario de registro.
 * Cuando el backend esté listo, reemplaza el TODO
 * con un fetch() POST a /api/auth/register
 */

const form            = document.getElementById('registerForm');
const firstNameIn     = document.getElementById('firstName');
const lastNameIn      = document.getElementById('lastName');
const emailIn         = document.getElementById('email');
const passwordIn      = document.getElementById('password');
const confirmPassIn   = document.getElementById('confirmPassword');
const termsIn         = document.getElementById('terms');
const registerBtn     = document.getElementById('registerBtn');

/* ── Helpers ─────────────────────────────────── */

function showError(inputEl, errorId) {
  if (inputEl) inputEl.classList.add('is-error');
  document.getElementById(errorId).classList.add('visible');
}

function clearError(inputEl, errorId) {
  if (inputEl) inputEl.classList.remove('is-error');
  document.getElementById(errorId).classList.remove('visible');
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/* ── Validación en tiempo real ────────────────── */

firstNameIn.addEventListener('input', () => {
  if (firstNameIn.value.trim()) clearError(firstNameIn, 'firstNameError');
});

lastNameIn.addEventListener('input', () => {
  if (lastNameIn.value.trim()) clearError(lastNameIn, 'lastNameError');
});

emailIn.addEventListener('input', () => {
  if (isValidEmail(emailIn.value)) clearError(emailIn, 'emailError');
});

passwordIn.addEventListener('input', () => {
  if (passwordIn.value.length >= 8) clearError(passwordIn, 'passwordError');
  /* Re-valida confirmación si ya fue tocada */
  if (confirmPassIn.classList.contains('is-error')) {
    if (confirmPassIn.value === passwordIn.value) {
      clearError(confirmPassIn, 'confirmPasswordError');
    }
  }
});

confirmPassIn.addEventListener('input', () => {
  if (confirmPassIn.value === passwordIn.value) {
    clearError(confirmPassIn, 'confirmPasswordError');
  }
});

termsIn.addEventListener('change', () => {
  if (termsIn.checked) clearError(null, 'termsError');
});

/* ── Submit ───────────────────────────────────── */

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;

  if (!firstNameIn.value.trim()) {
    showError(firstNameIn, 'firstNameError'); valid = false;
  } else { clearError(firstNameIn, 'firstNameError'); }

  if (!lastNameIn.value.trim()) {
    showError(lastNameIn, 'lastNameError'); valid = false;
  } else { clearError(lastNameIn, 'lastNameError'); }

  if (!isValidEmail(emailIn.value)) {
    showError(emailIn, 'emailError'); valid = false;
  } else { clearError(emailIn, 'emailError'); }

  if (passwordIn.value.length < 8) {
    showError(passwordIn, 'passwordError'); valid = false;
  } else { clearError(passwordIn, 'passwordError'); }

  if (confirmPassIn.value !== passwordIn.value) {
    showError(confirmPassIn, 'confirmPasswordError'); valid = false;
  } else { clearError(confirmPassIn, 'confirmPasswordError'); }

  if (!termsIn.checked) {
    showError(null, 'termsError'); valid = false;
  } else { clearError(null, 'termsError'); }

  if (!valid) return;

  /* ── Estado de carga ─────────────────────────── */
  registerBtn.disabled    = true;
  registerBtn.textContent = 'Creating account…';

  try {
    /* TODO: reemplazar con fetch real cuando el backend esté listo
    const res  = await fetch('/api/auth/register', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({
        firstName: firstNameIn.value.trim(),
        lastName : lastNameIn.value.trim(),
        email    : emailIn.value.trim(),
        password : passwordIn.value,
      }),
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Registration failed');

    localStorage.setItem('e500_token', data.token);
    localStorage.setItem('e500_user',  JSON.stringify(data.user));
    window.location.href = '/index.html';
    */

    /* Simulación temporal — quitar cuando haya backend */
    await new Promise(r => setTimeout(r, 800));
    console.log('[register.js] New user:', emailIn.value);
    alert('Backend not connected yet — registration simulated.');

  } catch (err) {
    console.error('[register.js]', err);
    alert(err.message || 'Something went wrong. Please try again.');
  } finally {
    registerBtn.disabled    = false;
    registerBtn.textContent = 'Create my account 🍺';
  }
});