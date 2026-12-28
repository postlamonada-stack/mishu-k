// Almacenamiento local, helpers de fechas seguras, carrito, clientes, celebraciones y codec ?import=
import {
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATES,
  createSeedOrders,
  createSeedCelebrations
} from './data.js';

const KEYS = {
  orders: 'mishuk_orders_v1',
  settings: 'mishuk_settings_v1',
  customers: 'mishuk_customers_v1',
  cart: 'mishuk_cart_v1',
  celebrations: 'mishuk_celebrations_v1'
};

// ---------- Fechas locales (NUNCA usar new Date("YYYY-MM-DD")) ----------
export function parseLocalDate(ymd) {
  if (!ymd || typeof ymd !== 'string') return new Date();
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayYMD() {
  return formatYMD(new Date());
}

export function addDaysYMD(ymd, delta) {
  const d = parseLocalDate(ymd);
  d.setDate(d.getDate() + delta);
  return formatYMD(d);
}

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEKDAYS_LONG = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function formatHumanDate(ymd, long = false) {
  if (!ymd) return 'Sin fecha';
  const d = parseLocalDate(ymd);
  if (long) {
    return `${WEEKDAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
  }
  return `${WEEKDAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatMonthYear(year, monthIndex) {
  const label = MONTHS_LONG[monthIndex] || '';
  return `${label.charAt(0).toUpperCase() + label.slice(1)} ${year}`;
}

export function getNextOpenDate(settings = getSettings()) {
  const openDays = Array.isArray(settings.openDays) && settings.openDays.length ? settings.openDays : [5, 6, 0];
  const base = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const ymd = formatYMD(d);
    if (openDays.includes(d.getDay())) {
      const load = getDateLoad(ymd, settings);
      if (!load.isFull) return ymd;
    }
  }
  return todayYMD();
}

export function daysUntilNextOccurrence(ymd) {
  if (!ymd) return { days: 999, nextYmd: '' };
  const target = parseLocalDate(ymd);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let candidate = new Date(today.getFullYear(), target.getMonth(), target.getDate());
  if (candidate < today) {
    candidate = new Date(today.getFullYear() + 1, target.getMonth(), target.getDate());
  }
  const diffMs = candidate.getTime() - today.getTime();
  return {
    days: Math.round(diffMs / (1000 * 60 * 60 * 24)),
    nextYmd: formatYMD(candidate),
    year: candidate.getFullYear()
  };
}

export function formatCurrency(value) {
  const num = Number(value || 0);
  return `$${num.toFixed(2)}`;
}

// ---------- Helpers de Storage ----------
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage lleno o bloqueado
  }
}

export function initStore() {
  if (!localStorage.getItem(KEYS.settings)) {
    writeJSON(KEYS.settings, DEFAULT_SETTINGS);
  }
  if (!localStorage.getItem(KEYS.orders)) {
    const seed = createSeedOrders();
    writeJSON(KEYS.orders, seed);
    seed.forEach((o) => upsertCustomerFromOrder(o));
  }
  if (!localStorage.getItem(KEYS.celebrations)) {
    const seedCels = createSeedCelebrations();
    writeJSON(KEYS.celebrations, seedCels);
  }
}

// ---------- Settings ----------
export function getSettings() {
  const stored = readJSON(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    templates: {
      ...DEFAULT_TEMPLATES,
      ...(stored.templates || {})
    }
  };
}

export function saveSettings(patch) {
  const current = getSettings();
  const next = {
    ...current,
    ...patch,
    templates: {
      ...current.templates,
      ...(patch.templates || {})
    }
  };
  writeJSON(KEYS.settings, next);
  return next;
}

// ---------- Carrito ----------
export function getCart() {
  return readJSON(KEYS.cart, []);
}

export function saveCart(items) {
  writeJSON(KEYS.cart, items);
  return items;
}

export function addToCart(item) {
  const cart = getCart();
  cart.push({
    ...item,
    cartId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  });
  return saveCart(cart);
}

export function updateCartQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return cart;
  cart[index].qty = Math.max(0, (cart[index].qty || 1) + delta);
  if (cart[index].qty === 0) cart.splice(index, 1);
  return saveCart(cart);
}

export function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  return saveCart(cart);
}

export function clearCart() {
  return saveCart([]);
}

export function getCartTotals(settings = getSettings()) {
  const cart = getCart();
  const itemCount = cart.reduce((acc, it) => acc + Number(it.qty || 1), 0);
  const subtotal = cart.reduce((acc, it) => acc + Number(it.unitPrice || 0) * Number(it.qty || 1), 0);
  const deliveryFee = itemCount > 0 ? Number(settings.deliveryFee ?? 2.00) : 0;
  return {
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee
  };
}

export function formatMixSummary(mix) {
  if (!Array.isArray(mix) || !mix.length) return '';
  return mix.filter((m) => Number(m.qty) > 0).map((m) => `${m.qty}x ${m.label}`).join(', ');
}

// ---------- Clientes (base por cédula para futuras cuentas) ----------
export function normalizeCedula(val) {
  return String(val || '').replace(/\D/g, '');
}

export function normalizePhone(val) {
  return String(val || '').replace(/\D/g, '');
}

export function getCustomers() {
  return readJSON(KEYS.customers, {});
}

export function upsertCustomer(profile) {
  if (!profile) return null;
  const key = normalizeCedula(profile.cedula) || normalizePhone(profile.whatsapp);
  if (!key) return null;
  const all = getCustomers();
  const prev = all[key] || {};
  all[key] = {
    cedula: normalizeCedula(profile.cedula || prev.cedula),
    name: (profile.name || prev.name || '').trim(),
    whatsapp: (profile.whatsapp || prev.whatsapp || '').trim(),
    email: (profile.email || prev.email || '').trim(),
    address: (profile.address || prev.address || '').trim(),
    sector: (profile.sector || prev.sector || '').trim(),
    reference: (profile.reference || prev.reference || '').trim(),
    updatedAt: new Date().toISOString()
  };
  writeJSON(KEYS.customers, all);
  return all[key];
}

export function upsertCustomerFromOrder(order) {
  if (!order || !order.customer) return;
  upsertCustomer({
    ...order.customer,
    address: order.address,
    sector: order.sector,
    reference: order.reference
  });
}

export function findCustomerByCedula(cedula) {
  const clean = normalizeCedula(cedula);
  if (clean.length < 6) return null;
  const all = getCustomers();
  return all[clean] || null;
}

export function getDirectorySummary() {
  const orders = getOrders();
  const celebrations = getCelebrations();
  const map = new Map();

  const ensure = (cust) => {
    const key = normalizeCedula(cust?.cedula) || normalizePhone(cust?.whatsapp) || cust?.name;
    if (!key) return null;
    if (!map.has(key)) {
      map.set(key, {
        key,
        cedula: cust.cedula || '',
        name: cust.name || 'Cliente Mishu-K',
        whatsapp: cust.whatsapp || '',
        email: cust.email || '',
        orderCount: 0,
        celebrationCount: 0,
        totalSpent: 0,
        lastOrderDate: ''
      });
    }
    const row = map.get(key);
    if (!row.email && cust.email) row.email = cust.email;
    if (!row.whatsapp && cust.whatsapp) row.whatsapp = cust.whatsapp;
    if (!row.cedula && cust.cedula) row.cedula = cust.cedula;
    return row;
  };

  orders.forEach((o) => {
    const row = ensure(o.customer);
    if (!row) return;
    if (o.status !== 'cancelled') {
      row.orderCount += 1;
      row.totalSpent += Number(o.total || 0);
    }
    if (!row.lastOrderDate || (o.deliveryDate && o.deliveryDate > row.lastOrderDate)) {
      row.lastOrderDate = o.deliveryDate || '';
    }
  });

  celebrations.forEach((c) => {
    const row = ensure(c.customer);
    if (!row) return;
    row.celebrationCount += 1;
  });

  return Array.from(map.values()).sort((a, b) => (b.orderCount + b.celebrationCount) - (a.orderCount + a.celebrationCount));
}

// ---------- Pedidos CRUD ----------
export function getOrders() {
  const list = readJSON(KEYS.orders, []);
  return Array.isArray(list) ? list : [];
}

function generateOrderCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MK-${num}`;
}

export function saveOrder(order) {
  const orders = getOrders();
  const existingIdx = order.id ? orders.findIndex((o) => o.id === order.id) : -1;
  const record = {
    ...order,
    id: order.id || `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code: order.code || generateOrderCode(),
    status: order.status || 'pending',
    paymentStatus: order.paymentStatus || 'unpaid',
    deliveryMode: 'delivery',
    createdAt: order.createdAt || new Date().toISOString()
  };

  if (existingIdx >= 0) {
    orders[existingIdx] = record;
  } else {
    orders.unshift(record);
  }
  writeJSON(KEYS.orders, orders);
  upsertCustomerFromOrder(record);
  return record;
}

export function updateOrder(id, patch) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx < 0) return null;
  orders[idx] = { ...orders[idx], ...patch };
  writeJSON(KEYS.orders, orders);
  return orders[idx];
}

export function deleteOrder(id) {
  const orders = getOrders().filter((o) => o.id !== id);
  writeJSON(KEYS.orders, orders);
  return orders;
}

export function clearDemoOrders() {
  const orders = getOrders().filter((o) => !o.isDemo);
  writeJSON(KEYS.orders, orders);
  const cels = getCelebrations().filter((c) => !c.isDemo);
  writeJSON(KEYS.celebrations, cels);
  return { orders, celebrations: cels };
}

export function getDateLoad(ymd, settings = getSettings()) {
  const orders = getOrders();
  const count = orders.filter((o) => o.deliveryDate === ymd && o.status !== 'cancelled').length;
  const capacity = Math.max(1, Number(settings.dailyCapacity || 6));
  const remaining = Math.max(0, capacity - count);
  const day = parseLocalDate(ymd).getDay();
  const isRegularDay = (settings.openDays || [5, 6, 0]).includes(day);
  return {
    count,
    capacity,
    remaining,
    isFull: count >= capacity,
    isRegularDay
  };
}

export function findOrdersByIdentifier(query) {
  const raw = String(query || '').trim().toLowerCase();
  const digits = raw.replace(/\D/g, '');
  if (!raw) return [];
  return getOrders()
    .filter((o) => {
      const code = (o.code || '').toLowerCase();
      const ced = normalizeCedula(o.customer?.cedula);
      const tel = normalizePhone(o.customer?.whatsapp);
      if (code && (code === raw || code.replace('#', '') === raw.replace('#', ''))) return true;
      if (digits.length >= 6 && (ced.includes(digits) || tel.includes(digits) || digits.endsWith(tel.slice(-8)))) return true;
      return false;
    })
    .sort((a, b) => (b.deliveryDate || '').localeCompare(a.deliveryDate || ''));
}

// ---------- Fechas Especiales / Recordatorios ----------
export function getCelebrations() {
  const list = readJSON(KEYS.celebrations, []);
  return Array.isArray(list) ? list : [];
}

export function saveCelebration(cel) {
  const list = getCelebrations();
  const record = {
    ...cel,
    id: cel.id || `cel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    notifyDaysBefore: Number(cel.notifyDaysBefore || 7),
    channel: cel.channel || 'whatsapp',
    remindedForYear: cel.remindedForYear || null,
    createdAt: cel.createdAt || new Date().toISOString()
  };
  const idx = list.findIndex((c) => c.id === record.id);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  writeJSON(KEYS.celebrations, list);
  if (record.customer) upsertCustomer(record.customer);
  return record;
}

export function updateCelebration(id, patch) {
  const list = getCelebrations();
  const idx = list.findIndex((c) => c.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch };
  writeJSON(KEYS.celebrations, list);
  return list[idx];
}

export function deleteCelebration(id) {
  const list = getCelebrations().filter((c) => c.id !== id);
  writeJSON(KEYS.celebrations, list);
  return list;
}

export function getCelebrationsByCustomer(query) {
  const raw = String(query || '').trim().toLowerCase();
  const digits = raw.replace(/\D/g, '');
  if (!raw) return [];
  return getCelebrations()
    .filter((c) => {
      const ced = normalizeCedula(c.customer?.cedula);
      const tel = normalizePhone(c.customer?.whatsapp);
      if (digits.length >= 6 && (ced.includes(digits) || tel.includes(digits))) return true;
      return false;
    })
    .sort((a, b) => daysUntilNextOccurrence(a.date).days - daysUntilNextOccurrence(b.date).days);
}

export function getDueCelebrations() {
  return getCelebrations()
    .map((cel) => {
      const info = daysUntilNextOccurrence(cel.date);
      const isDue = info.days <= Number(cel.notifyDaysBefore || 7) && cel.remindedForYear !== info.year;
      return { ...cel, _daysLeft: info.days, _nextYmd: info.nextYmd, _nextYear: info.year, _isDue: isDue };
    })
    .sort((a, b) => a._daysLeft - b._daysLeft);
}

// ---------- Codec UTF-8 seguro Base64URL para compartir pedidos y fechas ($0 sin servidor) ----------
function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeOrderToParam(order) {
  const compact = {
    v: 1,
    t: 'order',
    code: order.code,
    d: order.deliveryDate,
    ts: order.timeSlot,
    et: order.exactTime || '',
    sd: Boolean(order.isSpecialDay),
    ad: order.address || '',
    sc: order.sector || '',
    rf: order.reference || '',
    c: order.customer,
    it: (order.items || []).map((i) => ({
      pid: i.productId,
      n: i.name,
      img: i.image,
      sz: i.sizeLabel,
      p: i.unitPrice,
      q: i.qty,
      fl: i.flavor || '',
      fi: i.filling || '',
      ded: i.dedication || '',
      nt: i.notes || '',
      mx: i.mix || null
    })),
    sub: order.subtotal,
    fee: order.deliveryFee,
    tot: order.total,
    nt: order.notes || ''
  };
  return utf8ToBase64Url(JSON.stringify(compact));
}

export function decodeOrderFromParam(str) {
  try {
    const clean = extractParamValue(str, 'import');
    const data = JSON.parse(base64UrlToUtf8(clean));
    if (!data || !data.code || !Array.isArray(data.it)) return null;
    return {
      code: data.code,
      status: 'pending',
      paymentStatus: 'unpaid',
      deliveryDate: data.d || todayYMD(),
      timeSlot: data.ts || '14:00 - 15:00',
      exactTime: data.et || '',
      isSpecialDay: Boolean(data.sd),
      deliveryMode: 'delivery',
      address: data.ad || '',
      sector: data.sc || '',
      reference: data.rf || '',
      customer: data.c || {},
      items: data.it.map((i) => ({
        productId: i.pid || '',
        name: i.n || 'Producto Mishu-K',
        image: i.img || './assets/pastel-coquette.jpg',
        sizeLabel: i.sz || '',
        unitPrice: Number(i.p || 0),
        qty: Number(i.q || 1),
        flavor: i.fl || '',
        filling: i.fi || '',
        dedication: i.ded || '',
        notes: i.nt || '',
        mix: i.mx || null
      })),
      subtotal: Number(data.sub || 0),
      deliveryFee: Number(data.fee || 2),
      total: Number(data.tot || 0),
      notes: data.nt || '',
      adminNotes: ''
    };
  } catch {
    return null;
  }
}

export function encodeCelebrationToParam(cel) {
  const compact = {
    v: 1,
    t: 'cel',
    c: cel.customer,
    tp: cel.type || 'cumpleanos',
    ti: cel.title,
    d: cel.date,
    nb: Number(cel.notifyDaysBefore || 7),
    pr: cel.preferredProduct || '',
    ch: cel.channel || 'whatsapp',
    nt: cel.notes || ''
  };
  return utf8ToBase64Url(JSON.stringify(compact));
}

export function decodeCelebrationFromParam(str) {
  try {
    const clean = extractParamValue(str, 'import_cel');
    const data = JSON.parse(base64UrlToUtf8(clean));
    if (!data || !data.ti || !data.d) return null;
    return {
      customer: data.c || {},
      type: data.tp || 'cumpleanos',
      title: data.ti,
      date: data.d,
      notifyDaysBefore: Number(data.nb || 7),
      preferredProduct: data.pr || '',
      channel: data.ch || 'whatsapp',
      notes: data.nt || ''
    };
  } catch {
    return null;
  }
}

function extractParamValue(input, paramName) {
  const raw = String(input || '').trim();
  if (raw.includes(`?${paramName}=`) || raw.includes(`&${paramName}=`)) {
    try {
      const url = new URL(raw, window.location.origin);
      return url.searchParams.get(paramName) || raw;
    } catch {
      const match = raw.match(new RegExp(`[?&]${paramName}=([^&#]+)`));
      return match ? decodeURIComponent(match[1]) : raw;
    }
  }
  return raw;
}

export function buildImportUrl(order) {
  const encoded = encodeOrderToParam(order);
  return `${window.location.origin}${window.location.pathname}?import=${encoded}`;
}

export function buildCelebrationImportUrl(cel) {
  const encoded = encodeCelebrationToParam(cel);
  return `${window.location.origin}${window.location.pathname}?import_cel=${encoded}`;
}

// ---------- Respaldos JSON & CSV ----------
export function exportBackupJSON() {
  const payload = {
    app: 'Mishu-K',
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    orders: getOrders(),
    celebrations: getCelebrations(),
    customers: getCustomers()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `mishuk-respaldo-${todayYMD()}.json`);
}

export function importBackupJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (Array.isArray(parsed.orders)) writeJSON(KEYS.orders, parsed.orders);
  if (Array.isArray(parsed.celebrations)) writeJSON(KEYS.celebrations, parsed.celebrations);
  if (parsed.customers && typeof parsed.customers === 'object') writeJSON(KEYS.customers, parsed.customers);
  if (parsed.settings && typeof parsed.settings === 'object') writeJSON(KEYS.settings, { ...DEFAULT_SETTINGS, ...parsed.settings });
  return {
    ordersCount: getOrders().length,
    celebrationsCount: getCelebrations().length
  };
}

export function exportOrdersCSV() {
  const headers = ['Código', 'Estado', 'Pago', 'Fecha Entrega', 'Horario', 'Cédula', 'Cliente', 'WhatsApp', 'Correo', 'Dirección', 'Productos', 'Total'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = getOrders().map((o) => {
    const prods = (o.items || []).map((i) => {
      const mx = formatMixSummary(i.mix);
      return `${i.qty}x ${i.name}${i.sizeLabel ? ` (${i.sizeLabel})` : ''}${mx ? ` [${mx}]` : ''}`;
    }).join(' | ');
    return [
      o.code,
      o.status,
      o.paymentStatus,
      o.deliveryDate,
      o.exactTime ? `${o.timeSlot} (${o.exactTime})` : o.timeSlot,
      o.customer?.cedula || '',
      o.customer?.name || '',
      o.customer?.whatsapp || '',
      o.customer?.email || '',
      `${o.address || ''} ${o.sector ? '- ' + o.sector : ''}`.trim(),
      prods,
      Number(o.total || 0).toFixed(2)
    ].map(esc).join(',');
  });
  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `mishuk-pedidos-${todayYMD()}.csv`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
