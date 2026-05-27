/**
 * calendar.js
 * Lightweight reusable calendar date picker.
 *
 * Usage:
 *   const picker = new CalendarPicker({
 *     inputId  : 'resDate',       // hidden input that stores YYYY-MM-DD
 *     displayId: 'resDateDisplay',// visible styled field
 *     minDate  : new Date(),      // optional — disable past dates
 *     onChange : (isoDate) => {}  // optional callback
 *   });
 */

class CalendarPicker {
  constructor({ inputId, displayId, minDate = null, onChange = null }) {
    this.input     = document.getElementById(inputId);
    this.display   = document.getElementById(displayId);
    this.minDate   = minDate ? this._stripTime(minDate) : null;
    this.onChange  = onChange;
    this.selected  = null;
    this.viewing   = new Date();
    this.viewing.setDate(1);
    this.open      = false;
    this.popup     = null;

    if (!this.input || !this.display) return;

    this._injectStyles();
    this._buildPopup();
    this._bindEvents();
  }

  /* ── Private helpers ──────────────────── */

  _stripTime(d) {
    const c = new Date(d);
    c.setHours(0,0,0,0);
    return c;
  }

  _isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }

  _friendlyDate(d) {
    return d.toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric',
      month  : 'long',  day : 'numeric',
    });
  }

  _sameDay(a, b) {
    return a && b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth()    === b.getMonth()    &&
      a.getDate()     === b.getDate();
  }

  /* ── Build DOM ────────────────────────── */

  _buildPopup() {
    this.popup = document.createElement('div');
    this.popup.className = 'cal-popup';
    this.popup.setAttribute('role', 'dialog');
    this.popup.setAttribute('aria-label', 'Date picker');
    this.popup.innerHTML = `
      <div class="cal-header">
        <button class="cal-nav" id="${this.input.id}-prev" aria-label="Previous month">‹</button>
        <span class="cal-month-label" id="${this.input.id}-label"></span>
        <button class="cal-nav" id="${this.input.id}-next" aria-label="Next month">›</button>
      </div>
      <div class="cal-weekdays">
        <span>Su</span><span>Mo</span><span>Tu</span>
        <span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
      </div>
      <div class="cal-days" id="${this.input.id}-days"></div>
    `;

    /* Position relative to the display field */
    this.display.parentElement.style.position = 'relative';
    this.display.parentElement.appendChild(this.popup);

    this.popup
      .querySelector(`#${this.input.id}-prev`)
      .addEventListener('click', e => { e.stopPropagation(); this._prevMonth(); });
    this.popup
      .querySelector(`#${this.input.id}-next`)
      .addEventListener('click', e => { e.stopPropagation(); this._nextMonth(); });

    this._render();
  }

  _render() {
    const label   = this.popup.querySelector(`#${this.input.id}-label`);
    const daysEl  = this.popup.querySelector(`#${this.input.id}-days`);
    const today   = this._stripTime(new Date());

    label.textContent = this.viewing.toLocaleDateString('en-US', {
      month: 'long', year: 'numeric',
    });

    const year  = this.viewing.getFullYear();
    const month = this.viewing.getMonth();
    const first = new Date(year, month, 1).getDay();
    const total = new Date(year, month+1, 0).getDate();

    let html = '';

    /* Empty cells before first day */
    for (let i = 0; i < first; i++) {
      html += `<span class="cal-day cal-empty"></span>`;
    }

    for (let d = 1; d <= total; d++) {
      const date     = new Date(year, month, d);
      const isPast   = this.minDate && date < this.minDate;
      const isToday  = this._sameDay(date, today);
      const isSel    = this._sameDay(date, this.selected);
      let cls = 'cal-day';
      if (isPast)   cls += ' cal-disabled';
      if (isToday)  cls += ' cal-today';
      if (isSel)    cls += ' cal-selected';

      html += `<button class="${cls}" data-date="${this._isoDate(date)}"
                       ${isPast ? 'disabled' : ''}
                       aria-label="${this._friendlyDate(date)}"
                       aria-pressed="${isSel}">${d}</button>`;
    }

    daysEl.innerHTML = html;

    daysEl.querySelectorAll('.cal-day:not(.cal-disabled)').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        this._selectDate(btn.dataset.date);
      });
    });
  }

  _prevMonth() {
    this.viewing.setMonth(this.viewing.getMonth() - 1);
    this._render();
  }

  _nextMonth() {
    this.viewing.setMonth(this.viewing.getMonth() + 1);
    this._render();
  }

  _selectDate(iso) {
    this.selected = this._stripTime(new Date(iso + 'T00:00:00'));
    this.input.value = iso;
    this.display.value = this._friendlyDate(this.selected);
    this.display.classList.remove('is-error');
    document.getElementById(this.input.id + 'Error')?.classList.remove('visible');
    if (this.onChange) this.onChange(iso);
    this._close();
    this._render();
  }

  /* ── Open / close ─────────────────────── */

  _open() {
    if (this.open) return;
    this.open = true;
    this.popup.classList.add('cal-popup--open');
    /* Navigate to selected month if one is set */
    if (this.selected) {
      this.viewing = new Date(this.selected.getFullYear(), this.selected.getMonth(), 1);
      this._render();
    }
  }

  _close() {
    this.open = false;
    this.popup.classList.remove('cal-popup--open');
  }

  /* ── Events ───────────────────────────── */

  _bindEvents() {
    this.display.addEventListener('click', e => {
      e.stopPropagation();
      this.open ? this._close() : this._open();
    });

    this.display.setAttribute('readonly', true);
    this.display.style.cursor = 'pointer';

    /* Close on outside click */
    document.addEventListener('click', () => this._close());
    this.popup.addEventListener('click', e => e.stopPropagation());
  }

  /* ── Inject styles ────────────────────── */

  _injectStyles() {
    if (document.getElementById('cal-styles')) return;
    const s = document.createElement('style');
    s.id = 'cal-styles';
    s.textContent = `
      .cal-popup {
        display: none;
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        width: 280px;
        background: #1C1008;
        border: 1px solid rgba(245,166,35,.2);
        border-radius: 6px;
        z-index: 500;
        box-shadow: 0 12px 36px rgba(0,0,0,.5);
        overflow: hidden;
      }

      .cal-popup--open { display: block; }

      .cal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid rgba(242,232,213,.06);
      }

      .cal-month-label {
        font-family: 'Consolas', monospace;
        font-size: 0.875rem;
        font-weight: 700;
        color: var(--gold);
      }

      .cal-nav {
        background: none;
        border: none;
        color: rgba(242,232,213,.5);
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0.1rem 0.4rem;
        border-radius: 3px;
        transition: color .15s, background .15s;
        line-height: 1;
      }

      .cal-nav:hover {
        color: var(--gold);
        background: rgba(245,166,35,.08);
      }

      .cal-weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        padding: 0.5rem 0.75rem 0.25rem;
        gap: 2px;
      }

      .cal-weekdays span {
        font-size: 0.65rem;
        color: rgba(242,232,213,.25);
        text-align: center;
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      .cal-days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        padding: 0.25rem 0.75rem 0.75rem;
        gap: 2px;
      }

      .cal-day {
        background: none;
        border: 1px solid transparent;
        border-radius: 4px;
        color: rgba(242,232,213,.65);
        font-family: 'DM Sans', sans-serif;
        font-size: 0.8rem;
        padding: 0.35rem 0;
        cursor: pointer;
        text-align: center;
        transition: background .12s, color .12s, border-color .12s;
      }

      .cal-day:hover:not(:disabled) {
        background: rgba(245,166,35,.1);
        border-color: rgba(245,166,35,.2);
        color: var(--cream);
      }

      .cal-day.cal-today {
        border-color: rgba(245,166,35,.3);
        color: var(--gold);
        font-weight: 500;
      }

      .cal-day.cal-selected {
        background: var(--gold) !important;
        border-color: var(--gold) !important;
        color: #0D0804 !important;
        font-weight: 700;
      }

      .cal-day.cal-disabled {
        color: rgba(242,232,213,.15);
        cursor: not-allowed;
      }

      .cal-day.cal-empty {
        border: none;
        cursor: default;
      }
    `;
    document.head.appendChild(s);
  }
}

window.CalendarPicker = CalendarPicker;