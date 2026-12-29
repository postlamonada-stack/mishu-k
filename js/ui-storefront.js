// Storefront v2 de Mishu-K: menú real, stock en vivo, alérgenos, pasteles con foto y reseñas moderadas
import {
  CATEGORIES,
  PRODUCTS,
  HERO_SLIDES,
  QUICK_DEDICATIONS
} from './data.js';
import {
  getSettings,
  getEffectiveProduct,
  getProductStock,
  getCartQtyForProduct,
  getNextOpenDate,
  formatHumanDate,
  formatCurrency,
  addToCart,
  compressImageFile,
  getApprovedReviews,
  submitReview
} from './store.js';
import { buildWhatsAppQuoteUrl } from './notifications.js';

let state = {
  heroIndex: 0,
  heroTimer: null,
  category: 'all',
  quickFilter: 'all',
  search: ''
};

export function renderStorefront(container, callbacks) {
  const settings = getSettings();
  const nextDate = getNextOpenDate(settings);
  const popularProducts = PRODUCTS
    .filter((p) => p.popular && !p.comingSoon)
    .slice(0, 4)
    .map((p) => getEffectiveProduct(p, settings));
  const filtered = getFilteredProducts(settings);
  const approvedReviews = getApprovedReviews();

  container.innerHTML = `
    <div class="container">
      <!-- Hero Carousel -->
      <section class="hero-carousel" aria-label="Destacados Mishu-K">
        <div class="hero-slides">
          ${HERO_SLIDES.map((s, idx) => `
            <article class="hero-slide ${idx === state.heroIndex ? 'is-active' : ''}" data-slide="${idx}">
              <img class="hero-bg" src="${s.image}" alt="${s.title}">
              <div class="hero-scrim"></div>
              <div class="hero-content">
                <div class="hero-pill">💙 ${s.pill}</div>
                <h1>${s.title}</h1>
                <p>${s.subtitle}</p>
                <div class="hero-cta-row">
                  <button class="btn btn-primary" data-hero-action="${s.primaryAction}">${s.primaryLabel}</button>
                  <button class="btn btn-secondary" data-hero-action="${s.secondaryAction}">${s.secondaryLabel}</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
        <button class="hero-arrow hero-arrow--prev" id="heroPrev" aria-label="Slide anterior">‹</button>
        <button class="hero-arrow hero-arrow--next" id="heroNext" aria-label="Siguiente slide">›</button>
        <div class="hero-dots" role="tablist" aria-label="Slides principales">
          ${HERO_SLIDES.map((_, idx) => `
            <button
              class="hero-dot ${idx === state.heroIndex ? 'is-active' : ''}"
              data-hero-dot="${idx}"
              role="tab"
              aria-selected="${idx === state.heroIndex}"
              aria-label="Ir a la diapositiva ${idx + 1}"
            ></button>
          `).join('')}
        </div>
      </section>

      <!-- Barra informativa NO BLOQUEANTE con horarios reales -->
      <section class="schedule-strip" aria-label="Información de entregas">
        <div class="schedule-items">
          <div class="schedule-item">
            <span class="dot-live"></span>
            <span><strong>100% Tienda Online</strong> · El Coca</span>
          </div>
          <div class="schedule-item">
            <span>🎂</span>
            <span>Pasteles: <strong>8:00 am – 3:00 pm</strong></span>
          </div>
          <div class="schedule-item">
            <span>🥄</span>
            <span>Cuchareables: <strong>1:00 pm – 4:30 pm</strong></span>
          </div>
          <div class="schedule-item">
            <span>📅</span>
            <span>Próximo día regular: <strong>${formatHumanDate(nextDate)}</strong></span>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" id="stripAgendaBtn">Agendar fecha →</button>
      </section>

      <!-- Categorías visuales -->
      <section aria-label="Categorías">
        <div class="section-head">
          <div>
            <h2>¿Qué te provoca hoy?</h2>
            <p>Explora libremente, revisa stock en vivo e ingredientes/alérgenos de cada postre</p>
          </div>
        </div>
        <div class="category-strip">
          ${CATEGORIES.map((c) => `
            <button class="cat-card ${state.category === c.id ? 'is-active' : ''}" data-cat="${c.id}">
              <div class="cat-thumb">
                <img src="${c.image}" alt="${c.name}">
              </div>
              <span>${c.shortName}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <!-- Los más pedidos -->
      <section aria-label="Los más pedidos">
        <div class="section-head">
          <div>
            <h2>💙 Los más pedidos en Mishu-K</h2>
            <p>Nuestros favoritos preparados frescos bajo pedido</p>
          </div>
        </div>
        <div class="products-grid">
          ${popularProducts.map((p) => renderProductCard(p)).join('')}
        </div>
      </section>

      <!-- Catálogo completo con búsqueda y filtros -->
      <section id="catalogo" aria-label="Menú completo">
        <div class="section-head">
          <div>
            <h2>Nuestro Menú</h2>
            <p>Toca cualquier dulce para elegir tamaño, sabores, foto de referencia y dedicatoria</p>
          </div>
          <span class="status-pill" style="background: var(--celeste-100); color: var(--brand-700);">
            ${filtered.length} ${filtered.length === 1 ? 'opción' : 'opciones'}
          </span>
        </div>

        <div class="menu-toolbar">
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input
              type="search"
              id="menuSearch"
              placeholder="Buscar pastel, pistacho, manaba, tarta vasca..."
              value="${escapeAttr(state.search)}"
              aria-label="Buscar en el menú"
            >
          </div>
          <div class="chip-row">
            <button class="filter-chip ${state.quickFilter === 'all' ? 'is-active' : ''}" data-qfilter="all">Todos</button>
            <button class="filter-chip ${state.quickFilter === 'cake' ? 'is-active' : ''}" data-qfilter="cake">Pasteles</button>
            <button class="filter-chip ${state.quickFilter === 'cuchareable' ? 'is-active' : ''}" data-qfilter="cuchareable">Cuchareables</button>
            <button class="filter-chip ${state.quickFilter === 'temporada' ? 'is-active' : ''}" data-qfilter="temporada">Temporada</button>
            <button class="filter-chip ${state.quickFilter === 'instock' ? 'is-active' : ''}" data-qfilter="instock">Disponibles hoy</button>
            <button class="filter-chip ${state.quickFilter === 'fit' ? 'is-active' : ''}" data-qfilter="fit">Próximamente Fit</button>
          </div>
        </div>

        ${filtered.length ? `
          <div class="products-grid products-grid--catalog">
            ${filtered.map((p) => renderProductCard(p)).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="emoji">🍰</div>
            <h4>No encontramos productos con ese filtro</h4>
            <p>Prueba otra palabra o limpia la búsqueda para ver todo el menú.</p>
            <button class="btn btn-secondary btn-sm" id="clearFiltersBtn">Ver todo el menú</button>
          </div>
        `}
      </section>

      <!-- Reseñas Verificadas (moderadas por Mishito) -->
      <section class="reviews-section" aria-label="Reseñas de clientes">
        <div class="section-head">
          <div>
            <h2>⭐ Reseñas de clientes felices</h2>
            <p>Comentarios reales revisados y aprobados por Mishu-K</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="writeReviewBtn">✍️ Escribir mi reseña</button>
        </div>

        ${approvedReviews.length ? `
          <div class="reviews-grid">
            ${approvedReviews.map((r) => `
              <article class="review-card">
                <div class="review-stars" aria-label="${r.rating} de 5 estrellas">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
                <p class="review-comment">“${escapeHtml(r.comment)}”</p>
                <div class="review-author">
                  <strong>${escapeHtml(r.customerName)}</strong>
                  <span>${escapeHtml(r.productTag || 'Cliente Mishu-K')}</span>
                </div>
              </article>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state" style="padding:20px;">
            <p style="margin:0;">¡Sé el primero en contarnos qué te pareció tu pedido en Mishu-K! 💙</p>
          </div>
        `}
      </section>

      <!-- Promo de Fechas Especiales & Fidelidad -->
      <section class="celebration-promo" aria-label="Recordatorios y fidelidad">
        <div>
          <h3>🎂 Fidelidad Mishu-K y Fechas Especiales</h3>
          <p>Acumula <strong>15 pedidos</strong> para ganar 1 cuchareable o postre pequeño gratis (según disponibilidad). Además, guarda cumpleaños o aniversarios y te avisamos con tiempo.</p>
        </div>
        <button class="btn btn-primary" id="promoCelebrationBtn">Ver mi tarjeta y fechas ✨</button>
      </section>
    </div>
  `;

  // Hero listeners
  const setSlide = (idx) => {
    state.heroIndex = (idx + HERO_SLIDES.length) % HERO_SLIDES.length;
    container.querySelectorAll('.hero-slide').forEach((el, i) => {
      el.classList.toggle('is-active', i === state.heroIndex);
    });
    container.querySelectorAll('.hero-dot').forEach((el, i) => {
      el.classList.toggle('is-active', i === state.heroIndex);
      el.setAttribute('aria-selected', String(i === state.heroIndex));
    });
  };

  container.querySelector('#heroPrev')?.addEventListener('click', () => setSlide(state.heroIndex - 1));
  container.querySelector('#heroNext')?.addEventListener('click', () => setSlide(state.heroIndex + 1));
  container.querySelectorAll('[data-hero-dot]').forEach((btn) => {
    btn.addEventListener('click', () => setSlide(Number(btn.dataset.heroDot)));
  });

  if (state.heroTimer) clearInterval(state.heroTimer);
  state.heroTimer = setInterval(() => {
    if (!document.body.contains(container.querySelector('.hero-carousel'))) return;
    setSlide(state.heroIndex + 1);
  }, 6500);

  container.querySelectorAll('[data-hero-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.heroAction;
      if (action === 'scroll-menu') {
        container.querySelector('#catalogo')?.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'open-coquette') {
        openProductModal('pastel-coquette', callbacks);
      } else if (action === 'filter-temporada') {
        state.category = 'temporada';
        state.quickFilter = 'all';
        renderStorefront(container, callbacks);
        container.querySelector('#catalogo')?.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'go-lookup') {
        callbacks.navigate('lookup');
      }
    });
  });

  container.querySelector('#stripAgendaBtn')?.addEventListener('click', () => callbacks.openCartOrCheckout());
  container.querySelector('#promoCelebrationBtn')?.addEventListener('click', () => callbacks.navigate('lookup'));
  container.querySelector('#writeReviewBtn')?.addEventListener('click', () => openWriteReviewModal(callbacks));

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderStorefront(container, callbacks);
      container.querySelector('#catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  container.querySelectorAll('[data-qfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quickFilter = btn.dataset.qfilter;
      if (state.quickFilter !== 'instock') {
        state.category = 'all';
      }
      renderStorefront(container, callbacks);
    });
  });

  const searchInput = container.querySelector('#menuSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      const cursorPos = e.target.selectionStart;
      renderStorefront(container, callbacks);
      const nextInput = container.querySelector('#menuSearch');
      if (nextInput) {
        nextInput.focus();
        try { nextInput.setSelectionRange(cursorPos, cursorPos); } catch {}
      }
    });
  }

  container.querySelector('#clearFiltersBtn')?.addEventListener('click', () => {
    state.category = 'all';
    state.quickFilter = 'all';
    state.search = '';
    renderStorefront(container, callbacks);
  });

  container.querySelectorAll('[data-product-id]').forEach((card) => {
    card.addEventListener('click', () => {
      openProductModal(card.dataset.productId, callbacks);
    });
  });
}

function getFilteredProducts(settings) {
  const q = state.search.trim().toLowerCase();
  return PRODUCTS
    .map((p) => getEffectiveProduct(p, settings))
    .filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.quickFilter === 'cake' && p.category !== 'pasteles') return false;
      if (state.quickFilter === 'cuchareable' && p.category !== 'cuchareables') return false;
      if (state.quickFilter === 'temporada' && p.category !== 'temporada') return false;
      if (state.quickFilter === 'fit' && !p.comingSoon) return false;
      if (state.quickFilter === 'instock') {
        if (p.comingSoon) return false;
        if (p.trackStock && (getProductStock(p.id) ?? 0) <= 0) return false;
      }
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.description} ${p.category} ${(p.allergens || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
}

function renderStockBadge(product) {
  if (product.comingSoon) {
    return '<span class="stock-pill stock-pill--low">✨ Próximamente</span>';
  }
  if (!product.trackStock) return '';
  const stock = getProductStock(product.id) ?? 0;
  if (stock <= 0) {
    return '<span class="stock-pill stock-pill--out">Agotado por hoy</span>';
  }
  if (stock <= 3) {
    return `<span class="stock-pill stock-pill--low">🔥 ¡Solo quedan ${stock}!</span>`;
  }
  return `<span class="stock-pill stock-pill--ok">✨ ${stock} disponibles</span>`;
}

function renderProductCard(p) {
  const stock = p.trackStock ? (getProductStock(p.id) ?? 0) : null;
  const isSoldOut = p.trackStock && stock <= 0;
  const hasNutWarning = Boolean(p.allergenWarning);

  return `
    <article
      class="product-card ${isSoldOut ? 'is-sold-out' : ''} ${p.comingSoon ? 'is-coming-soon' : ''}"
      data-product-id="${p.id}"
      role="button"
      tabindex="0"
      aria-label="${p.comingSoon ? 'Ver detalles de' : 'Personalizar'} ${p.name}"
    >
      <div class="product-media">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.subtitle}</p>
        <div class="product-card-meta-row">
          ${renderStockBadge(p)}
          ${hasNutWarning ? '<span class="allergen-chip allergen-chip--danger">⚠️ Maní / Pistacho</span>' : ''}
          ${!hasNutWarning && p.allergens?.some((a) => a.includes('Lácteos')) ? '<span class="allergen-chip">🥛 Lácteos</span>' : ''}
          ${p.allergens?.some((a) => a.includes('Rompope')) ? '<span class="allergen-chip">🥃 Rompope</span>' : ''}
        </div>
        <div class="product-footer">
          <span class="price-tag">${p.priceLabel}</span>
          <span class="add-pill">${p.comingSoon ? 'Ver más' : isSoldOut ? 'Agotado' : '+ Elegir'}</span>
        </div>
      </div>
    </article>
  `;
}

// ---------- Split-View Product Customization Modal v2 ----------
export function openProductModal(productId, callbacks) {
  const settings = getSettings();
  const baseProduct = PRODUCTS.find((p) => p.id === productId);
  if (!baseProduct) return;
  const product = getEffectiveProduct(baseProduct, settings);
  const root = document.getElementById('modalRoot');

  // Vista especial para Próximamente Fit
  if (product.comingSoon) {
    const waUrl = buildWhatsAppQuoteUrl(`Lanzamiento ${product.name}`, settings);
    root.innerHTML = `
      <div class="modal-backdrop" id="prodModalBackdrop">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="${escapeAttr(product.name)}">
          <div class="modal-header">
            <h3>💪 Próximamente en Mishu-K</h3>
            <button class="modal-close" id="closeProdModal" aria-label="Cerrar">×</button>
          </div>
          <div class="modal-body" style="display:flex; flex-direction:column; gap:14px;">
            <img src="${product.image}" alt="${escapeAttr(product.name)}" style="width:100%; height:210px; object-fit:cover; border-radius:14px;">
            <div>
              <h2 style="margin:0 0 6px; font-family:var(--font-display);">${escapeHtml(product.name)}</h2>
              <p style="margin:0; color:var(--muted); font-size:0.92rem;">${escapeHtml(product.description)}</p>
            </div>
            ${product.allergens?.length ? `
              <div class="allergen-info-box">
                <strong>Información de alérgenos / ingredientes:</strong>
                <div class="allergen-list">
                  ${product.allergens.map((a) => `<span class="allergen-chip">${escapeHtml(a)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            <a class="btn btn-whatsapp btn-block" href="${waUrl}" target="_blank" rel="noopener">
              📲 Avísame por WhatsApp cuando salga
            </a>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#closeProdModal')?.addEventListener('click', close);
    root.querySelector('#prodModalBackdrop')?.addEventListener('click', (e) => { if (e.target.id === 'prodModalBackdrop') close(); });
    return;
  }

  const totalStock = product.trackStock ? (getProductStock(product.id) ?? 0) : null;
  const alreadyInCart = product.trackStock ? getCartQtyForProduct(product.id) : 0;
  const maxAddable = product.trackStock ? Math.max(0, totalStock - alreadyInCart) : 99;
  const isCake = product.category === 'pasteles';

  let selectedSizeIdx = 0;
  let flavor = product.flavors ? product.flavors[0] : '';
  let filling = product.fillings ? product.fillings[0] : '';
  let extra = product.extraOptions ? product.extraOptions[0] : '';
  let cakeColor = '';
  let forWhom = '';
  let referencePhoto = '';
  let dedication = '';
  let notes = '';
  let qty = maxAddable > 0 ? 1 : 0;
  const mixCounts = {};
  if (product.isBox && product.mixItems) {
    product.mixItems.forEach((m) => { mixCounts[m.id] = 0; });
  }

  const getRequiredTotal = () => product.sizes?.[selectedSizeIdx]?.requiredTotal || 0;
  const getCurrentMixTotal = () => Object.values(mixCounts).reduce((a, b) => a + b, 0);

  const render = () => {
    const currentSize = product.sizes?.[selectedSizeIdx] || { label: '', price: product.price };
    const isFixedMini = Boolean(currentSize.fixedRecipe);
    if (isFixedMini) {
      flavor = currentSize.fixedFlavor || 'Vainilla';
      filling = currentSize.fixedFilling || 'Manjar (fijo)';
    }

    const reqTotal = getRequiredTotal();
    const curTotal = getCurrentMixTotal();
    const boxIncomplete = product.isBox && curTotal !== reqTotal;
    const outOfStock = product.trackStock && maxAddable <= 0;
    const lineTotal = Number(currentSize.price) * Math.max(1, qty);
    const waQuoteUrl = buildWhatsAppQuoteUrl(
      isCake ? `${product.name} (+15 porciones, otro bizcocho o diseño elaborado)` : `Disponibilidad de ${product.name}`,
      settings
    );

    root.innerHTML = `
      <div class="modal-backdrop" id="prodModalBackdrop">
        <div class="modal-panel modal-panel--wide" role="dialog" aria-modal="true" aria-label="${escapeAttr(product.name)}">
          <div class="modal-header">
            <h3>✨ ${isCake ? 'Personaliza tu pastel' : 'Personaliza tu pedido'}</h3>
            <button class="modal-close" id="closeProdModal" aria-label="Cerrar">×</button>
          </div>

          <div class="product-modal-split">
            <div class="pm-visual">
              <div class="pm-photo">
                <img src="${product.image}" alt="${escapeAttr(product.name)}">
              </div>
              <div class="pm-info">
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                  ${renderStockBadge(product)}
                  ${product.isClosedPackage ? '<span class="allergen-chip">🎁 Paquete cerrado</span>' : ''}
                </div>
                <h2>${escapeHtml(product.name)}</h2>
                <p>${escapeHtml(product.description)}</p>

                ${product.allergenWarning ? `
                  <div class="allergen-danger-box">${escapeHtml(product.allergenWarning)}</div>
                ` : ''}

                ${product.allergens?.length ? `
                  <div class="allergen-info-box" style="margin-top:8px;">
                    <strong>Alérgenos / ingredientes clave:</strong>
                    <div class="allergen-list">
                      ${product.allergens.map((a) => `<span class="allergen-chip ${a.includes('Maní') || a.includes('Pistacho') ? 'allergen-chip--danger' : ''}">${escapeHtml(a)}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}

                <span class="pm-lead-note" style="display:inline-block; margin-top:10px;">💡 ${escapeHtml(product.leadNote)}</span>
              </div>
            </div>

            <div class="pm-options">
              ${outOfStock ? `
                <div class="allergen-danger-box" style="margin-top:0;">
                  ${totalStock <= 0
                    ? '😔 ¡Agotado por hoy! Escríbenos por WhatsApp para avisarte cuando vuelva a salir stock.'
                    : `Ya agregaste las últimas ${alreadyInCart} unidades disponibles a tu carrito.`}
                </div>
                <a class="btn btn-whatsapp btn-sm" href="${waQuoteUrl}" target="_blank" rel="noopener">
                  📲 Consultar reposición por WhatsApp
                </a>
              ` : ''}

              <!-- Tamaños -->
              ${product.sizes?.length ? `
                <div class="field-group">
                  <div class="field-label">
                    <span>1. Elige tamaño o presentación</span>
                    <span class="field-req is-done">Obligatorio</span>
                  </div>
                  <div class="size-grid">
                    ${product.sizes.map((sz, i) => `
                      <div class="size-option ${i === selectedSizeIdx ? 'is-selected' : ''}" data-size-idx="${i}" role="radio" aria-checked="${i === selectedSizeIdx}" tabindex="0">
                        <strong>${escapeHtml(sz.label)}</strong>
                        <span>${formatCurrency(sz.price)}</span>
                        ${sz.note ? `<small style="display:block;font-size:0.7rem;color:var(--muted);margin-top:2px;">${escapeHtml(sz.note)}</small>` : ''}
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Opciones exclusivas de Pasteles -->
              ${isCake ? `
                <div class="quote-whatsapp-box">
                  <span>¿Más de <strong>15 porciones</strong>, otro bizcocho o diseño muy elaborado?</span>
                  <a class="btn btn-whatsapp btn-sm" href="${waQuoteUrl}" target="_blank" rel="noopener">💬 Cotizar por WhatsApp</a>
                </div>

                ${isFixedMini ? `
                  <div class="allergen-info-box">
                    <strong>🎂 Receta fija para Mini (2 porciones · $8.00):</strong><br>
                    Bizcocho: <strong>Vainilla</strong> · Relleno: <strong>Manjar</strong> (diseño súper sencillo).
                  </div>
                ` : `
                  <div class="form-grid-2">
                    <div class="field-group">
                      <label class="field-label" for="pmFlavor">Bizcocho (otros sabores aparte)</label>
                      <select class="select" id="pmFlavor">
                        ${product.flavors.map((f) => `<option value="${escapeAttr(f)}" ${f === flavor ? 'selected' : ''}>${escapeHtml(f)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="field-group">
                      <label class="field-label" for="pmFilling">Relleno</label>
                      <select class="select" id="pmFilling">
                        ${product.fillings.map((f) => `<option value="${escapeAttr(f)}" ${f === filling ? 'selected' : ''}>${escapeHtml(f)}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                `}

                <div class="field-group">
                  <label class="field-label" for="pmForWhom">
                    <span>¿Para quién es este pastel? *</span>
                    <span class="field-req ${forWhom.trim() ? 'is-done' : ''}">Obligatorio</span>
                  </label>
                  <input
                    class="input"
                    type="text"
                    id="pmForWhom"
                    placeholder="Ej: Para mi novia, mi mamá, cumple de Mateo..."
                    value="${escapeAttr(forWhom)}"
                    required
                  >
                  <small style="color:var(--muted); font-size:0.75rem;">Lo guardamos para recordarte con cariño el próximo año antes de esta fecha. 💙</small>
                </div>

                <div class="field-group">
                  <label class="field-label" for="pmCakeColor">Color / adicionales del pastel (opcional)</label>
                  <input
                    class="input"
                    type="text"
                    id="pmCakeColor"
                    placeholder="Ej: Rojo con bordes blancos, lazos celestes, perlas..."
                    value="${escapeAttr(cakeColor)}"
                  >
                </div>

                <div class="field-group">
                  <label class="field-label">Foto de referencia del diseño (opcional)</label>
                  <label class="upload-drop" for="pmRefPhotoInput">
                    ${referencePhoto
                      ? `<img class="upload-preview-thumb" src="${referencePhoto}" alt="Referencia">`
                      : '<span style="font-size:1.6rem;">📸</span>'
                    }
                    <div class="upload-drop-info">
                      <strong>${referencePhoto ? 'Foto cargada (toca para cambiar)' : 'Subir imagen de referencia'}</strong>
                      <small>JPG o PNG · Se comprime automáticamente</small>
                    </div>
                    <input type="file" id="pmRefPhotoInput" accept="image/*" class="sr-only">
                  </label>
                </div>
              ` : ''}

              <!-- Extra option -->
              ${product.extraOptions ? `
                <div class="field-group">
                  <label class="field-label" for="pmExtra">Preferencia / sabor</label>
                  <select class="select" id="pmExtra">
                    ${product.extraOptions.map((ex) => `<option value="${escapeAttr(ex)}" ${ex === extra ? 'selected' : ''}>${escapeHtml(ex)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}

              <!-- Armador de caja (solo Mesas de Eventos) -->
              ${product.isBox && product.mixItems ? `
                <div class="field-group">
                  <div class="field-label">
                    <span>2. Arma tu combinación</span>
                    <span class="field-req ${boxIncomplete ? '' : 'is-done'}">${curTotal} / ${reqTotal} elegidos</span>
                  </div>
                  <div class="mix-progress">
                    <div class="mix-progress-bar ${boxIncomplete ? '' : 'is-complete'}" style="width: ${Math.min(100, (curTotal / Math.max(1, reqTotal)) * 100)}%"></div>
                  </div>
                  <div class="mix-list">
                    ${product.mixItems.map((m) => {
                      const c = mixCounts[m.id] || 0;
                      const step = product.isEvent ? 5 : 1;
                      return `
                        <div class="mix-row ${c > 0 ? 'has-qty' : ''}">
                          <span class="mix-row-label">${escapeHtml(m.label)}</span>
                          <div class="stepper">
                            <button type="button" data-mix-minus="${m.id}" ${c <= 0 ? 'disabled' : ''}>−</button>
                            <span>${c}</span>
                            <button type="button" data-mix-plus="${m.id}" ${curTotal + step > reqTotal ? 'disabled' : ''}>+</button>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Dedicatoria -->
              ${product.allowDedication ? `
                <div class="field-group">
                  <label class="field-label" for="pmDedication">
                    <span>Mensaje / dedicatoria personalizada</span>
                    <span style="font-size:0.75rem; color:var(--muted);">Opcional</span>
                  </label>
                  <input
                    class="input"
                    type="text"
                    id="pmDedication"
                    maxlength="80"
                    placeholder="Ej: ¡Feliz cumple Dani! 💙"
                    value="${escapeAttr(dedication)}"
                  >
                  <div class="quick-chips">
                    ${QUICK_DEDICATIONS.map((q) => `<button type="button" class="mini-chip" data-quick-ded="${escapeAttr(q)}">${escapeHtml(q)}</button>`).join('')}
                  </div>
                  <div class="gift-tag-preview" id="giftTagPreview">
                    <small>Vista previa tarjetita Mishu-K</small>
                    <p>${dedication ? escapeHtml(dedication) : '¡Gracias por tu compra, disfrútalo! 💙'}</p>
                  </div>
                </div>
              ` : ''}

              <div class="field-group">
                <label class="field-label" for="pmNotes">Notas o temática adicional (opcional)</label>
                <textarea class="textarea" id="pmNotes" placeholder="Ej: Mensaje corto arriba del pastel, sin toppings...">${escapeHtml(notes)}</textarea>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <div class="stepper">
              <button type="button" id="pmQtyMinus" ${outOfStock || qty <= 1 ? 'disabled' : ''} aria-label="Menos cantidad">−</button>
              <span id="pmQtyVal">${qty}</span>
              <button type="button" id="pmQtyPlus" ${outOfStock || qty >= maxAddable ? 'disabled' : ''} aria-label="Más cantidad">+</button>
            </div>
            <button class="btn btn-primary" id="pmAddBtn" ${outOfStock || boxIncomplete ? 'disabled' : ''}>
              ${outOfStock
                ? 'Agotado por hoy'
                : boxIncomplete
                  ? `Elige ${reqTotal - curTotal} más para continuar`
                  : `Agregar al pedido · ${formatCurrency(lineTotal)}`}
            </button>
          </div>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#closeProdModal')?.addEventListener('click', close);
    root.querySelector('#prodModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'prodModalBackdrop') close();
    });

    root.querySelectorAll('[data-size-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedSizeIdx = Number(el.dataset.sizeIdx);
        if (product.isBox && getCurrentMixTotal() > getRequiredTotal()) {
          Object.keys(mixCounts).forEach((k) => { mixCounts[k] = 0; });
        }
        render();
      });
    });

    root.querySelector('#pmFlavor')?.addEventListener('change', (e) => { flavor = e.target.value; });
    root.querySelector('#pmFilling')?.addEventListener('change', (e) => { filling = e.target.value; });
    root.querySelector('#pmExtra')?.addEventListener('change', (e) => { extra = e.target.value; });
    root.querySelector('#pmCakeColor')?.addEventListener('input', (e) => { cakeColor = e.target.value; });
    root.querySelector('#pmForWhom')?.addEventListener('input', (e) => { forWhom = e.target.value; });
    root.querySelector('#pmNotes')?.addEventListener('input', (e) => { notes = e.target.value; });

    root.querySelector('#pmRefPhotoInput')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        referencePhoto = await compressImageFile(file, 640, 0.72);
        callbacks.showToast('📸 Foto de referencia lista', 'success');
        render();
      } catch {
        callbacks.showToast('No pudimos leer esa imagen. Prueba otra foto JPG o PNG.', 'warn');
      }
    });

    root.querySelectorAll('[data-mix-minus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mixMinus;
        const step = product.isEvent ? 5 : 1;
        mixCounts[id] = Math.max(0, (mixCounts[id] || 0) - step);
        render();
      });
    });

    root.querySelectorAll('[data-mix-plus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mixPlus;
        const step = product.isEvent ? 5 : 1;
        if (getCurrentMixTotal() + step <= getRequiredTotal()) {
          mixCounts[id] = (mixCounts[id] || 0) + step;
          render();
        }
      });
    });

    const dedInput = root.querySelector('#pmDedication');
    const previewEl = root.querySelector('#giftTagPreview p');
    if (dedInput) {
      dedInput.addEventListener('input', (e) => {
        dedication = e.target.value;
        if (previewEl) previewEl.textContent = dedication || '¡Gracias por tu compra, disfrútalo! 💙';
      });
    }

    root.querySelectorAll('[data-quick-ded]').forEach((chip) => {
      chip.addEventListener('click', () => {
        dedication = chip.dataset.quickDed;
        if (dedInput) dedInput.value = dedication;
        if (previewEl) previewEl.textContent = dedication;
      });
    });

    root.querySelector('#pmQtyMinus')?.addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      render();
    });
    root.querySelector('#pmQtyPlus')?.addEventListener('click', () => {
      qty = Math.min(maxAddable, qty + 1);
      render();
    });

    root.querySelector('#pmAddBtn')?.addEventListener('click', () => {
      if (outOfStock || boxIncomplete) return;
      if (product.requiresForWhom && !forWhom.trim()) {
        callbacks.showToast('⚠️ Cuéntanos "¿Para quién es este pastel?" para poder agendar.', 'warn');
        root.querySelector('#pmForWhom')?.focus();
        return;
      }

      const mixArr = product.isBox && product.mixItems
        ? product.mixItems
            .filter((m) => (mixCounts[m.id] || 0) > 0)
            .map((m) => ({ label: m.label, qty: mixCounts[m.id] }))
        : null;

      addToCart({
        productId: product.id,
        name: product.name,
        image: product.image,
        sizeLabel: currentSize.label,
        unitPrice: Number(currentSize.price),
        qty: Math.max(1, qty),
        flavor,
        filling,
        cakeColor: cakeColor.trim(),
        forWhom: forWhom.trim(),
        referencePhoto,
        extra,
        dedication: dedication.trim(),
        notes: notes.trim(),
        mix: mixArr
      });

      close();
      callbacks.onCartUpdated();
      callbacks.showToast(`💙 Agregado: ${qty}x ${product.name}`, 'success');
    });
  };

  render();
}

// ---------- Modal para enviar reseña (queda privada hasta aprobación de Mishito) ----------
function openWriteReviewModal(callbacks) {
  let rating = 5;
  const root = document.getElementById('modalRoot');

  const render = () => {
    root.innerHTML = `
      <div class="modal-backdrop" id="revBg">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Escribir reseña">
          <div class="modal-header">
            <h3>✍️ Cuéntanos tu experiencia</h3>
            <button class="modal-close" id="revClose">×</button>
          </div>
          <form id="revForm" class="modal-body" style="display:flex; flex-direction:column; gap:12px;">
            <p style="margin:0; font-size:0.86rem; color:var(--muted);">
              Tu comentario se envía de forma privada a Mishu-K y se publicará en la página cuando ella lo apruebe. 💙
            </p>
            <div class="field-group">
              <label class="field-label">Calificación</label>
              <div class="star-picker">
                ${[1, 2, 3, 4, 5].map((n) => `
                  <button type="button" class="star-btn ${n <= rating ? 'is-active' : ''}" data-star="${n}" aria-label="${n} estrellas">★</button>
                `).join('')}
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="revName">Tu nombre *</label>
                <input class="input" type="text" id="revName" placeholder="Ej: Ana Torres" required>
              </div>
              <div class="field-group">
                <label class="field-label" for="revProd">¿Qué pediste?</label>
                <select class="select" id="revProd">
                  <option value="">Selecciona (opcional)</option>
                  ${PRODUCTS.filter((p) => !p.comingSoon).map((p) => `<option value="${escapeAttr(p.name)}">${escapeHtml(p.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="revComment">Tu comentario *</label>
              <textarea class="textarea" id="revComment" placeholder="¿Qué fue lo que más te gustó?" required></textarea>
            </div>
            <button class="btn btn-primary btn-block" type="submit">Enviar mi reseña 💙</button>
          </form>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    root.querySelector('#revClose')?.addEventListener('click', close);
    root.querySelector('#revBg')?.addEventListener('click', (e) => { if (e.target.id === 'revBg') close(); });

    root.querySelectorAll('[data-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rating = Number(btn.dataset.star);
        root.querySelectorAll('[data-star]').forEach((b) => {
          b.classList.toggle('is-active', Number(b.dataset.star) <= rating);
        });
      });
    });

    root.querySelector('#revForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const comment = root.querySelector('#revComment').value.trim();
      if (!comment) return;
      submitReview({
        customerName: root.querySelector('#revName').value.trim(),
        rating,
        productTag: root.querySelector('#revProd').value,
        comment
      });
      callbacks.onOrdersUpdated();
      callbacks.showToast('💙 ¡Gracias! Tu reseña fue enviada a revisión de Mishu-K.', 'success');
      close();
    });
  };

  render();
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}
