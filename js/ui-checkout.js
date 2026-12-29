// Slide-over Cart Drawer + Checkout v2 (horarios reales, días bloqueados, puntualidad, abono 50%, comprobante y ¡Miau!)
import {
  getCart,
  getCartTotals,
  getCartOrderMeta,
  updateCartQty,
  removeCartItem,
  clearCart,
  decrementStockForItems,
  getSettings,
  formatCurrency,
  formatMixSummary,
  formatHumanDate,
  formatMonthYear,
  formatYMD,
  todayYMD,
  getNextOpenDate,
  getDateLoad,
  parseLocalDate,
  findCustomerByCedula,
  compressImageFile,
  saveOrder,
  saveCelebration
} from './store.js';
import {
  buildCustomerOrderWhatsAppUrl,
  formatNaturalOrderItems,
  downloadOrderICS,
  showOrderSuccessAnimation
} from './notifications.js';
import { escapeHtml, escapeAttr } from './ui-storefront.js';

let checkoutState = {
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  deliveryDate: '',
  timeSlot: '',
  exactTime: '',
  address: '',
  sector: '',
  reference: '',
  cedula: '',
  name: '',
  whatsapp: '',
  email: '',
  depositorName: '',
  paymentReceipt1: '',
  notes: '',
  saveCel: false,
  celTitle: '',
  celDaysBefore: 7,
  celAutoFilledFor: '',
  isDemoOrder: false,
  lastOrder: null
};

// ---------- Vista completa de Carrito / Pedido (cómoda en móvil con ← Volver) ----------
export function openCartDrawer(callbacks) {
  callbacks.navigate('cart');
}

export function renderCartView(container, callbacks) {
  const settings = getSettings();
  const cart = getCart();
  const totals = getCartTotals(settings);

  container.innerHTML = `
    <div class="container">
      <div class="subpage-header">
        <button class="btn btn-ghost btn-sm" id="cartBackBtn">← Volver al inicio</button>
        <div class="subpage-title-row">
          <div>
            <h1>🛍️ Tu Pedido (${totals.itemCount})</h1>
            <p>Revisa cantidades y detalles antes de elegir fecha y hora de entrega.</p>
          </div>
        </div>
      </div>

      ${cart.length ? `
        <div class="cart-page-layout">
          <div class="cart-page-list">
            ${cart.map((item, idx) => {
              const mixStr = formatMixSummary(item.mix);
              return `
                <article class="cart-item cart-item--page">
                  <img src="${item.image}" alt="${escapeAttr(item.name)}">
                  <div class="cart-item-info">
                    <h4>${escapeHtml(item.name)}</h4>
                    ${item.sizeLabel ? `<div class="cart-item-meta">${escapeHtml(item.sizeLabel)}</div>` : ''}
                    ${item.flavor ? `<div class="cart-item-meta">Bizcocho: ${escapeHtml(item.flavor)}${item.filling ? ` · ${escapeHtml(item.filling)}` : ''}</div>` : ''}
                    ${item.forWhom ? `<div class="cart-item-meta">🎂 Para: <strong>${escapeHtml(item.forWhom)}</strong></div>` : ''}
                    ${item.cakeColor ? `<div class="cart-item-meta">🎨 Color/extra: ${escapeHtml(item.cakeColor)}</div>` : ''}
                    ${item.referencePhoto ? `<div class="cart-item-meta">📸 Foto de referencia adjunta</div>` : ''}
                    ${item.extra ? `<div class="cart-item-meta">Extra: ${escapeHtml(item.extra)}</div>` : ''}
                    ${mixStr ? `<div class="cart-item-mix">🧁 ${escapeHtml(mixStr)}</div>` : ''}
                    ${item.dedication ? `<div class="cart-item-meta">💌 “${escapeHtml(item.dedication)}”</div>` : ''}
                    <div class="cart-item-actions">
                      <div class="stepper">
                        <button type="button" data-cminus="${idx}" aria-label="Restar">−</button>
                        <span>${item.qty}</span>
                        <button type="button" data-cplus="${idx}" aria-label="Sumar">+</button>
                      </div>
                      <div style="display:flex; align-items:center; gap:10px;">
                        <strong>${formatCurrency(item.unitPrice * item.qty)}</strong>
                        <button type="button" data-cremove="${idx}" style="border:0;background:none;color:var(--berry);cursor:pointer;font-size:1.05rem;" aria-label="Eliminar">🗑️</button>
                      </div>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          <aside class="page-card cart-summary-panel">
            <h3 style="margin:0 0 12px; font-family:var(--font-display);">Resumen de tu pedido</h3>
            <div class="summary-row">
              <span>Subtotal</span>
              <strong>${formatCurrency(totals.subtotal)}</strong>
            </div>
            <div class="summary-row">
              <span>Envío a domicilio</span>
              <strong>${formatCurrency(totals.deliveryFee)}</strong>
            </div>
            <div class="summary-row total">
              <span>Total estimado</span>
              <span>${formatCurrency(totals.total)}</span>
            </div>
            ${totals.requiresDeposit ? `
              <div class="summary-row" style="font-size:0.84rem; color:var(--brand-700);">
                <span>Abono 50% para separar</span>
                <strong>${formatCurrency(totals.depositRequired)}</strong>
              </div>
            ` : ''}
            <button class="btn btn-primary btn-block btn-lg" id="proceedCheckoutBtn" style="margin-top:8px;">
              Agendar fecha y confirmar →
            </button>
            <button class="btn btn-ghost btn-block btn-sm" id="addMoreFromCart" style="margin-top:8px;">
              + Agregar otro postre o pastel
            </button>
          </aside>
        </div>
      ` : `
        <div class="empty-state" style="max-width:520px; margin:16px auto;">
          <div class="emoji">🧁</div>
          <h4>Tu carrito está vacío</h4>
          <p>Explora nuestros pasteles personalizados, cuchareables o postres para agendar tu entrega.</p>
          <button class="btn btn-primary" id="exploreFromCart">Ver el menú</button>
        </div>
      `}
    </div>
  `;

  container.querySelector('#cartBackBtn')?.addEventListener('click', () => callbacks.navigate('store'));
  container.querySelector('#exploreFromCart')?.addEventListener('click', () => callbacks.navigate('store'));
  container.querySelector('#addMoreFromCart')?.addEventListener('click', () => callbacks.navigate('store'));

  container.querySelectorAll('[data-cminus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.cminus), -1);
      callbacks.onCartUpdated();
      renderCartView(container, callbacks);
    });
  });
  container.querySelectorAll('[data-cplus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const before = getCart()[Number(btn.dataset.cplus)]?.qty || 0;
      updateCartQty(Number(btn.dataset.cplus), 1);
      const after = getCart()[Number(btn.dataset.cplus)]?.qty || 0;
      if (before === after) callbacks.showToast('Alcanzaste el máximo disponible en stock hoy.', 'warn');
      callbacks.onCartUpdated();
      renderCartView(container, callbacks);
    });
  });
  container.querySelectorAll('[data-cremove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeCartItem(Number(btn.dataset.cremove));
      callbacks.onCartUpdated();
      renderCartView(container, callbacks);
    });
  });

  container.querySelector('#proceedCheckoutBtn')?.addEventListener('click', () => {
    checkoutState.lastOrder = null;
    callbacks.navigate('checkout');
  });
}

// ---------- Vista Agendar Pedido v2 ----------
export function renderCheckout(container, callbacks) {
  const settings = getSettings();
  const cart = getCart();

  // Si el usuario volvió al menú, agregó nuevos productos y entra a agendar, limpiar confirmación anterior
  if (cart.length > 0 && checkoutState.lastOrder) {
    checkoutState.lastOrder = null;
  }

  if (checkoutState.lastOrder) {
    renderConfirmation(container, checkoutState.lastOrder, settings, callbacks);
    return;
  }

  if (!cart.length) {
    container.innerHTML = `
      <div class="container">
        <div class="empty-state" style="max-width: 560px; margin: 20px auto;">
          <div class="emoji">🛍️</div>
          <h4>Aún no tienes dulces en tu pedido</h4>
          <p>Primero elige lo que quieres agendar en el menú de Mishu-K y vuelve aquí para elegir fecha y hora.</p>
          <button class="btn btn-primary" id="backToStoreEmpty">Ir al menú</button>
        </div>
      </div>
    `;
    container.querySelector('#backToStoreEmpty')?.addEventListener('click', () => callbacks.navigate('store'));
    return;
  }

  const meta = getCartOrderMeta(cart);
  const totals = getCartTotals(settings);

  // Franjas horarias según el tipo de pedido
  const availableSlots = meta.isMixed
    ? Array.from(new Set([...settings.cakeTimeSlots, ...settings.dessertTimeSlots]))
    : meta.hasCake
      ? settings.cakeTimeSlots
      : settings.dessertTimeSlots;

  if (!checkoutState.timeSlot || !availableSlots.includes(checkoutState.timeSlot)) {
    checkoutState.timeSlot = availableSlots[0];
  }

  if (!checkoutState.deliveryDate || getDateLoad(checkoutState.deliveryDate, settings).isBlocked) {
    const next = getNextOpenDate(settings);
    checkoutState.deliveryDate = next;
    const d = parseLocalDate(next);
    checkoutState.calYear = d.getFullYear();
    checkoutState.calMonth = d.getMonth();
  }

  // Pre-llenar fecha especial automáticamente si vino "¿Para quién es este pastel?"
  if (meta.firstForWhom && checkoutState.celAutoFilledFor !== meta.firstForWhom) {
    checkoutState.saveCel = true;
    checkoutState.celTitle = `Celebración de ${meta.firstForWhom}`;
    checkoutState.celAutoFilledFor = meta.firstForWhom;
  }

  const selectedLoad = getDateLoad(checkoutState.deliveryDate, settings);

  container.innerHTML = `
    <div class="container">
      <div style="margin-bottom:14px;">
        <button class="btn btn-ghost btn-sm" id="backToMenuBtn">← Volver a mi pedido</button>
      </div>

      <div class="checkout-layout">
        <!-- Columna 1: Fecha, hora y domicilio -->
        <div class="page-card">
          <div class="online-badge">🛵 Entrega a domicilio</div>
          <h2 style="margin:0 0 6px; font-family:var(--font-display);">1. Elige fecha y hora de entrega</h2>
          <p style="margin:0 0 14px; color:var(--muted); font-size:0.9rem;">
            ${meta.hasCake
              ? '🎂 <strong>Pedidos bajo pedido / pasteles:</strong> 8:00 am – 3:00 pm.'
              : '🥄 <strong>Cuchareables y postres semanales:</strong> 1:00 pm – 4:30 pm.'}
            ${meta.isMixed ? ' (Pedido mixto: mostramos ambos horarios).' : ''}
          </p>

          <div class="cal-widget">
            <div class="cal-header">
              <button type="button" class="cal-nav-btn" id="calPrev" aria-label="Mes anterior">‹</button>
              <strong>${formatMonthYear(checkoutState.calYear, checkoutState.calMonth)}</strong>
              <button type="button" class="cal-nav-btn" id="calNext" aria-label="Mes siguiente">›</button>
            </div>
            <div class="cal-weekdays">
              <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span>
            </div>
            <div class="cal-days">
              ${buildCalendarCells(checkoutState.calYear, checkoutState.calMonth, checkoutState.deliveryDate, settings)}
            </div>
            <div class="cal-legend">
              <span><i class="swatch" style="background:#FFFFFF;border:1.5px solid var(--celeste-300);"></i> Regular</span>
              ${settings.allowSpecialWeekdays ? '<span><i class="swatch" style="background:#FFFDF8;border:1.5px solid #EFE2CA;"></i> Coord. especial</span>' : ''}
              <span><i class="swatch" style="background:#FCEBEF;border:1.5px solid #F2B8C3;"></i> Cerrado</span>
              <span><i class="swatch" style="background:var(--brand-500);"></i> Elegido</span>
            </div>
          </div>

          <div style="margin:12px 0 16px; padding:10px 13px; border-radius:12px; background:${selectedLoad.isRegularDay ? 'var(--celeste-50)' : 'var(--amber-bg)'}; border:1px solid ${selectedLoad.isRegularDay ? 'var(--border)' : '#F2CFA0'}; font-size:0.86rem; font-weight:600;">
            📅 Seleccionado: <strong>${formatHumanDate(checkoutState.deliveryDate, true)}</strong>
            · ${selectedLoad.remaining} cupo${selectedLoad.remaining === 1 ? '' : 's'} disponible${selectedLoad.remaining === 1 ? '' : 's'}
            ${!selectedLoad.isRegularDay ? ' · <em>(Confirmaremos disponibilidad por WhatsApp)</em>' : ''}
          </div>

          <div class="field-group" style="margin-bottom:14px;">
            <label class="field-label">Franja horaria preferida</label>
            <div class="slot-grid">
              ${availableSlots.map((slot) => `
                <button type="button" class="slot-chip ${checkoutState.timeSlot === slot ? 'is-selected' : ''}" data-slot="${escapeAttr(slot)}">
                  ⏰ ${slot}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="form-grid-2" style="margin-bottom:14px;">
            <div class="field-group">
              <label class="field-label" for="ckExactTime">Hora exacta preferida (opcional)</label>
              <input class="input" type="time" id="ckExactTime" value="${escapeAttr(checkoutState.exactTime)}">
            </div>
            <div class="field-group">
              <label class="field-label" for="ckSector">Sector / Barrio en El Coca *</label>
              <input class="input" type="text" id="ckSector" placeholder="Ej: Centro, El Paraíso" value="${escapeAttr(checkoutState.sector)}">
            </div>
          </div>

          <div class="field-group" style="margin-bottom:12px;">
            <label class="field-label" for="ckAddress">Dirección de entrega *</label>
            <input class="input" type="text" id="ckAddress" placeholder="Calles principales / número de casa" value="${escapeAttr(checkoutState.address)}">
          </div>

          <div class="field-group" style="margin-bottom:14px;">
            <label class="field-label" for="ckReference">Referencia para el repartidor *</label>
            <input class="input" type="text" id="ckReference" placeholder="Ej: Casa celeste portón blanco" value="${escapeAttr(checkoutState.reference)}">
          </div>

          <!-- Advertencia clara de puntualidad -->
          <div class="policy-alert-box">
            <strong>⏰ Aviso importante de puntualidad:</strong><br>
            Te pedimos estar puntual a la hora acordada porque tenemos más producción y entregas programadas. Si no es posible recibir o retirar a tiempo, tu pedido se reprogramará para el <strong>día siguiente</strong>. ¡Gracias por tu comprensión! 💙
          </div>
        </div>

        <!-- Columna 2: Datos, abono 50% + comprobante, resumen -->
        <div class="page-card">
          <div class="demo-fill-row">
            <div class="online-badge" style="background: var(--mint-bg); color: var(--mint); margin-bottom:0;">✨ Sin registro ni contraseñas</div>
            <button type="button" class="btn btn-secondary btn-sm" id="fillDemoCheckoutBtn">✨ Llenar datos de prueba</button>
          </div>
          <h2 style="margin:0 0 6px; font-family:var(--font-display);">2. Tus datos y comprobante</h2>
          <p style="margin:0 0 14px; color:var(--muted); font-size:0.9rem;">
            Si ya pediste antes, al escribir tu cédula autocompletamos tus datos.
          </p>

          <form id="checkoutForm" style="display:flex; flex-direction:column; gap:12px;">
            <div class="field-group">
              <label class="field-label" for="ckCedula">Número de cédula *</label>
              <input class="input" type="text" id="ckCedula" inputmode="numeric" maxlength="13" placeholder="Ej: 2200123456" value="${escapeAttr(checkoutState.cedula)}" required>
            </div>

            <div class="field-group">
              <label class="field-label" for="ckName">Nombre y apellido *</label>
              <input class="input" type="text" id="ckName" placeholder="¿Quién recibe o agenda?" value="${escapeAttr(checkoutState.name)}" required>
            </div>

            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="ckWhatsapp">WhatsApp / Celular *</label>
                <input class="input" type="tel" id="ckWhatsapp" inputmode="tel" placeholder="0991234567" value="${escapeAttr(checkoutState.whatsapp)}" required>
              </div>
              <div class="field-group">
                <label class="field-label" for="ckEmail">Correo (opcional)</label>
                <input class="input" type="email" id="ckEmail" placeholder="tu@correo.com" value="${escapeAttr(checkoutState.email)}">
              </div>
            </div>

            <!-- Política de pago: 50% en pasteles/eventos o 100% en postres -->
            <div class="payment-split-box">
              <strong style="font-family:var(--font-display); color:var(--brand-700);">
                💳 ${totals.requiresDeposit ? 'Política de pago: Abono 50% + Saldo 50%' : 'Política de pago: Pago 100% transferencia'}
              </strong>
              ${totals.requiresDeposit ? `
                <div class="payment-split-row">
                  <span>Abono 50% para separar fecha (hoy):</span>
                  <strong style="color:var(--brand-700);">${formatCurrency(totals.depositRequired)}</strong>
                </div>
                <div class="payment-split-row" style="color:var(--muted);">
                  <span>Saldo 50% antes de la entrega:</span>
                  <strong>${formatCurrency(totals.balanceLater)}</strong>
                </div>
              ` : `
                <div class="payment-split-row">
                  <span>Total a transferir para reservar stock:</span>
                  <strong style="color:var(--brand-700);">${formatCurrency(totals.total)}</strong>
                </div>
              `}
              <div class="kitty-note">
                🐱 Nota tierna: Los gatitos de Mishu-K no tienen sueltos, así que preferimos <strong>transferencia bancaria</strong>.
              </div>

              <div class="field-group" style="margin-top:4px;">
                <label class="field-label" for="ckDepositorName">Nombre de quien realiza el depósito / transferencia *</label>
                <input class="input" type="text" id="ckDepositorName" placeholder="Ej: Nombre del titular de la cuenta" value="${escapeAttr(checkoutState.depositorName)}">
              </div>

              <label class="upload-drop" for="ckReceipt1">
                ${checkoutState.paymentReceipt1
                  ? `<img class="upload-preview-thumb" src="${checkoutState.paymentReceipt1}" alt="Comprobante 1">`
                  : '<span style="font-size:1.5rem;">🧾</span>'
                }
                <div class="upload-drop-info">
                  <strong>${checkoutState.paymentReceipt1 ? 'Comprobante cargado (toca para cambiar)' : `Subir comprobante ${totals.requiresDeposit ? 'del abono (50%)' : 'del pago'}`}</strong>
                  <small>Opcional en prueba · También lo puedes enviar por WhatsApp</small>
                </div>
                <input type="file" id="ckReceipt1" accept="image/*" class="sr-only">
              </label>
            </div>

            <div class="field-group">
              <label class="field-label" for="ckNotes">Mensaje o nota adicional (opcional)</label>
              <textarea class="textarea" id="ckNotes" placeholder="Ej: Es sorpresa, escribirme antes de llegar...">${escapeHtml(checkoutState.notes)}</textarea>
            </div>

            <!-- Guardar fecha especial -->
            <div class="celebration-save-box">
              <label class="checkbox-row">
                <input type="checkbox" id="ckSaveCel" ${checkoutState.saveCel ? 'checked' : ''}>
                <span>🎂 Guardar esta fecha para que Mishu-K me recuerde agendar el próximo año</span>
              </label>
              <div id="ckCelFields" class="${checkoutState.saveCel ? '' : 'hidden'}" style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
                <input class="input" type="text" id="ckCelTitle" placeholder="Ej: Cumpleaños de mamá, Aniversario..." value="${escapeAttr(checkoutState.celTitle)}">
                <select class="select" id="ckCelDays">
                  <option value="3" ${Number(checkoutState.celDaysBefore) === 3 ? 'selected' : ''}>Recordarme 3 días antes</option>
                  <option value="7" ${Number(checkoutState.celDaysBefore) === 7 ? 'selected' : ''}>Recordarme 7 días antes</option>
                  <option value="15" ${Number(checkoutState.celDaysBefore) === 15 ? 'selected' : ''}>Recordarme 15 días antes</option>
                </select>
              </div>
            </div>

            <!-- Resumen -->
            <div style="border-top:1px solid var(--border); padding-top:14px; margin-top:4px;">
              <h4 style="margin:0 0 8px; font-family:var(--font-display);">Resumen de tu pedido</h4>
              ${cart.map((it) => {
                const mx = formatMixSummary(it.mix);
                return `
                  <div style="display:flex; justify-content:space-between; gap:8px; font-size:0.86rem; margin-bottom:6px;">
                    <span>
                      <strong>${escapeHtml(formatNaturalOrderItems([it]))}</strong>
                      ${it.forWhom ? `<br><small style="color:var(--brand-700);">🎂 Para: ${escapeHtml(it.forWhom)}</small>` : ''}
                      ${mx ? `<br><small style="color:var(--brand-600);">${escapeHtml(mx)}</small>` : ''}
                      ${it.dedication ? `<br><small style="color:var(--muted);">💌 "${escapeHtml(it.dedication)}"</small>` : ''}
                    </span>
                    <strong>${formatCurrency(it.unitPrice * it.qty)}</strong>
                  </div>
                `;
              }).join('')}
              <div class="summary-row" style="margin-top:10px;">
                <span>Subtotal</span><strong>${formatCurrency(totals.subtotal)}</strong>
              </div>
              <div class="summary-row">
                <span>Envío domicilio El Coca</span><strong>${formatCurrency(totals.deliveryFee)}</strong>
              </div>
              <div class="summary-row total">
                <span>Total estimado</span><span>${formatCurrency(totals.total)}</span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg btn-block" ${selectedLoad.isFull || selectedLoad.isBlocked ? 'disabled' : ''}>
              ${selectedLoad.isBlocked
                ? 'Día cerrado — elige otra fecha'
                : selectedLoad.isFull
                  ? 'Fecha llena — elige otro día'
                  : 'Agendar mi pedido 💙'}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;

  // Event listeners
  container.querySelector('#backToMenuBtn')?.addEventListener('click', () => callbacks.navigate('cart'));

  container.querySelector('#fillDemoCheckoutBtn')?.addEventListener('click', () => {
    checkoutState.sector = 'Centro';
    checkoutState.address = 'Av. 9 de Octubre y Napo';
    checkoutState.reference = 'Casa celeste frente al parque';
    checkoutState.cedula = '1719154328';
    checkoutState.name = 'Mishel';
    checkoutState.whatsapp = '0981147393';
    checkoutState.depositorName = 'Mishel';
    checkoutState.isDemoOrder = true;
    callbacks.showToast('✨ Datos de prueba cargados (Mishel)', 'info');
    renderCheckout(container, callbacks);
  });

  container.querySelector('#calPrev')?.addEventListener('click', () => {
    checkoutState.calMonth -= 1;
    if (checkoutState.calMonth < 0) { checkoutState.calMonth = 11; checkoutState.calYear -= 1; }
    renderCheckout(container, callbacks);
  });

  container.querySelector('#calNext')?.addEventListener('click', () => {
    checkoutState.calMonth += 1;
    if (checkoutState.calMonth > 11) { checkoutState.calMonth = 0; checkoutState.calYear += 1; }
    renderCheckout(container, callbacks);
  });

  container.querySelectorAll('[data-cal-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      checkoutState.deliveryDate = btn.dataset.calDate;
      renderCheckout(container, callbacks);
    });
  });

  container.querySelectorAll('[data-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      checkoutState.timeSlot = btn.dataset.slot;
      container.querySelectorAll('[data-slot]').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
    });
  });

  const sync = (id, key) => {
    container.querySelector(id)?.addEventListener('input', (e) => { checkoutState[key] = e.target.value; });
  };
  sync('#ckExactTime', 'exactTime');
  sync('#ckSector', 'sector');
  sync('#ckAddress', 'address');
  sync('#ckReference', 'reference');
  sync('#ckName', 'name');
  sync('#ckWhatsapp', 'whatsapp');
  sync('#ckEmail', 'email');
  sync('#ckDepositorName', 'depositorName');
  sync('#ckNotes', 'notes');
  sync('#ckCelTitle', 'celTitle');

  container.querySelector('#ckReceipt1')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      checkoutState.paymentReceipt1 = await compressImageFile(file, 640, 0.72);
      callbacks.showToast('🧾 Comprobante cargado correctamente', 'success');
      renderCheckout(container, callbacks);
    } catch {
      callbacks.showToast('No pudimos leer esa imagen. Intenta JPG o PNG.', 'warn');
    }
  });

  container.querySelector('#ckCelDays')?.addEventListener('change', (e) => {
    checkoutState.celDaysBefore = Number(e.target.value);
  });

  const saveCelChk = container.querySelector('#ckSaveCel');
  const celFields = container.querySelector('#ckCelFields');
  saveCelChk?.addEventListener('change', (e) => {
    checkoutState.saveCel = e.target.checked;
    celFields?.classList.toggle('hidden', !checkoutState.saveCel);
  });

  // Autocompletado por cédula
  const cedInput = container.querySelector('#ckCedula');
  cedInput?.addEventListener('input', (e) => {
    checkoutState.cedula = e.target.value;
    const found = findCustomerByCedula(e.target.value);
    if (found) {
      const fill = (sel, key) => {
        if (!checkoutState[key] && found[key]) {
          checkoutState[key] = found[key];
          const el = container.querySelector(sel);
          if (el) el.value = found[key];
        }
      };
      fill('#ckName', 'name');
      fill('#ckWhatsapp', 'whatsapp');
      fill('#ckEmail', 'email');
      fill('#ckAddress', 'address');
      fill('#ckSector', 'sector');
      fill('#ckReference', 'reference');
      callbacks.showToast(`💙 ¡Qué gusto verte de nuevo, ${found.name}! Autocompletamos tus datos.`, 'success');
    }
  });

  container.querySelector('#checkoutForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!checkoutState.address.trim() || !checkoutState.sector.trim() || !checkoutState.reference.trim()) {
      callbacks.showToast('Completa sector, dirección y referencia en El Coca para tu entrega.', 'warn');
      return;
    }
    if (checkoutState.cedula.replace(/\D/g, '').length < 6) {
      callbacks.showToast('Ingresa tu número de cédula válido.', 'warn');
      return;
    }
    if (!checkoutState.name.trim() || checkoutState.whatsapp.replace(/\D/g, '').length < 7) {
      callbacks.showToast('Ingresa tu nombre y número de WhatsApp.', 'warn');
      return;
    }
    if (!checkoutState.depositorName.trim()) {
      callbacks.showToast('Ingresa el nombre de quien realiza el depósito o transferencia.', 'warn');
      container.querySelector('#ckDepositorName')?.focus();
      return;
    }

    const load = getDateLoad(checkoutState.deliveryDate, settings);
    if (load.isBlocked || load.isFull) {
      callbacks.showToast('Esa fecha no está disponible. Elige otro día.', 'warn');
      return;
    }

    const firstRefPhoto = cart.find((i) => i.referencePhoto)?.referencePhoto || '';
    const saved = saveOrder({
      isDemo: Boolean(checkoutState.isDemoOrder),
      deliveryDate: checkoutState.deliveryDate,
      timeSlot: checkoutState.timeSlot,
      exactTime: checkoutState.exactTime,
      isSpecialDay: !load.isRegularDay,
      orderKind: meta.hasCake ? 'cake' : 'dessert',
      paymentStatus: totals.requiresDeposit && checkoutState.paymentReceipt1 ? 'deposit' : (!totals.requiresDeposit && checkoutState.paymentReceipt1 ? 'paid' : 'unpaid'),
      deliveryMode: 'delivery',
      address: checkoutState.address.trim(),
      sector: checkoutState.sector.trim(),
      reference: checkoutState.reference.trim(),
      forWhom: meta.firstForWhom,
      depositorName: checkoutState.depositorName.trim(),
      depositAmount: totals.requiresDeposit ? totals.depositRequired : (checkoutState.paymentReceipt1 ? totals.total : 0),
      balanceDue: totals.requiresDeposit ? totals.balanceLater : (checkoutState.paymentReceipt1 ? 0 : totals.total),
      referencePhoto: firstRefPhoto,
      paymentReceipt1: checkoutState.paymentReceipt1,
      paymentReceipt2: '',
      customer: {
        cedula: checkoutState.cedula.replace(/\D/g, ''),
        name: checkoutState.name.trim(),
        whatsapp: checkoutState.whatsapp.trim(),
        email: checkoutState.email.trim()
      },
      items: cart.map((i) => ({ ...i })),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      notes: checkoutState.notes.trim(),
      adminNotes: ''
    });

    // Descontar stock en vivo
    decrementStockForItems(cart);

    // Guardar fecha especial si aplica
    if (checkoutState.saveCel) {
      const title = checkoutState.celTitle.trim() || (meta.firstForWhom ? `Celebración de ${meta.firstForWhom}` : `Celebración (${saved.items[0]?.name || 'Mishu-K'})`);
      saveCelebration({
        customer: { ...saved.customer },
        type: 'cumpleanos',
        title,
        date: saved.deliveryDate,
        notifyDaysBefore: Number(checkoutState.celDaysBefore || 7),
        preferredProduct: saved.items.map((i) => i.name).join(', '),
        channel: 'whatsapp',
        notes: meta.firstForWhom ? `Pastel pedido para: ${meta.firstForWhom}` : 'Guardado automáticamente al agendar pedido.'
      });
    }

    clearCart();
    checkoutState.paymentReceipt1 = '';
    checkoutState.celAutoFilledFor = '';
    checkoutState.isDemoOrder = false;
    checkoutState.lastOrder = saved;
    callbacks.onCartUpdated();
    callbacks.onOrdersUpdated();
    renderCheckout(container, callbacks);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showOrderSuccessAnimation(saved.code);
  });
}

function renderConfirmation(container, order, settings, callbacks) {
  const waUrl = buildCustomerOrderWhatsAppUrl(order, settings);

  container.innerHTML = `
    <div class="container">
      <div class="confirm-card">
        <div class="meow-badge">🐱 ¡Miau! Mishu-K recibió tu pedido</div>
        <h2 style="margin:0; font-family:var(--font-display); font-size:1.75rem;">¡Pedido agendado con éxito!</h2>
        <p style="margin:6px 0 0; color:var(--muted);">¡Gracias por tu compra, disfrútalo! Envíalo por WhatsApp para que Mishu-K te confirme tu cupo.</p>
        <div class="confirm-code">#${escapeHtml(order.code)}</div>

        <div class="confirm-mini-timeline" aria-label="Progreso del pedido">
          <div class="confirm-tl-item is-active"><span class="confirm-tl-dot"></span><span>Recibido</span></div>
          <div class="confirm-tl-item"><span class="confirm-tl-dot"></span><span>Agendado</span></div>
          <div class="confirm-tl-item"><span class="confirm-tl-dot"></span><span>Preparando</span></div>
          <div class="confirm-tl-item"><span class="confirm-tl-dot"></span><span>En camino</span></div>
          <div class="confirm-tl-item"><span class="confirm-tl-dot"></span><span>Entregado</span></div>
        </div>

        <div class="confirm-summary">
          <p style="margin:0 0 6px;"><strong>📅 Entrega:</strong> ${formatHumanDate(order.deliveryDate, true)} · ${escapeHtml(order.exactTime ? `${order.timeSlot} (aprox. ${order.exactTime})` : order.timeSlot)}</p>
          <p style="margin:0 0 6px;"><strong>🛵 Domicilio El Coca:</strong> ${escapeHtml(order.address)}, ${escapeHtml(order.sector)}</p>
          <p style="margin:0 0 6px;"><strong>👤 Cliente:</strong> ${escapeHtml(order.customer.name)} · Cédula ${escapeHtml(order.customer.cedula)}</p>
          ${order.forWhom ? `<p style="margin:0 0 6px;"><strong>🎂 ¿Para quién?:</strong> ${escapeHtml(order.forWhom)}</p>` : ''}
          ${order.depositorName ? `<p style="margin:0 0 6px;"><strong>🏦 Depositante:</strong> ${escapeHtml(order.depositorName)}</p>` : ''}
          <hr style="border:0; border-top:1px dashed var(--border-strong); margin:10px 0;">
          ${order.items.map((i) => {
            const mx = formatMixSummary(i.mix);
            return `<p style="margin:0 0 4px;">• <strong>${escapeHtml(formatNaturalOrderItems([i]))}</strong> (${formatCurrency(i.unitPrice * i.qty)})${mx ? ` — <em>${escapeHtml(mx)}</em>` : ''}${i.dedication ? ` · 💌 “${escapeHtml(i.dedication)}”` : ''}</p>`;
          }).join('')}
          <p style="margin:10px 0 0; font-family:var(--font-display); font-size:1.08rem; color:var(--brand-700);">
            Total: ${formatCurrency(order.total)}
            ${order.balanceDue > 0 && order.depositAmount > 0 ? `<br><small>Abono 50%: ${formatCurrency(order.depositAmount)} · Saldo antes de entrega: ${formatCurrency(order.balanceDue)}</small>` : ''}
          </p>
        </div>

        <div class="confirm-actions">
          <button class="btn btn-primary btn-block" id="goLookupAfterBtn">
            Ver estado en línea de tiempo →
          </button>
          <a class="btn btn-whatsapp btn-lg btn-block" href="${waUrl}" target="_blank" rel="noopener">
            📲 Enviar pedido por WhatsApp a Mishu-K
          </a>
          <button class="btn btn-secondary btn-block" id="downloadIcsBtn">
            📅 Guardar alarma en mi calendario
          </button>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px;">
            <button class="btn btn-ghost" style="flex:1;" id="newOrderAfterBtn">Seguir viendo el menú</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#downloadIcsBtn')?.addEventListener('click', () => {
    downloadOrderICS(order);
    callbacks.showToast('📅 Alarma descargada para tu calendario', 'success');
  });
  container.querySelector('#goLookupAfterBtn')?.addEventListener('click', () => {
    const ced = order.customer.cedula;
    checkoutState.lastOrder = null;
    callbacks.navigate('lookup', { query: ced });
  });
  container.querySelector('#newOrderAfterBtn')?.addEventListener('click', () => {
    checkoutState.lastOrder = null;
    callbacks.navigate('store');
  });
}

function buildCalendarCells(year, month, selectedYmd, settings) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayYMD();
  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push('<div class="cal-day is-empty"></div>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = formatYMD(new Date(year, month, day));
    const isPast = ymd < today;
    const load = getDateLoad(ymd, settings);
    const blockedWeekday = !load.isRegularDay && !settings.allowSpecialWeekdays;
    const disabled = isPast || load.isFull || blockedWeekday || load.isBlocked;
    const isSelected = ymd === selectedYmd;

    const classes = ['cal-day'];
    if (load.isBlocked && !isPast) classes.push('is-blocked');
    else if (isPast || load.isFull || blockedWeekday) classes.push('is-past');
    else if (load.isRegularDay) classes.push('is-regular');
    else classes.push('is-special');
    if (isSelected) classes.push('is-selected');

    let sub = '';
    if (load.isBlocked && !isPast) sub = 'Cerrado';
    else if (load.isFull && !isPast) sub = 'Lleno';
    else if (!isPast && !blockedWeekday) {
      sub = load.isRegularDay ? `${load.remaining} cup.` : 'Coord.';
    }

    cells.push(`
      <button type="button" class="${classes.join(' ')}" data-cal-date="${ymd}" ${disabled ? 'disabled' : ''} aria-label="${formatHumanDate(ymd, true)}${load.isBlocked ? ' (Cerrado)' : ''}">
        <span>${day}</span>
        ${sub ? `<small>${sub}</small>` : ''}
      </button>
    `);
  }

  return cells.join('');
}
