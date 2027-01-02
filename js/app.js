// Punto de entrada de Mishu-K PWA v3: Router con vistas dedicadas, loader gatito, fidelidad y carrito página completa
import {
  initStore,
  getSettings,
  getCartTotals,
  getOrders,
  getDueCelebrations,
  getPendingReviews,
  decodeOrderFromParam,
  decodeCelebrationFromParam,
  formatCurrency
} from './store.js';
import { checkUpcomingAlerts } from './notifications.js';
import { renderStorefront, renderCategoryPage } from './ui-storefront.js';
import { renderCartView, renderCheckout } from './ui-checkout.js';
import { renderLookup, setLookupQuery } from './ui-lookup.js';
import { renderAdmin, openMagicImportPreview } from './ui-admin.js';

let currentView = 'store';
let currentCategoryId = 'pasteles';
let deferredInstallPrompt = null;
const notifiedSet = new Set();

function init() {
  initStore();
  bindGlobalChrome();
  updateBadges();
  navigate('store');
  handleIncomingMagicLinks();
  registerServiceWorker();
  startAlertLoop();

  setTimeout(() => {
    const loader = document.getElementById('mishukLoader');
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 420);
    }
  }, 900);
}

const callbacks = {
  navigate,
  onCartUpdated: updateBadges,
  onOrdersUpdated: updateBadges,
  openCartOrCheckout: () => {
    const totals = getCartTotals(getSettings());
    if (totals.itemCount > 0) navigate('checkout');
    else navigate('cart');
  },
  showToast
};

function navigate(view, opts = {}) {
  currentView = view;
  if (view === 'category' && opts.categoryId) {
    currentCategoryId = opts.categoryId;
  }
  if (view === 'lookup' && opts.query !== undefined) {
    setLookupQuery(opts.query);
  }

  // Estado activo en header y barra móvil
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    const navTarget = btn.dataset.nav;
    const isActive =
      navTarget === view ||
      (navTarget === 'store' && view === 'category') ||
      (navTarget === 'cart' && view === 'checkout');
    btn.classList.toggle('is-active', isActive);
  });

  const main = document.getElementById('appMain');
  if (!main) return;

  main.classList.remove('view-enter');
  if (view === 'store') renderStorefront(main, callbacks);
  else if (view === 'category') renderCategoryPage(main, currentCategoryId, callbacks);
  else if (view === 'cart') renderCartView(main, callbacks);
  else if (view === 'checkout') renderCheckout(main, callbacks);
  else if (view === 'lookup') renderLookup(main, callbacks);
  else if (view === 'admin') renderAdmin(main, callbacks);

  void main.offsetWidth;
  main.classList.add('view-enter');
  updateBadges();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function updateBadges() {
  const settings = getSettings();
  const cartTotals = getCartTotals(settings);
  const pendingOrders = getOrders().filter((o) => o.status === 'pending').length;
  const dueCelCount = getDueCelebrations().filter((c) => c._isDue).length;
  const pendingReviews = getPendingReviews().length;
  const adminBadgeCount = pendingOrders + dueCelCount + pendingReviews;

  const cartBadge = document.getElementById('headerCartBadge');
  if (cartBadge) cartBadge.textContent = String(cartTotals.itemCount);

  const mbCartBadge = document.getElementById('mbCartBadge');
  if (mbCartBadge) {
    mbCartBadge.textContent = String(cartTotals.itemCount);
    mbCartBadge.classList.toggle('hidden', cartTotals.itemCount === 0);
  }

  const adminBadge = document.getElementById('headerAdminBadge');
  if (adminBadge) {
    adminBadge.textContent = String(adminBadgeCount);
    adminBadge.classList.toggle('hidden', adminBadgeCount === 0);
  }

  const mbAdminBadge = document.getElementById('mbAdminBadge');
  if (mbAdminBadge) {
    mbAdminBadge.textContent = String(adminBadgeCount);
    mbAdminBadge.classList.toggle('hidden', adminBadgeCount === 0);
  }

  const floatPill = document.getElementById('floatingCartPill');
  if (floatPill) {
    const showPill = cartTotals.itemCount > 0 && (currentView === 'store' || currentView === 'category');
    floatPill.classList.toggle('hidden', !showPill);
    const label = document.getElementById('floatCartLabel');
    const total = document.getElementById('floatCartTotal');
    if (label) label.textContent = `Ver mi pedido · ${cartTotals.itemCount} ${cartTotals.itemCount === 1 ? 'producto' : 'productos'}`;
    if (total) total.textContent = formatCurrency(cartTotals.subtotal);
  }
}

function bindGlobalChrome() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });

  document.getElementById('headerBrandBtn')?.addEventListener('click', () => navigate('store'));
  document.getElementById('headerLoyaltyBtn')?.addEventListener('click', () => navigate('lookup'));
  document.getElementById('headerCartBtn')?.addEventListener('click', () => navigate('cart'));
  document.getElementById('floatingCartPill')?.addEventListener('click', () => navigate('cart'));

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  document.getElementById('installAppBtn')?.addEventListener('click', triggerInstall);
  document.getElementById('footerInstallBtn')?.addEventListener('click', triggerInstall);

  // Accesibilidad global: Escape cierra modales/lightboxes y Enter/Espacio activa role="button"/"radio"
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const topOverlay = document.querySelector('body > .modal-backdrop');
      if (topOverlay) {
        topOverlay.remove();
        return;
      }
      const modalRoot = document.getElementById('modalRoot');
      if (modalRoot && modalRoot.innerHTML.trim()) {
        modalRoot.innerHTML = '';
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      const active = document.activeElement;
      if (!active) return;
      const tag = active.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') return;
      const role = active.getAttribute('role');
      if (role === 'button' || role === 'radio') {
        e.preventDefault();
        active.click();
      }
    }
  });
}

async function triggerInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (choice.outcome === 'accepted') {
      showToast('💙 ¡Gracias por instalar Mishu-K!', 'success');
    }
    return;
  }

  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" id="instBg">
      <div class="modal-panel">
        <div class="modal-header">
          <h3>📲 Instalar app Mishu-K gratis</h3>
          <button class="modal-close" id="instClose">×</button>
        </div>
        <div class="modal-body" style="display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="./assets/icon-192.png" alt="Icono Mishu-K" style="width:56px; height:56px; border-radius:14px; border:1px solid var(--border);">
            <div>
              <strong>Mishu-K · Coffee & Desserts</strong>
              <p style="margin:2px 0 0; font-size:0.84rem; color:var(--muted);">Ábrela directo desde tu pantalla de inicio como una app real.</p>
            </div>
          </div>
          <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:12px; padding:12px;">
            <strong>🍏 En iPhone / iPad (Safari):</strong>
            <ol style="margin:6px 0 0; padding-left:18px; font-size:0.86rem;">
              <li>Toca el botón <strong>Compartir</strong> (cuadro con flecha hacia arriba).</li>
              <li>Selecciona <strong>"Agregar a pantalla de inicio"</strong> y pulsa <strong>Agregar</strong>.</li>
            </ol>
          </div>
          <div style="background:var(--celeste-50); border:1px solid var(--border); border-radius:12px; padding:12px;">
            <strong>🤖 En Android (Chrome):</strong>
            <ol style="margin:6px 0 0; padding-left:18px; font-size:0.86rem;">
              <li>Toca el menú <strong>⋮</strong> (arriba a la derecha).</li>
              <li>Pulsa <strong>"Instalar aplicación"</strong> o <strong>"Agregar a pantalla principal"</strong>.</li>
            </ol>
          </div>
          <button class="btn btn-primary btn-block" id="instOk">¡Entendido! 💙</button>
        </div>
      </div>
    </div>
  `;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#instClose')?.addEventListener('click', close);
  root.querySelector('#instOk')?.addEventListener('click', close);
  root.querySelector('#instBg')?.addEventListener('click', (e) => { if (e.target.id === 'instBg') close(); });
}

function handleIncomingMagicLinks() {
  const params = new URLSearchParams(window.location.search);
  const impOrder = params.get('import');
  const impCel = params.get('import_cel');

  if (impOrder) {
    const order = decodeOrderFromParam(impOrder);
    if (order) {
      openMagicImportPreview('order', order, callbacks);
      history.replaceState({}, '', window.location.pathname);
      return;
    }
  }
  if (impCel) {
    const cel = decodeCelebrationFromParam(impCel);
    if (cel) {
      openMagicImportPreview('cel', cel, callbacks);
      history.replaceState({}, '', window.location.pathname);
    }
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function startAlertLoop() {
  const run = () => {
    const alerts = checkUpcomingAlerts(getOrders(), getDueCelebrations(), getSettings(), notifiedSet);
    alerts.forEach((a) => showToast(`🔔 ${a.title}: ${a.body}`, 'info'));
  };
  setTimeout(run, 4000);
  setInterval(run, 60000);
}

export function showToast(message, type = 'info') {
  const wrap = document.getElementById('toastContainer');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast is-${type}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3400);
}

document.addEventListener('DOMContentLoaded', init);
