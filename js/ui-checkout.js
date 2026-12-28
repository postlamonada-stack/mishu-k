// Slide-over Cart Drawer + Checkout 100% Online (Solo Domicilio en El Coca, Sin Crear Cuenta)
import {
  getCart,
  getCartTotals,
  updateCartQty,
  removeCartItem,
  clearCart,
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
  saveOrder,
  saveCelebration
} from './store.js';
import {
  buildCustomerOrderWhatsAppUrl,
  downloadOrderICS
} from './notifications.js';
import { escapeHtml, escapeAttr } from './ui-storefront.js';

let checkoutState = {
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  deliveryDate: '',
  timeSlot: '14:00 - 15:00',
  exactTime: '',
  address: '',
  sector: '',
  reference: '',
  cedula: '',
  name: '',
  whatsapp: '',
  email: '',
  notes: '',
  saveCel: false,
  celTitle: '',
  celDaysBefore: 7,
  lastOrder: null
};

// ---------- Slide-Over Cart Drawer ----------
export function openCartDrawer(callbacks) {
  const root = document.getElementById('drawerRoot');
  const settings = getSettings();

  const render = () => {
    const cart = getCart();
    const totals = getCartTotals(settings);

    root.innerHTML = `
      <div class="drawer-backdrop" id="cartBackdrop">
        <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="Tu pedido Mishu-K">
          <div class="modal-header">
            <h3>🛍️ Tu pedido (${totals.itemCount})</h3>
            <button class="modal-close" id="closeCartBtn" aria-label="Cerrar carrito">×</button>
          </div>

          <div class="cart-items">
            ${cart.length ? cart.map((item, idx) => {
              const mixStr = formatMixSummary(item.mix);
              return `
                <div class="cart-item">
                  <img src="${item.image}" alt="${item.name}">
                  <div class="cart-item-info">
                    <h4>${escapeHtml(item.name)}</h4>
                    ${item.sizeLabel ? `<div class="cart-item-meta">${escapeHtml(item.sizeLabel)}</div>` : ''}
                    ${item.flavor ? `<div class="cart-item-meta">Bizcocho: ${escapeHtml(item.flavor)}${item.filling ? ` · ${escapeHtml(item.filling)}` : ''}</div>` : ''}
                    ${item.extra ? `<div class="cart-item-meta">Extra: ${escapeHtml(item.extra)}</div>` : ''}
                    ${mixStr ? `<div class="cart-item-mix">🧁 ${escapeHtml(mixStr)}</div>` : ''}
                    ${item.dedication ? `<div class="cart-item-meta">💌 “${escapeHtml(item.dedication)}”</div>` : ''}
                    <div class="cart-item-actions">
                      <div class="stepper">
                        <button type="button" data-cminus="${idx}" aria-label="Restar">−</button>
                        <span>${item.qty}</span>
                        <button type="button" data-cplus="${idx}" aria-label="Sumar">+</button>
                      </div>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <strong>${formatCurrency(item.unitPrice * item.qty)}</strong>
                        <button type="button" data-cremove="${idx}" style="border:0;background:none;color:var(--berry);cursor:pointer;font-size:1rem;" aria-label="Eliminar">🗑️</button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="empty-state" style="margin-top: 24px;">
                <div class="emoji">🧁</div>
                <h4>Tu carrito está vacío</h4>
                <p>Elige un pastel personalizado, cuchareable o postre para agendar tu entrega.</p>
                <button class="btn btn-primary btn-sm" id="exploreFromCart">Explorar el menú</button>
              </div>
            `}
          </div>

          ${cart.length ? `
            <div class="drawer-footer">
              <div class="summary-row">
                <span>Subtotal</span>
                <strong>${formatCurrency(totals.subtotal)}</strong>
              </div>
              <div class="summary-row">
                <span>Envío a domicilio (El Coca)</span>
                <strong>${formatCurrency(totals.deliveryFee)}</strong>
              </div>
              <div class="summary-row total">
                <span>Total estimado</span>
                <span>${formatCurrency(totals.total)}</span>
              </div>
              <button class="btn btn-primary btn-block btn-lg" id="proceedCheckoutBtn">
                Agendar fecha y confirmar →
              </button>
              <p style="margin:8px 0 0; text-align:center; font-size:0.76rem; color:var(--muted);">
                ✨ 100% online · Sin crear cuenta ni contraseñas
              </p>
            </div>
          ` : ''}
        </aside>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#closeCartBtn')?.addEventListener('click', close);
    root.querySelector('#cartBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'cartBackdrop') close();
    });
    root.querySelector('#exploreFromCart')?.addEventListener('click', () => {
      close();
      callbacks.navigate('store');
    });

    root.querySelectorAll('[data-cminus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartQty(Number(btn.dataset.cminus), -1);
        callbacks.onCartUpdated();
        render();
      });
    });
    root.querySelectorAll('[data-cplus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartQty(Number(btn.dataset.cplus), 1);
        callbacks.onCartUpdated();
        render();
      });
    });
    root.querySelectorAll('[data-cremove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeCartItem(Number(btn.dataset.cremove));
        callbacks.onCartUpdated();
        render();
      });
    });

    root.querySelector('#proceedCheckoutBtn')?.addEventListener('click', () => {
      close();
      checkoutState.lastOrder = null;
      callbacks.navigate('checkout');
    });
  };

  render();
}

// ---------- Vista Agendar Pedido (Zero-Account Checkout) ----------
export function renderCheckout(container, callbacks) {
  const settings = getSettings();
  const cart = getCart();

  if (checkoutState.lastOrder) {
    renderConfirmation(container, checkoutState.lastOrder, settings, callbacks);
    return;
  }

  if (!checkoutState.deliveryDate) {
    const next = getNextOpenDate(settings);
    checkoutState.deliveryDate = next;
    const d = parseLocalDate(next);
    checkoutState.calYear = d.getFullYear();
    checkoutState.calMonth = d.getMonth();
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

  const totals = getCartTotals(settings);
  const selectedLoad = getDateLoad(checkoutState.deliveryDate, settings);

  container.innerHTML = `
    <div class="container">
      <div style="margin-bottom:14px;">
        <button class="btn btn-ghost btn-sm" id="backToMenuBtn">← Seguir agregando al menú</button>
      </div>

      <div class="checkout-layout">
        <!-- Columna 1: Fecha, hora y domicilio en El Coca -->
        <div class="page-card">
          <div class="online-badge">🛵 100% Tienda Online · Entrega a domicilio en El Coca</div>
          <h2 style="margin:0 0 6px; font-family:var(--font-display);">1. Elige fecha y hora de entrega</h2>
          <p style="margin:0 0 16px; color:var(--muted); font-size:0.9rem;">
            Nuestro horario habitual es <strong>Viernes a Domingo de 1:00 pm a 5:00 pm</strong>.
            ${settings.allowSpecialWeekdays ? 'De lunes a jueves puedes agendar bajo coordinación especial.' : ''}
          </p>

          <!-- Calendario Mensual Interactivo -->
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
              <span><i class="swatch" style="background:#FFFFFF;border:1.5px solid var(--celeste-300);"></i> Vie–Dom regular</span>
              ${settings.allowSpecialWeekdays ? '<span><i class="swatch" style="background:#FFFDF8;border:1.5px solid #EFE2CA;"></i> Lun–Jue bajo coordinación</span>' : ''}
              <span><i class="swatch" style="background:var(--brand-500);"></i> Seleccionado</span>
            </div>
          </div>

          <div style="margin:12px 0 18px; padding:10px 13px; border-radius:12px; background:${selectedLoad.isRegularDay ? 'var(--celeste-50)' : 'var(--amber-bg)'}; border:1px solid ${selectedLoad.isRegularDay ? 'var(--border)' : '#F2CFA0'}; font-size:0.86rem; font-weight:600;">
            📅 Seleccionado: <strong>${formatHumanDate(checkoutState.deliveryDate, true)}</strong>
            · ${selectedLoad.remaining} cupo${selectedLoad.remaining === 1 ? '' : 's'} disponible${selectedLoad.remaining === 1 ? '' : 's'}
            ${!selectedLoad.isRegularDay ? ' · <em>(Confirmaremos disponibilidad especial por WhatsApp)</em>' : ''}
          </div>

          <!-- Franja horaria -->
          <div class="field-group" style="margin-bottom:14px;">
            <label class="field-label">Franja horaria preferida</label>
            <div class="slot-grid">
              ${(settings.timeSlots || []).map((slot) => `
                <button type="button" class="slot-chip ${checkoutState.timeSlot === slot ? 'is-selected' : ''}" data-slot="${escapeAttr(slot)}">
                  ⏰ ${slot}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="form-grid-2" style="margin-bottom:18px;">
            <div class="field-group">
              <label class="field-label" for="ckExactTime">Hora exacta preferida (opcional)</label>
              <input class="input" type="time" id="ckExactTime" value="${escapeAttr(checkoutState.exactTime)}">
            </div>
            <div class="field-group">
              <label class="field-label" for="ckSector">Sector / Barrio en El Coca *</label>
              <input class="input" type="text" id="ckSector" placeholder="Ej: Centro, El Paraíso, La Victoria" value="${escapeAttr(checkoutState.sector)}">
            </div>
          </div>

          <div class="field-group" style="margin-bottom:12px;">
            <label class="field-label" for="ckAddress">Dirección de entrega *</label>
            <input class="input" type="text" id="ckAddress" placeholder="Calles principales / número de casa" value="${escapeAttr(checkoutState.address)}">
          </div>

          <div class="field-group">
            <label class="field-label" for="ckReference">Referencia para el repartidor *</label>
            <input class="input" type="text" id="ckReference" placeholder="Ej: Casa celeste portón blanco junto a la farmacia" value="${escapeAttr(checkoutState.reference)}">
          </div>
        </div>

        <!-- Columna 2: Datos directos (sin cuenta) + Resumen -->
        <div class="page-card">
          <div class="online-badge" style="background: var(--mint-bg); color: var(--mint);">✨ Sin registro ni contraseñas</div>
          <h2 style="margin:0 0 6px; font-family:var(--font-display);">2. Tus datos rápidos</h2>
          <p style="margin:0 0 16px; color:var(--muted); font-size:0.9rem;">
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

            <div class="field-group">
              <label class="field-label" for="ckNotes">Mensaje o nota adicional (opcional)</label>
              <textarea class="textarea" id="ckNotes" placeholder="Ej: Es sorpresa, escribirme antes de llegar...">${escapeHtml(checkoutState.notes)}</textarea>
            </div>

            <!-- Guardar fecha especial para recordatorio futuro -->
            <div class="celebration-save-box">
              <label class="checkbox-row">
                <input type="checkbox" id="ckSaveCel" ${checkoutState.saveCel ? 'checked' : ''}>
                <span>🎂 ¿Es para un cumpleaños o aniversario? Guárdalo para que Mishu-K te recuerde agendar el próximo año</span>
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
                      <strong>${it.qty}x ${escapeHtml(it.name)}</strong>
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

            <button type="submit" class="btn btn-primary btn-lg btn-block" ${selectedLoad.isFull ? 'disabled' : ''}>
              ${selectedLoad.isFull ? 'Fecha llena — elige otro día' : 'Agendar mi pedido 💙'}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;

  // Event listeners
  container.querySelector('#backToMenuBtn')?.addEventListener('click', () => callbacks.navigate('store'));

  container.querySelector('#calPrev')?.addEventListener('click', () => {
    checkoutState.calMonth -= 1;
    if (checkoutState.calMonth < 0) {
      checkoutState.calMonth = 11;
      checkoutState.calYear -= 1;
    }
    renderCheckout(container, callbacks);
  });

  container.querySelector('#calNext')?.addEventListener('click', () => {
    checkoutState.calMonth += 1;
    if (checkoutState.calMonth > 11) {
      checkoutState.calMonth = 0;
      checkoutState.calYear += 1;
    }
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
  sync('#ckNotes', 'notes');
  sync('#ckCelTitle', 'celTitle');

  container.querySelector('#ckCelDays')?.addEventListener('change', (e) => {
    checkoutState.celDaysBefore = Number(e.target.value);
  });

  const saveCelChk = container.querySelector('#ckSaveCel');
  const celFields = container.querySelector('#ckCelFields');
  saveCelChk?.addEventListener('change', (e) => {
    checkoutState.saveCel = e.target.checked;
    celFields?.classList.toggle('hidden', !checkoutState.saveCel);
  });

  // Autocompletado mágico por cédula
  const cedInput = container.querySelector('#ckCedula');
  cedInput?.addEventListener('input', (e) => {
    checkoutState.cedula = e.target.value;
    const found = findCustomerByCedula(e.target.value);
    if (found) {
      if (!checkoutState.name && found.name) {
        checkoutState.name = found.name;
        const el = container.querySelector('#ckName');
        if (el) el.value = found.name;
      }
      if (!checkoutState.whatsapp && found.whatsapp) {
        checkoutState.whatsapp = found.whatsapp;
        const el = container.querySelector('#ckWhatsapp');
        if (el) el.value = found.whatsapp;
      }
      if (!checkoutState.email && found.email) {
        checkoutState.email = found.email;
        const el = container.querySelector('#ckEmail');
        if (el) el.value = found.email;
      }
      if (!checkoutState.address && found.address) {
        checkoutState.address = found.address;
        const el = container.querySelector('#ckAddress');
        if (el) el.value = found.address;
      }
      if (!checkoutState.sector && found.sector) {
        checkoutState.sector = found.sector;
        const el = container.querySelector('#ckSector');
        if (el) el.value = found.sector;
      }
      if (!checkoutState.reference && found.reference) {
        checkoutState.reference = found.reference;
        const el = container.querySelector('#ckReference');
        if (el) el.value = found.reference;
      }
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

    const load = getDateLoad(checkoutState.deliveryDate, settings);
    const saved = saveOrder({
      deliveryDate: checkoutState.deliveryDate,
      timeSlot: checkoutState.timeSlot,
      exactTime: checkoutState.exactTime,
      isSpecialDay: !load.isRegularDay,
      deliveryMode: 'delivery',
      address: checkoutState.address.trim(),
      sector: checkoutState.sector.trim(),
      reference: checkoutState.reference.trim(),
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

    // Guardar fecha especial si el cliente marcó la casilla
    if (checkoutState.saveCel) {
      const title = checkoutState.celTitle.trim() || `Celebración (${saved.items[0]?.name || 'Mishu-K'})`;
      saveCelebration({
        customer: { ...saved.customer },
        type: 'cumpleanos',
        title,
        date: saved.deliveryDate,
        notifyDaysBefore: Number(checkoutState.celDaysBefore || 7),
        preferredProduct: saved.items.map((i) => i.name).join(', '),
        channel: saved.customer.email ? 'whatsapp' : 'whatsapp',
        notes: 'Guardado automáticamente al agendar pedido.'
      });
    }

    clearCart();
    checkoutState.lastOrder = saved;
    callbacks.onCartUpdated();
    callbacks.onOrdersUpdated();
    callbacks.showToast(`🎉 ¡Pedido #${saved.code} agendado con éxito!`, 'success');
    renderCheckout(container, callbacks);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function renderConfirmation(container, order, settings, callbacks) {
  const waUrl = buildCustomerOrderWhatsAppUrl(order, settings);

  container.innerHTML = `
    <div class="container">
      <div class="confirm-card">
        <div class="confirm-icon">💙</div>
        <h2 style="margin:0; font-family:var(--font-display); font-size:1.75rem;">¡Pedido agendado con éxito!</h2>
        <p style="margin:6px 0 0; color:var(--muted);">¡Gracias por tu compra, disfrútalo! Solo envíalo por WhatsApp para que Mishu-K te confirme tu cupo.</p>
        <div class="confirm-code">#${order.code}</div>

        <div class="confirm-summary">
          <p style="margin:0 0 6px;"><strong>📅 Entrega:</strong> ${formatHumanDate(order.deliveryDate, true)} · ${order.exactTime ? `${order.timeSlot} (aprox. ${order.exactTime})` : order.timeSlot}</p>
          <p style="margin:0 0 6px;"><strong>🛵 Domicilio El Coca:</strong> ${escapeHtml(order.address)}, ${escapeHtml(order.sector)}</p>
          <p style="margin:0 0 6px;"><strong>👤 Cliente:</strong> ${escapeHtml(order.customer.name)} · Cédula ${escapeHtml(order.customer.cedula)}</p>
          <hr style="border:0; border-top:1px dashed var(--border-strong); margin:10px 0;">
          ${order.items.map((i) => {
            const mx = formatMixSummary(i.mix);
            return `<p style="margin:0 0 4px;">• <strong>${i.qty}x ${escapeHtml(i.name)}</strong> (${formatCurrency(i.unitPrice * i.qty)})${mx ? ` — <em>${escapeHtml(mx)}</em>` : ''}${i.dedication ? ` · 💌 “${escapeHtml(i.dedication)}”` : ''}</p>`;
          }).join('')}
          <p style="margin:10px 0 0; font-family:var(--font-display); font-size:1.08rem; color:var(--brand-700);">
            Total estimado: ${formatCurrency(order.total)}
          </p>
        </div>

        <div class="confirm-actions">
          <a class="btn btn-whatsapp btn-lg btn-block" href="${waUrl}" target="_blank" rel="noopener">
            📲 Enviar pedido por WhatsApp a Mishu-K
          </a>
          <button class="btn btn-secondary btn-block" id="downloadIcsBtn">
            📅 Guardar recordatorio en mi calendario (.ics)
          </button>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px;">
            <button class="btn btn-ghost" style="flex:1;" id="goLookupAfterBtn">Ver en Mis Pedidos</button>
            <button class="btn btn-ghost" style="flex:1;" id="newOrderAfterBtn">Seguir viendo el menú</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#downloadIcsBtn')?.addEventListener('click', () => {
    downloadOrderICS(order);
    callbacks.showToast('📅 Recordatorio descargado para tu calendario', 'success');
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
  // Lunes=0 .. Domingo=6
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
    const disabled = isPast || load.isFull || blockedWeekday;
    const isSelected = ymd === selectedYmd;

    const classes = ['cal-day'];
    if (isPast || load.isFull || blockedWeekday) classes.push('is-past');
    else if (load.isRegularDay) classes.push('is-regular');
    else classes.push('is-special');
    if (isSelected) classes.push('is-selected');

    let sub = '';
    if (load.isFull && !isPast) sub = 'Lleno';
    else if (!isPast && !blockedWeekday) {
      sub = load.isRegularDay ? `${load.remaining} cup.` : 'Coord.';
    }

    cells.push(`
      <button type="button" class="${classes.join(' ')}" data-cal-date="${ymd}" ${disabled ? 'disabled' : ''} aria-label="${formatHumanDate(ymd, true)}">
        <span>${day}</span>
        ${sub ? `<small>${sub}</small>` : ''}
      </button>
    `);
  }

  return cells.join('');
}
