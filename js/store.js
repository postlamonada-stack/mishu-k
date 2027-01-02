// Almacenamiento local v2: stock en vivo, compresión de fotos, días bloqueados, fidelidad, Top 10 y reseñas moderadas
import {
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATES,
  DEFAULT_STOCK,
  SEED_CUSTOMERS,
  PRODUCTS,
  createSeedOrders,
  createSeedCelebrations,
  createSeedReviews
} from './data.js';

const KEYS = {
  version: 'mishuk_version_v3',
  orders: 'mishuk_orders_v1',
  settings: 'mishuk_settings_v1',
  customers: 'mishuk_customers_v1',
  cart: 'mishuk_cart_v1',
  celebrations: 'mishuk_celebrations_v1',
  stock: 'mishuk_stock_v2',
  reviews: 'mishuk_reviews_v2',
  productionChecks: 'mishuk_prod_checks_v1'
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
    return true;
  } catch {
    return false;
  }
}

export function initStore() {
  const isFirstV3 = localStorage.getItem(KEYS.version) !== '3';

  if (!localStorage.getItem(KEYS.settings)) {
    writeJSON(KEYS.settings, DEFAULT_SETTINGS);
  } else if (isFirstV3) {
    const prev = readJSON(KEYS.settings, {});
    writeJSON(KEYS.settings, {
      ...DEFAULT_SETTINGS,
      ...prev,
      cakeTimeSlots: prev.cakeTimeSlots || DEFAULT_SETTINGS.cakeTimeSlots,
      dessertTimeSlots: prev.dessertTimeSlots || DEFAULT_SETTINGS.dessertTimeSlots,
      cuchareablePrice: prev.cuchareablePrice ?? DEFAULT_SETTINGS.cuchareablePrice,
      tartaVascaSlicePrice: prev.tartaVascaSlicePrice ?? DEFAULT_SETTINGS.tartaVascaSlicePrice,
      tartaVascaWholePrice: prev.tartaVascaWholePrice ?? DEFAULT_SETTINGS.tartaVascaWholePrice,
      loyaltyGoal: prev.loyaltyGoal ?? DEFAULT_SETTINGS.loyaltyGoal,
      blockedDates: Array.isArray(prev.blockedDates) ? prev.blockedDates : [],
      templates: {
        ...DEFAULT_TEMPLATES,
        ...(prev.templates || {})
      }
    });
  }

  // Asegurar clientes semilla (incluye cédula 1719154328 -> Mishel) y corregir ortografía previa
  const existingCustomers = readJSON(KEYS.customers, {});
  let customersChanged = false;
  Object.entries(SEED_CUSTOMERS).forEach(([key, profile]) => {
    if (!existingCustomers[key]) {
      existingCustomers[key] = { ...profile, updatedAt: new Date().toISOString() };
      customersChanged = true;
    } else if (key === '1719154328' && existingCustomers[key].name === 'Michelle') {
      existingCustomers[key] = { ...existingCustomers[key], name: 'Mishel', updatedAt: new Date().toISOString() };
      customersChanged = true;
    }
  });
  if (customersChanged || !localStorage.getItem(KEYS.customers)) {
    writeJSON(KEYS.customers, existingCustomers);
  }

  if (!localStorage.getItem(KEYS.orders)) {
    const seed = createSeedOrders();
    writeJSON(KEYS.orders, seed);
    seed.forEach((o) => upsertCustomerFromOrder(o));
  } else if (isFirstV3) {
    // Mantener pedidos reales (!isDemo) y refrescar los de demo con estructura v3
    const realOrders = getOrders().filter((o) => !o.isDemo);
    const seed = createSeedOrders();
    writeJSON(KEYS.orders, [...realOrders, ...seed]);
    seed.forEach((o) => upsertCustomerFromOrder(o));
  }

  if (!localStorage.getItem(KEYS.celebrations)) {
    writeJSON(KEYS.celebrations, createSeedCelebrations());
  }

  if (!localStorage.getItem(KEYS.stock) || isFirstV3) {
    const prevStock = readJSON(KEYS.stock, {});
    writeJSON(KEYS.stock, { ...DEFAULT_STOCK, ...prevStock });
  }

  if (!localStorage.getItem(KEYS.reviews)) {
    writeJSON(KEYS.reviews, createSeedReviews());
  }

  if (isFirstV3) {
    localStorage.setItem(KEYS.version, '3');
  }
}

// ---------- Settings ----------
export function getSettings() {
  const stored = readJSON(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    blockedDates: Array.isArray(stored.blockedDates) ? stored.blockedDates : [],
    cakeTimeSlots: Array.isArray(stored.cakeTimeSlots) && stored.cakeTimeSlots.length ? stored.cakeTimeSlots : DEFAULT_SETTINGS.cakeTimeSlots,
    dessertTimeSlots: Array.isArray(stored.dessertTimeSlots) && stored.dessertTimeSlots.length ? stored.dessertTimeSlots : DEFAULT_SETTINGS.dessertTimeSlots,
    productOverrides: (stored.productOverrides && typeof stored.productOverrides === 'object') ? stored.productOverrides : {},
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

export function saveProductOverride(productId, patch) {
  const current = getSettings();
  const prevOv = current.productOverrides?.[productId] || {};
  const nextOv = { ...prevOv, ...patch };
  return saveSettings({
    productOverrides: {
      ...current.productOverrides,
      [productId]: nextOv
    }
  });
}

export function resetProductOverride(productId) {
  const current = getSettings();
  const nextOverrides = { ...(current.productOverrides || {}) };
  delete nextOverrides[productId];
  return saveSettings({ productOverrides: nextOverrides });
}

// ---------- Checklist de Producción ----------
export function getProductionChecks() {
  const val = readJSON(KEYS.productionChecks, {});
  return (val && typeof val === 'object') ? val : {};
}

export function toggleProductionCheck(key) {
  const checks = { ...getProductionChecks() };
  if (checks[key]) delete checks[key];
  else checks[key] = true;
  writeJSON(KEYS.productionChecks, checks);
  return Boolean(checks[key]);
}

export function clearProductionChecks(prefix = '') {
  if (!prefix) {
    writeJSON(KEYS.productionChecks, {});
    return;
  }
  const checks = { ...getProductionChecks() };
  Object.keys(checks).forEach((k) => {
    if (k.startsWith(prefix)) delete checks[k];
  });
  writeJSON(KEYS.productionChecks, checks);
}

// ---------- Precios dinámicos desde Ajustes + overrides del Catálogo ----------
export function getEffectiveProduct(product, settings = getSettings()) {
  if (!product) return product;
  let effective = product;
  if (product.usesCuchareablePrice) {
    const p = Number(settings.cuchareablePrice ?? product.price);
    effective = {
      ...product,
      price: p,
      priceLabel: formatCurrency(p),
      sizes: (product.sizes || []).map((s) => ({ ...s, price: p }))
    };
  } else if (product.usesTartaVascaPrice) {
    const slice = Number(settings.tartaVascaSlicePrice ?? 4.50);
    const whole = Number(settings.tartaVascaWholePrice ?? 28.00);
    effective = {
      ...product,
      price: slice,
      priceLabel: `Desde ${formatCurrency(slice)}`,
      sizes: [
        { id: 'slice', label: 'Porción individual', price: slice },
        { id: 'whole', label: 'Torta entera · 8 porciones', price: whole }
      ]
    };
  }

  const ov = settings.productOverrides?.[product.id];
  if (ov && typeof ov === 'object') {
    const next = {
      ...effective,
      paused: Boolean(ov.paused)
    };
    if (typeof ov.name === 'string' && ov.name.trim()) next.name = ov.name.trim();
    if (typeof ov.subtitle === 'string' && ov.subtitle.trim()) next.subtitle = ov.subtitle.trim();
    if (typeof ov.image === 'string' && ov.image.trim()) next.image = ov.image.trim();

    if (ov.sizePrices && typeof ov.sizePrices === 'object' && Array.isArray(next.sizes) && next.sizes.length) {
      next.sizes = next.sizes.map((s) => {
        const raw = ov.sizePrices[s.id];
        if (raw !== undefined && raw !== '' && Number.isFinite(Number(raw))) {
          return { ...s, price: Number(raw) };
        }
        return s;
      });
      const minPrice = Math.min(...next.sizes.map((s) => Number(s.price || 0)));
      next.price = minPrice;
      next.priceLabel = next.sizes.length > 1 ? `Desde ${formatCurrency(minPrice)}` : formatCurrency(minPrice);
    } else if (ov.price !== undefined && ov.price !== '' && Number.isFinite(Number(ov.price))) {
      const p = Number(ov.price);
      next.price = p;
      next.priceLabel = formatCurrency(p);
      if (Array.isArray(next.sizes) && next.sizes.length === 1) {
        next.sizes = [{ ...next.sizes[0], price: p }];
      }
    }
    return next;
  }

  return effective;
}

export function getEffectiveCakeTiers(settings = getSettings()) {
  const cakeProd = PRODUCTS.find((p) => p.id === 'pastel-personalizado');
  if (!cakeProd) return [];
  return getEffectiveProduct(cakeProd, settings).sizes || [];
}

// ---------- Compresión de imágenes (fotos de referencia y comprobantes) ----------
export function compressImageFile(file, maxDim = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Archivo de imagen inválido'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no compatible'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---------- Stock en vivo ----------
export function getStockMap() {
  const stored = readJSON(KEYS.stock, {});
  return { ...DEFAULT_STOCK, ...stored };
}

export function getProductStock(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod || !prod.trackStock) return null;
  const map = getStockMap();
  return Math.max(0, Number(map[productId] ?? prod.defaultStock ?? 0));
}

export function setProductStock(productId, qty) {
  const map = getStockMap();
  map[productId] = Math.max(0, Math.floor(Number(qty || 0)));
  writeJSON(KEYS.stock, map);
  return map[productId];
}

export function adjustProductStock(productId, delta) {
  const current = getProductStock(productId);
  if (current === null) return null;
  return setProductStock(productId, current + delta);
}

export function decrementStockForItems(items) {
  const map = getStockMap();
  let changed = false;
  (items || []).forEach((it) => {
    const prod = PRODUCTS.find((p) => p.id === it.productId);
    if (!prod || !prod.trackStock) return;
    const current = Math.max(0, Number(map[it.productId] ?? prod.defaultStock ?? 0));
    map[it.productId] = Math.max(0, current - Number(it.qty || 1));
    changed = true;
  });
  if (changed) writeJSON(KEYS.stock, map);
  return map;
}

export function restoreStockForItems(items) {
  const map = getStockMap();
  let changed = false;
  (items || []).forEach((it) => {
    const prod = PRODUCTS.find((p) => p.id === it.productId);
    if (!prod || !prod.trackStock) return;
    const current = Math.max(0, Number(map[it.productId] ?? prod.defaultStock ?? 0));
    map[it.productId] = current + Math.max(0, Number(it.qty || 1));
    changed = true;
  });
  if (changed) writeJSON(KEYS.stock, map);
  return map;
}

export function getCartQtyForProduct(productId) {
  return getCart()
    .filter((i) => i.productId === productId)
    .reduce((acc, i) => acc + Number(i.qty || 1), 0);
}

// ---------- Días bloqueados / festivos ----------
export function getBlockedDateEntry(ymd, settings = getSettings()) {
  const list = Array.isArray(settings.blockedDates) ? settings.blockedDates : [];
  return list.find((b) => (typeof b === 'string' ? b === ymd : b.date === ymd)) || null;
}

export function isDateBlocked(ymd, settings = getSettings()) {
  return Boolean(getBlockedDateEntry(ymd, settings));
}

export function toggleBlockedDate(ymd, reason = 'Día cerrado / Feriado') {
  const settings = getSettings();
  const list = (settings.blockedDates || []).map((b) =>
    typeof b === 'string' ? { date: b, reason: 'Día cerrado / Feriado' } : b
  );
  const idx = list.findIndex((b) => b.date === ymd);
  let blockedNow = false;
  if (idx >= 0) {
    list.splice(idx, 1);
    blockedNow = false;
  } else {
    list.push({ date: ymd, reason: (reason || 'Día cerrado / Feriado').trim() });
    blockedNow = true;
  }
  saveSettings({ blockedDates: list });
  return blockedNow;
}

export function getNextOpenDate(settings = getSettings()) {
  const openDays = Array.isArray(settings.openDays) && settings.openDays.length ? settings.openDays : [5, 6, 0];
  const base = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const ymd = formatYMD(d);
    if (openDays.includes(d.getDay()) && !isDateBlocked(ymd, settings)) {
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

// ---------- Carrito ----------
export function getCart() {
  return readJSON(KEYS.cart, []);
}

export function saveCart(items) {
  writeJSON(KEYS.cart, items);
  return items;
}

function sameCartSignature(a, b) {
  return (
    a.productId === b.productId &&
    (a.sizeLabel || '') === (b.sizeLabel || '') &&
    (a.flavor || '') === (b.flavor || '') &&
    (a.filling || '') === (b.filling || '') &&
    (a.cakeColor || '') === (b.cakeColor || '') &&
    (a.forWhom || '') === (b.forWhom || '') &&
    (a.dedication || '') === (b.dedication || '') &&
    (a.notes || '') === (b.notes || '') &&
    (a.extra || '') === (b.extra || '') &&
    (a.referencePhoto || '') === (b.referencePhoto || '') &&
    JSON.stringify(a.mix || null) === JSON.stringify(b.mix || null)
  );
}

export function addToCart(item) {
  const cart = getCart();
  const stock = getProductStock(item.productId);
  const existingQty = cart
    .filter((i) => i.productId === item.productId)
    .reduce((acc, i) => acc + Number(i.qty || 1), 0);
  const addQty = Math.max(1, Number(item.qty || 1));
  const allowedAdd = stock === null ? addQty : Math.max(0, stock - existingQty);
  if (allowedAdd <= 0) return cart;

  const finalAdd = Math.min(addQty, allowedAdd);
  const matchIdx = cart.findIndex((i) => sameCartSignature(i, item));
  if (matchIdx >= 0) {
    cart[matchIdx].qty = Number(cart[matchIdx].qty || 1) + finalAdd;
  } else {
    cart.push({
      ...item,
      qty: finalAdd,
      cartId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    });
  }
  return saveCart(cart);
}

export function updateCartQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return cart;
  const item = cart[index];
  const nextQty = Math.max(0, Number(item.qty || 1) + delta);
  if (delta > 0) {
    const stock = getProductStock(item.productId);
    if (stock !== null) {
      const totalInCart = cart.reduce((acc, i) => acc + (i.productId === item.productId ? Number(i.qty || 1) : 0), 0);
      if (totalInCart + delta > stock) {
        return cart;
      }
    }
  }
  cart[index].qty = nextQty;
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

export function getCartOrderMeta(cart = getCart()) {
  const hasCake = cart.some((it) => {
    const p = PRODUCTS.find((x) => x.id === it.productId);
    return p?.category === 'pasteles' || p?.isEvent;
  });
  const hasDessert = cart.some((it) => {
    const p = PRODUCTS.find((x) => x.id === it.productId);
    return p && (p.category === 'cuchareables' || p.category === 'postres' || p.category === 'temporada');
  });
  const firstForWhom = cart.find((it) => it.forWhom && it.forWhom.trim())?.forWhom?.trim() || '';
  return { hasCake, hasDessert, isMixed: hasCake && hasDessert, requiresDeposit: false, firstForWhom };
}

export function getCartTotals(settings = getSettings()) {
  const cart = getCart();
  const itemCount = cart.reduce((acc, it) => acc + Number(it.qty || 1), 0);
  const subtotal = cart.reduce((acc, it) => acc + Number(it.unitPrice || 0) * Number(it.qty || 1), 0);
  const deliveryFee = itemCount > 0 ? Number(settings.deliveryFee ?? 2.00) : 0;
  const total = subtotal + deliveryFee;
  return {
    itemCount,
    subtotal,
    deliveryFee,
    total,
    depositRequired: total,
    balanceLater: 0,
    requiresDeposit: false
  };
}

export function formatMixSummary(mix) {
  if (!Array.isArray(mix) || !mix.length) return '';
  return mix.filter((m) => Number(m.qty) > 0).map((m) => `${m.qty} ${m.label}`).join(', ');
}

// ---------- Clientes (base por cédula para futuras cuentas, fidelidad y Top 10) ----------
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

export function findCustomerByIdentifier(query) {
  const digits = String(query || '').replace(/\D/g, '');
  if (digits.length < 6) return null;
  const all = getCustomers();
  if (all[digits]) return all[digits];
  return Object.values(all).find((c) => {
    const ced = normalizeCedula(c?.cedula);
    const tel = normalizePhone(c?.whatsapp);
    if (ced && ced === digits) return true;
    if (tel && (tel === digits || (tel.length >= 8 && digits.length >= 8 && tel.slice(-8) === digits.slice(-8)))) return true;
    return false;
  }) || null;
}

export function getDirectorySummary() {
  const orders = getOrders();
  const celebrations = getCelebrations();
  const settings = getSettings();
  const goal = Math.max(1, Number(settings.loyaltyGoal || 15));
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
        loyaltyStamps: 0,
        loyaltyGoal: goal,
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
      row.loyaltyStamps = row.orderCount % goal === 0 && row.orderCount > 0 ? goal : row.orderCount % goal;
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

  return Array.from(map.values()).sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
}

export function getCustomerLoyalty(query, settings = getSettings()) {
  const goal = Math.max(1, Number(settings.loyaltyGoal || 15));
  const orders = findOrdersByIdentifier(query).filter((o) => o.status !== 'cancelled');
  const count = orders.length;
  const completedRewards = Math.floor(count / goal);
  const currentProgress = count % goal;
  const rewardReady = count > 0 && currentProgress === 0;
  const stamps = rewardReady ? goal : currentProgress;
  return {
    count,
    goal,
    stamps,
    remaining: rewardReady ? 0 : goal - currentProgress,
    completedRewards,
    rewardReady
  };
}

export function getTopClientsOfYear(limit = 10) {
  const year = String(new Date().getFullYear());
  const orders = getOrders().filter((o) => {
    if (o.status === 'cancelled') return false;
    const d = o.deliveryDate || o.createdAt || '';
    return d.startsWith(year);
  });
  const map = new Map();
  orders.forEach((o) => {
    const key = normalizeCedula(o.customer?.cedula) || normalizePhone(o.customer?.whatsapp) || o.customer?.name;
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: o.customer?.name || 'Cliente Mishu-K',
        whatsapp: o.customer?.whatsapp || '',
        cedula: o.customer?.cedula || '',
        orderCount: 0,
        totalSpent: 0
      });
    }
    const row = map.get(key);
    row.orderCount += 1;
    row.totalSpent += Number(o.total || 0);
  });
  return Array.from(map.values())
    .sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent)
    .slice(0, limit);
}

// ---------- Pedidos CRUD ----------
export function getOrders() {
  const list = readJSON(KEYS.orders, []);
  return Array.isArray(list) ? list : [];
}

export function getTomorrowOrders() {
  const tomorrow = addDaysYMD(todayYMD(), 1);
  return getOrders()
    .filter((o) => o.deliveryDate === tomorrow && o.status !== 'cancelled')
    .sort((a, b) => (a.exactTime || a.timeSlot || '').localeCompare(b.exactTime || b.timeSlot || ''));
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
  const ok = writeJSON(KEYS.orders, orders);
  if (!ok) {
    // Fallback sin imágenes embebidas si localStorage está lleno
    const light = { ...record, referencePhoto: '', paymentReceipt1: '', paymentReceipt2: '' };
    if (existingIdx >= 0) orders[existingIdx] = light;
    else orders[0] = light;
    writeJSON(KEYS.orders, orders);
  }
  upsertCustomerFromOrder(record);
  return record;
}

export function updateOrder(id, patch) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx < 0) return null;
  orders[idx] = { ...orders[idx], ...patch };
  const ok = writeJSON(KEYS.orders, orders);
  if (!ok) return null;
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
  const revs = getReviews().filter((r) => !r.isDemo);
  writeJSON(KEYS.reviews, revs);
  return { orders, celebrations: cels, reviews: revs };
}

export function getDateLoad(ymd, settings = getSettings()) {
  const orders = getOrders();
  const count = orders.filter((o) => o.deliveryDate === ymd && o.status !== 'cancelled').length;
  const capacity = Math.max(1, Number(settings.dailyCapacity || 8));
  const remaining = Math.max(0, capacity - count);
  const day = parseLocalDate(ymd).getDay();
  const isRegularDay = (settings.openDays || [5, 6, 0]).includes(day);
  const blockedEntry = getBlockedDateEntry(ymd, settings);
  const blocked = Boolean(blockedEntry);
  return {
    count,
    capacity,
    remaining,
    isFull: count >= capacity,
    isRegularDay,
    isBlocked: blocked,
    blockedReason: blockedEntry ? (typeof blockedEntry === 'string' ? 'Cerrado' : blockedEntry.reason) : ''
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
      if (digits.length >= 6 && (ced.includes(digits) || tel.includes(digits) || (tel.length >= 8 && digits.endsWith(tel.slice(-8))))) return true;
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
  if (idx >= 0) list[idx] = record;
  else list.unshift(record);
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

// ---------- Reseñas Moderadas ----------
export function getReviews() {
  const list = readJSON(KEYS.reviews, []);
  return Array.isArray(list) ? list : [];
}

export function getApprovedReviews() {
  return getReviews().filter((r) => r.status === 'approved');
}

export function getPendingReviews() {
  return getReviews().filter((r) => r.status === 'pending');
}

export function submitReview({ customerName, rating = 5, comment, productTag = '' }) {
  const list = getReviews();
  const rec = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    customerName: String(customerName || '').trim() || 'Cliente Mishu-K',
    rating: Math.min(5, Math.max(1, Number(rating || 5))),
    productTag: String(productTag || '').trim(),
    comment: String(comment || '').trim(),
    status: 'pending', // Privada hasta que Mishito la apruebe
    createdAt: new Date().toISOString()
  };
  list.unshift(rec);
  writeJSON(KEYS.reviews, list);
  return rec;
}

export function updateReviewStatus(id, status) {
  const list = getReviews();
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], status };
  writeJSON(KEYS.reviews, list);
  return list[idx];
}

export function deleteReview(id) {
  const list = getReviews().filter((r) => r.id !== id);
  writeJSON(KEYS.reviews, list);
  return list;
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
  // NO incluir DataURLs base64 en la URL para mantener el link corto
  const hasRefPhoto = Boolean(order.referencePhoto || (order.items || []).some((i) => i.referencePhoto));
  const compact = {
    v: 2,
    t: 'order',
    code: order.code,
    d: order.deliveryDate,
    ts: order.timeSlot,
    et: order.exactTime || '',
    sd: Boolean(order.isSpecialDay),
    ad: order.address || '',
    sc: order.sector || '',
    rf: order.reference || '',
    fw: order.forWhom || '',
    dn: order.depositorName || '',
    da: Number(order.depositAmount || 0),
    bd: Number(order.balanceDue || 0),
    hr: hasRefPhoto ? 1 : 0,
    hc: order.paymentReceipt1 ? 1 : 0,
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
      cc: i.cakeColor || '',
      fw: i.forWhom || '',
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
      paymentStatus: data.da > 0 && data.bd > 0 ? 'deposit' : 'unpaid',
      deliveryDate: data.d || todayYMD(),
      timeSlot: data.ts || '14:00 - 15:00',
      exactTime: data.et || '',
      isSpecialDay: Boolean(data.sd),
      deliveryMode: 'delivery',
      address: data.ad || '',
      sector: data.sc || '',
      reference: data.rf || '',
      forWhom: data.fw || '',
      depositorName: data.dn || '',
      depositAmount: Number(data.da || 0),
      balanceDue: Number(data.bd || 0),
      hasRefPhotoFlag: Boolean(data.hr),
      hasReceipt1Flag: Boolean(data.hc),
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
        cakeColor: i.cc || '',
        forWhom: i.fw || '',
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
    v: 2,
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
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    orders: getOrders(),
    celebrations: getCelebrations(),
    customers: getCustomers(),
    stock: getStockMap(),
    reviews: getReviews(),
    productionChecks: getProductionChecks()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `mishuk-respaldo-${todayYMD()}.json`);
}

export function importBackupJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (Array.isArray(parsed.orders)) writeJSON(KEYS.orders, parsed.orders);
  if (Array.isArray(parsed.celebrations)) writeJSON(KEYS.celebrations, parsed.celebrations);
  if (parsed.customers && typeof parsed.customers === 'object') writeJSON(KEYS.customers, parsed.customers);
  if (parsed.stock && typeof parsed.stock === 'object') writeJSON(KEYS.stock, { ...DEFAULT_STOCK, ...parsed.stock });
  if (Array.isArray(parsed.reviews)) writeJSON(KEYS.reviews, parsed.reviews);
  if (parsed.productionChecks && typeof parsed.productionChecks === 'object') writeJSON(KEYS.productionChecks, parsed.productionChecks);
  if (parsed.settings && typeof parsed.settings === 'object') writeJSON(KEYS.settings, { ...DEFAULT_SETTINGS, ...parsed.settings });
  return {
    ordersCount: getOrders().length,
    celebrationsCount: getCelebrations().length
  };
}

export function exportOrdersCSV() {
  const headers = ['Código', 'Estado', 'Pago', 'Fecha Entrega', 'Horario', 'Cédula', 'Cliente', 'WhatsApp', 'Correo', 'Para quién', 'Depositante', 'Saldo', 'Dirección', 'Productos', 'Total'];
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
      o.forWhom || '',
      o.depositorName || '',
      Number(o.balanceDue || 0).toFixed(2),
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
