// Panel privado "Agenda Mishu-K" v2: Resumen de mañana, vista minimalista, bloqueos, stock, reseñas moderadas y Top 10
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  CELEBRATION_TYPES,
  PRODUCTS
} from './data.js';
import {
  getSettings,
  saveSettings,
  getOrders,
  getTomorrowOrders,
  saveOrder,
  updateOrder,
  deleteOrder,
  clearDemoOrders,
  getCelebrations,
  saveCelebration,
  updateCelebration,
  deleteCelebration,
  getDueCelebrations,
  getDirectorySummary,
  getTopClientsOfYear,
  getProductStock,
  setProductStock,
  adjustProductStock,
  restoreStockForItems,
  getEffectiveProduct,
  saveProductOverride,
  resetProductOverride,
  getProductionChecks,
  toggleProductionCheck,
  clearProductionChecks,
  compressImageFile,
  isDateBlocked,
  getBlockedDateEntry,
  toggleBlockedDate,
  getReviews,
  getPendingReviews,
  updateReviewStatus,
  deleteReview,
  formatCurrency,
  formatHumanDate,
  formatMonthYear,
  formatYMD,
  todayYMD,
  addDaysYMD,
  formatMixSummary,
  decodeOrderFromParam,
  decodeCelebrationFromParam,
  exportBackupJSON,
  importBackupJSON,
  exportOrdersCSV
} from './store.js';
import {
  requestNotificationPermission,
  renderTemplate,
  formatNaturalOrderItems,
  buildAdminNotificationWhatsAppUrl,
  buildCelebrationReminderWhatsAppUrl,
  buildStockBroadcastMessage,
  buildEmailNotificationUrl,
  downloadOrderICS,
  downloadCelebrationICS,
  playGentleChime
} from './notifications.js';
import { escapeHtml, escapeAttr } from './ui-storefront.js';

let adminState = {
  unlocked: sessionStorage.getItem('mishuk_admin_unlocked') === '1',
  tab: 'orders', // 'orders' | 'production' | 'calendar' | 'stock' | 'reminders' | 'reviews' | 'clients'
  quickView: 'active', // 'active' | 'due' | 'all'
  prodRange: 'today', // 'today' | 'tomorrow' | 'week'
  catalogSubTab: 'stock', // 'stock' | 'catalog'
  catalogFilter: 'all', // 'all' | 'pasteles' | 'postres' | 'temporada' | 'eventos'
  search: '',
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedCalDate: todayYMD()
};

const SVG_BELL = (active) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 7h18s-3 0-3-7"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>${active ? '' : '<line x1="3" y1="3" x2="21" y2="21"/>'}</svg>`;
const SVG_IMPORT = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
const SVG_GEAR = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
const SVG_WA = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const SVG_SEARCH = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;

export function renderAdmin(container, callbacks) {
  const settings = getSettings();

  if (settings.pinEnabled && !adminState.unlocked) {
    renderPinGate(container, settings, callbacks);
    return;
  }

  const orders = getOrders();
  const today = todayYMD();
  const tomorrow = addDaysYMD(today, 1);
  const dueCels = getDueCelebrations();
  const pendingReviews = getPendingReviews();
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const todayCount = orders.filter((o) => o.deliveryDate === today && o.status !== 'cancelled').length;
  const tomorrowCount = orders.filter((o) => o.deliveryDate === tomorrow && o.status !== 'cancelled').length;
  const dueCelCount = dueCels.filter((c) => c._isDue).length;

  container.innerHTML = `
    <div class="container agenda-shell">
      <div class="agenda-header-min">
        <div>
          <h2>Agenda</h2>
          <p class="agenda-summary-line">
            <span>${todayCount} hoy</span>
            <span class="meta-dot">·</span>
            <span>${tomorrowCount} mañana</span>
            <span class="meta-dot">·</span>
            <span class="${pendingCount > 0 ? 'agenda-summary-accent' : ''}">${pendingCount} por confirmar</span>
          </p>
        </div>
        <div class="agenda-header-tools">
          <button class="agenda-icon-btn ${settings.notificationsEnabled ? 'is-active' : ''}" id="toggleNotifBtn" title="${settings.notificationsEnabled ? 'Alertas activas' : 'Activar alertas'}" aria-label="Alertas">
            ${SVG_BELL(settings.notificationsEnabled)}
          </button>
          <button class="agenda-icon-btn" id="openImportBtn" title="Importar enlace" aria-label="Importar enlace">
            ${SVG_IMPORT}
          </button>
          <button class="agenda-icon-btn" id="openSettingsBtn" title="Ajustes" aria-label="Ajustes">
            ${SVG_GEAR}
          </button>
          <button class="btn btn-primary btn-sm agenda-new-btn" id="newManualOrderBtn">+ Pedido</button>
        </div>
      </div>

      <!-- Pestañas minimalistas de 1 palabra -->
      <nav class="agenda-tabs-min" aria-label="Secciones de la agenda">
        <button class="agenda-tab-btn ${adminState.tab === 'orders' ? 'is-active' : ''}" data-atab="orders">Pedidos</button>
        <button class="agenda-tab-btn ${adminState.tab === 'production' ? 'is-active' : ''}" data-atab="production">Producción</button>
        <button class="agenda-tab-btn ${adminState.tab === 'calendar' ? 'is-active' : ''}" data-atab="calendar">Calendario</button>
        <button class="agenda-tab-btn ${adminState.tab === 'stock' ? 'is-active' : ''}" data-atab="stock">Catálogo</button>
        <button class="agenda-tab-btn ${adminState.tab === 'reminders' ? 'is-active' : ''}" data-atab="reminders">
          Recordatorios${dueCelCount > 0 ? `<span class="agenda-tab-dot">${dueCelCount}</span>` : ''}
        </button>
        <button class="agenda-tab-btn ${adminState.tab === 'reviews' ? 'is-active' : ''}" data-atab="reviews">
          Reseñas${pendingReviews.length > 0 ? `<span class="agenda-tab-dot">${pendingReviews.length}</span>` : ''}
        </button>
        <button class="agenda-tab-btn ${adminState.tab === 'clients' ? 'is-active' : ''}" data-atab="clients">Clientes</button>
      </nav>

      <div id="adminTabBody"></div>
    </div>
  `;

  container.querySelector('#toggleNotifBtn')?.addEventListener('click', async () => {
    if (!settings.notificationsEnabled) {
      const res = await requestNotificationPermission();
      saveSettings({ notificationsEnabled: true });
      playGentleChime();
      callbacks.showToast(
        res.granted
          ? '🔔 Alertas activadas (incluye resumen de mañana)'
          : '🔔 Alertas internas activadas (usa Guardar alarma para tu calendario)',
        'success'
      );
    } else {
      saveSettings({ notificationsEnabled: false });
      callbacks.showToast('Alertas pausadas', 'info');
    }
    renderAdmin(container, callbacks);
  });

  container.querySelector('#openImportBtn')?.addEventListener('click', () => openManualImportModal(container, callbacks));
  container.querySelector('#newManualOrderBtn')?.addEventListener('click', () => openManualOrderModal(container, callbacks));
  container.querySelector('#openSettingsBtn')?.addEventListener('click', () => openSettingsModal(container, callbacks));

  container.querySelectorAll('[data-atab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.tab = btn.dataset.atab;
      renderAdmin(container, callbacks);
    });
  });

  const body = container.querySelector('#adminTabBody');
  if (adminState.tab === 'orders') renderOrdersTab(body, container, orders, settings, callbacks);
  else if (adminState.tab === 'production') renderProductionTab(body, container, orders, settings, callbacks);
  else if (adminState.tab === 'calendar') renderCalendarTab(body, container, orders, settings, callbacks);
  else if (adminState.tab === 'stock') renderCatalogTab(body, container, settings, callbacks);
  else if (adminState.tab === 'reminders') renderRemindersTab(body, container, dueCels, settings, callbacks);
  else if (adminState.tab === 'reviews') renderReviewsTab(body, container, callbacks);
  else renderClientsTab(body, settings);
}

function renderPinGate(container, settings, callbacks) {
  container.innerHTML = `
    <div class="container">
      <div class="pin-gate">
        <div class="brand-logo-wrap brand-logo-wrap--lg" style="margin:0 auto;">
          <img src="./assets/logo-mishuk.png" alt="Mishu-K">
        </div>
        <h2>Agenda Mishu-K</h2>
        <p style="margin:0 0 18px; color:var(--muted); font-size:0.9rem;">
          Ingresa el PIN privado para gestionar pedidos, stock, bloqueos y reseñas.
        </p>
        <form id="pinForm" style="display:flex; flex-direction:column; gap:12px;">
          <input class="input" type="password" id="pinInput" inputmode="numeric" maxlength="8" placeholder="PIN (4 dígitos)" style="text-align:center; font-size:1.3rem; letter-spacing:0.25em;" required>
          <button class="btn btn-primary btn-block" type="submit">Entrar a mi agenda</button>
        </form>
        <p style="margin:14px 0 0; font-size:0.78rem; color:var(--muted);">
          PIN de prueba: <strong>${escapeHtml(settings.adminPin || '1234')}</strong> (editable en Ajustes).
        </p>
      </div>
    </div>
  `;

  container.querySelector('#pinForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#pinInput').value.trim();
    if (val === String(settings.adminPin || '1234')) {
      adminState.unlocked = true;
      sessionStorage.setItem('mishuk_admin_unlocked', '1');
      callbacks.showToast('💙 ¡Bienvenida a tu Agenda Mishu-K!', 'success');
      renderAdmin(container, callbacks);
    } else {
      callbacks.showToast('PIN incorrecto. Intenta nuevamente.', 'warn');
    }
  });
}

// ---------- 1. Pedidos (Ultra-minimalista) ----------
function renderOrdersTab(body, rootContainer, allOrders, settings, callbacks) {
  const today = todayYMD();
  const tomorrow = addDaysYMD(today, 1);
  const q = adminState.search.trim().toLowerCase();
  const hasDue = (o) => Number(o.balanceDue || 0) > 0 && o.paymentStatus !== 'paid' && o.status !== 'cancelled';

  const activeCount = allOrders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;
  const dueCount = allOrders.filter((o) => hasDue(o)).length;

  const filtered = allOrders
    .filter((o) => {
      if (adminState.quickView === 'active' && ['delivered', 'cancelled'].includes(o.status)) return false;
      if (adminState.quickView === 'due' && !hasDue(o)) return false;
      if (q) {
        const itemsHay = (o.items || []).map((i) => i.name).join(' ');
        const hay = `${o.code} ${o.customer?.name} ${o.customer?.cedula} ${o.customer?.whatsapp} ${itemsHay} ${o.forWhom || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (a.deliveryDate || '').localeCompare(b.deliveryDate || '') || (a.exactTime || a.timeSlot || '').localeCompare(b.exactTime || b.timeSlot || ''));

  body.innerHTML = `
    <div class="agenda-filter-bar">
      <div class="agenda-search-wrap">
        <span class="agenda-search-icon">${SVG_SEARCH}</span>
        <input type="search" id="adminSearch" placeholder="Buscar cliente o producto..." value="${escapeAttr(adminState.search)}">
      </div>
      <div class="agenda-pill-group" role="tablist" aria-label="Filtrar pedidos">
        <button type="button" class="agenda-pill ${adminState.quickView === 'active' ? 'is-active' : ''}" data-qview="active">Activos <span>${activeCount}</span></button>
        <button type="button" class="agenda-pill ${adminState.quickView === 'due' ? 'is-active' : ''}" data-qview="due">Por cobrar <span>${dueCount}</span></button>
        <button type="button" class="agenda-pill ${adminState.quickView === 'all' ? 'is-active' : ''}" data-qview="all">Todos <span>${allOrders.length}</span></button>
      </div>
    </div>

    ${filtered.length ? renderGroupedOrders(filtered, today, tomorrow, settings) : `
      <div class="empty-state agenda-empty">
        <h4>Sin pedidos aquí</h4>
        <p>${adminState.quickView === 'due' ? 'No tienes saldos pendientes por cobrar.' : 'Prueba cambiar el filtro o buscar otro nombre.'}</p>
      </div>
    `}
  `;

  body.querySelector('#adminSearch')?.addEventListener('input', (e) => {
    adminState.search = e.target.value;
    const pos = e.target.selectionStart;
    renderOrdersTab(body, rootContainer, getOrders(), settings, callbacks);
    const next = body.querySelector('#adminSearch');
    if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch {} }
  });

  body.querySelectorAll('[data-qview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.quickView = btn.dataset.qview;
      renderOrdersTab(body, rootContainer, getOrders(), settings, callbacks);
    });
  });

  body.querySelector('#copyTomorrowListBtn')?.addEventListener('click', async () => {
    const tomOrders = getTomorrowOrders();
    const lines = [
      `Resumen Mishu-K — ${formatHumanDate(tomorrow, true)}`,
      ...tomOrders.map((o) => {
        const items = formatNaturalOrderItems(o.items);
        const payTxt = Number(o.balanceDue || 0) > 0 && o.paymentStatus !== 'paid'
          ? `Saldo pendiente: ${formatCurrency(o.balanceDue)}`
          : 'Pagado';
        return `• Hora: ${o.exactTime || o.timeSlot} — ${o.customer?.name || ''}: ${items} (${payTxt})`;
      })
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      callbacks.showToast('Lista de mañana copiada', 'success');
    } catch {
      callbacks.showToast('No se pudo copiar automáticamente', 'warn');
    }
  });

  bindMiniRowActions(body, rootContainer, settings, callbacks);
}

function renderGroupedOrders(orders, today, tomorrow, settings) {
  const groups = [
    { key: 'today', title: 'Hoy', showDate: false, items: [] },
    { key: 'tomorrow', title: 'Mañana', showDate: false, items: [] },
    { key: 'upcoming', title: 'Próximos', showDate: true, items: [] },
    { key: 'past', title: 'Anteriores', showDate: true, items: [] }
  ];
  orders.forEach((o) => {
    if (o.deliveryDate === today) groups[0].items.push(o);
    else if (o.deliveryDate === tomorrow) groups[1].items.push(o);
    else if ((o.deliveryDate || '') > tomorrow) groups[2].items.push(o);
    else groups[3].items.push(o);
  });

  return groups
    .filter((g) => g.items.length > 0)
    .map((g) => `
      <section class="agenda-group">
        <div class="agenda-group-head">
          <h3 class="agenda-group-title">${g.title} <span class="agenda-group-count">${g.items.length}</span></h3>
          ${g.key === 'tomorrow' ? `<button type="button" class="agenda-link-btn" id="copyTomorrowListBtn">Copiar lista</button>` : ''}
        </div>
        <div class="agenda-list-stack">
          ${g.items.map((o) => renderMiniOrderRow(o, settings, { showDate: g.showDate })).join('')}
        </div>
      </section>
    `).join('');
}

function renderMiniOrderRow(o, settings, opts = {}) {
  const st = ORDER_STATUSES.find((s) => s.id === o.status) || ORDER_STATUSES[0];
  const naturalItems = formatNaturalOrderItems(o.items);
  const horaLabel = o.exactTime || o.timeSlot || 'Por confirmar';
  const timeDisplay = opts.showDate
    ? `${formatHumanDate(o.deliveryDate)} · ${horaLabel}`
    : `Hora: ${horaLabel}`;
  const hasBalanceDue = Number(o.balanceDue || 0) > 0 && o.paymentStatus !== 'paid' && o.status !== 'cancelled';
  const isPaid = o.status !== 'cancelled' && !hasBalanceDue;
  const waQuick = buildAdminNotificationWhatsAppUrl(
    o,
    renderTemplate(settings.templates.confirmed, o),
    settings
  );

  return `
    <article class="agenda-item" data-detail-order="${o.id}" role="button" tabindex="0">
      <div class="agenda-item-row1">
        <strong class="agenda-item-name">${escapeHtml(o.customer?.name || 'Cliente')}</strong>
        <span class="agenda-item-time">${escapeHtml(timeDisplay)}</span>
      </div>
      <div class="agenda-item-row2">${escapeHtml(naturalItems)}</div>
      <div class="agenda-item-row3">
        <div class="agenda-item-status">
          ${hasBalanceDue
            ? `<span class="pay-status-due">Saldo pendiente: ${formatCurrency(o.balanceDue)}</span>`
            : isPaid
              ? `<span class="pay-status-paid">Pagado</span>`
              : `<span class="agenda-item-cancelled">Cancelado</span>`}
          <span class="meta-dot">·</span>
          <span class="agenda-item-stage">${escapeHtml(st.shortLabel)}</span>
        </div>
        <div class="agenda-item-actions">
          <a class="agenda-wa-btn" href="${waQuick}" target="_blank" rel="noopener" title="Escribir por WhatsApp" aria-label="WhatsApp">${SVG_WA}</a>
          <span class="agenda-detail-link">Detalle ›</span>
        </div>
      </div>
    </article>
  `;
}

function bindMiniRowActions(scope, rootContainer, settings, callbacks) {
  scope.querySelectorAll('.agenda-wa-btn').forEach((a) => {
    a.addEventListener('click', (e) => e.stopPropagation());
  });
  scope.querySelectorAll('[data-detail-order]').forEach((el) => {
    el.addEventListener('click', () => {
      const o = getOrders().find((x) => x.id === el.dataset.detailOrder);
      if (o) openOrderDetailModal(o, rootContainer, callbacks);
    });
  });
}

// ---------- 2. Calendario & Bloqueos ----------
function renderCalendarTab(body, rootContainer, allOrders, settings, callbacks) {
  const firstDay = new Date(adminState.calYear, adminState.calMonth, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(adminState.calYear, adminState.calMonth + 1, 0).getDate();
  const today = todayYMD();

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<div class="admin-cal-day is-empty"></div>');

  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = formatYMD(new Date(adminState.calYear, adminState.calMonth, day));
    const dayOrders = allOrders.filter((o) => o.deliveryDate === ymd && o.status !== 'cancelled');
    const hasPending = dayOrders.some((o) => o.status === 'pending');
    const blocked = isDateBlocked(ymd, settings);
    cells.push(`
      <button type="button" class="admin-cal-day ${ymd === adminState.selectedCalDate ? 'is-selected' : ''} ${ymd === today ? 'is-today' : ''} ${blocked ? 'is-blocked' : ''}" data-acal-date="${ymd}">
        <strong style="font-size:0.86rem;">${day}</strong>
        ${blocked ? '<span class="cal-count-pill" style="background:#D94E67;color:#fff;">Cerrado</span>' : dayOrders.length ? `<span class="cal-count-pill ${hasPending ? 'has-pending' : ''}">${dayOrders.length} ped.</span>` : ''}
      </button>
    `);
  }

  const dayList = allOrders
    .filter((o) => o.deliveryDate === adminState.selectedCalDate)
    .sort((a, b) => (a.exactTime || a.timeSlot || '').localeCompare(b.exactTime || b.timeSlot || ''));
  const blockedEntry = getBlockedDateEntry(adminState.selectedCalDate, settings);
  const isSelectedBlocked = Boolean(blockedEntry);

  body.innerHTML = `
    <div class="admin-cal-layout">
      <div class="page-card" style="padding:16px;">
        <div class="cal-header">
          <button type="button" class="cal-nav-btn" id="acalPrev">‹</button>
          <strong>${formatMonthYear(adminState.calYear, adminState.calMonth)}</strong>
          <button type="button" class="cal-nav-btn" id="acalNext">›</button>
        </div>
        <div class="cal-weekdays" style="margin-bottom:6px;">
          <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span>
        </div>
        <div class="cal-days">${cells.join('')}</div>
      </div>

      <div class="page-card" style="padding:18px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h3 style="margin:0; font-family:var(--font-display);">
              ${formatHumanDate(adminState.selectedCalDate, true)}
            </h3>
            ${isSelectedBlocked ? `<p style="margin:4px 0 0; color:#A62B43; font-weight:700; font-size:0.86rem;">🔒 Día bloqueado: ${escapeHtml(typeof blockedEntry === 'string' ? 'Cerrado' : blockedEntry.reason)}</p>` : ''}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${isSelectedBlocked
              ? `<button class="btn btn-secondary btn-sm" id="toggleBlockDayBtn">🔓 Desbloquear día</button>`
              : `<button class="btn btn-danger btn-sm" id="toggleBlockDayBtn">🔒 Bloquear este día (Feriado)</button>`}
          </div>
        </div>

        ${dayList.length ? dayList.map((o) => renderMiniOrderRow(o, settings)).join('') : `
          <div class="empty-state" style="padding:26px 14px;">
            <div class="emoji">${isSelectedBlocked ? '🔒' : '🌤️'}</div>
            <h4>${isSelectedBlocked ? 'Este día está cerrado para nuevos pedidos' : 'Día libre de entregas'}</h4>
            <p style="font-size:0.84rem;">${isSelectedBlocked ? 'Los clientes verán este día como "Cerrado" en el calendario.' : 'No hay pedidos agendados para esta fecha.'}</p>
          </div>
        `}
      </div>
    </div>
  `;

  body.querySelector('#acalPrev')?.addEventListener('click', () => {
    adminState.calMonth -= 1;
    if (adminState.calMonth < 0) { adminState.calMonth = 11; adminState.calYear -= 1; }
    renderCalendarTab(body, rootContainer, getOrders(), getSettings(), callbacks);
  });
  body.querySelector('#acalNext')?.addEventListener('click', () => {
    adminState.calMonth += 1;
    if (adminState.calMonth > 11) { adminState.calMonth = 0; adminState.calYear += 1; }
    renderCalendarTab(body, rootContainer, getOrders(), getSettings(), callbacks);
  });
  body.querySelectorAll('[data-acal-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.selectedCalDate = btn.dataset.acalDate;
      renderCalendarTab(body, rootContainer, getOrders(), getSettings(), callbacks);
    });
  });

  body.querySelector('#toggleBlockDayBtn')?.addEventListener('click', () => {
    if (isSelectedBlocked) {
      toggleBlockedDate(adminState.selectedCalDate);
      callbacks.showToast('🔓 Día desbloqueado y disponible nuevamente', 'success');
      renderCalendarTab(body, rootContainer, getOrders(), getSettings(), callbacks);
    } else {
      openBlockDateModal(adminState.selectedCalDate, body, rootContainer, callbacks);
    }
  });

  bindMiniRowActions(body, rootContainer, settings, callbacks);
}

// ---------- 2. Producción (Checklist de preparación + Resumen de ventas) ----------
function renderProductionTab(body, rootContainer, allOrders, settings, callbacks) {
  const today = todayYMD();
  const tomorrow = addDaysYMD(today, 1);
  const weekEnd = addDaysYMD(today, 6);
  const checks = getProductionChecks();

  const isActiveProd = (o) => !['cancelled', 'delivered'].includes(o.status);
  const inRange = (o, range) => {
    if (!isActiveProd(o) || !o.deliveryDate) return false;
    if (range === 'today') return o.deliveryDate === today;
    if (range === 'tomorrow') return o.deliveryDate === tomorrow;
    return o.deliveryDate >= today && o.deliveryDate <= weekEnd;
  };

  const todayCount = allOrders.filter((o) => inRange(o, 'today')).length;
  const tomorrowCount = allOrders.filter((o) => inRange(o, 'tomorrow')).length;
  const weekCount = allOrders.filter((o) => inRange(o, 'week')).length;

  const rangeOrders = allOrders.filter((o) => inRange(o, adminState.prodRange));

  // Agrupar ítems por producto + tamaño + sabor + relleno + extra
  const groupMap = new Map();
  const eventMixTotals = new Map();

  rangeOrders.forEach((o) => {
    const timeLabel = o.exactTime || (o.timeSlot ? o.timeSlot.split('-')[0].trim() : '');
    (o.items || []).forEach((it) => {
      const key = `${it.productId || it.name}|${it.sizeLabel || ''}|${it.flavor || ''}|${it.filling || ''}|${it.extra || ''}`;
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          key,
          name: it.name || 'Producto',
          image: it.image || './assets/icon-192.png',
          sizeLabel: it.sizeLabel || '',
          flavor: it.flavor || '',
          filling: it.filling || '',
          extra: it.extra || '',
          totalQty: 0,
          orders: []
        });
      }
      const entry = groupMap.get(key);
      entry.totalQty += Number(it.qty || 1);
      entry.orders.push({
        code: o.code,
        customerName: o.customer?.name || 'Cliente',
        deliveryDate: o.deliveryDate,
        time: timeLabel,
        cakeColor: it.cakeColor || '',
        notes: it.notes || ''
      });

      if (Array.isArray(it.mix) && it.mix.length) {
        const mult = Number(it.qty || 1);
        it.mix.forEach((m) => {
          const prev = eventMixTotals.get(m.label) || 0;
          eventMixTotals.set(m.label, prev + Number(m.qty || 0) * mult);
        });
      }
    });
  });

  const groups = Array.from(groupMap.values()).sort((a, b) => b.totalQty - a.totalQty || a.name.localeCompare(b.name));
  const checkPrefix = `${adminState.prodRange}:`;
  const checkedCount = groups.filter((g) => checks[`${checkPrefix}${g.key}`]).length;
  const pct = groups.length ? Math.round((checkedCount / groups.length) * 100) : 0;
  const mixRows = Array.from(eventMixTotals.entries()).sort((a, b) => b[1] - a[1]);

  // Resumen de ventas del mes actual
  const monthPrefix = today.slice(0, 7);
  const monthOrders = allOrders.filter((o) => o.status !== 'cancelled' && (o.deliveryDate || '').startsWith(monthPrefix));
  const monthTotal = monthOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const monthDue = monthOrders.reduce((s, o) => {
    if (o.paymentStatus === 'paid') return s;
    return s + Number(o.balanceDue !== undefined ? o.balanceDue : o.total || 0);
  }, 0);
  const monthPaid = Math.max(0, monthTotal - monthDue);

  // Top 3 productos más pedidos (no cancelados)
  const productCounts = new Map();
  allOrders.filter((o) => o.status !== 'cancelled').forEach((o) => {
    (o.items || []).forEach((it) => {
      const n = it.name || 'Producto';
      productCounts.set(n, (productCounts.get(n) || 0) + Number(it.qty || 1));
    });
  });
  const top3 = Array.from(productCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const topMax = top3[0]?.[1] || 1;

  body.innerHTML = `
    <div class="prod-header-row">
      <div>
        <h3 style="margin:0 0 2px; font-family:var(--font-display);">Producción</h3>
        <p style="margin:0; font-size:0.86rem; color:var(--muted);">Lista agrupada de qué preparar según tus entregas activas.</p>
      </div>
      <div class="agenda-pill-group" role="tablist" aria-label="Rango de producción">
        <button type="button" class="agenda-pill ${adminState.prodRange === 'today' ? 'is-active' : ''}" data-prange="today">Hoy <span>${todayCount}</span></button>
        <button type="button" class="agenda-pill ${adminState.prodRange === 'tomorrow' ? 'is-active' : ''}" data-prange="tomorrow">Mañana <span>${tomorrowCount}</span></button>
        <button type="button" class="agenda-pill ${adminState.prodRange === 'week' ? 'is-active' : ''}" data-prange="week">7 días <span>${weekCount}</span></button>
      </div>
    </div>

    ${groups.length ? `
      <div class="prod-progress-card">
        <div class="prod-progress-head">
          <strong>${checkedCount} de ${groups.length} listos</strong>
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="prod-progress-pct">${pct}%</span>
            ${checkedCount > 0 ? '<button type="button" class="btn btn-ghost btn-sm" id="prodResetChecksBtn">Reiniciar checklist</button>' : ''}
          </div>
        </div>
        <div class="mix-progress">
          <div class="mix-progress-bar ${checkedCount === groups.length ? 'is-complete' : ''}" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="prod-list">
        ${groups.map((g) => {
          const checkKey = `${checkPrefix}${g.key}`;
          const done = Boolean(checks[checkKey]);
          const metaParts = [g.sizeLabel, g.flavor ? `Bizcocho ${g.flavor}` : '', g.filling ? `Relleno ${g.filling}` : '', g.extra].filter(Boolean);
          return `
            <div class="prod-item-card ${done ? 'is-done' : ''}" data-prod-toggle="${escapeAttr(checkKey)}" role="checkbox" aria-checked="${done}" tabindex="0">
              <span class="prod-check-box" aria-hidden="true">${done ? '✓' : ''}</span>
              <div class="prod-item-qty">${g.totalQty}×</div>
              <div class="prod-item-info">
                <strong>${escapeHtml(g.name)}</strong>
                ${metaParts.length ? `<small>${escapeHtml(metaParts.join(' · '))}</small>` : ''}
                <div class="prod-order-chips">
                  ${g.orders.map((ord) => {
                    const when = adminState.prodRange === 'week' ? `${formatHumanDate(ord.deliveryDate)} ${ord.time}`.trim() : ord.time;
                    return `<span class="prod-order-chip">${when ? `${escapeHtml(when)} · ` : ''}${escapeHtml(ord.customerName)}</span>`;
                  }).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="empty-state agenda-empty">
        <h4>Sin producción pendiente</h4>
        <p>No tienes pedidos activos para preparar en este rango.</p>
      </div>
    `}

    ${mixRows.length ? `
      <div class="page-card prod-mix-card">
        <h4>Desglose de bocaditos (Eventos)</h4>
        <div class="prod-mix-grid">
          ${mixRows.map(([label, qty]) => `
            <div class="prod-mix-row">
              <span>${escapeHtml(label)}</span>
              <strong>${qty}</strong>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="prod-sales-section">
      <h4 class="prod-sales-title">Resumen de ventas · ${formatMonthYear(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1)}</h4>
      <div class="prod-kpi-row">
        <div class="prod-kpi-card">
          <small>Ventas del mes</small>
          <strong>${formatCurrency(monthTotal)}</strong>
          <span>${monthOrders.length} ${monthOrders.length === 1 ? 'pedido' : 'pedidos'}</span>
        </div>
        <div class="prod-kpi-card">
          <small>Cobrado</small>
          <strong class="prod-val-paid">${formatCurrency(monthPaid)}</strong>
          <span>Recibido</span>
        </div>
        <div class="prod-kpi-card">
          <small>Por cobrar</small>
          <strong class="prod-val-due">${formatCurrency(monthDue)}</strong>
          <span>Saldo pendiente</span>
        </div>
      </div>

      ${top3.length ? `
        <div class="page-card prod-top-card">
          <h5>Top 3 más pedidos</h5>
          <div class="prod-top-list">
            ${top3.map(([name, count]) => `
              <div class="prod-top-row">
                <div class="prod-top-label">
                  <span>${escapeHtml(name)}</span>
                  <strong>${count}</strong>
                </div>
                <div class="prod-top-track">
                  <div class="prod-top-bar" style="width:${Math.max(10, Math.round((count / topMax) * 100))}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  body.querySelectorAll('[data-prange]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.prodRange = btn.dataset.prange;
      renderProductionTab(body, rootContainer, allOrders, settings, callbacks);
    });
  });

  body.querySelectorAll('[data-prod-toggle]').forEach((el) => {
    el.addEventListener('click', () => {
      toggleProductionCheck(el.dataset.prodToggle);
      renderProductionTab(body, rootContainer, allOrders, settings, callbacks);
    });
  });

  body.querySelector('#prodResetChecksBtn')?.addEventListener('click', () => {
    clearProductionChecks(checkPrefix);
    callbacks.showToast('Checklist reiniciado', 'info');
    renderProductionTab(body, rootContainer, allOrders, settings, callbacks);
  });
}

// ---------- 3. Catálogo: Stock en Vivo + Editor de Catálogo ----------
function renderCatalogTab(body, rootContainer, settings, callbacks) {
  const isStock = adminState.catalogSubTab === 'stock';

  const subNavHtml = `
    <div class="catalog-subtab-bar" role="tablist" aria-label="Opciones de catálogo">
      <button type="button" role="tab" aria-selected="${isStock}" class="agenda-pill ${isStock ? 'is-active' : ''}" data-csub="stock">Stock diario</button>
      <button type="button" role="tab" aria-selected="${!isStock}" class="agenda-pill ${!isStock ? 'is-active' : ''}" data-csub="catalog">Editar catálogo</button>
    </div>
  `;

  if (isStock) {
    const stockProducts = PRODUCTS.filter((p) => p.trackStock).map((p) => getEffectiveProduct(p, settings));
    const broadcastMsg = buildStockBroadcastMessage(settings);

    body.innerHTML = `
      ${subNavHtml}
      <div style="margin-bottom:16px;">
        <h3 style="margin:0 0 4px; font-family:var(--font-display);">Control de Stock Diario</h3>
        <p style="margin:0; font-size:0.86rem; color:var(--muted);">
          Cuando un cliente agenda, se descuenta automáticamente. Al llegar a <strong>0</strong> se marca como “Agotado por hoy”.
        </p>
      </div>

      <div class="stock-grid" style="margin-bottom:20px;">
        ${stockProducts.map((p) => {
          const qty = getProductStock(p.id) ?? 0;
          const badgeCls = qty <= 0 ? 'stock-pill--out' : qty <= 3 ? 'stock-pill--low' : 'stock-pill--ok';
          const badgeTxt = qty <= 0 ? 'Agotado' : qty <= 3 ? `Quedan ${qty}` : `${qty} disp.`;
          return `
            <div class="stock-card">
              <img src="${p.image}" alt="${escapeAttr(p.name)}" decoding="async">
              <div class="stock-card-info">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong>${escapeHtml(p.name)}</strong>
                  <span class="stock-pill ${badgeCls}">${badgeTxt}</span>
                </div>
                <small style="color:var(--muted);">${p.priceLabel}</small>
                <div class="stock-controls">
                  <button class="btn btn-ghost btn-sm" data-stk-delta="${p.id}" data-val="-1">−</button>
                  <input type="number" min="0" class="stock-num-input" data-stk-input="${p.id}" value="${qty}" aria-label="Stock de ${escapeAttr(p.name)}">
                  <button class="btn btn-ghost btn-sm" data-stk-delta="${p.id}" data-val="1">+</button>
                  <button class="btn btn-danger btn-sm" data-stk-zero="${p.id}">Agotado (0)</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="page-card" style="background:linear-gradient(135deg, var(--celeste-50) 0%, #FFFFFF 100%);">
        <h4 style="margin:0 0 6px; font-family:var(--font-display);">Avisar a clientes que ya hay stock disponible</h4>
        <p style="margin:0 0 10px; font-size:0.84rem; color:var(--muted);">
          Copia este mensaje listo con tus cantidades actuales o ábrelo en WhatsApp para tu lista de difusión / estados:
        </p>
        <textarea class="textarea" id="stockBroadcastBox" style="min-height:130px;">${escapeHtml(broadcastMsg)}</textarea>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
          <button class="btn btn-primary btn-sm" id="copyStockMsgBtn">Copiar aviso</button>
          <a class="btn btn-whatsapp btn-sm" href="https://wa.me/?text=${encodeURIComponent(broadcastMsg)}" target="_blank" rel="noopener">Compartir en WhatsApp</a>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-csub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminState.catalogSubTab = btn.dataset.csub;
        renderCatalogTab(body, rootContainer, getSettings(), callbacks);
      });
    });

    body.querySelectorAll('[data-stk-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adjustProductStock(btn.dataset.stkDelta, Number(btn.dataset.val));
        renderCatalogTab(body, rootContainer, getSettings(), callbacks);
      });
    });

    body.querySelectorAll('[data-stk-zero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setProductStock(btn.dataset.stkZero, 0);
        callbacks.showToast('Marcado como Agotado (0)', 'info');
        renderCatalogTab(body, rootContainer, getSettings(), callbacks);
      });
    });

    body.querySelectorAll('[data-stk-input]').forEach((input) => {
      input.addEventListener('change', () => {
        setProductStock(input.dataset.stkInput, Number(input.value || 0));
        callbacks.showToast('Stock actualizado', 'success');
        renderCatalogTab(body, rootContainer, getSettings(), callbacks);
      });
    });

    body.querySelector('#copyStockMsgBtn')?.addEventListener('click', async () => {
      const txt = body.querySelector('#stockBroadcastBox')?.value || broadcastMsg;
      try {
        await navigator.clipboard.writeText(txt);
        callbacks.showToast('Aviso de stock copiado', 'success');
      } catch {
        callbacks.showToast('Selecciona y copia el texto manualmente', 'info');
      }
    });
    return;
  }

  // Subpestaña: Editar catálogo (precios, fotos, nombres, pausar)
  const overrides = settings.productOverrides || {};
  const filters = [
    { id: 'all', label: 'Todos' },
    { id: 'pasteles', label: 'Pasteles' },
    { id: 'postres', label: 'Postres' },
    { id: 'temporada', label: 'Temporada' },
    { id: 'eventos', label: 'Eventos' }
  ];

  const editableProducts = PRODUCTS
    .filter((p) => !p.comingSoon && (adminState.catalogFilter === 'all' || p.category === adminState.catalogFilter))
    .map((p) => getEffectiveProduct(p, settings));

  const summarizePrice = (p) => {
    if (Array.isArray(p.sizes) && p.sizes.length > 1) {
      return p.sizes.map((s) => `${s.label.split('·')[0].trim()} ${formatCurrency(s.price)}`).join(' · ');
    }
    return p.priceLabel || formatCurrency(p.price);
  };

  body.innerHTML = `
    ${subNavHtml}
    <div style="margin-bottom:12px;">
      <h3 style="margin:0 0 4px; font-family:var(--font-display);">Editor de catálogo</h3>
      <p style="margin:0; font-size:0.86rem; color:var(--muted);">
        Cambia precios, fotos, nombres o pausa productos. Los cambios se aplican al instante en toda la tienda.
      </p>
    </div>

    <div class="catalog-filter-row" role="tablist" aria-label="Filtrar catálogo">
      ${filters.map((f) => `
        <button type="button" role="tab" aria-selected="${adminState.catalogFilter === f.id}" class="agenda-pill ${adminState.catalogFilter === f.id ? 'is-active' : ''}" data-cfilter="${f.id}">${escapeHtml(f.label)}</button>
      `).join('')}
    </div>

    <div class="catalog-edit-grid">
      ${editableProducts.map((p) => {
        const hasOv = Boolean(overrides[p.id]);
        return `
          <div class="catalog-edit-card ${p.paused ? 'is-paused' : ''}">
            <img src="${p.image}" alt="${escapeAttr(p.name)}" decoding="async">
            <div class="catalog-edit-info">
              <div class="catalog-edit-top">
                <strong>${escapeHtml(p.name)}</strong>
                <div class="catalog-edit-badges">
                  ${hasOv ? '<span class="stock-pill stock-pill--info">Personalizado</span>' : ''}
                  <span class="stock-pill ${p.paused ? 'stock-pill--out' : 'stock-pill--ok'}">${p.paused ? 'Pausado' : 'Activo'}</span>
                </div>
              </div>
              <small class="catalog-edit-prices">${escapeHtml(summarizePrice(p))}</small>
              <div class="catalog-edit-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-ep-open="${p.id}">Editar</button>
                <button type="button" class="btn btn-ghost btn-sm" data-ep-toggle="${p.id}">${p.paused ? 'Activar' : 'Pausar'}</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  body.querySelectorAll('[data-csub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.catalogSubTab = btn.dataset.csub;
      renderCatalogTab(body, rootContainer, getSettings(), callbacks);
    });
  });

  body.querySelectorAll('[data-cfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.catalogFilter = btn.dataset.cfilter;
      renderCatalogTab(body, rootContainer, getSettings(), callbacks);
    });
  });

  body.querySelectorAll('[data-ep-open]').forEach((btn) => {
    btn.addEventListener('click', () => openEditProductModal(btn.dataset.epOpen, body, rootContainer, callbacks));
  });

  body.querySelectorAll('[data-ep-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.epToggle;
      const cur = getEffectiveProduct(PRODUCTS.find((x) => x.id === id), getSettings());
      saveProductOverride(id, { paused: !cur.paused });
      callbacks.showToast(cur.paused ? 'Producto activado en la tienda' : 'Producto pausado', 'info');
      renderCatalogTab(body, rootContainer, getSettings(), callbacks);
    });
  });
}

function openEditProductModal(productId, body, rootContainer, callbacks) {
  const base = PRODUCTS.find((p) => p.id === productId);
  if (!base) return;
  const settings = getSettings();
  const ov = settings.productOverrides?.[productId] || {};
  const effective = getEffectiveProduct(base, settings);
  const root = document.getElementById('modalRoot');
  const hasMultiSizes = Array.isArray(effective.sizes) && effective.sizes.length > 1;
  let customPhoto = ov.image || '';

  const render = () => {
    const previewImg = customPhoto || base.image;
    root.innerHTML = `
      <div class="modal-backdrop" id="epBg">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Editar producto">
          <div class="modal-header">
            <h3>Editar producto</h3>
            <button class="modal-close" id="epClose" aria-label="Cerrar">×</button>
          </div>
          <form id="epForm" class="modal-body" style="display:flex; flex-direction:column; gap:12px;">
            <div class="field-group">
              <label class="field-label" for="epName">Nombre</label>
              <input class="input" type="text" id="epName" value="${escapeAttr(effective.name)}" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="epSubtitle">Descripción corta</label>
              <input class="input" type="text" id="epSubtitle" value="${escapeAttr(effective.subtitle || '')}">
            </div>

            ${hasMultiSizes ? `
              <div class="field-group">
                <span class="field-label">Precios por tamaño ($)</span>
                <div class="ep-sizes-grid">
                  ${effective.sizes.map((sz) => `
                    <div class="ep-size-row">
                      <label for="epSz_${sz.id}">${escapeHtml(sz.label)}</label>
                      <input class="input" type="number" step="0.01" min="0" id="epSz_${sz.id}" data-ep-size-price="${sz.id}" value="${Number(sz.price || 0).toFixed(2)}" required>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="field-group">
                <label class="field-label" for="epPrice">Precio ($)</label>
                <input class="input" type="number" step="0.01" min="0" id="epPrice" value="${Number(effective.price || 0).toFixed(2)}" required>
              </div>
            `}

            <div class="field-group">
              <label class="field-label">Foto del producto</label>
              <div class="quoter-upload-row">
                <label class="upload-drop" for="epPhotoInput" style="flex:1;">
                  <img class="upload-preview-thumb" src="${previewImg}" alt="Vista previa">
                  <div class="upload-drop-info">
                    <strong>${customPhoto ? 'Foto personalizada cargada' : 'Cambiar foto'}</strong>
                    <small>JPG o PNG · Se optimiza automáticamente</small>
                  </div>
                  <input type="file" id="epPhotoInput" accept="image/*" class="sr-only">
                </label>
                ${customPhoto ? '<button type="button" class="btn btn-ghost btn-sm" id="epRemovePhotoBtn">Quitar</button>' : ''}
              </div>
            </div>

            <label class="checkbox-row">
              <input type="checkbox" id="epActive" ${effective.paused ? '' : 'checked'}>
              <span>Disponible en la tienda</span>
            </label>
          </form>
          <div class="modal-footer" style="justify-content:space-between; flex-wrap:wrap; gap:8px;">
            ${Object.keys(ov).length ? '<button type="button" class="btn btn-ghost btn-sm" id="epResetBtn">Restaurar original</button>' : '<span></span>'}
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="epCancelBtn">Cancelar</button>
              <button type="submit" form="epForm" class="btn btn-primary">Guardar cambios</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#epClose')?.addEventListener('click', close);
    root.querySelector('#epCancelBtn')?.addEventListener('click', close);
    root.querySelector('#epBg')?.addEventListener('click', (e) => { if (e.target.id === 'epBg') close(); });

    root.querySelector('#epPhotoInput')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        customPhoto = await compressImageFile(file, 720, 0.78);
        callbacks.showToast('Foto lista para guardar', 'success');
        const img = root.querySelector('.upload-preview-thumb');
        if (img) img.src = customPhoto;
      } catch {
        callbacks.showToast('No pudimos leer esa imagen.', 'warn');
      }
    });

    root.querySelector('#epRemovePhotoBtn')?.addEventListener('click', () => {
      customPhoto = '';
      render();
    });

    root.querySelector('#epResetBtn')?.addEventListener('click', () => {
      resetProductOverride(productId);
      callbacks.onOrdersUpdated();
      callbacks.showToast('Producto restaurado al original', 'info');
      close();
      renderCatalogTab(body, rootContainer, getSettings(), callbacks);
    });

    root.querySelector('#epForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const patch = {
        name: root.querySelector('#epName').value.trim(),
        subtitle: root.querySelector('#epSubtitle').value.trim(),
        paused: !root.querySelector('#epActive').checked
      };
      if (customPhoto) patch.image = customPhoto;
      else patch.image = '';

      if (hasMultiSizes) {
        const sizePrices = {};
        root.querySelectorAll('[data-ep-size-price]').forEach((inp) => {
          sizePrices[inp.dataset.epSizePrice] = Number(inp.value || 0);
        });
        patch.sizePrices = sizePrices;
      } else {
        patch.price = Number(root.querySelector('#epPrice').value || 0);
      }

      saveProductOverride(productId, patch);
      callbacks.onOrdersUpdated();
      callbacks.showToast('Cambios guardados en la tienda', 'success');
      close();
      renderCatalogTab(body, rootContainer, getSettings(), callbacks);
    });
  };

  render();
}

// ---------- 4. Recordatorios ----------
function renderRemindersTab(body, rootContainer, dueCels, settings, callbacks) {
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div>
        <h3 style="margin:0; font-family:var(--font-display);">🎉 Celebraciones y Recordatorios</h3>
        <p style="margin:2px 0 0; font-size:0.86rem; color:var(--muted);">
          Incluye las fechas guardadas automáticamente cuando tus clientes responden “¿Para quién es este pastel?”.
        </p>
      </div>
      <button class="btn btn-primary btn-sm" id="addAdminCelBtn">+ Agregar fecha de cliente</button>
    </div>

    ${dueCels.length ? dueCels.map((c) => {
      const tp = CELEBRATION_TYPES.find((t) => t.id === c.type) || CELEBRATION_TYPES[0];
      const msg = renderTemplate(settings.templates.celebration_reminder, {
        cliente: c.customer?.name || 'amigo/a',
        dias: c._daysLeft,
        celebracion: c.title,
        fecha: formatHumanDate(c._nextYmd, true),
        sugerencia: c.preferredProduct || 'tu pastel o postre favorito'
      });
      const waUrl = buildCelebrationReminderWhatsAppUrl(c, msg, settings);
      const alreadyReminded = c.remindedForYear === c._nextYear;

      return `
        <article class="order-card" style="${c._isDue ? 'border-color:#F2CFA0; background:linear-gradient(135deg,#FFF9F0 0%,#FFFFFF 60%);' : ''}">
          <div class="order-card-top">
            <div>
              <strong style="font-family:var(--font-display); font-size:1.08rem;">${tp.icon} ${escapeHtml(c.title)}</strong>
              <div style="font-size:0.84rem; color:var(--muted); font-weight:600;">
                ${escapeHtml(c.customer?.name || '')} · 📱 ${escapeHtml(c.customer?.whatsapp || '')}
              </div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${alreadyReminded
                ? '<span class="status-pill" style="background:var(--mint-bg); color:var(--mint);">✅ Ya recordado</span>'
                : c._isDue
                  ? `<span class="status-pill" style="background:var(--amber-bg); color:var(--amber);">⏰ ¡Faltan ${c._daysLeft} días!</span>`
                  : `<span class="status-pill" style="background:var(--celeste-100); color:var(--brand-700);">Faltan ${c._daysLeft} días</span>`}
            </div>
          </div>

          <div style="font-size:0.85rem; margin-bottom:10px;">
            <div>📅 Fecha: <strong>${formatHumanDate(c._nextYmd, true)}</strong> (avisar ${c.notifyDaysBefore} días antes)</div>
            ${c.preferredProduct ? `<div>🧁 Postre sugerido: <strong>${escapeHtml(c.preferredProduct)}</strong></div>` : ''}
            ${c.notes ? `<div style="color:var(--muted);">📝 ${escapeHtml(c.notes)}</div>` : ''}
          </div>

          <div class="order-card-actions">
            <a class="btn btn-whatsapp btn-sm" href="${waUrl}" target="_blank" rel="noopener">📲 Recordar por WhatsApp</a>
            ${c.customer?.email ? `<a class="btn btn-secondary btn-sm" href="${buildEmailNotificationUrl(c.customer.email, `Recordatorio Mishu-K: ${c.title}`, msg)}">✉️ Correo</a>` : ''}
            <button class="btn btn-ghost btn-sm" data-mark-reminded="${c.id}" data-rem-year="${c._nextYear}">
              ${alreadyReminded ? 'Desmarcar' : 'Marcar recordado ✅'}
            </button>
            <button class="btn btn-secondary btn-sm" data-ics-cel-admin="${c.id}">📅 Alarma</button>
            <button class="btn btn-danger btn-sm" data-del-cel-admin="${c.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('') : `
      <div class="empty-state">
        <div class="emoji">🎂</div>
        <h4>Sin fechas especiales registradas aún</h4>
      </div>
    `}
  `;

  body.querySelector('#addAdminCelBtn')?.addEventListener('click', () => openAdminCelebrationModal(rootContainer, callbacks));

  body.querySelectorAll('[data-mark-reminded]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.markReminded;
      const year = Number(btn.dataset.remYear);
      const current = getCelebrations().find((x) => x.id === id);
      const nextVal = current?.remindedForYear === year ? null : year;
      updateCelebration(id, { remindedForYear: nextVal });
      callbacks.showToast(nextVal ? '✅ Marcado como recordado' : 'Recordatorio reactivado', 'success');
      renderAdmin(rootContainer, callbacks);
    });
  });

  body.querySelectorAll('[data-ics-cel-admin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cel = getCelebrations().find((x) => x.id === btn.dataset.icsCelAdmin);
      if (cel) downloadCelebrationICS(cel);
    });
  });

  body.querySelectorAll('[data-del-cel-admin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteCelebration(btn.dataset.delCelAdmin);
      callbacks.showToast('Fecha especial eliminada', 'info');
      renderAdmin(rootContainer, callbacks);
    });
  });
}

// ---------- 5. Moderación de Reseñas ----------
function renderReviewsTab(body, rootContainer, callbacks) {
  const reviews = getReviews();
  body.innerHTML = `
    <div style="margin-bottom:14px;">
      <h3 style="margin:0; font-family:var(--font-display);">⭐ Moderación de Reseñas</h3>
      <p style="margin:2px 0 0; font-size:0.86rem; color:var(--muted);">
        Solo las reseñas marcadas como <strong>Publicada</strong> aparecen en la página principal de Mishu-K.
      </p>
    </div>

    ${reviews.length ? reviews.map((r) => {
      const stLabel = r.status === 'approved' ? 'Publicada' : r.status === 'hidden' ? 'Oculta' : 'Pendiente de revisión';
      const stBg = r.status === 'approved' ? 'var(--mint-bg)' : r.status === 'hidden' ? '#F1F5F8' : 'var(--amber-bg)';
      const stColor = r.status === 'approved' ? '#16794C' : r.status === 'hidden' ? 'var(--muted)' : '#A86407';
      return `
        <article class="order-card">
          <div class="order-card-top">
            <div>
              <strong>${escapeHtml(r.customerName)}</strong>
              <span class="review-stars" style="margin-left:8px;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
              ${r.productTag ? `<div style="font-size:0.8rem; color:var(--muted);">${escapeHtml(r.productTag)}</div>` : ''}
            </div>
            <span class="status-pill" style="background:${stBg}; color:${stColor};">${stLabel}</span>
          </div>
          <p style="margin:0 0 12px; font-size:0.92rem;">“${escapeHtml(r.comment)}”</p>
          <div class="order-card-actions">
            ${r.status !== 'approved' ? `<button class="btn btn-primary btn-sm" data-rev-act="approved" data-rev-id="${r.id}">✅ Aprobar y publicar</button>` : ''}
            ${r.status === 'approved' ? `<button class="btn btn-secondary btn-sm" data-rev-act="hidden" data-rev-id="${r.id}">🙈 Ocultar</button>` : ''}
            <button class="btn btn-danger btn-sm" data-rev-del="${r.id}">🗑️ Eliminar</button>
          </div>
        </article>
      `;
    }).join('') : `
      <div class="empty-state">
        <div class="emoji">⭐</div>
        <h4>No hay reseñas recibidas todavía</h4>
      </div>
    `}
  `;

  body.querySelectorAll('[data-rev-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateReviewStatus(btn.dataset.revId, btn.dataset.revAct);
      callbacks.onOrdersUpdated();
      callbacks.showToast(btn.dataset.revAct === 'approved' ? '✅ Reseña publicada en el menú' : 'Reseña ocultada', 'success');
      renderAdmin(rootContainer, callbacks);
    });
  });

  body.querySelectorAll('[data-rev-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteReview(btn.dataset.revDel);
      callbacks.onOrdersUpdated();
      callbacks.showToast('Reseña eliminada', 'info');
      renderAdmin(rootContainer, callbacks);
    });
  });
}

// ---------- 6. Clientes, Fidelidad & Top 10 del Año ----------
function renderClientsTab(body, settings) {
  const dir = getDirectorySummary();
  const top10 = getTopClientsOfYear(10);
  const year = new Date().getFullYear();

  if (!dir.length) {
    body.innerHTML = `<div class="empty-state"><div class="emoji">👥</div><h4>Sin clientes registrados todavía</h4></div>`;
    return;
  }

  body.innerHTML = `
    <section class="top10-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <h3 style="margin:0; font-family:var(--font-display); color:var(--brand-700);">🏆 Top 10 Clientes del Año (${year})</h3>
          <p style="margin:2px 0 0; font-size:0.84rem; color:var(--muted);">Ideal para tu sorteo navideño o regalo de fin de año</p>
        </div>
      </div>
      <div class="top10-grid">
        ${top10.map((c, idx) => `
          <div class="top10-row">
            <span class="top-rank-badge ${idx < 3 ? 'is-gold' : ''}">${idx + 1}</span>
            <div style="flex:1; min-width:0;">
              <strong style="display:block; font-size:0.9rem;">${escapeHtml(c.name)}</strong>
              <small style="color:var(--muted);">${c.orderCount} ${c.orderCount === 1 ? 'pedido' : 'pedidos'} · ${formatCurrency(c.totalSpent)}</small>
            </div>
            ${idx === 0 ? '<span title="Top 1">👑</span>' : ''}
          </div>
        `).join('')}
      </div>
    </section>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Cédula</th>
            <th>WhatsApp</th>
            <th>Pedidos</th>
            <th>Fidelidad</th>
            <th>Total</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          ${dir.map((c) => {
            const wa = buildAdminNotificationWhatsAppUrl({ customer: c }, `¡Hola ${c.name}! 💙 Te saludamos desde Mishu-K.`, settings);
            return `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong>${c.email ? `<br><small style="color:var(--muted);">${escapeHtml(c.email)}</small>` : ''}</td>
                <td>${escapeHtml(c.cedula || '-')}</td>
                <td>${escapeHtml(c.whatsapp || '-')}</td>
                <td>${c.orderCount}</td>
                <td><span class="att-badge">🐱 ${c.loyaltyStamps}/${c.loyaltyGoal}</span></td>
                <td><strong>${formatCurrency(c.totalSpent)}</strong></td>
                <td><a class="btn btn-whatsapp btn-sm" href="${wa}" target="_blank" rel="noopener">WhatsApp</a></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ---------- Modal Detalle + Fotos/Comprobantes + Plantillas Personalizadas ----------
function openOrderDetailModal(order, rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');
  let selectedTpl = Number(order.balanceDue || 0) > 0 && order.status === 'confirmed'
    ? 'balance_reminder'
    : order.status === 'pending'
      ? 'confirmed'
      : order.status === 'ready'
        ? 'ready'
        : 'preparing';

  const getMsgForTpl = (tplKey) => renderTemplate(settings.templates[tplKey] || settings.templates.confirmed, order);

  const render = () => {
    const msg = getMsgForTpl(selectedTpl);
    const hasPhotos = Boolean(order.referencePhoto || order.paymentReceipt1 || order.paymentReceipt2);

    root.innerHTML = `
      <div class="modal-backdrop" id="odBg">
        <div class="modal-panel modal-panel--lg" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>🧾 Pedido #${escapeHtml(order.code)} · ${escapeHtml(order.customer?.name || '')}</h3>
            <button class="modal-close" id="odClose" aria-label="Cerrar">×</button>
          </div>
          <div class="modal-body" style="display:flex; flex-direction:column; gap:16px;">
            <!-- Resumen rápido -->
            <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:12px; padding:12px; font-size:0.86rem;">
              <div><strong>👤 Cliente:</strong> ${escapeHtml(order.customer?.name || '')} · Cédula ${escapeHtml(order.customer?.cedula || '-')} · WA ${escapeHtml(order.customer?.whatsapp || '-')}</div>
              <div><strong>📅 Entrega:</strong> ${formatHumanDate(order.deliveryDate, true)} · ${escapeHtml(order.exactTime ? `${order.timeSlot} (${order.exactTime})` : order.timeSlot)}</div>
              <div><strong>🛵 Domicilio:</strong> ${escapeHtml(order.address || '')}${order.sector ? `, ${escapeHtml(order.sector)}` : ''}${order.reference ? ` (${escapeHtml(order.reference)})` : ''}</div>
              ${order.forWhom ? `<div><strong>🎂 ¿Para quién?:</strong> ${escapeHtml(order.forWhom)}</div>` : ''}
              ${order.depositorName ? `<div><strong>🏦 Depositante:</strong> ${escapeHtml(order.depositorName)}</div>` : ''}
              <hr style="border:0; border-top:1px dashed var(--border-strong); margin:8px 0;">
              ${(order.items || []).map((i) => {
                const mx = formatMixSummary(i.mix);
                return `<div>• <strong>${escapeHtml(formatNaturalOrderItems([i]))}</strong>${i.cakeColor ? ` · Color: ${escapeHtml(i.cakeColor)}` : ''}${mx ? ` — <em>${escapeHtml(mx)}</em>` : ''}${i.dedication ? ` · 💌 “${escapeHtml(i.dedication)}”` : ''}</div>`;
              }).join('')}
              <div style="margin-top:6px;">
                <strong>Total: ${formatCurrency(order.total)}</strong>
                ${Number(order.depositAmount || 0) > 0 ? ` · Abono: ${formatCurrency(order.depositAmount)}` : ''}
                ${Number(order.balanceDue || 0) > 0 && order.paymentStatus !== 'paid' ? ` · <span class="pay-status-due">Saldo pendiente: ${formatCurrency(order.balanceDue)}</span>` : ' · <span class="pay-status-paid">Pagado</span>'}
              </div>
            </div>

            <!-- Fotos y comprobantes adjuntos -->
            ${hasPhotos ? `
              <div>
                <h4 style="margin:0 0 8px; font-family:var(--font-display);">📎 Foto de referencia y comprobantes</h4>
                <div style="display:flex; flex-wrap:wrap; gap:10px;">
                  ${order.referencePhoto ? `<button type="button" class="img-thumb-btn" data-lightbox="${order.referencePhoto}" data-lb-title="Foto de referencia"><img src="${order.referencePhoto}" alt="Referencia"><span>📸 Referencia</span></button>` : ''}
                  ${order.paymentReceipt1 ? `<button type="button" class="img-thumb-btn" data-lightbox="${order.paymentReceipt1}" data-lb-title="Comprobante 1 (Abono / Pago)"><img src="${order.paymentReceipt1}" alt="Comprobante 1"><span>🧾 Comprobante 1</span></button>` : ''}
                  ${order.paymentReceipt2 ? `<button type="button" class="img-thumb-btn" data-lightbox="${order.paymentReceipt2}" data-lb-title="Comprobante 2 (Saldo 50%)"><img src="${order.paymentReceipt2}" alt="Comprobante 2"><span>🧾 Comprobante 2</span></button>` : ''}
                </div>
              </div>
            ` : ''}

            <!-- Centro de notificaciones -->
            <div style="background:var(--celeste-50); border:1.5px solid var(--border-strong); border-radius:16px; padding:14px;">
              <h4 style="margin:0 0 8px; font-family:var(--font-display);">📲 Enviar mensaje personalizado al cliente</h4>
              <div class="chip-row" style="margin-bottom:10px;">
                <button type="button" class="mini-chip" data-tpl="confirmed">✅ Confirmado</button>
                <button type="button" class="mini-chip" data-tpl="deposit">💳 Pedir abono 50%</button>
                <button type="button" class="mini-chip" data-tpl="balance_reminder">🐱 Saldo 50% (sin sueltos)</button>
                <button type="button" class="mini-chip" data-tpl="preparing">🧁 Preparando</button>
                <button type="button" class="mini-chip" data-tpl="ready">🛵 En camino</button>
                <button type="button" class="mini-chip" data-tpl="thanks">💙 Gracias</button>
              </div>
              <textarea class="textarea" id="odMsgBox" style="min-height:118px;">${escapeHtml(msg)}</textarea>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
                <button type="button" class="btn btn-whatsapp btn-sm" id="odSendWa">📲 Enviar por WhatsApp</button>
                ${order.customer?.email ? `<button type="button" class="btn btn-secondary btn-sm" id="odSendEmail">✉️ Correo</button>` : ''}
                <button type="button" class="btn btn-ghost btn-sm" id="odCopyMsg">📋 Copiar texto</button>
              </div>
            </div>

            <!-- Editar entrega / estado -->
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="odDate">Fecha de entrega</label>
                <input class="input" type="date" id="odDate" value="${escapeAttr(order.deliveryDate)}">
              </div>
              <div class="field-group">
                <label class="field-label" for="odSlot">Horario</label>
                <input class="input" type="text" id="odSlot" value="${escapeAttr(order.timeSlot)}">
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="odStatus">Estado del pedido</label>
                <select class="select" id="odStatus">
                  ${ORDER_STATUSES.map((s) => `<option value="${s.id}" ${s.id === order.status ? 'selected' : ''}>${s.icon} ${s.label}</option>`).join('')}
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="odPay">Estado del pago</label>
                <select class="select" id="odPay">
                  ${PAYMENT_STATUSES.map((p) => `<option value="${p.id}" ${p.id === order.paymentStatus ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="odAdminNotes">Notas internas (solo tú las ves)</label>
              <textarea class="textarea" id="odAdminNotes">${escapeHtml(order.adminNotes || '')}</textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-danger btn-sm" id="odDelete">Eliminar pedido</button>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="odIcs">📅 Guardar alarma</button>
              <button type="button" class="btn btn-primary btn-sm" id="odSave">Guardar cambios</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#odClose')?.addEventListener('click', close);
    root.querySelector('#odBg')?.addEventListener('click', (e) => { if (e.target.id === 'odBg') close(); });

    root.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => openLightbox(btn.dataset.lightbox, btn.dataset.lbTitle));
    });

    const msgBox = root.querySelector('#odMsgBox');
    root.querySelectorAll('[data-tpl]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedTpl = chip.dataset.tpl;
        if (msgBox) msgBox.value = getMsgForTpl(selectedTpl);
      });
    });

    root.querySelector('#odSendWa')?.addEventListener('click', () => {
      window.open(buildAdminNotificationWhatsAppUrl(order, msgBox.value, settings), '_blank', 'noopener');
    });
    root.querySelector('#odSendEmail')?.addEventListener('click', () => {
      window.location.href = buildEmailNotificationUrl(order.customer.email, `Mishu-K · Pedido #${order.code}`, msgBox.value);
    });
    root.querySelector('#odCopyMsg')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(msgBox.value); callbacks.showToast('📋 Mensaje copiado', 'success'); } catch {}
    });
    root.querySelector('#odIcs')?.addEventListener('click', () => downloadOrderICS(order));

    root.querySelector('#odSave')?.addEventListener('click', () => {
      const nextStatus = root.querySelector('#odStatus').value;
      const nextPay = root.querySelector('#odPay').value;
      const totalNum = Number(order.total || 0);
      let nextBalanceDue = Number(order.balanceDue || 0);
      let nextDepositAmount = Number(order.depositAmount || 0);

      if (nextPay === 'paid') {
        nextBalanceDue = 0;
        nextDepositAmount = totalNum;
      } else if (nextPay === 'deposit') {
        nextBalanceDue = order.paymentStatus === 'deposit' && Number(order.balanceDue || 0) > 0
          ? Number(order.balanceDue)
          : Number((totalNum * 0.5).toFixed(2));
        nextDepositAmount = Number(Math.max(0, totalNum - nextBalanceDue).toFixed(2));
      } else {
        nextBalanceDue = totalNum;
        nextDepositAmount = 0;
      }

      updateOrder(order.id, {
        deliveryDate: root.querySelector('#odDate').value,
        timeSlot: root.querySelector('#odSlot').value.trim(),
        status: nextStatus,
        paymentStatus: nextPay,
        depositAmount: nextDepositAmount,
        balanceDue: nextBalanceDue,
        adminNotes: root.querySelector('#odAdminNotes').value.trim()
      });

      const cancelledNow = order.status !== 'cancelled' && nextStatus === 'cancelled';
      if (cancelledNow) {
        restoreStockForItems(order.items);
      }

      callbacks.onOrdersUpdated();
      callbacks.showToast(
        cancelledNow ? 'Pedido cancelado y stock restaurado' : '✅ Cambios guardados',
        cancelledNow ? 'info' : 'success'
      );
      close();
      renderAdmin(rootContainer, callbacks);
    });

    root.querySelector('#odDelete')?.addEventListener('click', () => {
      if (confirm(`¿Eliminar definitivamente el pedido #${order.code}?`)) {
        deleteOrder(order.id);
        callbacks.onOrdersUpdated();
        callbacks.showToast('Pedido eliminado', 'info');
        close();
        renderAdmin(rootContainer, callbacks);
      }
    });
  };

  render();
}

function openLightbox(src, title) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-backdrop';
  overlay.style.zIndex = '200';
  overlay.innerHTML = `
    <div class="modal-panel" style="text-align:center;">
      <div class="modal-header">
        <h3>${escapeHtml(title || 'Vista previa')}</h3>
        <button class="modal-close" type="button">×</button>
      </div>
      <div class="modal-body">
        <img class="lightbox-img" src="${src}" alt="${escapeAttr(title || 'Imagen')}">
      </div>
    </div>
  `;
  const close = () => overlay.remove();
  overlay.querySelector('.modal-close')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
}

function openBlockDateModal(ymd, body, rootContainer, callbacks) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" id="bdBg">
      <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Bloquear día">
        <div class="modal-header">
          <h3>🔒 Bloquear ${escapeHtml(formatHumanDate(ymd, true))}</h3>
          <button class="modal-close" id="bdClose" aria-label="Cerrar">×</button>
        </div>
        <form id="bdForm" class="modal-body" style="display:flex; flex-direction:column; gap:12px;">
          <p style="margin:0; font-size:0.86rem; color:var(--muted);">
            Los clientes verán este día como <strong>Cerrado</strong> en el calendario.
          </p>
          <div class="quick-chips">
            <button type="button" class="mini-chip" data-bd-reason="Feriado">Feriado</button>
            <button type="button" class="mini-chip" data-bd-reason="Descanso">Descanso</button>
            <button type="button" class="mini-chip" data-bd-reason="Agenda llena">Agenda llena</button>
          </div>
          <div class="field-group">
            <label class="field-label" for="bdReason">Motivo</label>
            <input class="input" type="text" id="bdReason" value="Día cerrado / Feriado" placeholder="Ej: Feriado, descanso...">
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-ghost btn-sm" id="bdCancel">Cancelar</button>
            <button type="submit" class="btn btn-danger btn-sm">Confirmar bloqueo</button>
          </div>
        </form>
      </div>
    </div>
  `;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#bdClose')?.addEventListener('click', close);
  root.querySelector('#bdCancel')?.addEventListener('click', close);
  root.querySelector('#bdBg')?.addEventListener('click', (e) => { if (e.target.id === 'bdBg') close(); });
  root.querySelectorAll('[data-bd-reason]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const inp = root.querySelector('#bdReason');
      if (inp) inp.value = chip.dataset.bdReason;
    });
  });
  root.querySelector('#bdForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const reason = root.querySelector('#bdReason')?.value.trim() || 'Día cerrado / Feriado';
    toggleBlockedDate(ymd, reason);
    callbacks.showToast('🔒 Día bloqueado en el calendario de clientes', 'info');
    close();
    renderCalendarTab(body, rootContainer, getOrders(), getSettings(), callbacks);
  });
}

// ---------- Modal Pedido Manual ----------
function openManualOrderModal(rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');
  const orderableProducts = PRODUCTS.filter((p) => !p.comingSoon).map((p) => getEffectiveProduct(p, settings));
  const initialTotal = Number(orderableProducts[0]?.price || 37.00).toFixed(2);

  root.innerHTML = `
    <div class="modal-backdrop" id="moBg">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>+ Registrar pedido manual</h3>
          <button class="modal-close" id="moClose">×</button>
        </div>
        <form id="moForm" class="modal-body" style="display:flex; flex-direction:column; gap:11px;">
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moName">Cliente *</label>
              <input class="input" type="text" id="moName" required placeholder="Nombre y apellido">
            </div>
            <div class="field-group">
              <label class="field-label" for="moCedula">Cédula</label>
              <input class="input" type="text" id="moCedula" inputmode="numeric" placeholder="2200...">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moWa">WhatsApp *</label>
              <input class="input" type="tel" id="moWa" required placeholder="0991234567">
            </div>
            <div class="field-group">
              <label class="field-label" for="moForWhom">¿Para quién?</label>
              <input class="input" type="text" id="moForWhom" placeholder="Cumple de...">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moDate">Fecha entrega *</label>
              <input class="input" type="date" id="moDate" value="${todayYMD()}" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="moSlot">Horario *</label>
              <select class="select" id="moSlot">
                ${(settings.timeSlots || []).map((s) => `<option value="${escapeAttr(s)}">${escapeHtml(s)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moProd">Producto *</label>
              <select class="select" id="moProd">
                ${orderableProducts.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="moTotal">Total ($) *</label>
              <input class="input" type="number" step="0.01" min="0" id="moTotal" value="${initialTotal}" required>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moPayStatus">Estado del pago</label>
              <select class="select" id="moPayStatus">
                ${PAYMENT_STATUSES.map((p) => `<option value="${p.id}">${escapeHtml(p.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="moAddr">Dirección / sector *</label>
              <input class="input" type="text" id="moAddr" required placeholder="Ej: Centro, Av. Napo">
            </div>
          </div>
          <button class="btn btn-primary btn-block" type="submit">Guardar en mi agenda 💙</button>
        </form>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#moClose')?.addEventListener('click', close);
  root.querySelector('#moBg')?.addEventListener('click', (e) => { if (e.target.id === 'moBg') close(); });

  root.querySelector('#moProd')?.addEventListener('change', (e) => {
    const prod = orderableProducts.find((p) => p.id === e.target.value);
    const totalInput = root.querySelector('#moTotal');
    if (prod && totalInput) {
      totalInput.value = Number(prod.price || 0).toFixed(2);
    }
  });

  root.querySelector('#moForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const prod = orderableProducts.find((p) => p.id === root.querySelector('#moProd').value) || orderableProducts[0];
    const total = Number(root.querySelector('#moTotal').value || prod.price);
    const payStatus = root.querySelector('#moPayStatus').value || 'unpaid';
    const depositAmount = payStatus === 'paid' ? total : payStatus === 'deposit' ? Number((total * 0.5).toFixed(2)) : 0;
    const balanceDue = Number(Math.max(0, total - depositAmount).toFixed(2));
    saveOrder({
      status: 'confirmed',
      paymentStatus: payStatus,
      deliveryDate: root.querySelector('#moDate').value,
      timeSlot: root.querySelector('#moSlot').value,
      address: root.querySelector('#moAddr').value.trim(),
      sector: 'El Coca',
      forWhom: root.querySelector('#moForWhom').value.trim(),
      depositAmount,
      balanceDue,
      customer: {
        cedula: root.querySelector('#moCedula').value.replace(/\D/g, ''),
        name: root.querySelector('#moName').value.trim(),
        whatsapp: root.querySelector('#moWa').value.trim(),
        email: ''
      },
      items: [{
        productId: prod.id,
        name: prod.name,
        image: prod.image,
        sizeLabel: 'Pedido manual',
        unitPrice: total,
        qty: 1
      }],
      subtotal: Math.max(0, total - Number(settings.deliveryFee || 0)),
      deliveryFee: Number(settings.deliveryFee || 0),
      total,
      notes: 'Ingresado manualmente.'
    });
    callbacks.onOrdersUpdated();
    callbacks.showToast('✅ Pedido agregado a tu agenda', 'success');
    close();
    renderAdmin(rootContainer, callbacks);
  });
}

// ---------- Modal Agregar Celebración ----------
function openAdminCelebrationModal(rootContainer, callbacks) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" id="acBg">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>🎂 Registrar celebración de cliente</h3>
          <button class="modal-close" id="acClose">×</button>
        </div>
        <form id="acForm" class="modal-body" style="display:flex; flex-direction:column; gap:11px;">
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="acType">Tipo</label>
              <select class="select" id="acType">
                ${CELEBRATION_TYPES.map((t) => `<option value="${t.id}">${t.icon} ${t.label}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="acDate">Fecha *</label>
              <input class="input" type="date" id="acDate" required>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="acTitle">Celebración *</label>
            <input class="input" type="text" id="acTitle" placeholder="Ej: Cumpleaños de Mateo" required>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="acName">Cliente *</label>
              <input class="input" type="text" id="acName" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="acWa">WhatsApp *</label>
              <input class="input" type="tel" id="acWa" required placeholder="099...">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="acDays">Recordar antes</label>
              <select class="select" id="acDays">
                <option value="3">3 días antes</option>
                <option value="7" selected>7 días antes</option>
                <option value="15">15 días antes</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="acProd">Postre sugerido</label>
              <input class="input" type="text" id="acProd" placeholder="Ej: Pastel Coquette">
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="acNotes">Notas</label>
            <input class="input" type="text" id="acNotes" placeholder="Preferencias o sabores favoritos">
          </div>
          <button class="btn btn-primary btn-block" type="submit">Guardar recordatorio 🎉</button>
        </form>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#acClose')?.addEventListener('click', close);
  root.querySelector('#acBg')?.addEventListener('click', (e) => { if (e.target.id === 'acBg') close(); });

  root.querySelector('#acForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveCelebration({
      type: root.querySelector('#acType').value,
      date: root.querySelector('#acDate').value,
      title: root.querySelector('#acTitle').value.trim(),
      notifyDaysBefore: Number(root.querySelector('#acDays').value),
      preferredProduct: root.querySelector('#acProd').value.trim(),
      notes: root.querySelector('#acNotes').value.trim(),
      customer: {
        name: root.querySelector('#acName').value.trim(),
        whatsapp: root.querySelector('#acWa').value.trim(),
        cedula: '',
        email: ''
      }
    });
    callbacks.showToast('🎉 Recordatorio guardado', 'success');
    close();
    renderAdmin(rootContainer, callbacks);
  });
}

// ---------- Magic Import Modal (?import= / ?import_cel=) ----------
export function openManualImportModal(rootContainer, callbacks) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" id="imBg">
      <div class="modal-panel">
        <div class="modal-header">
          <h3>📥 Importar pedido o fecha especial</h3>
          <button class="modal-close" id="imClose">×</button>
        </div>
        <div class="modal-body" style="display:flex; flex-direction:column; gap:12px;">
          <p style="margin:0; font-size:0.88rem; color:var(--muted);">
            Pega el enlace de WhatsApp (con <code>?import=</code> o <code>?import_cel=</code>) para guardarlo en tu agenda en 1 toque.
          </p>
          <textarea class="textarea" id="imInput" placeholder="https://...?import=..."></textarea>
          <button class="btn btn-primary btn-block" id="imProcessBtn">Previsualizar e importar</button>
        </div>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#imClose')?.addEventListener('click', close);
  root.querySelector('#imBg')?.addEventListener('click', (e) => { if (e.target.id === 'imBg') close(); });

  root.querySelector('#imProcessBtn')?.addEventListener('click', () => {
    const raw = root.querySelector('#imInput').value.trim();
    const order = decodeOrderFromParam(raw);
    if (order) { openMagicImportPreview('order', order, callbacks); return; }
    const cel = decodeCelebrationFromParam(raw);
    if (cel) { openMagicImportPreview('cel', cel, callbacks); return; }
    callbacks.showToast('No pudimos leer ese enlace. Verifica que esté completo.', 'warn');
  });
}

export function openMagicImportPreview(kind, payload, callbacks) {
  const root = document.getElementById('modalRoot');
  if (kind === 'order') {
    root.innerHTML = `
      <div class="modal-backdrop" id="mpBg">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Importar pedido #${escapeAttr(payload.code)}">
          <div class="modal-header">
            <h3>📥 Importar pedido #${escapeHtml(payload.code)}</h3>
            <button class="modal-close" id="mpClose">×</button>
          </div>
          <div class="modal-body">
            <p style="margin:0 0 8px;"><strong>Cliente:</strong> ${escapeHtml(payload.customer?.name || '')} (${escapeHtml(payload.customer?.whatsapp || '')})</p>
            <p style="margin:0 0 8px;"><strong>Fecha:</strong> ${formatHumanDate(payload.deliveryDate, true)} · ${escapeHtml(payload.timeSlot)}</p>
            <p style="margin:0 0 8px;"><strong>Dirección:</strong> ${escapeHtml(payload.address)}, ${escapeHtml(payload.sector)}</p>
            ${payload.forWhom ? `<p style="margin:0 0 8px;"><strong>🎂 Para quién:</strong> ${escapeHtml(payload.forWhom)}</p>` : ''}
            ${payload.depositorName ? `<p style="margin:0 0 8px;"><strong>🏦 Depositante:</strong> ${escapeHtml(payload.depositorName)}</p>` : ''}
            <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:10px; padding:10px; font-size:0.86rem;">
              ${(payload.items || []).map((i) => {
                const mx = formatMixSummary(i.mix);
                return `<div style="margin-bottom:4px;">• <strong>${escapeHtml(formatNaturalOrderItems([i]))}</strong> (${formatCurrency(i.unitPrice * i.qty)})${mx ? `<br><small style="color:var(--brand-700);">${escapeHtml(mx)}</small>` : ''}${i.dedication ? `<br><small style="color:var(--muted);">💌 “${escapeHtml(i.dedication)}”</small>` : ''}</div>`;
              }).join('')}
              <div style="margin-top:8px; font-weight:700;">Total: ${formatCurrency(payload.total)}</div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost btn-sm" id="mpCancel">Cancelar</button>
            <button class="btn btn-primary" id="mpSave">Guardar en mi Agenda 💙</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#mpClose')?.addEventListener('click', close);
    root.querySelector('#mpCancel')?.addEventListener('click', close);
    root.querySelector('#mpSave')?.addEventListener('click', () => {
      saveOrder(payload);
      playGentleChime();
      callbacks.onOrdersUpdated();
      callbacks.showToast(`✅ Pedido #${payload.code} importado a tu Agenda`, 'success');
      close();
      adminState.unlocked = true;
      sessionStorage.setItem('mishuk_admin_unlocked', '1');
      adminState.tab = 'orders';
      callbacks.navigate('admin');
    });
  } else {
    root.innerHTML = `
      <div class="modal-backdrop" id="mpBg">
        <div class="modal-panel" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>🎂 Importar fecha especial</h3>
            <button class="modal-close" id="mpClose">×</button>
          </div>
          <div class="modal-body">
            <p style="margin:0 0 8px;"><strong>Celebración:</strong> ${escapeHtml(payload.title)}</p>
            <p style="margin:0 0 8px;"><strong>Cliente:</strong> ${escapeHtml(payload.customer?.name || '')} (${escapeHtml(payload.customer?.whatsapp || '')})</p>
            <p style="margin:0 0 8px;"><strong>Fecha:</strong> ${formatHumanDate(payload.date, true)}</p>
            <p style="margin:0;"><strong>Avisar con:</strong> ${payload.notifyDaysBefore} días de anticipación</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost btn-sm" id="mpCancel">Cancelar</button>
            <button class="btn btn-primary" id="mpSave">Guardar recordatorio 🎉</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#mpClose')?.addEventListener('click', close);
    root.querySelector('#mpCancel')?.addEventListener('click', close);
    root.querySelector('#mpSave')?.addEventListener('click', () => {
      saveCelebration(payload);
      playGentleChime();
      callbacks.onOrdersUpdated();
      callbacks.showToast('🎉 Fecha especial guardada en Recordatorios', 'success');
      close();
      adminState.unlocked = true;
      sessionStorage.setItem('mishuk_admin_unlocked', '1');
      adminState.tab = 'reminders';
      callbacks.navigate('admin');
    });
  }
}

// ---------- Modal Ajustes y Respaldos v2 (precios editables + plantillas) ----------
function openSettingsModal(rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');

  root.innerHTML = `
    <div class="modal-backdrop" id="stBg">
      <div class="modal-panel modal-panel--lg" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>⚙️ Ajustes y Precios · Mishu-K</h3>
          <button class="modal-close" id="stClose">×</button>
        </div>
        <div class="modal-body" style="display:flex; flex-direction:column; gap:14px;">
          <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:12px; padding:12px;">
            <strong style="display:block; margin-bottom:8px; font-family:var(--font-display);">💵 Precios rápidos editables</strong>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="stCuchPrice">Precio Cuchareables ($)</label>
                <input class="input" type="number" step="0.25" min="1" id="stCuchPrice" value="${escapeAttr(settings.cuchareablePrice)}">
              </div>
              <div class="field-group">
                <label class="field-label" for="stFee">Costo envío El Coca ($)</label>
                <input class="input" type="number" step="0.25" min="0" id="stFee" value="${escapeAttr(settings.deliveryFee)}">
              </div>
            </div>
            <div class="form-grid-2" style="margin-top:8px;">
              <div class="field-group">
                <label class="field-label" for="stTvSlice">Tarta Vasca · Porción ($)</label>
                <input class="input" type="number" step="0.25" min="1" id="stTvSlice" value="${escapeAttr(settings.tartaVascaSlicePrice)}">
              </div>
              <div class="field-group">
                <label class="field-label" for="stTvWhole">Tarta Vasca · Entera ($)</label>
                <input class="input" type="number" step="0.50" min="1" id="stTvWhole" value="${escapeAttr(settings.tartaVascaWholePrice)}">
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="stWa">WhatsApp de Mishu-K</label>
              <input class="input" type="text" id="stWa" value="${escapeAttr(settings.whatsapp)}">
            </div>
            <div class="field-group">
              <label class="field-label" for="stCap">Cupos máximos por día</label>
              <input class="input" type="number" min="1" max="50" id="stCap" value="${escapeAttr(settings.dailyCapacity)}">
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="stLoyalty">Meta tarjeta fidelidad (pedidos)</label>
              <input class="input" type="number" min="5" max="50" id="stLoyalty" value="${escapeAttr(settings.loyaltyGoal)}">
            </div>
            <div class="field-group">
              <label class="field-label" for="stPin">PIN Agenda privada</label>
              <input class="input" type="text" id="stPin" value="${escapeAttr(settings.adminPin)}">
            </div>
          </div>

          <label class="checkbox-row">
            <input type="checkbox" id="stPinEnabled" ${settings.pinEnabled ? 'checked' : ''}>
            <span>Pedir PIN para entrar a la Agenda Mishu-K</span>
          </label>
          <label class="checkbox-row">
            <input type="checkbox" id="stWeekdays" ${settings.allowSpecialWeekdays ? 'checked' : ''}>
            <span>Permitir agendar Lunes–Jueves bajo coordinación especial</span>
          </label>

          <hr style="border:0; border-top:1px solid var(--border); margin:2px 0;">

          <div class="field-group">
            <label class="field-label" for="stTplBalance">Plantilla recordatorio de saldo pendiente</label>
            <textarea class="textarea" id="stTplBalance">${escapeHtml(settings.templates.balance_reminder)}</textarea>
          </div>
          <div class="field-group">
            <label class="field-label" for="stTplStock">Plantilla aviso de nuevo stock</label>
            <textarea class="textarea" id="stTplStock">${escapeHtml(settings.templates.stock_available)}</textarea>
          </div>
          <div class="field-group">
            <label class="field-label" for="stTplCel">Plantilla recordatorio de celebraciones</label>
            <textarea class="textarea" id="stTplCel">${escapeHtml(settings.templates.celebration_reminder)}</textarea>
          </div>

          <hr style="border:0; border-top:1px solid var(--border); margin:2px 0;">

          <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:12px; padding:12px;">
            <strong style="display:block; margin-bottom:4px; font-family:var(--font-display);">Sincronización en la nube (Supabase)</strong>
            <p style="margin:0; font-size:0.84rem; color:var(--muted);">
              Estado actual: Modo local + enlaces mágicos de WhatsApp. Cuando crees tu cuenta gratis en supabase.com, podremos activar la sincronización en tiempo real aquí.
            </p>
          </div>

          <div>
            <h4 style="margin:0 0 8px; font-family:var(--font-display);">Respaldos y datos</h4>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="btnExportCsv">📊 Excel (CSV)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btnExportJson">💾 Respaldo JSON</button>
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                📂 Restaurar JSON
                <input type="file" id="inputImportJson" accept=".json" class="sr-only">
              </label>
              <button type="button" class="btn btn-danger btn-sm" id="btnClearDemo">Limpiar datos demo</button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost btn-sm" id="stCancel">Cerrar</button>
          <button type="button" class="btn btn-primary" id="stSave">Guardar ajustes</button>
        </div>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#stClose')?.addEventListener('click', close);
  root.querySelector('#stCancel')?.addEventListener('click', close);
  root.querySelector('#stBg')?.addEventListener('click', (e) => { if (e.target.id === 'stBg') close(); });

  root.querySelector('#btnExportCsv')?.addEventListener('click', () => exportOrdersCSV());
  root.querySelector('#btnExportJson')?.addEventListener('click', () => exportBackupJSON());
  root.querySelector('#inputImportJson')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importBackupJSON(text);
      callbacks.onOrdersUpdated();
      callbacks.showToast(`📂 Respaldo cargado (${res.ordersCount} pedidos)`, 'success');
      renderAdmin(rootContainer, callbacks);
      close();
    } catch {
      callbacks.showToast('El archivo JSON no es válido.', 'warn');
    }
  });
  root.querySelector('#btnClearDemo')?.addEventListener('click', () => {
    if (confirm('¿Eliminar únicamente los datos de demostración?')) {
      clearDemoOrders();
      callbacks.onOrdersUpdated();
      callbacks.showToast('Datos de prueba eliminados', 'info');
      renderAdmin(rootContainer, callbacks);
      close();
    }
  });

  root.querySelector('#stSave')?.addEventListener('click', () => {
    saveSettings({
      whatsapp: root.querySelector('#stWa').value.trim(),
      deliveryFee: Number(root.querySelector('#stFee').value || 0),
      cuchareablePrice: Number(root.querySelector('#stCuchPrice').value || 3.50),
      tartaVascaSlicePrice: Number(root.querySelector('#stTvSlice').value || 4.50),
      tartaVascaWholePrice: Number(root.querySelector('#stTvWhole').value || 28.00),
      loyaltyGoal: Math.max(1, Number(root.querySelector('#stLoyalty').value || 15)),
      dailyCapacity: Math.max(1, Number(root.querySelector('#stCap').value || 8)),
      adminPin: root.querySelector('#stPin').value.trim() || '1234',
      pinEnabled: root.querySelector('#stPinEnabled').checked,
      allowSpecialWeekdays: root.querySelector('#stWeekdays').checked,
      templates: {
        balance_reminder: root.querySelector('#stTplBalance').value.trim(),
        stock_available: root.querySelector('#stTplStock').value.trim(),
        celebration_reminder: root.querySelector('#stTplCel').value.trim()
      }
    });
    callbacks.showToast('✅ Ajustes y precios guardados', 'success');
    close();
    renderAdmin(rootContainer, callbacks);
  });
}
