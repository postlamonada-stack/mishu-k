// Vista "Mis Pedidos" v3.4: Tarjeta de Fidelidad, saludo personalizado (ej. Mishel 1719154328), simulador de pedido de prueba y línea de tiempo interactiva
import { ORDER_STATUSES, PAYMENT_STATUSES, CELEBRATION_TYPES } from './data.js';
import {
  getSettings,
  getOrders,
  saveOrder,
  updateOrder,
  deleteOrder,
  addDaysYMD,
  todayYMD,
  compressImageFile,
  findOrdersByIdentifier,
  findCustomerByIdentifier,
  findCustomerByCedula,
  getCustomerLoyalty,
  getCelebrationsByCustomer,
  saveCelebration,
  deleteCelebration,
  formatHumanDate,
  formatCurrency,
  formatMixSummary,
  daysUntilNextOccurrence
} from './store.js';
import {
  downloadOrderICS,
  downloadCelebrationICS,
  formatNaturalOrderItems,
  showOrderSuccessAnimation,
  playGentleChime,
  buildCustomerOrderWhatsAppUrl,
  buildCelebrationShareWhatsAppUrl
} from './notifications.js';
import { escapeHtml, escapeAttr } from './ui-storefront.js';

let lookupQuery = '';

const TIMELINE_STEPS = [
  { id: 'pending', label: 'Pedido recibido', desc: 'Recibimos tu solicitud en Mishu-K' },
  { id: 'confirmed', label: 'Agendado', desc: 'Fecha y cupo confirmados' },
  { id: 'preparing', label: 'En preparación', desc: 'Horneando y decorando con cariño' },
  { id: 'ready', label: 'En camino', desc: 'Tu pedido salió hacia tu domicilio' },
  { id: 'delivered', label: 'Entregado', desc: '¡Gracias por tu compra, disfrútalo!' }
];

const STATUS_INDEX_MAP = Object.fromEntries(TIMELINE_STEPS.map((s, i) => [s.id, i]));

export function setLookupQuery(q) {
  lookupQuery = String(q || '').trim();
}

function createFakeDemoOrder(currentQuery, matchedCustomer) {
  const cedula = matchedCustomer?.cedula || (/^\d{6,}$/.test(currentQuery.replace(/\D/g, '')) ? currentQuery.replace(/\D/g, '') : '1719154328');
  const name = matchedCustomer?.name || (cedula === '1719154328' ? 'Mishel' : 'Cliente de Prueba');
  const whatsapp = matchedCustomer?.whatsapp || '0981147393';
  const tomorrow = addDaysYMD(todayYMD(), 1);

  return saveOrder({
    isDemo: true,
    status: 'pending',
    paymentStatus: 'deposit',
    deliveryDate: tomorrow,
    timeSlot: '10:00 - 12:00',
    exactTime: '11:00',
    isSpecialDay: false,
    orderKind: 'cake',
    deliveryMode: 'delivery',
    address: 'Av. 9 de Octubre y Napo',
    sector: 'Centro',
    reference: 'Casa celeste frente al parque',
    forWhom: 'Celebración de prueba',
    depositorName: name,
    depositAmount: 23.00,
    balanceDue: 23.00,
    customer: {
      cedula,
      name,
      whatsapp,
      email: matchedCustomer?.email || ''
    },
    items: [
      {
        productId: 'pastel-personalizado',
        name: 'Pastel Personalizado',
        image: './assets/pastel-coquette.jpg',
        sizeLabel: '8 a 10 porciones',
        unitPrice: 37.00,
        qty: 1,
        flavor: 'Chocolate',
        filling: 'Ganache de chocolate',
        cakeColor: 'Celeste pastel con lazos',
        forWhom: 'Celebración de prueba',
        dedication: '¡Feliz Cumpleaños! 💙',
        notes: '',
        mix: null
      },
      {
        productId: 'cuchareable-franui',
        name: 'Cuchareable Franui',
        image: './assets/cuchareable-fresas.jpg',
        sizeLabel: 'Unidad individual',
        unitPrice: 3.50,
        qty: 2,
        dedication: '',
        notes: '',
        mix: null
      }
    ],
    subtotal: 44.00,
    deliveryFee: 2.00,
    total: 46.00,
    notes: 'Pedido simulado para probar animación y línea de tiempo.',
    adminNotes: ''
  });
}

export function renderLookup(container, callbacks) {
  const settings = getSettings();
  const sampleCedulas = Array.from(
    new Set(['1719154328', ...getOrders().map((o) => o.customer?.cedula).filter(Boolean)])
  ).slice(0, 3);

  const orders = lookupQuery ? findOrdersByIdentifier(lookupQuery) : [];
  const celebrations = lookupQuery ? getCelebrationsByCustomer(lookupQuery) : [];
  const matchedCustomer = lookupQuery
    ? (findCustomerByIdentifier(lookupQuery) || orders[0]?.customer || null)
    : null;
  const firstName = matchedCustomer?.name ? matchedCustomer.name.trim().split(/\s+/)[0] : '';
  const loyaltyGoal = Math.max(1, Number(settings.loyaltyGoal || 15));
  const loyalty = lookupQuery
    ? getCustomerLoyalty(lookupQuery, settings)
    : { count: 0, goal: loyaltyGoal, stamps: 0, remaining: loyaltyGoal, completedRewards: 0, rewardReady: false };

  container.innerHTML = `
    <div class="container">
      <div class="lookup-hero">
        <div class="online-badge" style="background:#FFFFFF;">🔒 Espacio privado · Solo ves tus propios pedidos</div>
        <h2>Mi Perfil, Fidelidad y Fechas Especiales</h2>
        <p style="margin:0; color:#2B4C63; max-width:680px;">
          Ingresa tu cédula o WhatsApp para consultar tus pedidos, seguir el estado en línea de tiempo y ver tus sellos de fidelidad.
        </p>

        <form class="lookup-search-row" id="lookupForm">
          <input
            class="input"
            type="text"
            id="lookupInput"
            placeholder="Escribe tu cédula (ej: 1719154328), WhatsApp o código MK-XXXX"
            value="${escapeAttr(lookupQuery)}"
          >
          <button class="btn btn-primary" type="submit">Buscar mis datos</button>
        </form>

        ${sampleCedulas.length ? `
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:12px;">
            <span style="font-size:0.78rem; font-weight:700; color:var(--muted);">Prueba rápida:</span>
            ${sampleCedulas.map((c) => `
              <button type="button" class="mini-chip" data-sample-ced="${escapeAttr(c)}">${escapeHtml(c)}${c === '1719154328' ? ' (Mishel)' : ''}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      ${matchedCustomer && firstName ? `
        <section class="welcome-greeting-card" aria-label="Saludo personalizado">
          <div>
            <h3>¡Hola ${escapeHtml(firstName)}! ¿Cómo estás? 💙</h3>
            <p>${orders.length > 0
              ? `Aquí tienes el estado en línea de tiempo de tus ${orders.length} ${orders.length === 1 ? 'pedido' : 'pedidos'} y tu tarjeta de fidelidad.`
              : 'Qué alegría verte por aquí. Explora nuestros postres o prueba simular un pedido para ver la animación y línea de tiempo.'}</p>
          </div>
          ${lookupQuery ? `<button class="btn btn-ghost btn-sm" id="clearLookupBtn">Cambiar cédula</button>` : ''}
        </section>
      ` : ''}

      <!-- Tarjeta de Fidelidad SIEMPRE visible (vista previa antes de buscar o progreso real) -->
      ${renderLoyaltyCard(loyalty, { isPreview: !lookupQuery || (!matchedCustomer && orders.length === 0) })}

      <div class="lookup-grid">
        <!-- Columna izquierda: Pedidos agendados -->
        <section>
          <div class="section-head">
            <div>
              <h2>🧁 Mis Pedidos Agendados</h2>
              <p>${lookupQuery ? `Resultados para "${escapeHtml(lookupQuery)}"` : 'Ingresa tu cédula o WhatsApp arriba para ver tu estado en vivo'}</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="createFakeOrderHeaderBtn">✨ Pedido de prueba</button>
          </div>

          ${!lookupQuery ? `
            <div class="empty-state">
              <div class="emoji">🔎</div>
              <h4>Busca con tu cédula o WhatsApp</h4>
              <p>Por privacidad, cada cliente solo puede ver sus propios pedidos y sus sellos de fidelidad.</p>
              <button type="button" class="btn btn-secondary btn-sm" id="createFakeOrderEmptyBtn">✨ Simular pedido de prueba</button>
            </div>
          ` : orders.length ? orders.map((o) => renderLookupOrderCard(o, settings)).join('') : matchedCustomer ? `
            <div class="empty-state">
              <div class="emoji">🧁</div>
              <h4>No tienes ningún pedido por el momento</h4>
              <p>¡Cuando quieras agendar un pastel personalizado o unos cuchareables, aquí verás tu seguimiento en línea de tiempo!</p>
              <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
                <button class="btn btn-primary btn-sm" id="exploreFromEmptyOrders">Explorar postres y pasteles</button>
                <button type="button" class="btn btn-secondary btn-sm" id="createFakeOrderEmptyBtn">✨ Simular pedido de prueba</button>
              </div>
            </div>
          ` : `
            <div class="empty-state">
              <div class="emoji">📦</div>
              <h4>No encontramos pedidos con "${escapeHtml(lookupQuery)}"</h4>
              <p>Verifica tu número de cédula, WhatsApp o código <strong>MK-XXXX</strong>.</p>
              <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
                <button class="btn btn-secondary btn-sm" id="exploreFromEmptyOrders">Ver el menú</button>
                <button type="button" class="btn btn-ghost btn-sm" id="createFakeOrderEmptyBtn">✨ Simular pedido de prueba</button>
              </div>
            </div>
          `}
        </section>

        <!-- Columna derecha: Fechas Especiales -->
        <section>
          <div class="page-card">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
              <div>
                <h3 style="margin:0; font-family:var(--font-display); font-size:1.25rem;">🎂 Mis Fechas Especiales</h3>
                <p style="margin:2px 0 0; font-size:0.84rem; color:var(--muted);">
                  Te recordamos antes de cada cumpleaños o aniversario para reservar tu postre.
                </p>
              </div>
              <button class="btn btn-primary btn-sm" id="addCelClientBtn">+ Guardar fecha</button>
            </div>

            ${lookupQuery && celebrations.length ? celebrations.map((c) => renderClientCelCard(c, settings)).join('') : `
              <div class="empty-state" style="padding:24px 16px;">
                <div class="emoji">🎉</div>
                <h4>${lookupQuery ? 'Aún no tienes fechas guardadas' : 'Recordatorios personalizados'}</h4>
                <p style="font-size:0.85rem;">Guarda cumpleaños, aniversarios o reuniones para que Mishu-K te avise días antes.</p>
              </div>
            `}
          </div>
        </section>
      </div>
    </div>
  `;

  const triggerFakeOrder = () => {
    const fake = createFakeDemoOrder(lookupQuery, matchedCustomer);
    lookupQuery = fake.customer.cedula;
    callbacks.onOrdersUpdated();
    renderLookup(container, callbacks);
    showOrderSuccessAnimation(fake.code);
  };

  container.querySelector('#createFakeOrderHeaderBtn')?.addEventListener('click', triggerFakeOrder);
  container.querySelector('#createFakeOrderEmptyBtn')?.addEventListener('click', triggerFakeOrder);

  container.querySelector('#lookupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    lookupQuery = container.querySelector('#lookupInput').value.trim();
    renderLookup(container, callbacks);
  });

  container.querySelector('#clearLookupBtn')?.addEventListener('click', () => {
    lookupQuery = '';
    renderLookup(container, callbacks);
  });

  container.querySelector('#exploreFromEmptyOrders')?.addEventListener('click', () => {
    callbacks.navigate('store');
  });

  container.querySelectorAll('[data-sample-ced]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lookupQuery = btn.dataset.sampleCed;
      renderLookup(container, callbacks);
    });
  });

  // Simular avance en la línea de tiempo para pedidos de prueba
  container.querySelectorAll('[data-demo-advance]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orderId = btn.dataset.demoAdvance;
      const ord = orders.find((x) => x.id === orderId);
      if (!ord) return;
      const curIdx = STATUS_INDEX_MAP[ord.status] ?? 0;
      const nextIdx = (curIdx + 1) % TIMELINE_STEPS.length;
      const nextStep = TIMELINE_STEPS[nextIdx];
      updateOrder(orderId, { status: nextStep.id });
      playGentleChime();
      callbacks.onOrdersUpdated();
      callbacks.showToast(`Estado simulado: ${nextStep.label}`, 'success');
      renderLookup(container, callbacks);
    });
  });

  container.querySelectorAll('[data-demo-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteOrder(btn.dataset.demoDelete);
      callbacks.onOrdersUpdated();
      callbacks.showToast('Pedido de prueba eliminado', 'info');
      renderLookup(container, callbacks);
    });
  });

  container.querySelectorAll('[data-receipt2-input]').forEach((input) => {
    input.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const orderId = input.dataset.receipt2Input;
      try {
        const dataUrl = await compressImageFile(file, 640, 0.72);
        updateOrder(orderId, { paymentReceipt2: dataUrl, paymentStatus: 'paid', balanceDue: 0 });
        callbacks.onOrdersUpdated();
        callbacks.showToast('🧾 ¡Comprobante del saldo cargado! Gracias 💙', 'success');
        renderLookup(container, callbacks);
      } catch {
        callbacks.showToast('No pudimos leer esa imagen. Prueba JPG o PNG.', 'warn');
      }
    });
  });

  container.querySelectorAll('[data-ics-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const order = orders.find((o) => o.id === btn.dataset.icsOrder);
      if (order) {
        downloadOrderICS(order);
        callbacks.showToast('📅 Alarma descargada para tu calendario', 'success');
      }
    });
  });

  container.querySelectorAll('[data-ics-cel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cel = celebrations.find((c) => c.id === btn.dataset.icsCel);
      if (cel) {
        downloadCelebrationICS(cel);
        callbacks.showToast('📅 Alarma de celebración descargada', 'success');
      }
    });
  });

  container.querySelectorAll('[data-del-cel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteCelebration(btn.dataset.delCel);
      callbacks.onOrdersUpdated();
      callbacks.showToast('Fecha especial eliminada', 'info');
      renderLookup(container, callbacks);
    });
  });

  container.querySelector('#addCelClientBtn')?.addEventListener('click', () => {
    openClientCelebrationModal(lookupQuery, container, callbacks);
  });
}

function renderLoyaltyCard(loyalty, { isPreview = false } = {}) {
  const dots = [];
  for (let i = 1; i <= loyalty.goal; i++) {
    const filled = i <= loyalty.stamps;
    const isLast = i === loyalty.goal;
    dots.push(`
      <div class="stamp-dot ${filled ? 'is-filled' : ''} ${isLast ? 'is-reward' : ''}" title="Sello ${i} de ${loyalty.goal}">
        ${isLast ? '🎁' : filled ? '🐱' : i}
      </div>
    `);
  }

  return `
    <section class="loyalty-card" aria-label="Tarjeta de fidelidad Mishu-K">
      <div class="loyalty-head">
        <div>
          <h3>🐱💙 Tarjeta de Fidelidad Mishu-K ${isPreview ? '<span class="preview-chip">Vista previa</span>' : ''}</h3>
          <p style="margin:2px 0 0; font-size:0.86rem; color:#2B4C63;">
            ${isPreview
              ? `Acumula <strong>${loyalty.goal} pedidos</strong> y gana 1 cuchareable o postre pequeño gratis. Escribe tu cédula arriba para ver tus sellos.`
              : loyalty.rewardReady
                ? '<strong>🎉 ¡FELICIDADES!</strong> Ya ganaste 1 cuchareable o postre pequeño gratis.'
                : `Llevas <strong>${loyalty.stamps} / ${loyalty.goal}</strong> sellos (te faltan <strong>${loyalty.remaining}</strong> pedidos para tu premio).`}
          </p>
        </div>
        <span class="status-pill" style="background:#FFFFFF; color:var(--brand-700); border:1.5px solid var(--border-strong);">
          ${isPreview ? `0 / ${loyalty.goal} sellos` : `${loyalty.count} ${loyalty.count === 1 ? 'pedido' : 'pedidos'}`}
        </span>
      </div>
      <div class="stamp-grid">${dots.join('')}</div>
      <p style="margin:0; font-size:0.78rem; color:var(--muted);">
        * Premio: 1 cuchareable o postre pequeño gratis. <strong>Canjeable únicamente cuando haya disponibilidad.</strong>
      </p>
    </section>
  `;
}

function renderOrderTimeline(status) {
  const curIdx = STATUS_INDEX_MAP[status] ?? 0;
  return `
    <ol class="order-timeline" aria-label="Estado del pedido en línea de tiempo">
      ${TIMELINE_STEPS.map((step, idx) => {
        const isDone = idx < curIdx || (curIdx === TIMELINE_STEPS.length - 1 && idx === curIdx);
        const isCurrent = idx === curIdx && curIdx < TIMELINE_STEPS.length - 1;
        const cls = isDone ? 'is-done' : isCurrent ? 'is-current' : 'is-upcoming';
        return `
          <li class="timeline-step ${cls}">
            <div class="timeline-rail">
              <span class="timeline-node" aria-hidden="true">
                ${isDone
                  ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
                  : isCurrent ? '<span class="timeline-pulse-dot"></span>' : ''}
              </span>
              ${idx < TIMELINE_STEPS.length - 1 ? '<span class="timeline-line"></span>' : ''}
            </div>
            <div class="timeline-content">
              <strong>${escapeHtml(step.label)}</strong>
              ${(isCurrent || (idx === curIdx && isDone)) ? `<small>${escapeHtml(step.desc)}</small>` : ''}
            </div>
          </li>
        `;
      }).join('')}
    </ol>
  `;
}

function renderLookupOrderCard(o, settings) {
  const st = ORDER_STATUSES.find((s) => s.id === o.status) || ORDER_STATUSES[0];
  const pay = PAYMENT_STATUSES.find((p) => p.id === o.paymentStatus) || PAYMENT_STATUSES[0];
  const waUrl = buildCustomerOrderWhatsAppUrl(o, settings);
  const needsBalance = Number(o.balanceDue || 0) > 0 && !o.paymentReceipt2 && o.status !== 'cancelled';
  const isFinished = o.status === 'delivered';

  return `
    <article class="order-card">
      <div class="order-card-top">
        <div>
          <span class="order-code">#${escapeHtml(o.code)}</span>
          ${o.isDemo ? '<span class="preview-chip">Prueba</span>' : ''}
          <div style="font-size:0.84rem; color:var(--muted); font-weight:600;">
            ${formatHumanDate(o.deliveryDate, true)} · ${escapeHtml(o.timeSlot)}
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <span class="status-pill" style="background:${st.bg}; color:${st.color};">${st.icon} ${st.label}</span>
          <span class="status-pill" style="background:${pay.bg}; color:${pay.color};">${pay.label}</span>
        </div>
      </div>

      ${o.status !== 'cancelled' ? renderOrderTimeline(o.status) : ''}

      ${o.isDemo && o.status !== 'cancelled' ? `
        <div class="demo-timeline-bar">
          <button type="button" class="btn btn-secondary btn-sm" data-demo-advance="${o.id}">
            ${isFinished ? '↺ Reiniciar demo' : '▶ Simular siguiente estado'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-demo-delete="${o.id}">Quitar prueba</button>
        </div>
      ` : ''}

      <div style="font-size:0.86rem; margin-bottom:10px;">
        ${(o.items || []).map((i) => {
          const mx = formatMixSummary(i.mix);
          return `<div style="margin-bottom:4px;">• <strong>${escapeHtml(formatNaturalOrderItems([i]))}</strong>${mx ? ` <span style="color:var(--brand-600);">(${escapeHtml(mx)})</span>` : ''}${i.dedication ? ` · 💌 “${escapeHtml(i.dedication)}”` : ''}</div>`;
        }).join('')}
        <div style="margin-top:8px; color:var(--muted);">
          🛵 Domicilio: ${escapeHtml(o.address || '')}${o.sector ? `, ${escapeHtml(o.sector)}` : ''} · <strong>Total: ${formatCurrency(o.total)}</strong>
          ${Number(o.balanceDue || 0) > 0 && o.paymentStatus !== 'paid' ? `<br><span class="pay-status-due">Saldo pendiente: ${formatCurrency(o.balanceDue)}</span>` : `<br><span class="pay-status-paid">Pagado</span>`}
        </div>
      </div>

      ${needsBalance ? `
        <label class="upload-drop" style="margin-bottom:10px;">
          <span style="font-size:1.3rem;">🧾</span>
          <div class="upload-drop-info">
            <strong>Subir comprobante del saldo restante (${formatCurrency(o.balanceDue)})</strong>
            <small>Completa tu pago antes de la entrega</small>
          </div>
          <input type="file" accept="image/*" class="sr-only" data-receipt2-input="${o.id}">
        </label>
      ` : o.paymentReceipt2 ? `
        <div style="display:flex; align-items:center; gap:10px; background:var(--mint-bg); border-radius:10px; padding:8px 10px; margin-bottom:10px; font-size:0.82rem; color:#16794C; font-weight:700;">
          <img src="${o.paymentReceipt2}" alt="Comprobante 2" style="width:40px; height:40px; border-radius:7px; object-fit:cover;">
          <span>✅ Comprobante de saldo subido correctamente</span>
        </div>
      ` : ''}

      <div class="order-card-actions">
        <a class="btn btn-whatsapp btn-sm" href="${waUrl}" target="_blank" rel="noopener">📲 Escribir por WhatsApp</a>
        <button class="btn btn-secondary btn-sm" data-ics-order="${o.id}">📅 Guardar alarma en mi calendario</button>
      </div>
    </article>
  `;
}

function renderClientCelCard(cel, settings) {
  const type = CELEBRATION_TYPES.find((t) => t.id === cel.type) || CELEBRATION_TYPES[0];
  const info = daysUntilNextOccurrence(cel.date);
  const waShare = buildCelebrationShareWhatsAppUrl(cel, settings);

  return `
    <div style="border:1.5px solid var(--border); background:var(--celeste-50); border-radius:14px; padding:12px 14px; margin-top:10px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <strong style="font-family:var(--font-display); font-size:0.98rem;">${type.icon} ${escapeHtml(cel.title)}</strong>
          <div style="font-size:0.82rem; color:var(--muted); font-weight:600;">
            ${formatHumanDate(info.nextYmd)} · Faltan <strong>${info.days} días</strong>
          </div>
          ${cel.preferredProduct ? `<div style="font-size:0.8rem; color:var(--brand-700); margin-top:2px;">🧁 Idea: ${escapeHtml(cel.preferredProduct)}</div>` : ''}
          <div style="font-size:0.76rem; color:var(--muted); margin-top:2px;">Avisar ${cel.notifyDaysBefore} días antes por ${cel.channel === 'email' ? 'correo' : 'WhatsApp'}</div>
        </div>
        <button type="button" data-del-cel="${cel.id}" style="border:0;background:none;color:var(--berry);cursor:pointer;font-size:1rem;" aria-label="Eliminar fecha">🗑️</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
        <a class="btn btn-whatsapp btn-sm" href="${waShare}" target="_blank" rel="noopener">📲 Avisar a Mishu-K</a>
        <button class="btn btn-secondary btn-sm" data-ics-cel="${cel.id}">📅 Guardar alarma en mi calendario</button>
      </div>
    </div>
  `;
}

function openClientCelebrationModal(prefillQuery, container, callbacks) {
  const existingCust = findCustomerByCedula(prefillQuery) || {};
  const settings = getSettings();
  const root = document.getElementById('modalRoot');

  root.innerHTML = `
    <div class="modal-backdrop" id="celModalBg">
      <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Guardar fecha especial">
        <div class="modal-header">
          <h3>🎂 Guardar fecha especial</h3>
          <button class="modal-close" id="closeCelModal" aria-label="Cerrar">×</button>
        </div>
        <form id="clientCelForm" class="modal-body" style="display:flex; flex-direction:column; gap:12px;">
          <p style="margin:0; font-size:0.86rem; color:var(--muted);">
            Déjanos tu celebración y te recordaremos con anticipación para que asegures tu pedido en Mishu-K.
          </p>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="ccType">Tipo de celebración</label>
              <select class="select" id="ccType">
                ${CELEBRATION_TYPES.map((t) => `<option value="${t.id}">${t.icon} ${t.label}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="ccDate">Fecha *</label>
              <input class="input" type="date" id="ccDate" required>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="ccTitle">¿Qué celebramos? *</label>
            <input class="input" type="text" id="ccTitle" placeholder="Ej: Cumpleaños de mi hermana, Aniversario..." required>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="ccDays">Avisarme con anticipación</label>
              <select class="select" id="ccDays">
                <option value="3">3 días antes</option>
                <option value="7" selected>7 días antes</option>
                <option value="15">15 días antes</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="ccChannel">Medio preferido</label>
              <select class="select" id="ccChannel">
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Correo electrónico</option>
              </select>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="ccProduct">Postre o idea favorita (opcional)</label>
            <input class="input" type="text" id="ccProduct" placeholder="Ej: Pastel personalizado celeste, cuchareables...">
          </div>
          <hr style="border:0; border-top:1px solid var(--border); margin:4px 0;">
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="ccCedula">Tu cédula *</label>
              <input class="input" type="text" id="ccCedula" inputmode="numeric" value="${escapeAttr(existingCust.cedula || (/^\d{6,}$/.test(prefillQuery) ? prefillQuery : ''))}" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="ccName">Tu nombre *</label>
              <input class="input" type="text" id="ccName" value="${escapeAttr(existingCust.name || '')}" required>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="ccWa">Tu WhatsApp *</label>
              <input class="input" type="tel" id="ccWa" value="${escapeAttr(existingCust.whatsapp || '')}" placeholder="0991234567" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="ccEmail">Tu correo (opcional)</label>
              <input class="input" type="email" id="ccEmail" value="${escapeAttr(existingCust.email || '')}">
            </div>
          </div>
          <button class="btn btn-primary btn-block" type="submit">Guardar mi fecha especial 💙</button>
        </form>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#closeCelModal')?.addEventListener('click', close);
  root.querySelector('#celModalBg')?.addEventListener('click', (e) => {
    if (e.target.id === 'celModalBg') close();
  });

  root.querySelector('#clientCelForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const saved = saveCelebration({
      type: root.querySelector('#ccType').value,
      date: root.querySelector('#ccDate').value,
      title: root.querySelector('#ccTitle').value.trim(),
      notifyDaysBefore: Number(root.querySelector('#ccDays').value),
      channel: root.querySelector('#ccChannel').value,
      preferredProduct: root.querySelector('#ccProduct').value.trim(),
      customer: {
        cedula: root.querySelector('#ccCedula').value.replace(/\D/g, ''),
        name: root.querySelector('#ccName').value.trim(),
        whatsapp: root.querySelector('#ccWa').value.trim(),
        email: root.querySelector('#ccEmail').value.trim()
      }
    });

    lookupQuery = saved.customer.cedula || saved.customer.whatsapp;
    callbacks.onOrdersUpdated();
    callbacks.showToast('🎉 ¡Fecha guardada! También puedes enviarla a Mishu-K por WhatsApp.', 'success');

    const waShare = buildCelebrationShareWhatsAppUrl(saved, settings);
    root.innerHTML = `
      <div class="modal-backdrop" id="celOkBg">
        <div class="modal-panel" style="padding:28px; text-align:center;">
          <div style="font-size:2.4rem; margin-bottom:8px;">🎂💙</div>
          <h3 style="margin:0 0 6px; font-family:var(--font-display);">¡Fecha especial guardada!</h3>
          <p style="color:var(--muted); font-size:0.9rem; margin:0 0 18px;">
            Envíasela a Mishu-K en 1 toque para que ella también la tenga en su lista de recordatorios.
          </p>
          <a class="btn btn-whatsapp btn-block" href="${waShare}" target="_blank" rel="noopener" style="margin-bottom:10px;">
            📲 Compartir a Mishu-K por WhatsApp
          </a>
          <button class="btn btn-secondary btn-block" id="celOkDone">Listo</button>
        </div>
      </div>
    `;
    root.querySelector('#celOkDone')?.addEventListener('click', () => {
      close();
      renderLookup(container, callbacks);
    });
  });
}
