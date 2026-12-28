// Notificaciones del navegador, sonido suave, mensajes personalizados WhatsApp/Email y archivos .ics
import {
  formatHumanDate,
  formatCurrency,
  formatMixSummary,
  buildImportUrl,
  buildCelebrationImportUrl,
  parseLocalDate,
  todayYMD,
  daysUntilNextOccurrence
} from './store.js';

export function formatWhatsAppNumber(raw, defaultCode = '593') {
  let digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  // Si ingresaron 59309XXXXXXXX quitar el 0 redundante
  if (digits.startsWith(`${defaultCode}0`) && digits.length >= defaultCode.length + 10) {
    digits = defaultCode + digits.slice(defaultCode.length + 1);
  }
  // Si es número local de 10 dígitos empezando con 0 (ej: 0981147393)
  if (digits.startsWith('0') && digits.length === 10) {
    digits = defaultCode + digits.slice(1);
  }
  // Si son 9 dígitos locales (ej: 981147393)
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
    const notes = [587.33, 880.0]; // D5 -> A5 campanita dulce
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
    // Silencioso si el navegador bloquea autoplay
  }
}

export function formatItemsText(items) {
  return (items || [])
    .map((item) => {
      const mixText = formatMixSummary(item.mix);
      const details = [
        item.sizeLabel,
        item.flavor ? `Sabor: ${item.flavor}` : '',
        item.filling ? `Relleno: ${item.filling}` : '',
        mixText ? `Mix: ${mixText}` : '',
        item.extra ? `Extra: ${item.extra}` : '',
        item.dedication ? `Dedicatoria: "${item.dedication}"` : '',
        item.notes ? `Nota: ${item.notes}` : ''
      ].filter(Boolean).join(' · ');
      return `• ${item.qty}x ${item.name} (${formatCurrency(item.unitPrice * item.qty)})${details ? `\n  ${details}` : ''}`;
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
    vars = {
      cliente: ctx.customer?.name || 'cliente',
      codigo: ctx.code || '',
      productos: formatItemsText(ctx.items),
      fecha: formatHumanDate(ctx.deliveryDate, true),
      hora,
      dedicatoria: firstDed,
      direccion,
      modalidad: 'Entrega a domicilio en El Coca',
      total: formatCurrency(ctx.total || 0)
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
  const lines = [
    `¡Hola *Mishu-K*! 💙 Quiero agendar este pedido:`,
    ``,
    `🧾 *Pedido #${order.code}*`,
    `📅 *Fecha:* ${formatHumanDate(order.deliveryDate, true)}${order.isSpecialDay ? ' (día bajo coordinación)' : ''}`,
    `⏰ *Horario:* ${hora}`,
    `🛵 *Entrega a domicilio (El Coca):* ${order.address}${order.sector ? `, ${order.sector}` : ''}`,
    order.reference ? `📍 *Referencia:* ${order.reference}` : '',
    ``,
    `🧁 *Detalle del pedido:*`,
    formatItemsText(order.items),
    ``,
    `💵 *Subtotal:* ${formatCurrency(order.subtotal)}`,
    `🛵 *Envío El Coca:* ${formatCurrency(order.deliveryFee)}`,
    `💰 *Total estimado:* ${formatCurrency(order.total)}`,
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

// ---------- Generador de Calendario .ICS (alarma nativa en iPhone y Android) ----------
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
    `Cliente: ${order.customer?.name || ''} (${order.customer?.whatsapp || ''})`,
    `Domicilio: ${order.address || ''} ${order.sector || ''}`
  ].join('\n');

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

// ---------- Chequeo periódico de alertas ----------
export function checkUpcomingAlerts(orders, celebrations, settings, notifiedSet) {
  if (!settings.notificationsEnabled) return [];
  const alerts = [];
  const today = todayYMD();

  orders.forEach((o) => {
    if (o.deliveryDate === today && !['delivered', 'cancelled'].includes(o.status)) {
      const key = `ord-${o.id}-${today}`;
      if (!notifiedSet.has(key)) {
        notifiedSet.add(key);
        const msg = `Entrega hoy (${o.timeSlot}) · ${o.customer?.name || ''}`;
        sendBrowserNotification(`🧁 Mishu-K #${o.code}`, msg, key);
        alerts.push({ type: 'order', title: `Entrega hoy #${o.code}`, body: msg });
      }
    }
  });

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
