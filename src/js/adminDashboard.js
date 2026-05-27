/**
 * adminDashboard.js
 * Dashboard de administración con dos niveles de rol:
 *   admin → acceso completo
 *   staff → acceso limitado (sin CRUD de productos/eventos,
 *            sin config, sin gestión de usuarios completa)
 *
 * TODO: reemplazar mockAdmin y mock* con fetch() al backend.
 *       El rol vendrá del JWT decodificado: localStorage.getItem('e500_token')
 */

/* ── Mock session ────────────────────────────
   Cambia role a 'staff' para ver la vista del empleado
   ──────────────────────────────────────────── */

const mockAdmin = {
  firstName: 'Camilo',
  lastName : 'Gómez',
  email    : 'camilo@error500bar.com',
  role     : 'admin',   // 'admin' | 'staff'
  initials : 'CG',
};

/* ── Mock data ───────────────────────────── */

const mockKPIs = {
  reservationsToday: 14,
  revenueToday     : 842000,
  activeUsers      : 238,
  eventsThisMonth  : 6,
};

const mockReservations = [
  { id: '#R021', name: 'Carlos M.',  phone: '+57 300 111 2222', date: 'Today',    time: '8:00 PM', guests: 4, section: 'Salon',   status: 'pending'   },
  { id: '#R020', name: 'Luisa R.',   phone: '+57 301 222 3333', date: 'Today',    time: '8:30 PM', guests: 2, section: 'Barra',   status: 'confirmed' },
  { id: '#R019', name: 'Grupo Dev',  phone: '+57 302 333 4444', date: 'Today',    time: '9:00 PM', guests: 8, section: 'Salon',   status: 'pending'   },
  { id: '#R018', name: 'Andrea P.',  phone: '+57 303 444 5555', date: 'Tomorrow', time: '7:00 PM', guests: 3, section: 'Terraza', status: 'confirmed' },
  { id: '#R017', name: 'Mateo V.',   phone: '+57 304 555 6666', date: 'Tomorrow', time: '9:30 PM', guests: 6, section: 'Salon',   status: 'pending'   },
];

const mockOrders = [
  { id: '#0058', user: 'carlos@email.com', product: 'Stout x2 + Debug Board', total: 94000,  status: 'pending'   },
  { id: '#0057', user: 'luisa@email.com',  product: 'Arcade Night Ticket x2',  total: 40000,  status: 'delivered' },
  { id: '#0056', user: 'andres@email.com', product: 'Camiseta Error 500 L',     total: 48000,  status: 'delivered' },
  { id: '#0055', user: 'sofia@email.com',  product: 'Pack Lager x6',            total: 84000,  status: 'pending'   },
];

const mockProducts = [
  { id: 1, name: 'Stout Imperial',   category: 'Beers',     price: 18000, available: true  },
  { id: 2, name: 'Classic Lager',    category: 'Beers',     price: 14000, available: true  },
  { id: 3, name: 'Runtime Error',    category: 'Cocktails', price: 22000, available: true  },
  { id: 4, name: 'Debug Board',      category: 'Food',      price: 38000, available: true  },
  { id: 5, name: 'Sour Tropical',    category: 'Beers',     price: 19000, available: false },
  { id: 6, name: 'Error 500 T-Shirt',category: 'Merch',     price: 45000, available: true  },
];

const mockEvents = [
  { id: 1, name: 'Bug & Brew',       date: 'Jun 7, 2026',  spots: 31, price: 0,     status: 'active'   },
  { id: 2, name: 'Arcade Night',     date: 'Jun 20, 2026', spots: 45, price: 20000, status: 'active'   },
  { id: 3, name: 'LAN Party 500',    date: 'Jun 28, 2026', spots: 8,  price: 35000, status: 'active'   },
  { id: 4, name: 'Synthwave Night',  date: 'Jul 5, 2026',  spots: 62, price: 25000, status: 'active'   },
  { id: 5, name: 'Error 404 Party',  date: 'Jul 19, 2026', spots: 74, price: 30000, status: 'active'   },
];

const mockUsers = [
  { id: '#U001', name: 'Andrés Martínez', email: 'andres@email.com',  role: 'user',  lp: 320, joined: 'Mar 2024' },
  { id: '#U002', name: 'Luisa Rodríguez', email: 'luisa@email.com',   role: 'user',  lp: 85,  joined: 'Jan 2025' },
  { id: '#U003', name: 'Carlos Mesa',     email: 'carlos@email.com',  role: 'user',  lp: 510, joined: 'Nov 2024' },
  { id: '#U004', name: 'Sofía Ramírez',   email: 'sofia@error500bar.com', role: 'admin', lp: 0, joined: 'Jul 2019' },
  { id: '#U005', name: 'Diego Muñoz',     email: 'diego@error500bar.com', role: 'staff', lp: 0, joined: 'Aug 2020' },
];

const mockRewards = [
  { id: 1, name: 'Pinta Gratis',       lp: 50,  stock: 20, available: true  },
  { id: 2, name: 'Debug Board',        lp: 150, stock: 8,  available: true  },
  { id: 3, name: 'Camiseta Error 500', lp: 250, stock: 3,  available: true  },
  { id: 4, name: 'Pack 6 Cervezas',    lp: 400, stock: 0,  available: false },
];

/* ── Helpers ─────────────────────────────── */

const STATUS_LABELS = {
  pending  : { label: 'Pending',   cls: 'badge-pending'   },
  confirmed: { label: 'Confirmed', cls: 'badge-confirmed' },
  delivered: { label: 'Delivered', cls: 'badge-delivered' },
  cancelled: { label: 'Cancelled', cls: 'badge-cancelled' },
  active   : { label: 'Active',    cls: 'badge-confirmed' },
};

function badge(status) {
  const s = STATUS_LABELS[status] || { label: status, cls: 'badge-pending' };
  return `<span class="badge ${s.cls}">${s.label}</span>`;
}

function roleBadge(role) {
  const map = { admin: 'Admin', staff: 'Staff', user: 'User' };
  const cls = role === 'admin' ? 'badge-cancelled' : role === 'staff' ? 'badge-upcoming' : 'badge-used';
  return `<span class="badge ${cls}">${map[role] || role}</span>`;
}

function formatPrice(n) {
  return n === 0 ? 'Free' : `$ ${n.toLocaleString('es-CO')}`;
}

const isAdmin = () => mockAdmin.role === 'admin';

/* ── Setup profile ───────────────────────── */

function setupProfile() {
  document.getElementById('adminInitials').textContent = mockAdmin.initials;
  document.getElementById('adminName').textContent =
    `${mockAdmin.firstName} ${mockAdmin.lastName}`;
  document.getElementById('adminRole').textContent =
    mockAdmin.role === 'admin' ? 'Administrator' : 'Staff';
  document.getElementById('adminRole').className =
    `role-badge ${mockAdmin.role}`;

  /* Hide admin-only nav items for staff */
  if (!isAdmin()) {
    document.querySelectorAll('[data-admin-only]').forEach(el => {
      el.style.display = 'none';
    });
  }
}

/* ── Render overview ─────────────────────── */

function renderOverview() {
  document.getElementById('kpiReservations').textContent =
    mockKPIs.reservationsToday;
  document.getElementById('kpiRevenue').textContent =
    isAdmin() ? formatPrice(mockKPIs.revenueToday) : '—';
  document.getElementById('kpiUsers').textContent =
    mockKPIs.activeUsers;
  document.getElementById('kpiEvents').textContent =
    mockKPIs.eventsThisMonth;

  if (!isAdmin()) {
    document.getElementById('kpiRevenueCard').style.opacity = '.4';
    document.getElementById('kpiRevenueCard').title =
      'Financial data — Admin only';
  }

  /* Mini bar chart — reservations last 7 days */
  const bars   = [8, 14, 11, 18, 7, 20, 14];
  const days   = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const maxVal = Math.max(...bars);
  const chartEl = document.getElementById('barChart');
  if (chartEl) {
    chartEl.innerHTML = bars.map((v, i) => `
      <div class="bar-col" style="position:relative">
        <div class="bar-fill ${i === 5 ? 'highlight' : ''}"
             style="height:${Math.round((v / maxVal) * 90)}px"></div>
        <span class="bar-label">${days[i]}</span>
      </div>
    `).join('');
  }

  /* Recent reservations mini list */
  const recentEl = document.getElementById('recentResList');
  if (recentEl) {
    recentEl.innerHTML = mockReservations.slice(0, 4).map(r => `
      <tr>
        <td>${r.name}</td>
        <td>${r.time}</td>
        <td>${r.guests}p · ${r.section}</td>
        <td>${badge(r.status)}</td>
        <td>
          ${r.status === 'pending'
            ? `<button class="btn-row-action btn-confirm"
                onclick="confirmReservation('${r.id}')">Confirm</button>`
            : ''}
        </td>
      </tr>
    `).join('');
  }
}

/* ── Render reservations ─────────────────── */

function renderReservations() {
  const tbody = document.getElementById('allReservesBody');
  if (!tbody) return;

  tbody.innerHTML = mockReservations.map(r => `
    <tr>
      <td class="cell-id">${r.id}</td>
      <td>${r.name}</td>
      <td>${r.phone}</td>
      <td>${r.date} · ${r.time}</td>
      <td>${r.guests} guests</td>
      <td>${r.section}</td>
      <td>${badge(r.status)}</td>
      <td>
        ${r.status === 'pending'
          ? `<button class="btn-row-action btn-confirm"
              onclick="confirmReservation('${r.id}')">Confirm</button>`
          : ''}
        ${isAdmin()
          ? `<button class="btn-row-action btn-delete"
              onclick="cancelReservation('${r.id}')">Cancel</button>`
          : ''}
      </td>
    </tr>
  `).join('');
}

/* ── Render orders ───────────────────────── */

function renderOrders() {
  const tbody = document.getElementById('ordersBody');
  if (!tbody) return;

  tbody.innerHTML = mockOrders.map(o => `
    <tr>
      <td class="cell-id">${o.id}</td>
      <td>${o.user}</td>
      <td>${o.product}</td>
      <td class="cell-price">${formatPrice(o.total)}</td>
      <td>${badge(o.status)}</td>
      <td>
        ${o.status === 'pending'
          ? `<button class="btn-row-action btn-confirm"
              onclick="markDelivered('${o.id}')">Mark delivered</button>`
          : ''}
      </td>
    </tr>
  `).join('');
}

/* ── Render products (admin only) ────────── */

function renderProducts() {
  const tbody = document.getElementById('productsBody');
  if (!tbody) return;

  tbody.innerHTML = mockProducts.map(p => `
    <tr>
      <td class="cell-id">#${p.id}</td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td class="cell-price">${formatPrice(p.price)}</td>
      <td>
        <label class="toggle" title="Toggle availability">
          <input type="checkbox" ${p.available ? 'checked' : ''}
                 onchange="toggleProduct(${p.id}, this.checked)">
          <div class="toggle-track"></div>
          <div class="toggle-thumb"></div>
        </label>
      </td>
      <td>
        <button class="btn-row-action">Edit</button>
        <button class="btn-row-action btn-delete"
                onclick="deleteProduct(${p.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

/* ── Render events (admin only) ──────────── */

function renderEvents() {
  const tbody = document.getElementById('eventsBody');
  if (!tbody) return;

  tbody.innerHTML = mockEvents.map(e => `
    <tr>
      <td class="cell-id">#${e.id}</td>
      <td>${e.name}</td>
      <td>${e.date}</td>
      <td>${e.spots} left</td>
      <td class="cell-price">${formatPrice(e.price)}</td>
      <td>${badge(e.status)}</td>
      <td>
        <button class="btn-row-action">Edit</button>
        <button class="btn-row-action btn-delete"
                onclick="deleteEvent(${e.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

/* ── Render users ────────────────────────── */

function renderUsers() {
  const tbody = document.getElementById('usersBody');
  if (!tbody) return;

  tbody.innerHTML = mockUsers.map(u => `
    <tr>
      <td class="cell-id">${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${roleBadge(u.role)}</td>
      <td style="font-family:'Consolas',monospace;color:var(--gold)">
        ${u.lp > 0 ? u.lp.toLocaleString() + ' LP' : '—'}
      </td>
      <td>${u.joined}</td>
      ${isAdmin() ? `
        <td>
          <button class="btn-row-action">Edit</button>
          ${u.role !== 'admin'
            ? `<button class="btn-row-action btn-delete"
                onclick="deleteUser('${u.id}')">Remove</button>`
            : ''}
        </td>
      ` : '<td>—</td>'}
    </tr>
  `).join('');
}

/* ── Render rewards ──────────────────────── */

function renderRewards() {
  const tbody = document.getElementById('rewardsBody');
  if (!tbody) return;

  tbody.innerHTML = mockRewards.map(r => `
    <tr>
      <td class="cell-id">#${r.id}</td>
      <td>${r.name}</td>
      <td style="font-family:'Consolas',monospace;color:var(--gold)">${r.lp.toLocaleString()} LP</td>
      <td>${r.stock}</td>
      <td>
        <label class="toggle">
          <input type="checkbox" ${r.available ? 'checked' : ''}
                 onchange="toggleReward(${r.id}, this.checked)">
          <div class="toggle-track"></div>
          <div class="toggle-thumb"></div>
        </label>
      </td>
      <td>
        <button class="btn-row-action">Edit</button>
        ${isAdmin()
          ? `<button class="btn-row-action btn-delete"
              onclick="deleteReward(${r.id})">Delete</button>`
          : ''}
      </td>
    </tr>
  `).join('');
}

/* ── Actions (mock — TODO: conectar con backend) ── */

function confirmReservation(id) {
  const r = mockReservations.find(x => x.id === id);
  if (r) { r.status = 'confirmed'; renderReservations(); renderOverview(); }
}

function cancelReservation(id) {
  if (!confirm(`Cancel reservation ${id}?`)) return;
  const i = mockReservations.findIndex(x => x.id === id);
  if (i !== -1) { mockReservations.splice(i, 1); renderReservations(); renderOverview(); }
}

function markDelivered(id) {
  const o = mockOrders.find(x => x.id === id);
  if (o) { o.status = 'delivered'; renderOrders(); }
}

function toggleProduct(id, val) {
  const p = mockProducts.find(x => x.id === id);
  if (p) p.available = val;
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  const i = mockProducts.findIndex(x => x.id === id);
  if (i !== -1) { mockProducts.splice(i, 1); renderProducts(); }
}

function deleteEvent(id) {
  if (!confirm('Delete this event?')) return;
  const i = mockEvents.findIndex(x => x.id === id);
  if (i !== -1) { mockEvents.splice(i, 1); renderEvents(); }
}

function deleteUser(id) {
  if (!confirm(`Remove user ${id}?`)) return;
  const i = mockUsers.findIndex(x => x.id === id);
  if (i !== -1) { mockUsers.splice(i, 1); renderUsers(); }
}

function toggleReward(id, val) {
  const r = mockRewards.find(x => x.id === id);
  if (r) r.available = val;
}

function deleteReward(id) {
  if (!confirm('Delete this reward?')) return;
  const i = mockRewards.findIndex(x => x.id === id);
  if (i !== -1) { mockRewards.splice(i, 1); renderRewards(); }
}

/* Expose to onclick handlers */
window.confirmReservation = confirmReservation;
window.cancelReservation  = cancelReservation;
window.markDelivered      = markDelivered;
window.toggleProduct      = toggleProduct;
window.deleteProduct      = deleteProduct;
window.deleteEvent        = deleteEvent;
window.deleteUser         = deleteUser;
window.toggleReward       = toggleReward;
window.deleteReward       = deleteReward;

/* ── Section switching ───────────────────── */

function switchSection(id) {
  document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
  document.getElementById(id)?.classList.add('active');
  document.querySelector(`.sidebar-nav a[data-section="${id}"]`)?.classList.add('active');
}

document.querySelectorAll('.sidebar-nav a[data-section]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    switchSection(link.dataset.section);
  });
});

/* ── Init ────────────────────────────────── */

document.body.classList.add("is-dashboard");
setupProfile();
renderOverview();
renderReservations();
renderOrders();
if (isAdmin()) { renderProducts(); renderEvents(); }
renderUsers();
renderRewards();
switchSection('sec-overview');