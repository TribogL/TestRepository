/**
 * easter-egg.js
 * Sistema completo del Easter Egg de Error 500.
 *
 * Cómo activarlo : hover 3s sobre el "500" del navbar
 * Cómo desactivarlo : click en el botón pixel flotante (esquina inferior derecha)
 *
 * Incluir en cada página DESPUÉS de navbar.js:
 *   <script src="/src/js/easter-egg.js"></script>
 */

(() => {
  /* ── Rutas de audio ──────────────────────────────── */
  const SONGS = [
    '/public/audio/500 PUB DUNGEON Portal 1.mp3',
    '/public/audio/500 PUB DUNGEON portal 2.mp3',
    '/public/audio/ERROR 500 404 Pub Dance 1.mp3',
    '/public/audio/ERROR 500 404 Pub Dance 2.mp3',
    '/public/audio/ERROR 500 Kernel Panic Ale 1.mp3',
    '/public/audio/ERROR 500 Kernel Panic Ale 2.mp3',
    '/public/audio/ERROR 500 Midnight Debug Session 1.mp3',
    '/public/audio/ERROR 500 Midnight Debug Session 2.mp3',
    '/public/audio/ERROR 500 Neon Nights 1.mp3',
    '/public/audio/ERROR 500 Neon Nights 2.mp3',
    '/public/audio/ERROR 500 Server Crash Anthem 1.mp3',
    '/public/audio/ERROR 500 Server Crash Anthem 2.mp3',
    '/public/audio/ERROR 500 The Bug Is Awake 1.mp3',
    '/public/audio/ERROR 500 The Bug Is Awake 2.mp3',
    '/public/audio/ERROR 500 The Hidden Tavern Below 1.mp3',
    '/public/audio/ERROR 500 The Hidden Tavern Below 2.mp3',
  ];

  /* ── Claves de localStorage ──────────────────────── */
  const KEY_ACTIVE  = 'e500_pixelmode';
  const KEY_INDEX   = 'e500_song_index';
  const KEY_START   = 'e500_song_start';

  /* ── Estado ──────────────────────────────────────── */
  let audio       = null;
  let hoverTimer  = null;
  const HOVER_MS  = 3000;

  /* ── Helpers de estado ───────────────────────────── */
  const isActive = () => localStorage.getItem(KEY_ACTIVE) === 'true';

  function activate() {
    /* Elige canción aleatoria al activar */
    const idx = Math.floor(Math.random() * SONGS.length);
    localStorage.setItem(KEY_ACTIVE, 'true');
    localStorage.setItem(KEY_INDEX,  idx);
    localStorage.setItem(KEY_START,  Date.now());
    location.reload();
  }

  function deactivate() {
    localStorage.removeItem(KEY_ACTIVE);
    localStorage.removeItem(KEY_INDEX);
    localStorage.removeItem(KEY_START);
    if (audio) { audio.pause(); audio = null; }
    location.reload();
  }

  /* ── Audio ───────────────────────────────────────── */
  function startAudio() {
    const idx       = parseInt(localStorage.getItem(KEY_INDEX) ?? '0', 10);
    const startedAt = parseInt(localStorage.getItem(KEY_START) ?? '0', 10);

    audio     = new Audio(SONGS[idx]);
    audio.volume = 0.45;

    /* Cuando el metadata carga, calcula cuánto ha pasado y hace seek */
    audio.addEventListener('loadedmetadata', () => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const seekTo  = elapsed % audio.duration;
      audio.currentTime = seekTo;
      audio.play().catch(() => {
        /* Autoplay bloqueado — espera interacción del usuario */
        document.addEventListener('click', () => audio.play(), { once: true });
      });
    });

    /* Al terminar la canción → elige otra aleatoria ≠ a la actual */
    audio.addEventListener('ended', () => {
      let next;
      do { next = Math.floor(Math.random() * SONGS.length); } while (next === idx);
      localStorage.setItem(KEY_INDEX, next);
      localStorage.setItem(KEY_START, Date.now());
      audio.src = SONGS[next];
      audio.currentTime = 0;
      audio.play();
    });
  }

  /* ── Trigger de activación (hover sobre el "500") ── */
  function setupHoverTrigger() {
    /* Espera a que navbar.js inyecte el navbar */
    const waitForNav = setInterval(() => {
      const brand = document.querySelector('.nav-brand-code');
      if (!brand) return;
      clearInterval(waitForNav);

      brand.style.cursor = 'default';

      brand.addEventListener('mouseenter', () => {
        hoverTimer = setTimeout(() => showCrabPrompt(), HOVER_MS);
      });

      brand.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
        /* Solo elimina a Glitch si el mouse NO está sobre él */
        setTimeout(() => {
          const glitch = document.getElementById('e500-crab');
          if (glitch && !glitch.matches(':hover')) removeCrabPrompt();
        }, 1000);
      });
    }, 1000);
  }

  /* ── Glitch — personaje activador ───────────────────── */
  function showCrabPrompt() {
    if (document.getElementById('e500-crab')) return;

    const el = document.createElement('div');
    el.id = 'e500-crab';
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Activate pixel mode — Glitch');
    el.title = 'Glitch';
    el.innerHTML = `
      <div class="e500-crab-inner">
        <div class="e500-crab-sprite" aria-hidden="true"></div>
        <span class="e500-crab-label">[ GLITCH ]</span>
      </div>
    `;
    el.addEventListener('click', activate);

    /* Si el mouse sale de Glitch sin hacer click, lo elimina */
    el.addEventListener('mouseleave', () => removeCrabPrompt());

    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('e500-crab--visible'));
  }

  function removeCrabPrompt() {
    const el = document.getElementById('e500-crab');
    if (!el) return;
    el.classList.remove('e500-crab--visible');
    /* Espera la animación de salida antes de eliminar del DOM */
    setTimeout(() => el.remove(), 300);
  }

  /* ── Botón flotante de desactivación ─────────────── */
  function injectDeactivateButton() {
    const btn = document.createElement('button');
    btn.id = 'e500-off-btn';
    btn.setAttribute('aria-label', 'Deactivate pixel mode');
    btn.title = 'Deactivate pixel mode';
    btn.innerHTML = `
      <div class="e500-off-sprite" aria-hidden="true"></div>
      <span class="e500-off-label">[ OFF ]</span>
    `;
    btn.addEventListener('click', deactivate);
    document.body.appendChild(btn);
  }

  /* ── Estilos inyectados ───────────────────────────── */
  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      /* ── CRAB PROMPT ────────────────────────────────── */
      #e500-crab {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.6);
        opacity: 0;
        transition: transform .35s cubic-bezier(.34,1.56,.64,1), opacity .25s ease;
        z-index: 9999;
        cursor: pointer;
        text-align: center;
      }
      #e500-crab.e500-crab--visible {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
      }
      .e500-crab-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }

      /* Sprite pixel art del personaje activador (placeholder — reemplaza con tu personaje) */
      .e500-crab-sprite {
        width: 64px;
        height: 64px;
        image-rendering: pixelated;
        background:
          /* Pixel art de un "bug" / bicho 8-bit básico */
          linear-gradient(to right,
            transparent 0px, transparent 8px,
            #F5A623 8px, #F5A623 16px,
            transparent 16px, transparent 24px,
            #F5A623 24px, #F5A623 32px,
            transparent 32px, transparent 40px,
            #F5A623 40px, #F5A623 48px,
            transparent 48px
          );
        box-shadow:
          /* Cuerpo central en pixel art usando box-shadow */
          16px 8px 0 0 #F5A623,  32px 8px 0 0 #F5A623,
          8px 16px 0 0 #F5A623,  16px 16px 0 0 #0D0804, 24px 16px 0 0 #0D0804, 32px 16px 0 0 #F5A623, 40px 16px 0 0 #F5A623,
          8px 24px 0 0 #F5A623,  16px 24px 0 0 #F5A623, 24px 24px 0 0 #F5A623, 32px 24px 0 0 #F5A623, 40px 24px 0 0 #F5A623,
          8px 32px 0 0 #A63D2F,  16px 32px 0 0 #F5A623, 24px 32px 0 0 #F5A623, 32px 32px 0 0 #F5A623, 40px 32px 0 0 #A63D2F,
          16px 40px 0 0 #F5A623, 24px 40px 0 0 #F5A623, 32px 40px 0 0 #F5A623,
          8px 48px 0 0 #F5A623,  40px 48px 0 0 #F5A623;
        animation: e500-float 1.2s ease-in-out infinite;
      }

      @keyframes e500-float {
        0%, 100% { transform: translateY(0); }
        50%       { transform: translateY(-8px); }
      }

      .e500-crab-label {
        font-family: 'Consolas', monospace;
        font-size: 0.75rem;
        color: #F5A623;
        letter-spacing: .18em;
        text-shadow: 0 0 8px rgba(245,166,35,.6);
        animation: e500-blink 1s step-start infinite;
      }

      @keyframes e500-blink {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0; }
      }

      /* Overlay oscuro detrás del prompt */
      #e500-crab::before {
        content: '';
        position: fixed;
        inset: 0;
        background: rgba(13,8,4,.75);
        z-index: -1;
      }

      /* ── OFF BUTTON ─────────────────────────────────── */
      #e500-off-btn {
        position: fixed;
        bottom: 1.5rem;
        right: 1.5rem;
        z-index: 9998;
        background: #1C1008;
        border: 1px solid #F5A623;
        border-radius: 4px;
        padding: 0.5rem 0.75rem;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        transition: background .2s;
      }
      #e500-off-btn:hover { background: #2a1a08; }

      .e500-off-sprite {
        width: 24px;
        height: 24px;
        image-rendering: pixelated;
        /* Mini sprite placeholder — reemplaza con tu personaje cuando lo tengas */
        background: #F5A623;
        clip-path: polygon(
          0% 40%, 20% 40%, 20% 0%,  40% 0%, 40% 40%,
          60% 40%, 60% 0%, 80% 0%,  80% 40%, 100% 40%,
          100% 100%, 0% 100%
        );
      }

      .e500-off-label {
        font-family: 'Consolas', monospace;
        font-size: 0.6rem;
        color: #F5A623;
        letter-spacing: .1em;
      }

      /* ── PIXEL MODE — body class ────────────────────── */
      body.e500-pixel-mode {
        image-rendering: pixelated;
      }

      /* Scanline effect en modo pixel */
      body.e500-pixel-mode::after {
        content: '';
        position: fixed;
        inset: 0;
        background: repeating-linear-gradient(
          to bottom,
          transparent 0px,
          transparent 3px,
          rgba(0,0,0,.08) 3px,
          rgba(0,0,0,.08) 4px
        );
        pointer-events: none;
        z-index: 9990;
      }
    `;
    document.head.appendChild(style);
  }

  /* ── Init ────────────────────────────────────────── */
  function init() {
    injectStyles();

    if (isActive()) {
      document.body.classList.add('e500-pixel-mode');
      startAudio();
      injectDeactivateButton();
    }

    setupHoverTrigger();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();