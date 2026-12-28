// Panel privado "Agenda Mishu-K": Repositorio de pedidos, Calendario, Recordatorios de celebraciones y Notificaciones personalizadas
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
  buildAdminNotificationWhatsAppUrl,
  buildCelebrationReminderWhatsAppUrl,
  buildEmailNotificationUrl,
  downloadOrderICS,
  downloadCelebrationICS,
  playGentleChime
} from './notifications.js';
import { escapeHtml, escapeAttr } from './ui-storefront.js';

let adminState = {
  unlocked: sessionStorage.getItem('mishuk_admin_unlocked') === '1',
  tab: 'orders', // 'calendar' | 'orders' | 'reminders' | 'clients'
  statusFilter: 'all',
  payFilter: 'all',
  dateFilter: 'all',
  search: '',
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedCalDate: todayYMD()
};

export function renderAdmin(container, callbacks) {
  const settings = getSettings();

  if (settings.pinEnabled && !adminState.unlocked) {
    renderPinGate(container, settings, callbacks);
    return;
  }

  const orders = getOrders();
  const today = todayYMD();
  const in7Days = addDaysYMD(today, 7);
  const dueCels = getDueCelebrations();
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const todayCount = orders.filter((o) => o.deliveryDate === today && o.status !== 'cancelled').length;
  const weekCount = orders.filter((o) => o.deliveryDate >= today && o.deliveryDate <= in7Days && o.status !== 'cancelled').length;
  const dueCelCount = dueCels.filter((c) => c._isDue).length;

  container.innerHTML = `
    <div class="container">
      <div class="admin-header">
        <div>
          <h2>📋 Agenda Mishu-K</h2>
          <p style="margin:2px 0 0; color:var(--muted); font-size:0.9rem;">
            Tu repositorio privado de entregas, recordatorios de clientes y mensajes personalizados.
          </p>
        </div>
        <div class="admin-actions">
          <button class="btn ${settings.notificationsEnabled ? 'btn-secondary' : 'btn-ghost'} btn-sm" id="toggleNotifBtn">
            ${settings.notificationsEnabled ? '🔔 Alertas activas' : '🔕 Activar alertas'}
          </button>
          <button class="btn btn-secondary btn-sm" id="openImportBtn">📥 Importar enlace</button>
          <button class="btn btn-primary btn-sm" id="newManualOrderBtn">+ Nuevo pedido</button>
          <button class="btn btn-ghost btn-sm" id="openSettingsBtn" aria-label="Ajustes">⚙️ Ajustes</button>
        </div>
      </div>

      <!-- 4 KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card ${pendingCount > 0 ? 'is-highlight' : ''}">
          <small>⏳ Por confirmar</small>
          <strong>${pendingCount}</strong>
        </div>
        <div class="kpi-card">
          <small>🛵 Entregas hoy</small>
          <strong>${todayCount}</strong>
        </div>
        <div class="kpi-card">
          <small>📅 Próximos 7 días</small>
          <strong>${weekCount}</strong>
        </div>
        <div class="kpi-card ${dueCelCount > 0 ? 'is-highlight' : ''}">
          <small>🎂 Recordatorios por enviar</small>
          <strong>${dueCelCount}</strong>
        </div>
      </div>

      <!-- Sub-navegación -->
      <div class="subnav-tabs">
        <button class="subnav-btn ${adminState.tab === 'orders' ? 'is-active' : ''}" data-atab="orders">📋 Pedidos (${orders.length})</button>
        <button class="subnav-btn ${adminState.tab === 'calendar' ? 'is-active' : ''}" data-atab="calendar">📅 Calendario</button>
        <button class="subnav-btn ${adminState.tab === 'reminders' ? 'is-active' : ''}" data-atab="reminders">
          🎉 Recordatorios (${dueCels.length})
          ${dueCelCount > 0 ? `<span class="badge-count">${dueCelCount}</span>` : ''}
        </button>
        <button class="subnav-btn ${adminState.tab === 'clients' ? 'is-active' : ''}" data-atab="clients">👥 Clientes</button>
      </div>

      <div id="adminTabBody"></div>
    </div>
  `;

  // Header actions
  container.querySelector('#toggleNotifBtn')?.addEventListener('click', async () => {
    if (!settings.notificationsEnabled) {
      const res = await requestNotificationPermission();
      saveSettings({ notificationsEnabled: true });
      playGentleChime();
      if (res.granted) {
        callbacks.showToast('🔔 Alertas del navegador activadas para Mishu-K', 'success');
      } else {
        callbacks.showToast('🔔 Alertas internas activadas (también usa .ics para alarmas en tu celular)', 'info');
      }
    } else {
      saveSettings({ notificationsEnabled: false });
      callbacks.showToast('Alertas pausadas', 'info');
    }
    renderAdmin(container, callbacks);
  });

  container.querySelector('#openImportBtn')?.addEventListener('click', () => {
    openManualImportModal(container, callbacks);
  });
  container.querySelector('#newManualOrderBtn')?.addEventListener('click', () => {
    openManualOrderModal(container, callbacks);
  });
  container.querySelector('#openSettingsBtn')?.addEventListener('click', () => {
    openSettingsModal(container, callbacks);
  });

  container.querySelectorAll('[data-atab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.tab = btn.dataset.atab;
      renderAdmin(container, callbacks);
    });
  });

  const body = container.querySelector('#adminTabBody');
  if (adminState.tab === 'orders') renderOrdersTab(body, container, orders, settings, callbacks);
  else if (adminState.tab === 'calendar') renderCalendarTab(body, container, orders, settings, callbacks);
  else if (adminState.tab === 'reminders') renderRemindersTab(body, container, dueCels, settings, callbacks);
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
          Ingresa el PIN privado para gestionar pedidos y recordatorios.
        </p>
        <form id="pinForm" style="display:flex; flex-direction:column; gap:12px;">
          <input class="input" type="password" id="pinInput" inputmode="numeric" maxlength="8" placeholder="PIN (4 dígitos)" style="text-align:center; font-size:1.3rem; letter-spacing:0.25em;" required>
          <button class="btn btn-primary btn-block" type="submit">Entrar a mi agenda</button>
        </form>
        <p style="margin:14px 0 0; font-size:0.78rem; color:var(--muted);">
          PIN de prueba: <strong>${escapeHtml(settings.adminPin || '1234')}</strong> (puedes cambiarlo o desactivarlo en Ajustes).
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

// ---------- Sub-vista: Pedidos ----------
function renderOrdersTab(body, rootContainer, allOrders, settings, callbacks) {
  const today = todayYMD();
  const in7 = addDaysYMD(today, 7);
  const q = adminState.search.trim().toLowerCase();

  const filtered = allOrders
    .filter((o) => {
      if (adminState.statusFilter !== 'all' && o.status !== adminState.statusFilter) return false;
      if (adminState.payFilter !== 'all' && o.paymentStatus !== adminState.payFilter) return false;
      if (adminState.dateFilter === 'today' && o.deliveryDate !== today) return false;
      if (adminState.dateFilter === 'week' && !(o.deliveryDate >= today && o.deliveryDate <= in7)) return false;
      if (q) {
        const hay = `${o.code} ${o.customer?.name} ${o.customer?.cedula} ${o.customer?.whatsapp} ${o.sector} ${o.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (a.deliveryDate || '').localeCompare(b.deliveryDate || '') || (a.timeSlot || '').localeCompare(b.timeSlot || ''));

  body.innerHTML = `
    <div class="menu-toolbar" style="margin-bottom:12px;">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="search" id="adminSearch" placeholder="Buscar por nombre, cédula, código o sector..." value="${escapeAttr(adminState.search)}">
      </div>
      <div class="chip-row">
        <select class="select" id="adminDateFilter" style="width:auto; padding:8px 12px; font-size:0.84rem;">
          <option value="all" ${adminState.dateFilter === 'all' ? 'selected' : ''}>Todas las fechas</option>
          <option value="today" ${adminState.dateFilter === 'today' ? 'selected' : ''}>Solo hoy</option>
          <option value="week" ${adminState.dateFilter === 'week' ? 'selected' : ''}>Próximos 7 días</option>
        </select>
        <select class="select" id="adminPayFilter" style="width:auto; padding:8px 12px; font-size:0.84rem;">
          <option value="all" ${adminState.payFilter === 'all' ? 'selected' : ''}>Todos los pagos</option>
          ${PAYMENT_STATUSES.map((p) => `<option value="${p.id}" ${adminState.payFilter === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="chip-row" style="margin-bottom:16px;">
      <button class="filter-chip ${adminState.statusFilter === 'all' ? 'is-active' : ''}" data-sf="all">Todos</button>
      ${ORDER_STATUSES.map((s) => `
        <button class="filter-chip ${adminState.statusFilter === s.id ? 'is-active' : ''}" data-sf="${s.id}">${s.icon} ${s.shortLabel}</button>
      `).join('')}
    </div>

    ${filtered.length ? filtered.map((o) => renderAdminOrderCard(o)).join('') : `
      <div class="empty-state">
        <div class="emoji">📭</div>
        <h4>No hay pedidos con estos filtros</h4>
        <p>Prueba cambiar el filtro o agrega un nuevo pedido manualmente desde Instagram o WhatsApp.</p>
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
  body.querySelector('#adminDateFilter')?.addEventListener('change', (e) => {
    adminState.dateFilter = e.target.value;
    renderOrdersTab(body, rootContainer, getOrders(), settings, callbacks);
  });
  body.querySelector('#adminPayFilter')?.addEventListener('change', (e) => {
    adminState.payFilter = e.target.value;
    renderOrdersTab(body, rootContainer, getOrders(), settings, callbacks);
  });
  body.querySelectorAll('[data-sf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.statusFilter = btn.dataset.sf;
      renderOrdersTab(body, rootContainer, getOrders(), settings, callbacks);
    });
  });

  bindOrderCardActions(body, rootContainer, settings, callbacks);
}

function renderAdminOrderCard(o) {
  const st = ORDER_STATUSES.find((s) => s.id === o.status) || ORDER_STATUSES[0];
  const pay = PAYMENT_STATUSES.find((p) => p.id === o.paymentStatus) || PAYMENT_STATUSES[0];

  return `
    <article class="order-card">
      <div class="order-card-top">
        <div>
          <span class="order-code">#${o.code}</span>
          ${o.isDemo ? '<span class="mini-chip" style="margin-left:6px;">Demo</span>' : ''}
          ${o.isSpecialDay ? '<span class="mini-chip" style="margin-left:6px; background:var(--amber-bg); color:var(--amber);">Día especial</span>' : ''}
          <h4 style="margin:3px 0 0; font-family:var(--font-display); font-size:1.08rem;">${escapeHtml(o.customer?.name || 'Cliente')}</h4>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="status-pill" style="background:${pay.bg}; color:${pay.color};">${pay.label}</span>
          <span class="status-pill" style="background:${st.bg}; color:${st.color};">${st.icon} ${st.label}</span>
        </div>
      </div>

      <div class="order-meta-grid">
        <div>📅 <strong>${formatHumanDate(o.deliveryDate)}</strong> · ${escapeHtml(o.exactTime ? `${o.timeSlot} (${o.exactTime})` : o.timeSlot)}</div>
        <div>🪪 Cédula: <strong>${escapeHtml(o.customer?.cedula || '-')}</strong> · 📱 ${escapeHtml(o.customer?.whatsapp || '-')}</div>
        <div>🛵 <strong>${escapeHtml(o.sector || 'El Coca')}</strong> — ${escapeHtml(o.address || '')}</div>
        <div>💵 Total: <strong style="color:var(--brand-600);">${formatCurrency(o.total)}</strong></div>
      </div>

      <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:10px; padding:9px 12px; font-size:0.84rem; margin-bottom:10px;">
        ${(o.items || []).map((i) => {
          const mx = formatMixSummary(i.mix);
          return `<div>• <strong>${i.qty}x ${escapeHtml(i.name)}</strong>${i.sizeLabel ? ` (${escapeHtml(i.sizeLabel)})` : ''}${mx ? ` — <em>${escapeHtml(mx)}</em>` : ''}${i.dedication ? ` · 💌 “${escapeHtml(i.dedication)}”` : ''}</div>`;
        }).join('')}
      </div>

      <div class="order-card-actions">
        <select class="select" data-quick-status="${o.id}" style="width:auto; padding:6px 10px; font-size:0.8rem;" aria-label="Cambiar estado">
          ${ORDER_STATUSES.map((s) => `<option value="${s.id}" ${s.id === o.status ? 'selected' : ''}>${s.icon} ${s.label}</option>`).join('')}
        </select>
        <select class="select" data-quick-pay="${o.id}" style="width:auto; padding:6px 10px; font-size:0.8rem;" aria-label="Estado de pago">
          ${PAYMENT_STATUSES.map((p) => `<option value="${p.id}" ${p.id === o.paymentStatus ? 'selected' : ''}>💵 ${p.label}</option>`).join('')}
        </select>
        <button class="btn btn-whatsapp btn-sm" data-notify-order="${o.id}">📲 Notificar</button>
        <button class="btn btn-secondary btn-sm" data-ics-admin="${o.id}">📅 .ics</button>
        <button class="btn btn-ghost btn-sm" data-detail-order="${o.id}">Ver / Editar</button>
      </div>
    </article>
  `;
}

function bindOrderCardActions(scope, rootContainer, settings, callbacks) {
  scope.querySelectorAll('[data-quick-status]').forEach((sel) => {
    sel.addEventListener('change', () => {
      updateOrder(sel.dataset.quickStatus, { status: sel.value });
      callbacks.onOrdersUpdated();
      callbacks.showToast('Estado actualizado', 'success');
      renderAdmin(rootContainer, callbacks);
    });
  });
  scope.querySelectorAll('[data-quick-pay]').forEach((sel) => {
    sel.addEventListener('change', () => {
      updateOrder(sel.dataset.quickPay, { paymentStatus: sel.value });
      callbacks.showToast('Estado de pago actualizado', 'success');
      renderAdmin(rootContainer, callbacks);
    });
  });
  scope.querySelectorAll('[data-ics-admin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const o = getOrders().find((x) => x.id === btn.dataset.icsAdmin);
      if (o) {
        downloadOrderICS(o);
        callbacks.showToast('📅 Alarma descargada para tu calendario (.ics)', 'success');
      }
    });
  });
  scope.querySelectorAll('[data-notify-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const o = getOrders().find((x) => x.id === btn.dataset.notifyOrder);
      if (o) openOrderDetailModal(o, 'notify', rootContainer, callbacks);
    });
  });
  scope.querySelectorAll('[data-detail-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const o = getOrders().find((x) => x.id === btn.dataset.detailOrder);
      if (o) openOrderDetailModal(o, 'edit', rootContainer, callbacks);
    });
  });
}

// ---------- Sub-vista: Calendario ----------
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
    cells.push(`
      <button type="button" class="admin-cal-day ${ymd === adminState.selectedCalDate ? 'is-selected' : ''} ${ymd === today ? 'is-today' : ''}" data-acal-date="${ymd}">
        <strong style="font-size:0.86rem;">${day}</strong>
        ${dayOrders.length ? `<span class="cal-count-pill ${hasPending ? 'has-pending' : ''}">${dayOrders.length} ped.</span>` : ''}
      </button>
    `);
  }

  const dayList = allOrders
    .filter((o) => o.deliveryDate === adminState.selectedCalDate)
    .sort((a, b) => (a.exactTime || a.timeSlot || '').localeCompare(b.exactTime || b.timeSlot || ''));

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
        <h3 style="margin:0 0 12px; font-family:var(--font-display);">
          Entregas: ${formatHumanDate(adminState.selectedCalDate, true)}
        </h3>
        ${dayList.length ? dayList.map((o) => renderAdminOrderCard(o)).join('') : `
          <div class="empty-state" style="padding:26px 14px;">
            <div class="emoji">🌤️</div>
            <h4>Día libre de entregas</h4>
            <p style="font-size:0.84rem;">No hay pedidos agendados para esta fecha.</p>
          </div>
        `}
      </div>
    </div>
  `;

  body.querySelector('#acalPrev')?.addEventListener('click', () => {
    adminState.calMonth -= 1;
    if (adminState.calMonth < 0) { adminState.calMonth = 11; adminState.calYear -= 1; }
    renderCalendarTab(body, rootContainer, getOrders(), settings, callbacks);
  });
  body.querySelector('#acalNext')?.addEventListener('click', () => {
    adminState.calMonth += 1;
    if (adminState.calMonth > 11) { adminState.calMonth = 0; adminState.calYear += 1; }
    renderCalendarTab(body, rootContainer, getOrders(), settings, callbacks);
  });
  body.querySelectorAll('[data-acal-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.selectedCalDate = btn.dataset.acalDate;
      renderCalendarTab(body, rootContainer, getOrders(), settings, callbacks);
    });
  });

  bindOrderCardActions(body, rootContainer, settings, callbacks);
}

// ---------- Sub-vista: Recordatorios de Fechas Especiales ----------
function renderRemindersTab(body, rootContainer, dueCels, settings, callbacks) {
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div>
        <h3 style="margin:0; font-family:var(--font-display);">🎉 Celebraciones y Recordatorios</h3>
        <p style="margin:2px 0 0; font-size:0.86rem; color:var(--muted);">
          Envía un mensaje dulce antes de cada fecha para que tus clientes agenden con tiempo.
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
                  : `<span class="status-pill" style="background:var(--celeste-100); color:var(--brand-700);">Faltan ${c._daysLeft} días</span>`
              }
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
            <button class="btn btn-secondary btn-sm" data-ics-cel-admin="${c.id}">📅 .ics</button>
            <button class="btn btn-danger btn-sm" data-del-cel-admin="${c.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('') : `
      <div class="empty-state">
        <div class="emoji">🎂</div>
        <h4>Sin fechas especiales registradas aún</h4>
        <p>Cuando tus clientes te cuenten cumpleaños o aniversarios, guárdalos aquí para recordarles con tiempo.</p>
      </div>
    `}
  `;

  body.querySelector('#addAdminCelBtn')?.addEventListener('click', () => {
    openAdminCelebrationModal(rootContainer, callbacks);
  });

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
      if (cel) {
        downloadCelebrationICS(cel);
        callbacks.showToast('📅 Alarma de celebración descargada (.ics)', 'success');
      }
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

// ---------- Sub-vista: Clientes ----------
function renderClientsTab(body, settings) {
  const dir = getDirectorySummary();
  if (!dir.length) {
    body.innerHTML = `<div class="empty-state"><div class="emoji">👥</div><h4>Sin clientes registrados todavía</h4></div>`;
    return;
  }

  body.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Cédula</th>
            <th>WhatsApp</th>
            <th>Pedidos</th>
            <th>Fechas</th>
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
                <td>${c.celebrationCount}</td>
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

// ---------- Modal Detalle + Centro de Notificaciones Personalizadas ----------
function openOrderDetailModal(order, initialTab, rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');
  let selectedTpl = order.status === 'pending' ? 'confirmed' : order.status === 'ready' ? 'ready' : 'preparing';

  const getMsgForTpl = (tplKey) => renderTemplate(settings.templates[tplKey] || settings.templates.confirmed, order);

  const render = () => {
    const msg = getMsgForTpl(selectedTpl);
    root.innerHTML = `
      <div class="modal-backdrop" id="odBg">
        <div class="modal-panel modal-panel--lg" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>🧾 Pedido #${order.code} · ${escapeHtml(order.customer?.name || '')}</h3>
            <button class="modal-close" id="odClose" aria-label="Cerrar">×</button>
          </div>
          <div class="modal-body" style="display:flex; flex-direction:column; gap:18px;">
            <!-- Centro de notificaciones al cliente -->
            <div style="background:var(--celeste-50); border:1.5px solid var(--border-strong); border-radius:16px; padding:16px;">
              <h4 style="margin:0 0 8px; font-family:var(--font-display);">📲 Enviar mensaje personalizado al cliente</h4>
              <div class="chip-row" style="margin-bottom:10px;">
                <button type="button" class="mini-chip" data-tpl="confirmed">✅ Confirmado</button>
                <button type="button" class="mini-chip" data-tpl="deposit">💳 Pedir abono</button>
                <button type="button" class="mini-chip" data-tpl="preparing">🧁 Preparando</button>
                <button type="button" class="mini-chip" data-tpl="ready">🛵 En camino</button>
                <button type="button" class="mini-chip" data-tpl="thanks">💙 Gracias</button>
              </div>
              <textarea class="textarea" id="odMsgBox" style="min-height:125px;">${escapeHtml(msg)}</textarea>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
                <button type="button" class="btn btn-whatsapp btn-sm" id="odSendWa">📲 Enviar por WhatsApp</button>
                ${order.customer?.email ? `<button type="button" class="btn btn-secondary btn-sm" id="odSendEmail">✉️ Enviar por Correo</button>` : ''}
                <button type="button" class="btn btn-ghost btn-sm" id="odCopyMsg">📋 Copiar texto</button>
              </div>
            </div>

            <!-- Editar datos de entrega -->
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
              <textarea class="textarea" id="odAdminNotes" placeholder="Ej: Abonó $15 por transferencia...">${escapeHtml(order.adminNotes || '')}</textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-danger btn-sm" id="odDelete">Eliminar pedido</button>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="odIcs">📅 .ics</button>
              <button type="button" class="btn btn-primary btn-sm" id="odSave">Guardar cambios</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#odClose')?.addEventListener('click', close);
    root.querySelector('#odBg')?.addEventListener('click', (e) => { if (e.target.id === 'odBg') close(); });

    const msgBox = root.querySelector('#odMsgBox');
    root.querySelectorAll('[data-tpl]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedTpl = chip.dataset.tpl;
        if (msgBox) msgBox.value = getMsgForTpl(selectedTpl);
      });
    });

    root.querySelector('#odSendWa')?.addEventListener('click', () => {
      const url = buildAdminNotificationWhatsAppUrl(order, msgBox.value, settings);
      window.open(url, '_blank', 'noopener');
    });

    root.querySelector('#odSendEmail')?.addEventListener('click', () => {
      const url = buildEmailNotificationUrl(order.customer.email, `Mishu-K · Actualización de tu pedido #${order.code}`, msgBox.value);
      window.location.href = url;
    });

    root.querySelector('#odCopyMsg')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(msgBox.value);
        callbacks.showToast('📋 Mensaje copiado', 'success');
      } catch {
        callbacks.showToast('Selecciona y copia el texto manualmente', 'info');
      }
    });

    root.querySelector('#odIcs')?.addEventListener('click', () => downloadOrderICS(order));

    root.querySelector('#odSave')?.addEventListener('click', () => {
      updateOrder(order.id, {
        deliveryDate: root.querySelector('#odDate').value,
        timeSlot: root.querySelector('#odSlot').value.trim(),
        status: root.querySelector('#odStatus').value,
        paymentStatus: root.querySelector('#odPay').value,
        adminNotes: root.querySelector('#odAdminNotes').value.trim()
      });
      callbacks.onOrdersUpdated();
      callbacks.showToast('✅ Cambios guardados', 'success');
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

// ---------- Modal Pedido Manual (Instagram / WhatsApp) ----------
function openManualOrderModal(rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');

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
              <label class="field-label" for="moEmail">Correo (opcional)</label>
              <input class="input" type="email" id="moEmail">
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
                ${(settings.timeSlots || []).map((s) => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="moProd">Producto *</label>
              <select class="select" id="moProd">
                ${PRODUCTS.map((p) => `<option value="${p.id}">${p.name} (${p.priceLabel})</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="moTotal">Total ($) *</label>
              <input class="input" type="number" step="0.01" id="moTotal" value="28.00" required>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="moAddr">Dirección / sector El Coca *</label>
            <input class="input" type="text" id="moAddr" required placeholder="Ej: Centro, Av. Napo">
          </div>
          <div class="field-group">
            <label class="field-label" for="moDed">Dedicatoria / notas</label>
            <input class="input" type="text" id="moDed" placeholder="Ej: ¡Feliz cumple!">
          </div>
          <button class="btn btn-primary btn-block" type="submit">Guardar en mi agenda 💙</button>
        </form>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#moClose')?.addEventListener('click', close);
  root.querySelector('#moBg')?.addEventListener('click', (e) => { if (e.target.id === 'moBg') close(); });

  root.querySelector('#moForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const prod = PRODUCTS.find((p) => p.id === root.querySelector('#moProd').value) || PRODUCTS[0];
    const total = Number(root.querySelector('#moTotal').value || prod.price);
    saveOrder({
      status: 'confirmed',
      paymentStatus: 'unpaid',
      deliveryDate: root.querySelector('#moDate').value,
      timeSlot: root.querySelector('#moSlot').value,
      address: root.querySelector('#moAddr').value.trim(),
      sector: 'El Coca',
      reference: '',
      customer: {
        cedula: root.querySelector('#moCedula').value.replace(/\D/g, ''),
        name: root.querySelector('#moName').value.trim(),
        whatsapp: root.querySelector('#moWa').value.trim(),
        email: root.querySelector('#moEmail').value.trim()
      },
      items: [{
        productId: prod.id,
        name: prod.name,
        image: prod.image,
        sizeLabel: 'Pedido manual',
        unitPrice: total,
        qty: 1,
        dedication: root.querySelector('#moDed').value.trim()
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

// ---------- Modal Agregar Celebración (Admin) ----------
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
            Pega aquí el enlace que recibiste por WhatsApp (que contiene <code>?import=</code> o <code>?import_cel=</code>) para guardarlo en tu agenda en 1 toque.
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
    if (order) {
      openMagicImportPreview('order', order, callbacks);
      return;
    }
    const cel = decodeCelebrationFromParam(raw);
    if (cel) {
      openMagicImportPreview('cel', cel, callbacks);
      return;
    }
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
            <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:10px; padding:10px; font-size:0.86rem;">
              ${(payload.items || []).map((i) => {
                const mx = formatMixSummary(i.mix);
                return `<div style="margin-bottom:4px;">• <strong>${i.qty}x ${escapeHtml(i.name)}</strong> (${formatCurrency(i.unitPrice * i.qty)})${mx ? `<br><small style="color:var(--brand-700);">${escapeHtml(mx)}</small>` : ''}${i.dedication ? `<br><small style="color:var(--muted);">💌 “${escapeHtml(i.dedication)}”</small>` : ''}</div>`;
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
        <div class="modal-panel">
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

// ---------- Modal Ajustes y Respaldos ----------
function openSettingsModal(rootContainer, callbacks) {
  const settings = getSettings();
  const root = document.getElementById('modalRoot');

  root.innerHTML = `
    <div class="modal-backdrop" id="stBg">
      <div class="modal-panel modal-panel--lg" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>⚙️ Ajustes y Respaldos · Mishu-K</h3>
          <button class="modal-close" id="stClose">×</button>
        </div>
        <div class="modal-body" style="display:flex; flex-direction:column; gap:14px;">
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="stWa">WhatsApp de Mishu-K</label>
              <input class="input" type="text" id="stWa" value="${escapeAttr(settings.whatsapp)}">
            </div>
            <div class="field-group">
              <label class="field-label" for="stFee">Costo envío El Coca ($)</label>
              <input class="input" type="number" step="0.25" id="stFee" value="${escapeAttr(settings.deliveryFee)}">
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="stCap">Cupos máximos por día</label>
              <input class="input" type="number" min="1" max="50" id="stCap" value="${escapeAttr(settings.dailyCapacity)}">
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

          <hr style="border:0; border-top:1px solid var(--border); margin:4px 0;">

          <div class="field-group">
            <label class="field-label" for="stTplCel">Plantilla recordatorio de celebraciones</label>
            <textarea class="textarea" id="stTplCel">${escapeHtml(settings.templates.celebration_reminder)}</textarea>
            <small style="color:var(--muted);">Variables: {cliente}, {dias}, {celebracion}, {fecha}, {sugerencia}</small>
          </div>

          <hr style="border:0; border-top:1px solid var(--border); margin:4px 0;">

          <div>
            <h4 style="margin:0 0 8px; font-family:var(--font-display);">Respaldos y datos</h4>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="btnExportCsv">📊 Descargar Excel (CSV)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btnExportJson">💾 Descargar respaldo JSON</button>
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                📂 Restaurar JSON
                <input type="file" id="inputImportJson" accept=".json" class="sr-only">
              </label>
              <button type="button" class="btn btn-danger btn-sm" id="btnClearDemo">Limpiar datos de prueba</button>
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
    if (confirm('¿Eliminar únicamente los pedidos y recordatorios de demostración?')) {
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
      dailyCapacity: Math.max(1, Number(root.querySelector('#stCap').value || 6)),
      adminPin: root.querySelector('#stPin').value.trim() || '1234',
      pinEnabled: root.querySelector('#stPinEnabled').checked,
      allowSpecialWeekdays: root.querySelector('#stWeekdays').checked,
      templates: {
        celebration_reminder: root.querySelector('#stTplCel').value.trim()
      }
    });
    callbacks.showToast('✅ Ajustes guardados', 'success');
    close();
    renderAdmin(rootContainer, callbacks);
  });
}
