// Notificaciones v2: sonido ¡Miau!, WhatsApp, saldo 50%, aviso de stock, cotización y resumen de mañana
import { PRODUCTS } from './data.js';
import {
  formatHumanDate,
  formatCurrency,
  formatMixSummary,
  buildImportUrl,
  buildCelebrationImportUrl,
  parseLocalDate,
  todayYMD,
  addDaysYMD,
  daysUntilNextOccurrence,
  getProductStock,
  getTomorrowOrders
} from './store.js';

export function formatWhatsAppNumber(raw, defaultCode = '593') {
  let digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith(`${defaultCode}0`) && digits.length >= defaultCode.length + 10) {
    digits = defaultCode + digits.slice(defaultCode.length + 1);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = defaultCode + digits.slice(1);
  }
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = defaultCode + digits;
  }
  return digits;
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return { supported: false, granted: false };
  }
  try {
    const permission = await Notification.requestPermission();
    return { supported: true, granted: permission === 'granted', permission };
  } catch {
    return { supported: true, granted: false };
  }
}

export function sendBrowserNotification(title, body, tag = 'mishuk-alert') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    new Notification(title, {
      body,
      tag,
      icon: './assets/icon-192.png',
      badge: './assets/icon-192.png'
    });
    return true;
  } catch {
    return false;
  }
}

export function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch {
    // Silencioso
  }
}

// Pequeño "Miau" + campanita dulce al confirmar pedido
export function playMeowChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Glissando gatito dulce
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);

    // Campanita final
    const bell = ctx.createOscillator();
    const bGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1046.5, now + 0.26);
    bGain.gain.setValueAtTime(0.001, now + 0.26);
    bGain.gain.exponentialRampToValueAtTime(0.07, now + 0.29);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    bell.connect(bGain);
    bGain.connect(ctx.destination);
    bell.start(now + 0.26);
    bell.stop(now + 0.68);
  } catch {
    // Silencioso
  }
}

// Animación festiva de "¡Pedido realizado!" con gatito oficial Mishu-K y confeti celeste
export function showOrderSuccessAnimation(orderCode, onDone) {
  playMeowChime();
  const prev = document.getElementById('orderSuccessOverlay');
  if (prev) prev.remove();

  const colors = ['#3E82AA', '#7CC6E8', '#F7C948', '#F497B6', '#26B170', '#B3E3F7'];
  const pieces = Array.from({ length: 16 }, (_, i) => {
    const left = 6 + ((i * 6.1) % 88);
    const delay = (i % 5) * 0.08;
    const dur = 1.45 + (i % 4) * 0.22;
    const rot = (i % 2 === 0 ? 1 : -1) * (140 + (i * 23) % 180);
    const color = colors[i % colors.length];
    return `<span class="confetti-piece" style="left:${left}%; background:${color}; animation-delay:${delay}s; animation-duration:${dur}s; --cf-rot:${rot}deg;"></span>`;
  }).join('');

  const overlay = document.createElement('div');
  overlay.id = 'orderSuccessOverlay';
  overlay.className = 'order-success-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  const safeCode = String(orderCode || '').replace(/[<>&"]/g, '');
  overlay.innerHTML = `
    <div class="confetti-layer" aria-hidden="true">${pieces}</div>
    <div class="order-success-card">
      <div class="success-cat-wrap">
        <img src="./assets/mishuk-cat-loader.png" alt="Gatito Mishu-K celebrando tu pedido">
        <span class="success-check-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
      </div>
      <h3>¡Pedido realizado!</h3>
      <p>¡Miau! Tu pedido <strong>#${safeCode}</strong> quedó registrado 💙</p>
      <small>Toca para continuar</small>
    </div>
  `;

  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    overlay.classList.add('is-leaving');
    setTimeout(() => {
      overlay.remove();
      if (typeof onDone === 'function') onDone();
    }, 280);
  };

  overlay.addEventListener('click', finish);
  document.body.appendChild(overlay);
  setTimeout(finish, 2100);
}

export function formatNaturalOrderItems(items) {
  if (!Array.isArray(items) || !items.length) return 'pedido Mishu-K';
  const parts = items.map((item) => {
    const qty = Math.max(1, Number(item.qty || 1));
    let label = String(item.name || 'producto Mishu-K').trim();

    if (/^cuchareable\s+/i.test(label)) {
      const flavor = label.replace(/^cuchareable\s+/i, '');
      label = qty === 1 ? `cuchareable ${flavor}` : `cuchareables ${flavor}`;
    } else if (/^pastel\s+/i.test(label)) {
      const details = [
        item.sizeLabel,
        item.flavor,
        item.filling
      ].filter(Boolean).join(' · ');
      const base = qty === 1 ? label.toLowerCase() : `pasteles ${label.replace(/^pastel\s+/i, '').toLowerCase()}`;
      label = details ? `${base} (${details})` : base;
    } else if (item.sizeLabel && !/unidad individual/i.test(item.sizeLabel)) {
      label = `${label} (${item.sizeLabel})`;
    }

    return `${qty} ${label}`;
  });

  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} y ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`;
}

export function formatItemsText(items) {
  return (items || [])
    .map((item) => {
      const mixText = formatMixSummary(item.mix);
      const details = [
        item.sizeLabel,
        item.flavor ? `Bizcocho: ${item.flavor}` : '',
        item.filling ? `Relleno: ${item.filling}` : '',
        item.cakeColor ? `Color/detalle: ${item.cakeColor}` : '',
        item.forWhom ? `Para: ${item.forWhom}` : '',
        mixText ? `Mix: ${mixText}` : '',
        item.extra ? `Extra: ${item.extra}` : '',
        item.dedication ? `Dedicatoria: "${item.dedication}"` : '',
        item.notes ? `Nota: ${item.notes}` : ''
      ].filter(Boolean).join(' · ');
      return `• ${formatNaturalOrderItems([item])} (${formatCurrency(item.unitPrice * item.qty)})${details ? `\n  ${details}` : ''}`;
    })
    .join('\n');
}

export function renderTemplate(template, orderOrContext) {
  if (!template) return '';
  const ctx = orderOrContext || {};
  const isOrder = Array.isArray(ctx.items);
  let vars = {};

  if (isOrder) {
    const firstDed = (ctx.items.find((i) => i.dedication)?.dedication) || 'Sin dedicatoria';
    const hora = ctx.exactTime ? `${ctx.timeSlot} (aprox. ${ctx.exactTime})` : (ctx.timeSlot || '');
    const direccion = [ctx.address, ctx.sector].filter(Boolean).join(', ') || 'El Coca';
    const total = Number(ctx.total || 0);
    const deposit = Number(ctx.depositAmount || total * 0.5);
    const balance = ctx.balanceDue !== undefined ? Number(ctx.balanceDue) : Math.max(0, total - deposit);
    vars = {
      cliente: ctx.customer?.name || 'cliente',
      codigo: ctx.code || '',
      productos: formatItemsText(ctx.items),
      fecha: formatHumanDate(ctx.deliveryDate, true),
      hora,
      dedicatoria: firstDed,
      direccion,
      modalidad: 'Entrega a domicilio en El Coca',
      total: formatCurrency(total),
      abono: formatCurrency(deposit),
      saldo: formatCurrency(balance),
      depositante: ctx.depositorName || ctx.customer?.name || '',
      para_quien: ctx.forWhom || (ctx.items.find((i) => i.forWhom)?.forWhom) || ''
    };
  } else {
    vars = ctx;
  }

  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? String(vars[key]) : `{${key}}`));
}

export function buildCustomerOrderWhatsAppUrl(order, settings) {
  const businessPhone = formatWhatsAppNumber(settings.whatsapp, settings.countryCode || '593');
  const importUrl = buildImportUrl(order);
  const hora = order.exactTime ? `${order.timeSlot} (preferencia ${order.exactTime})` : order.timeSlot;
  const hasRef = Boolean(order.referencePhoto || order.hasRefPhotoFlag || (order.items || []).some((i) => i.referencePhoto));
  const hasComp = Boolean(order.paymentReceipt1 || order.hasReceipt1Flag);

  const lines = [
    `¡Hola *Mishu-K*! 🐱💙 Quiero agendar este pedido:`,
    ``,
    `🧾 *Pedido #${order.code}*`,
    `📅 *Fecha:* ${formatHumanDate(order.deliveryDate, true)}${order.isSpecialDay ? ' (día bajo coordinación)' : ''}`,
    `⏰ *Horario:* ${hora}`,
    `🛵 *Entrega a domicilio (El Coca):* ${order.address}${order.sector ? `, ${order.sector}` : ''}`,
    order.reference ? `📍 *Referencia:* ${order.reference}` : '',
    order.forWhom ? `🎂 *¿Para quién es?:* ${order.forWhom}` : '',
    ``,
    `🧁 *Detalle del pedido:*`,
    formatItemsText(order.items),
    ``,
    `💵 *Subtotal:* ${formatCurrency(order.subtotal)}`,
    `🛵 *Envío El Coca:* ${formatCurrency(order.deliveryFee)}`,
    `💰 *Total:* ${formatCurrency(order.total)}`,
    order.depositAmount > 0 && order.balanceDue > 0
      ? `✅ *Abono 50% para separar:* ${formatCurrency(order.depositAmount)} · *Saldo antes de entrega:* ${formatCurrency(order.balanceDue)}`
      : `✅ *Pago total (100%):* ${formatCurrency(order.total)}`,
    order.depositorName ? `🏦 *Nombre de quien deposita:* ${order.depositorName}` : '',
    (hasRef || hasComp) ? `📎 *Adjunté ${[hasRef ? 'foto de referencia' : '', hasComp ? 'comprobante de pago' : ''].filter(Boolean).join(' y ')} en la app (también te lo envío por aquí).*` : '',
    ``,
    `👤 *Mis datos:*`,
    `Nombre: ${order.customer?.name || ''}`,
    `Cédula: ${order.customer?.cedula || ''}`,
    `WhatsApp: ${order.customer?.whatsapp || ''}`,
    order.customer?.email ? `Correo: ${order.customer.email}` : '',
    order.notes ? `\n📝 *Notas:* ${order.notes}` : '',
    ``,
    `📥 *Agregar directo a la Agenda Mishu-K (1 toque):*`,
    importUrl
  ].filter(Boolean);

  return `https://wa.me/${businessPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppQuoteUrl(topic, settings) {
  const businessPhone = formatWhatsAppNumber(settings.whatsapp, settings.countryCode || '593');
  const text = `¡Hola *Mishu-K*! 💙 Me gustaría consultar / cotizar: *${topic}*. ¿Me ayudas con precios y disponibilidad?`;
  return `https://wa.me/${businessPhone}?text=${encodeURIComponent(text)}`;
}

export function buildStockBroadcastMessage(settings) {
  const available = PRODUCTS.filter((p) => p.trackStock).map((p) => {
    const qty = getProductStock(p.id) ?? 0;
    return qty > 0 ? `• ${p.name}: *${qty} disp.*` : null;
  }).filter(Boolean);

  const lista = available.length
    ? available.join('\n')
    : '• Estamos preparando nueva hornada, ¡escríbenos para reservar!';

  return renderTemplate(settings.templates.stock_available, { lista });
}

export function buildCelebrationShareWhatsAppUrl(cel, settings) {
  const businessPhone = formatWhatsAppNumber(settings.whatsapp, settings.countryCode || '593');
  const importUrl = buildCelebrationImportUrl(cel);
  const lines = [
    `¡Hola *Mishu-K*! 💙 Quiero guardar una *fecha especial* para que me recuerden agendar con tiempo:`,
    ``,
    `🎉 *Celebración:* ${cel.title}`,
    `📅 *Fecha:* ${formatHumanDate(cel.date, true)}`,
    `⏰ *Avisarme con:* ${cel.notifyDaysBefore} días de anticipación`,
    cel.preferredProduct ? `🧁 *Postre favorito/idea:* ${cel.preferredProduct}` : '',
    cel.notes ? `📝 *Notas:* ${cel.notes}` : '',
    `👤 *Mis datos:* ${cel.customer?.name || ''} · Cédula: ${cel.customer?.cedula || ''} · WA: ${cel.customer?.whatsapp || ''}`,
    ``,
    `📥 *Guardar en Recordatorios Mishu-K (1 toque):*`,
    importUrl
  ].filter(Boolean);
  return `https://wa.me/${businessPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildAdminNotificationWhatsAppUrl(order, customMessage, settings) {
  const customerPhone = formatWhatsAppNumber(order.customer?.whatsapp, settings.countryCode || '593');
  return `https://wa.me/${customerPhone}?text=${encodeURIComponent(customMessage)}`;
}

export function buildCelebrationReminderWhatsAppUrl(cel, customMessage, settings) {
  const customerPhone = formatWhatsAppNumber(cel.customer?.whatsapp, settings.countryCode || '593');
  return `https://wa.me/${customerPhone}?text=${encodeURIComponent(customMessage)}`;
}

export function buildEmailNotificationUrl(email, subject, body) {
  return `mailto:${encodeURIComponent(email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// ---------- Generador de Calendario .ICS ----------
function pad2(n) {
  return String(n).padStart(2, '0');
}

function toICSDateTime(date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}T${pad2(date.getHours())}${pad2(date.getMinutes())}00`;
}

function escICS(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function downloadOrderICS(order) {
  const d = parseLocalDate(order.deliveryDate);
  let startHour = 13;
  let startMin = 0;
  const match = (order.exactTime || order.timeSlot || '').match(/(\d{1,2}):(\d{2})/);
  if (match) {
    startHour = Number(match[1]);
    startMin = Number(match[2]);
  }
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), startHour, startMin);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const summary = `Mishu-K #${order.code} · ${order.customer?.name || 'Entrega'}`;
  const desc = [
    formatItemsText(order.items),
    `Total: ${formatCurrency(order.total)}`,
    order.balanceDue > 0 ? `Saldo pendiente: ${formatCurrency(order.balanceDue)}` : '',
    `Cliente: ${order.customer?.name || ''} (${order.customer?.whatsapp || ''})`,
    `Domicilio: ${order.address || ''} ${order.sector || ''}`
  ].filter(Boolean).join('\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mishu-K Coffee & Desserts//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${order.code}@mishuk.ec`,
    `DTSTAMP:${toICSDateTime(new Date())}`,
    `DTSTART:${toICSDateTime(start)}`,
    `DTEND:${toICSDateTime(end)}`,
    `SUMMARY:${escICS(summary)}`,
    `DESCRIPTION:${escICS(desc)}`,
    `LOCATION:${escICS(`${order.address || ''}, El Coca, Ecuador`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT120M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escICS(`Recordatorio Mishu-K: entrega en 2 horas (${order.code})`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mishuk-pedido-${order.code}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCelebrationICS(cel) {
  const info = daysUntilNextOccurrence(cel.date);
  const d = parseLocalDate(info.nextYmd || cel.date);
  const reminderDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() - Number(cel.notifyDaysBefore || 7), 10, 0);
  const reminderEnd = new Date(reminderDate.getTime() + 30 * 60 * 1000);

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mishu-K Coffee & Desserts//ES',
    'BEGIN:VEVENT',
    `UID:${cel.id}@mishuk.ec`,
    `DTSTAMP:${toICSDateTime(new Date())}`,
    `DTSTART:${toICSDateTime(reminderDate)}`,
    `DTEND:${toICSDateTime(reminderEnd)}`,
    `SUMMARY:${escICS(`Recordar postre Mishu-K: ${cel.title}`)}`,
    `DESCRIPTION:${escICS(`Agendar pedido para ${cel.title} el ${formatHumanDate(info.nextYmd, true)}. ${cel.preferredProduct ? 'Idea: ' + cel.preferredProduct : ''}`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escICS(`¡Es momento de agendar tu postre en Mishu-K para ${cel.title}!`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mishuk-recordatorio-${cel.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Chequeo periódico de alertas (incluye resumen de mañana) ----------
export function checkUpcomingAlerts(orders, celebrations, settings, notifiedSet) {
  if (!settings.notificationsEnabled) return [];
  const alerts = [];
  const today = todayYMD();
  const tomorrow = addDaysYMD(today, 1);

  orders.forEach((o) => {
    if (o.deliveryDate === today && !['delivered', 'cancelled'].includes(o.status)) {
      const key = `ord-${o.id}-${today}`;
      if (!notifiedSet.has(key)) {
        notifiedSet.add(key);
        const hora = o.exactTime || o.timeSlot || '';
        const naturalSummary = formatNaturalOrderItems(o.items);
        const msg = `A las ${hora} debes entregar ${naturalSummary} para ${o.customer?.name || 'cliente'}`;
        sendBrowserNotification(`⏰ Mishu-K · Entrega hoy`, msg, key);
        alerts.push({ type: 'order', title: `Entrega hoy · Hora ${hora}`, body: msg });
      }
    }
  });

  const tomOrders = getTomorrowOrders();
  if (tomOrders.length > 0) {
    const key = `tomorrow-digest-${tomorrow}`;
    if (!notifiedSet.has(key)) {
      notifiedSet.add(key);
      const msg = `Tienes ${tomOrders.length} pedido${tomOrders.length === 1 ? '' : 's'} para mañana (${formatHumanDate(tomorrow)}). ¡Revisa insumos!`;
      sendBrowserNotification('📦 Resumen de mañana · Mishu-K', msg, key);
      alerts.push({ type: 'tomorrow', title: 'Pedidos de mañana', body: msg });
    }
  }

  celebrations.forEach((c) => {
    const info = daysUntilNextOccurrence(c.date);
    if (info.days <= Number(c.notifyDaysBefore || 7) && c.remindedForYear !== info.year) {
      const key = `cel-${c.id}-${today}`;
      if (!notifiedSet.has(key)) {
        notifiedSet.add(key);
        const msg = `${c.title} de ${c.customer?.name || 'cliente'} en ${info.days} días`;
        sendBrowserNotification('🎉 Recordatorio Mishu-K', msg, key);
        alerts.push({ type: 'celebration', title: 'Recordatorio de celebración', body: msg });
      }
    }
  });

  if (alerts.length) playGentleChime();
  return alerts;
}
