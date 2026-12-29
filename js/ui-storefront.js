// Storefront v3 de Mishu-K: Inicio minimalista (4 secciones), páginas dedicadas por categoría y showcase de Cuchareables con fondo dinámico
import {
  HERO_BANNER,
  CATEGORIES,
  CAKE_TIERS,
  CAKE_FLAVORS,
  CAKE_FILLINGS,
  CAKE_GALLERY,
  PRODUCTS,
  QUICK_DEDICATIONS
} from './data.js';
import {
  getSettings,
  getEffectiveProduct,
  getProductStock,
  getCartQtyForProduct,
  getCartTotals,
  getNextOpenDate,
  formatHumanDate,
  formatCurrency,
  addToCart,
  compressImageFile,
  getApprovedReviews,
  submitReview
} from './store.js';
import { buildWhatsAppQuoteUrl } from './notifications.js';

let selectedFlavorIdx = 0;
let postresSubView = 'hub'; // 'hub' | 'cuchareables' | 'porcion'
let pastelesTab = 'cotizador'; // 'cotizador' | 'trabajos'
let cakeQuoteState = {
  tierId: 'p8_10',
  flavor: 'Vainilla',
  filling: 'Ganache de chocolate',
  forWhom: '',
  cakeColor: '',
  dedication: '',
  notes: '',
  referencePhoto: '',
  qty: 1
};

function resetCakeQuoteState() {
  cakeQuoteState = {
    tierId: 'p8_10',
    flavor: CAKE_FLAVORS[0] || 'Vainilla',
    filling: CAKE_FILLINGS[0] || 'Ganache de chocolate',
    forWhom: '',
    cakeColor: '',
    dedication: '',
    notes: '',
    referencePhoto: '',
    qty: 1
  };
}

// ---------- 1. PORTADA LIMPIA (SOLO 4 SECCIONES, CERO REPETICIÓN) ----------
export function renderStorefront(container, callbacks) {
  const settings = getSettings();
  const nextDate = getNextOpenDate(settings);
  const approvedReviews = getApprovedReviews();

  container.innerHTML = `
    <div class="container">
      <!-- 1. Hero Banner único y limpio -->
      <section class="hero-single" aria-label="Inicio Mishu-K">
        <img class="hero-bg" src="${HERO_BANNER.image}" alt="${escapeAttr(HERO_BANNER.title)}">
        <div class="hero-scrim"></div>
        <div class="hero-content">
          <h1>${escapeHtml(HERO_BANNER.title)}</h1>
          <p>${escapeHtml(HERO_BANNER.subtitle)}</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary" id="heroPastelesBtn">🎂 Personalizar mi pastel</button>
            <button class="btn btn-secondary" id="heroPostresBtn">Ver postres →</button>
          </div>
        </div>
      </section>

      <!-- 2. Horarios de atención (una sola vez, compacto) -->
      <section class="schedule-strip" aria-label="Horarios de atención">
        <div class="schedule-items">
          <div class="schedule-item">
            <span class="dot-live"></span>
            <span><strong>Horarios:</strong></span>
          </div>
          <div class="schedule-item">
            <span>🎂</span>
            <span>Pasteles: <strong>8:00 am – 3:00 pm</strong></span>
          </div>
          <div class="schedule-item">
            <span>🥄</span>
            <span>Postres y cuchareables: <strong>1:00 pm – 4:30 pm</strong></span>
          </div>
          <div class="schedule-item">
            <span>📅</span>
            <span>Próximo día regular: <strong>${formatHumanDate(nextDate)}</strong></span>
          </div>
        </div>
      </section>

      <!-- 3. ¿Qué te provoca hoy? — EXACTAMENTE 5 categorías (cada una abre su propia página) -->
      <section aria-label="Categorías">
        <div class="section-head">
          <div>
            <h2>¿Qué te provoca hoy?</h2>
            <p>Elige una categoría para ver detalles, sabores y disponibilidad</p>
          </div>
        </div>
        <div class="category-strip category-strip--five">
          ${CATEGORIES.map((c) => `
            <button class="cat-card" data-open-cat="${c.id}">
              <div class="cat-thumb">
                <img src="${c.image}" alt="${escapeAttr(c.name)}" loading="lazy">
              </div>
              <span class="cat-title">${escapeHtml(c.shortName)}</span>
              <small class="cat-desc">${escapeHtml(c.desc)}</small>
            </button>
          `).join('')}
        </div>
      </section>

      <!-- 4. Reseñas de clientes -->
      <section class="reviews-section" aria-label="Reseñas de clientes">
        <div class="section-head">
          <div>
            <h2>⭐ Reseñas de clientes</h2>
            <p>Experiencias reales revisadas por Mishu-K</p>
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
    </div>
  `;

  container.querySelector('#heroPastelesBtn')?.addEventListener('click', () => {
    callbacks.navigate('category', { categoryId: 'pasteles' });
  });
  container.querySelector('#heroPostresBtn')?.addEventListener('click', () => {
    callbacks.navigate('category', { categoryId: 'postres' });
  });
  container.querySelector('#writeReviewBtn')?.addEventListener('click', () => {
    openWriteReviewModal(callbacks);
  });
  container.querySelectorAll('[data-open-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.navigate('category', { categoryId: btn.dataset.openCat });
    });
  });
}

// ---------- 2. PÁGINA DEDICADA POR CATEGORÍA ----------
export function renderCategoryPage(container, categoryId, callbacks) {
  const settings = getSettings();
  const cat = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];

  if (cat.id === 'pasteles') {
    pastelesTab = 'cotizador';
    resetCakeQuoteState();
    renderPastelesPage(container, cat, settings, callbacks);
    return;
  }
  if (cat.id === 'postres') {
    postresSubView = 'hub';
    renderPostresPage(container, cat, settings, callbacks);
    return;
  }

  const items = PRODUCTS
    .filter((p) => p.category === cat.id)
    .map((p) => getEffectiveProduct(p, settings));

  container.innerHTML = `
    <div class="container">
      <div class="subpage-header">
        <button class="btn btn-ghost btn-sm" id="backHomeBtn">← Volver al inicio</button>
        <div class="subpage-title-row">
          <div>
            <h1>${cat.emoji} ${escapeHtml(cat.name)}</h1>
            <p>${escapeHtml(cat.desc)}</p>
          </div>
        </div>
      </div>

      ${items.length ? `
        <div class="products-grid products-grid--catalog">
          ${items.map((p) => renderProductCard(p)).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="emoji">${cat.emoji}</div>
          <h4>Pronto agregaremos más opciones aquí</h4>
        </div>
      `}
    </div>
  `;

  container.querySelector('#backHomeBtn')?.addEventListener('click', () => callbacks.navigate('store'));
  container.querySelectorAll('[data-product-id]').forEach((card) => {
    card.addEventListener('click', () => openProductModal(card.dataset.productId, callbacks));
  });
}

// ---------- Subpágina: PASTELES PERSONALIZADOS (2 pestañas: Cotizador todo-en-uno | Otros trabajos) ----------
function renderPastelesPage(container, cat, settings, callbacks) {
  const isQuoter = pastelesTab === 'cotizador';
  const currentTier = cakeQuoteState.tierId === 'custom_wa'
    ? null
    : (CAKE_TIERS.find((t) => t.id === cakeQuoteState.tierId) || CAKE_TIERS[1]);
  const isCustomWa = cakeQuoteState.tierId === 'custom_wa';
  const isFixedMini = Boolean(currentTier?.fixedRecipe);

  const effectiveFlavor = isFixedMini ? (currentTier.fixedFlavor || 'Vainilla') : cakeQuoteState.flavor;
  const effectiveFilling = isFixedMini ? (currentTier.fixedFilling || 'Manjar (fijo)') : cakeQuoteState.filling;

  const buildCustomWaUrl = () => {
    const liveFlavor = isFixedMini ? (currentTier.fixedFlavor || 'Vainilla') : cakeQuoteState.flavor;
    const liveFilling = isFixedMini ? (currentTier.fixedFilling || 'Manjar (fijo)') : cakeQuoteState.filling;
    const details = [
      'Pastel personalizado (+15 porciones o diseño muy elaborado)',
      `Bizcocho: ${liveFlavor}`,
      `Relleno: ${liveFilling}`,
      cakeQuoteState.forWhom.trim() ? `Para: ${cakeQuoteState.forWhom.trim()}` : '',
      cakeQuoteState.cakeColor.trim() ? `Color / temática: ${cakeQuoteState.cakeColor.trim()}` : '',
      cakeQuoteState.dedication.trim() ? `Dedicatoria: "${cakeQuoteState.dedication.trim()}"` : '',
      cakeQuoteState.notes.trim() ? `Notas: ${cakeQuoteState.notes.trim()}` : ''
    ].filter(Boolean).join(' · ');
    return buildWhatsAppQuoteUrl(details, settings);
  };

  const renderSummaryInner = () => {
    const cartCount = getCartTotals(settings).itemCount;
    const unitPrice = currentTier ? Number(currentTier.price || 0) : 0;
    const lineTotal = unitPrice * Math.max(1, cakeQuoteState.qty);
    const deposit50 = lineTotal * 0.5;
    const sizeLabel = isCustomWa ? 'Más de 15 porciones / elaborado' : (currentTier?.label || '');
    const effFlav = isFixedMini ? (currentTier.fixedFlavor || 'Vainilla') : cakeQuoteState.flavor;
    const effFill = isFixedMini ? (currentTier.fixedFilling || 'Manjar (fijo)') : cakeQuoteState.filling;

    return `
      <div class="quote-summary-head">
        <span class="quote-eyebrow">Cotización en vivo</span>
        <div class="quote-price-big" id="cqPriceBig">${isCustomWa ? 'Por WhatsApp' : formatCurrency(lineTotal)}</div>
      </div>

      <div class="quote-lines">
        <div class="quote-line">
          <span>Tamaño</span>
          <strong>${escapeHtml(sizeLabel)}</strong>
        </div>
        <div class="quote-line">
          <span>Bizcocho</span>
          <strong>${escapeHtml(effFlav)}</strong>
        </div>
        <div class="quote-line">
          <span>Relleno</span>
          <strong>${escapeHtml(effFill)}</strong>
        </div>
        ${cakeQuoteState.forWhom.trim() ? `
          <div class="quote-line">
            <span>Para</span>
            <strong>${escapeHtml(cakeQuoteState.forWhom.trim())}</strong>
          </div>
        ` : ''}
        ${cakeQuoteState.cakeColor.trim() ? `
          <div class="quote-line">
            <span>Color / tema</span>
            <strong>${escapeHtml(cakeQuoteState.cakeColor.trim())}</strong>
          </div>
        ` : ''}
        ${cakeQuoteState.dedication.trim() ? `
          <div class="quote-line">
            <span>Dedicatoria</span>
            <strong>“${escapeHtml(cakeQuoteState.dedication.trim())}”</strong>
          </div>
        ` : ''}
        ${cakeQuoteState.referencePhoto ? `
          <div class="quote-line">
            <span>Referencia</span>
            <strong>Foto adjunta</strong>
          </div>
        ` : ''}
      </div>

      ${isCustomWa ? `
        <div class="quote-deposit-note quote-deposit-note--wa">
          Envía tu selección por WhatsApp y te cotizamos según diseño y porciones exactas.
        </div>
        <a class="btn btn-whatsapp btn-lg btn-block" id="cqWaSendBtn" href="${buildCustomWaUrl()}" target="_blank" rel="noopener">
          💬 Enviar mi cotización por WhatsApp
        </a>
      ` : `
        <div class="quote-qty-row">
          <span>Cantidad</span>
          <div class="stepper">
            <button type="button" id="cqQtyMinus" ${cakeQuoteState.qty <= 1 ? 'disabled' : ''} aria-label="Menos cantidad">−</button>
            <span id="cqQtyVal">${cakeQuoteState.qty}</span>
            <button type="button" id="cqQtyPlus" aria-label="Más cantidad">+</button>
          </div>
        </div>
        <div class="quote-deposit-note">
          Abono 50% para separar fecha: <strong>${formatCurrency(deposit50)}</strong>
        </div>
        <button type="button" class="btn btn-primary btn-lg btn-block" id="cqAddBtn">
          Agregar pastel al pedido · ${formatCurrency(lineTotal)}
        </button>
      `}

      ${cartCount > 0 ? `
        <button type="button" class="btn btn-secondary btn-sm btn-block" id="cqGoCartBtn" style="margin-top:8px;">
          Ir a mi pedido (${cartCount}) →
        </button>
      ` : ''}

      <p class="quote-meta-note">
        ⏰ Entregas: 8:00 am – 3:00 pm<br>
        Alérgenos: 🥛 Lácteos · 🌾 Gluten · 🥚 Huevo
      </p>
    `;
  };

  container.innerHTML = `
    <div class="container">
      <div class="subpage-header">
        <button class="btn btn-ghost btn-sm" id="backHomeBtn">← Volver al inicio</button>
        <div class="subpage-title-row">
          <div>
            <h1>${cat.emoji} Pasteles Personalizados</h1>
            <p>Arma tu pastel paso a paso o mira diseños anteriores como referencia.</p>
          </div>
        </div>
        <div class="pasteles-tabs" role="tablist" aria-label="Secciones de Pasteles">
          <button type="button" role="tab" aria-selected="${isQuoter}" class="pasteles-tab-btn ${isQuoter ? 'is-active' : ''}" data-ptab="cotizador">
            Cotizador
          </button>
          <button type="button" role="tab" aria-selected="${!isQuoter}" class="pasteles-tab-btn ${!isQuoter ? 'is-active' : ''}" data-ptab="trabajos">
            Otros trabajos
          </button>
        </div>
      </div>

      ${isQuoter ? `
        <section class="cake-quoter-layout" aria-label="Cotizador de pasteles personalizados">
          <div class="quoter-steps-col">
            <!-- Paso 1: Tamaño y precio -->
            <div class="page-card quoter-step-block">
              <div class="quoter-step-head">
                <span class="quoter-step-num">1</span>
                <div>
                  <h2>Elige el tamaño</h2>
                  <p>Mira el precio al instante según las porciones</p>
                </div>
              </div>
              <div class="quoter-tier-grid" role="radiogroup" aria-label="Tamaño del pastel">
                ${CAKE_TIERS.map((t) => {
                  const selected = cakeQuoteState.tierId === t.id;
                  return `
                    <div class="quoter-tier-card ${selected ? 'is-selected' : ''}" data-tier-id="${t.id}" role="radio" aria-checked="${selected}" tabindex="0">
                      <div class="quoter-tier-top">
                        <strong>${escapeHtml(t.label)}</strong>
                        <span class="quoter-tier-price">${formatCurrency(t.price)}</span>
                      </div>
                      <small>${escapeHtml(t.note)}</small>
                    </div>
                  `;
                }).join('')}
                <div class="quoter-tier-card quoter-tier-card--wa ${isCustomWa ? 'is-selected' : ''}" data-tier-id="custom_wa" role="radio" aria-checked="${isCustomWa}" tabindex="0">
                  <div class="quoter-tier-top">
                    <strong>Más de 15 porciones o elaborado</strong>
                    <span class="quoter-tier-price quoter-tier-price--wa">WhatsApp</span>
                  </div>
                  <small>Te cotizamos según diseño, altura y detalles especiales</small>
                </div>
              </div>
            </div>

            <!-- Paso 2: Bizcocho y relleno -->
            <div class="page-card quoter-step-block">
              <div class="quoter-step-head">
                <span class="quoter-step-num">2</span>
                <div>
                  <h2>Bizcocho y relleno</h2>
                  <p>${isFixedMini ? 'Receta fija para tamaño Mini (2 porciones)' : 'Combina tus sabores favoritos'}</p>
                </div>
              </div>

              ${isFixedMini ? `
                <div class="allergen-info-box">
                  <strong>🎂 Receta fija Mini (2 porciones · $8.00):</strong><br>
                  Bizcocho: <strong>${escapeHtml(currentTier.fixedFlavor || 'Vainilla')}</strong> · Relleno: <strong>${escapeHtml(currentTier.fixedFilling || 'Manjar (fijo)')}</strong> (diseño súper sencillo).
                </div>
              ` : `
                <div class="cake-option-group">
                  <span class="cake-option-label">Bizcocho</span>
                  <div class="quoter-pill-row" role="radiogroup" aria-label="Tipo de bizcocho">
                    ${CAKE_FLAVORS.map((f) => {
                      const sel = cakeQuoteState.flavor === f;
                      return `<button type="button" class="quoter-pill ${sel ? 'is-selected' : ''}" data-cq-flavor="${escapeAttr(f)}" aria-pressed="${sel}">${escapeHtml(f)}</button>`;
                    }).join('')}
                  </div>
                </div>
                <div class="cake-option-group" style="margin-bottom:0;">
                  <span class="cake-option-label">Relleno</span>
                  <div class="quoter-pill-row" role="radiogroup" aria-label="Relleno del pastel">
                    ${CAKE_FILLINGS.map((f) => {
                      const sel = cakeQuoteState.filling === f;
                      return `<button type="button" class="quoter-pill ${sel ? 'is-selected' : ''}" data-cq-filling="${escapeAttr(f)}" aria-pressed="${sel}">${escapeHtml(f)}</button>`;
                    }).join('')}
                  </div>
                </div>
              `}
            </div>

            <!-- Paso 3: Detalles de personalización -->
            <div class="page-card quoter-step-block">
              <div class="quoter-step-head">
                <span class="quoter-step-num">3</span>
                <div>
                  <h2>Personaliza tu diseño</h2>
                  <p>Cuéntanos los detalles para hacerlo especial</p>
                </div>
              </div>

              <div class="quoter-form-stack">
                <div class="field-group">
                  <label class="field-label" for="cqForWhom">
                    <span>¿Para quién es este pastel? ${isCustomWa ? '(opcional)' : '*'}</span>
                    ${isCustomWa ? '' : `<span class="field-req ${cakeQuoteState.forWhom.trim() ? 'is-done' : ''}" id="cqForWhomReq">Obligatorio</span>`}
                  </label>
                  <input class="input" type="text" id="cqForWhom" placeholder="Ej: Mi mamá, mi novia, cumple de Mateo..." value="${escapeAttr(cakeQuoteState.forWhom)}">
                </div>

                <div class="field-group">
                  <label class="field-label" for="cqColor">Color o temática (opcional)</label>
                  <input class="input" type="text" id="cqColor" placeholder="Ej: Celeste pastel con lazos, perlas, estilo vintage..." value="${escapeAttr(cakeQuoteState.cakeColor)}">
                </div>

                <div class="field-group">
                  <label class="field-label" for="cqDedication">Dedicatoria (opcional)</label>
                  <input class="input" type="text" id="cqDedication" maxlength="80" placeholder="Ej: ¡Feliz Cumpleaños! 💙" value="${escapeAttr(cakeQuoteState.dedication)}">
                  <div class="quick-chips">
                    ${QUICK_DEDICATIONS.map((q) => `<button type="button" class="mini-chip" data-cq-ded="${escapeAttr(q)}">${escapeHtml(q)}</button>`).join('')}
                  </div>
                  <div class="gift-tag-preview" id="cqGiftPreview">
                    <small>Vista previa tarjetita</small>
                    <p>${cakeQuoteState.dedication ? escapeHtml(cakeQuoteState.dedication) : '¡Gracias por tu compra, disfrútalo! 💙'}</p>
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label">Foto de referencia (opcional)</label>
                  <div class="quoter-upload-row">
                    <label class="upload-drop" for="cqRefPhotoInput" style="flex:1;">
                      ${cakeQuoteState.referencePhoto
                        ? `<img class="upload-preview-thumb" src="${cakeQuoteState.referencePhoto}" alt="Referencia">`
                        : '<span style="font-size:1.5rem;">📸</span>'}
                      <div class="upload-drop-info">
                        <strong>${cakeQuoteState.referencePhoto ? 'Foto cargada (toca para cambiar)' : 'Subir foto de referencia'}</strong>
                        <small>JPG o PNG · Se comprime automáticamente</small>
                      </div>
                      <input type="file" id="cqRefPhotoInput" accept="image/*" class="sr-only">
                    </label>
                    ${cakeQuoteState.referencePhoto ? `<button type="button" class="btn btn-ghost btn-sm" id="cqRemovePhotoBtn" aria-label="Quitar foto">Quitar</button>` : ''}
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label" for="cqNotes">Notas adicionales (opcional)</label>
                  <textarea class="textarea" id="cqNotes" placeholder="Ej: Sin toppings duros, escribir frase corta arriba...">${escapeHtml(cakeQuoteState.notes)}</textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Columna derecha: Cotización en vivo (sticky en desktop) -->
          <aside class="page-card cake-quote-summary" id="cqSummaryCard" aria-live="polite">
            ${renderSummaryInner()}
          </aside>
        </section>
      ` : `
        <section class="cake-gallery-section" aria-label="Otros trabajos realizados">
          <div class="section-head">
            <div>
              <h2>Otros trabajos</h2>
              <p>Diseños reales que hemos elaborado como referencia — cada pastel se personaliza a tu medida.</p>
            </div>
          </div>
          <div class="cake-gallery-grid">
            ${CAKE_GALLERY.map((g) => `
              <figure class="cake-gallery-card" data-gal-img="${g.image}" data-gal-title="${escapeAttr(g.title)}" role="button" tabindex="0">
                <div class="cake-gallery-media">
                  <img src="${g.image}" alt="${escapeAttr(g.title)}" loading="lazy">
                  <span class="gallery-zoom-tag">Ver foto</span>
                </div>
                <figcaption>
                  <strong>${escapeHtml(g.title)}</strong>
                  <small>${escapeHtml(g.note)}</small>
                </figcaption>
              </figure>
            `).join('')}
          </div>
          <div style="text-align:center; margin-top:26px;">
            <button type="button" class="btn btn-primary btn-lg" id="goToQuoterFromGallery">
              Cotizar un pastel similar →
            </button>
          </div>
        </section>
      `}
    </div>
  `;

  const bindSummaryActions = () => {
    container.querySelector('#cqQtyMinus')?.addEventListener('click', () => {
      cakeQuoteState.qty = Math.max(1, cakeQuoteState.qty - 1);
      updateSummaryOnly();
    });
    container.querySelector('#cqQtyPlus')?.addEventListener('click', () => {
      cakeQuoteState.qty += 1;
      updateSummaryOnly();
    });
    container.querySelector('#cqGoCartBtn')?.addEventListener('click', () => callbacks.navigate('cart'));
    container.querySelector('#cqAddBtn')?.addEventListener('click', () => {
      if (!currentTier) return;
      if (!cakeQuoteState.forWhom.trim()) {
        callbacks.showToast('Cuéntanos "¿Para quién es este pastel?" para poder agendar.', 'warn');
        container.querySelector('#cqForWhom')?.focus();
        return;
      }
      const liveFlavor = isFixedMini ? (currentTier.fixedFlavor || 'Vainilla') : cakeQuoteState.flavor;
      const liveFilling = isFixedMini ? (currentTier.fixedFilling || 'Manjar (fijo)') : cakeQuoteState.filling;
      addToCart({
        productId: 'pastel-personalizado',
        name: 'Pastel Personalizado',
        image: './assets/pastel-coquette.jpg',
        sizeLabel: currentTier.label,
        unitPrice: Number(currentTier.price),
        qty: Math.max(1, cakeQuoteState.qty),
        flavor: liveFlavor,
        filling: liveFilling,
        cakeColor: cakeQuoteState.cakeColor.trim(),
        forWhom: cakeQuoteState.forWhom.trim(),
        referencePhoto: cakeQuoteState.referencePhoto,
        extra: '',
        dedication: cakeQuoteState.dedication.trim(),
        notes: cakeQuoteState.notes.trim(),
        mix: null
      });
      callbacks.onCartUpdated();
      callbacks.showToast(`💙 Agregado: ${cakeQuoteState.qty} pastel personalizado (${currentTier.label})`, 'success');
      cakeQuoteState.qty = 1;
      updateSummaryOnly();
    });
  };

  const updateSummaryOnly = () => {
    const summaryEl = container.querySelector('#cqSummaryCard');
    if (summaryEl) {
      summaryEl.innerHTML = renderSummaryInner();
      bindSummaryActions();
    }
    const reqBadge = container.querySelector('#cqForWhomReq');
    if (reqBadge) {
      reqBadge.classList.toggle('is-done', Boolean(cakeQuoteState.forWhom.trim()));
    }
    const previewP = container.querySelector('#cqGiftPreview p');
    if (previewP) {
      previewP.textContent = cakeQuoteState.dedication.trim() || '¡Gracias por tu compra, disfrútalo! 💙';
    }
  };

  container.querySelector('#backHomeBtn')?.addEventListener('click', () => callbacks.navigate('store'));

  container.querySelectorAll('[data-ptab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pastelesTab = btn.dataset.ptab;
      renderPastelesPage(container, cat, settings, callbacks);
    });
  });

  if (!isQuoter) {
    container.querySelectorAll('[data-gal-img]').forEach((card) => {
      card.addEventListener('click', () => openPhotoLightbox(card.dataset.galImg, card.dataset.galTitle));
    });
    container.querySelector('#goToQuoterFromGallery')?.addEventListener('click', () => {
      pastelesTab = 'cotizador';
      renderPastelesPage(container, cat, settings, callbacks);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return;
  }

  container.querySelectorAll('[data-tier-id]').forEach((card) => {
    card.addEventListener('click', () => {
      cakeQuoteState.tierId = card.dataset.tierId;
      renderPastelesPage(container, cat, settings, callbacks);
    });
  });

  container.querySelectorAll('[data-cq-flavor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cakeQuoteState.flavor = btn.dataset.cqFlavor;
      container.querySelectorAll('[data-cq-flavor]').forEach((b) => {
        const active = b.dataset.cqFlavor === cakeQuoteState.flavor;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateSummaryOnly();
    });
  });

  container.querySelectorAll('[data-cq-filling]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cakeQuoteState.filling = btn.dataset.cqFilling;
      container.querySelectorAll('[data-cq-filling]').forEach((b) => {
        const active = b.dataset.cqFilling === cakeQuoteState.filling;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateSummaryOnly();
    });
  });

  // Actualización ligera sin re-renderizar inputs (no pierde foco ni cursor en móvil)
  container.querySelector('#cqForWhom')?.addEventListener('input', (e) => {
    cakeQuoteState.forWhom = e.target.value;
    updateSummaryOnly();
  });
  container.querySelector('#cqColor')?.addEventListener('input', (e) => {
    cakeQuoteState.cakeColor = e.target.value;
    updateSummaryOnly();
  });
  container.querySelector('#cqDedication')?.addEventListener('input', (e) => {
    cakeQuoteState.dedication = e.target.value;
    updateSummaryOnly();
  });
  container.querySelector('#cqNotes')?.addEventListener('input', (e) => {
    cakeQuoteState.notes = e.target.value;
    updateSummaryOnly();
  });

  container.querySelectorAll('[data-cq-ded]').forEach((chip) => {
    chip.addEventListener('click', () => {
      cakeQuoteState.dedication = chip.dataset.cqDed;
      const inp = container.querySelector('#cqDedication');
      if (inp) inp.value = cakeQuoteState.dedication;
      updateSummaryOnly();
    });
  });

  container.querySelector('#cqRefPhotoInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      cakeQuoteState.referencePhoto = await compressImageFile(file, 640, 0.72);
      callbacks.showToast('📸 Foto de referencia lista', 'success');
      renderPastelesPage(container, cat, settings, callbacks);
    } catch {
      callbacks.showToast('No pudimos leer esa imagen. Prueba JPG o PNG.', 'warn');
    }
  });

  container.querySelector('#cqRemovePhotoBtn')?.addEventListener('click', () => {
    cakeQuoteState.referencePhoto = '';
    renderPastelesPage(container, cat, settings, callbacks);
  });

  bindSummaryActions();
}

// ---------- Subpágina: POSTRES en 2 pasos (Hub -> Cuchareables ó Postres por porción) ----------
function renderPostresPage(container, cat, settings, callbacks) {
  const cuchareables = PRODUCTS
    .filter((p) => p.category === 'postres' && p.subcategory === 'cuchareables')
    .map((p) => getEffectiveProduct(p, settings));
  const otherDesserts = PRODUCTS
    .filter((p) => p.category === 'postres' && p.subcategory !== 'cuchareables')
    .map((p) => getEffectiveProduct(p, settings));

  if (selectedFlavorIdx >= cuchareables.length) selectedFlavorIdx = 0;

  // PASO 1: Elegir tipo de postre (Cuchareables vs Postres por porción)
  if (postresSubView === 'hub') {
    const minCuch = cuchareables[0]?.priceLabel || '$3.50';
    const minPorcion = otherDesserts.length
      ? Math.min(...otherDesserts.map((p) => Number(p.price || 0)))
      : 3.75;
    container.innerHTML = `
      <div class="container">
        <div class="subpage-header">
          <button class="btn btn-ghost btn-sm" id="backHomeBtn">← Volver al inicio</button>
          <div class="subpage-title-row">
            <div>
              <h1>${cat.emoji} Postres</h1>
              <p>Elige qué te provoca hoy · Entregas de <strong>1:00 pm – 4:30 pm</strong>.</p>
            </div>
          </div>
        </div>

        <section class="postres-hub-grid" aria-label="Tipos de postres">
          <article class="postres-hub-card" data-postres-view="cuchareables" role="button" tabindex="0">
            <div class="postres-hub-media">
              <img src="./assets/cuchareable-fresas.jpg" alt="Cuchareables Mishu-K">
              <span class="postres-hub-badge">${cuchareables.length} sabores</span>
            </div>
            <div class="postres-hub-body">
              <h2>🥄 Cuchareables</h2>
              <p>Choco Moka, Franui, Tres Leches, Pistacho y La Manaba con stock en vivo.</p>
              <div class="postres-hub-footer">
                <span class="price-tag">${escapeHtml(minCuch)}</span>
                <span class="postres-hub-cta">Explorar sabores →</span>
              </div>
            </div>
          </article>

          <article class="postres-hub-card" data-postres-view="porcion" role="button" tabindex="0">
            <div class="postres-hub-media">
              <img src="./assets/cheesecake-frutos-rojos.jpg" alt="Postres por porción Mishu-K">
              <span class="postres-hub-badge">${otherDesserts.length} opciones</span>
            </div>
            <div class="postres-hub-body">
              <h2>🍮 Postres por porción</h2>
              <p>Tarta Vasca, Cheesecake Frutos Rojos, Tartaleta de Fresa y Vasitos.</p>
              <div class="postres-hub-footer">
                <span class="price-tag">Desde ${formatCurrency(minPorcion)}</span>
                <span class="postres-hub-cta">Ver postres →</span>
              </div>
            </div>
          </article>
        </section>
      </div>
    `;

    container.querySelector('#backHomeBtn')?.addEventListener('click', () => callbacks.navigate('store'));
    container.querySelectorAll('[data-postres-view]').forEach((card) => {
      card.addEventListener('click', () => {
        postresSubView = card.dataset.postresView;
        renderPostresPage(container, cat, settings, callbacks);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    return;
  }

  // PASO 2A: Cuchareables — Showcase interactivo con fondo dinámico + selector rápido de cantidad
  if (postresSubView === 'cuchareables') {
    let quickQty = 1;

    container.innerHTML = `
      <div class="container">
        <div class="subpage-header">
          <button class="btn btn-ghost btn-sm" id="backPostresHubBtn">← Volver a Postres</button>
          <div class="subpage-title-row">
            <div>
              <h1>🥄 Cuchareables</h1>
              <p>Elige tu sabor favorito, ajusta la cantidad y agrégalo a tu pedido.</p>
            </div>
          </div>
        </div>

        <section class="cuchareable-stage" id="cuchareableStage" aria-label="Cuchareables por sabor"></section>
      </div>
    `;

    container.querySelector('#backPostresHubBtn')?.addEventListener('click', () => {
      postresSubView = 'hub';
      renderPostresPage(container, cat, settings, callbacks);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const stage = container.querySelector('#cuchareableStage');

    const updateStage = () => {
      const active = cuchareables[selectedFlavorIdx] || cuchareables[0];
      if (!active || !stage) return;
      const theme = active.flavorTheme || {
        label: active.name,
        bg: '#EBF7FD',
        bgEnd: '#CCEAF8',
        accent: '#2C6C92',
        border: '#97CFE9',
        pillBg: '#DCF1FB',
        dot: '#3E82AA'
      };
      const totalStock = getProductStock(active.id) ?? 0;
      const inCart = getCartQtyForProduct(active.id);
      const maxAddable = Math.max(0, totalStock - inCart);
      const soldOut = maxAddable <= 0;
      if (soldOut) quickQty = 0;
      else quickQty = Math.min(Math.max(1, quickQty), maxAddable);

      const lineTotal = Number(active.price || 3.5) * Math.max(1, quickQty);

      stage.style.background = `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bgEnd} 100%)`;
      stage.style.borderColor = theme.border;
      stage.style.setProperty('--flavor-accent', theme.accent);
      stage.style.setProperty('--flavor-pill-bg', theme.pillBg);
      stage.dataset.activeFlavor = active.id;

      stage.innerHTML = `
        <div class="cuchareable-stage-top">
          <div>
            <span class="flavor-eyebrow" style="color:${theme.accent};">Sabores disponibles</span>
            <h2 class="cuchareable-stage-heading" style="color:${theme.accent};">Toca un sabor para probar</h2>
          </div>
          <div class="flavor-nav-arrows">
            <button type="button" class="flavor-arrow-btn" id="flavorPrevBtn" aria-label="Sabor anterior">‹</button>
            <button type="button" class="flavor-arrow-btn" id="flavorNextBtn" aria-label="Siguiente sabor">›</button>
          </div>
        </div>

        <div class="flavor-pills" role="tablist" aria-label="Sabores de cuchareable">
          ${cuchareables.map((item, idx) => {
            const isCurrent = idx === selectedFlavorIdx;
            const t = item.flavorTheme || theme;
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${isCurrent}"
                class="flavor-pill ${isCurrent ? 'is-active' : ''}"
                data-flavor-idx="${idx}"
                style="${isCurrent ? `background:${t.accent}; border-color:${t.accent}; color:#FFFFFF;` : ''}"
              >
                <span class="flavor-dot" style="background:${isCurrent ? '#FFFFFF' : t.dot};"></span>
                ${escapeHtml(t.label)}
              </button>
            `;
          }).join('')}
        </div>

        <div class="cuchareable-stage-grid flavor-swap-anim">
          <div class="cuchareable-visual">
            <img src="${active.image}" alt="${escapeAttr(active.name)}">
            ${active.badge ? `<span class="flavor-photo-badge" style="background:${theme.accent};">${escapeHtml(active.badge)}</span>` : ''}
          </div>

          <div class="cuchareable-info">
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px;">
              ${renderStockBadge(active)}
              ${inCart > 0 ? `<span class="allergen-chip" style="background:#FFFFFF; color:${theme.accent};">En tu pedido: ${inCart}</span>` : ''}
              ${active.id === 'cuchareable-la-manaba' ? '<span class="allergen-chip" style="background:#FFFFFF;">🥃 Rompope · Sin tres leches</span>' : ''}
            </div>
            <h3 style="color:${theme.accent};">${escapeHtml(active.name)}</h3>
            <p class="cuchareable-subtitle">${escapeHtml(active.subtitle)}</p>
            <p class="cuchareable-desc">${escapeHtml(active.description)}</p>

            ${active.allergenWarning ? `
              <div class="allergen-danger-box" style="margin:10px 0;">${escapeHtml(active.allergenWarning)}</div>
            ` : ''}

            ${active.allergens?.length ? `
              <div class="allergen-list" style="margin-bottom:14px;">
                ${active.allergens.map((a) => `<span class="allergen-chip ${a.includes('Maní') || a.includes('Pistacho') ? 'allergen-chip--danger' : ''}" style="background:rgba(255,255,255,0.85);">${escapeHtml(a)}</span>`).join('')}
              </div>
            ` : ''}

            <div class="cuchareable-add-controls">
              <div class="stepper stepper--light">
                <button type="button" id="stageQtyMinus" ${soldOut || quickQty <= 1 ? 'disabled' : ''} aria-label="Menos cantidad">−</button>
                <span id="stageQtyVal">${soldOut ? 0 : quickQty}</span>
                <button type="button" id="stageQtyPlus" ${soldOut || quickQty >= maxAddable ? 'disabled' : ''} aria-label="Más cantidad">+</button>
              </div>
              <button
                type="button"
                class="btn btn-primary"
                id="quickAddFlavorBtn"
                style="background:${theme.accent}; box-shadow:0 8px 20px rgba(0,0,0,0.14);"
                ${soldOut ? 'disabled' : ''}
              >
                ${soldOut ? (totalStock <= 0 ? 'Agotado por hoy' : 'Máximo en carrito') : `Agregar al pedido · ${formatCurrency(lineTotal)}`}
              </button>
            </div>
            <button type="button" class="flavor-customize-link" id="pickFlavorBtn" style="color:${theme.accent};">
              Personalizar / añadir dedicatoria ›
            </button>
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-flavor-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedFlavorIdx = Number(btn.dataset.flavorIdx);
          quickQty = 1;
          updateStage();
        });
      });
      stage.querySelector('#flavorPrevBtn')?.addEventListener('click', () => {
        selectedFlavorIdx = (selectedFlavorIdx - 1 + cuchareables.length) % cuchareables.length;
        quickQty = 1;
        updateStage();
      });
      stage.querySelector('#flavorNextBtn')?.addEventListener('click', () => {
        selectedFlavorIdx = (selectedFlavorIdx + 1) % cuchareables.length;
        quickQty = 1;
        updateStage();
      });
      stage.querySelector('#stageQtyMinus')?.addEventListener('click', () => {
        quickQty = Math.max(1, quickQty - 1);
        updateStage();
      });
      stage.querySelector('#stageQtyPlus')?.addEventListener('click', () => {
        quickQty = Math.min(maxAddable, quickQty + 1);
        updateStage();
      });
      stage.querySelector('#quickAddFlavorBtn')?.addEventListener('click', () => {
        if (soldOut) return;
        addToCart({
          productId: active.id,
          name: active.name,
          image: active.image,
          sizeLabel: active.sizes?.[0]?.label || 'Unidad individual',
          unitPrice: Number(active.price),
          qty: quickQty,
          flavor: '',
          filling: '',
          cakeColor: '',
          forWhom: '',
          referencePhoto: '',
          extra: '',
          dedication: '',
          notes: '',
          mix: null
        });
        callbacks.onCartUpdated();
        callbacks.showToast(`💙 Agregado: ${quickQty} ${active.name}`, 'success');
        quickQty = 1;
        updateStage();
      });
      stage.querySelector('#pickFlavorBtn')?.addEventListener('click', () => {
        openProductModal(active.id, callbacks);
      });
    };

    updateStage();
    return;
  }

  // PASO 2B: Postres por porción (con botón + Agregar rápido y modal completo)
  container.innerHTML = `
    <div class="container">
      <div class="subpage-header">
        <button class="btn btn-ghost btn-sm" id="backPostresHubBtn">← Volver a Postres</button>
        <div class="subpage-title-row">
          <div>
            <h1>🍮 Postres por porción</h1>
            <p>Agrega rápido en 1 toque o abre el postre para elegir tamaño entero o dedicatoria.</p>
          </div>
        </div>
      </div>

      <div class="products-grid products-grid--catalog">
        ${otherDesserts.map((p) => renderProductCard(p, { showQuickAdd: true })).join('')}
      </div>
    </div>
  `;

  container.querySelector('#backPostresHubBtn')?.addEventListener('click', () => {
    postresSubView = 'hub';
    renderPostresPage(container, cat, settings, callbacks);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  container.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prod = otherDesserts.find((x) => x.id === btn.dataset.quickAdd);
      if (!prod) return;
      const totalStock = prod.trackStock ? (getProductStock(prod.id) ?? 0) : null;
      const inCart = prod.trackStock ? getCartQtyForProduct(prod.id) : 0;
      if (prod.trackStock && inCart >= totalStock) {
        callbacks.showToast('Ya agregaste el máximo disponible hoy.', 'warn');
        return;
      }
      const firstSize = prod.sizes?.[0] || { label: '', price: prod.price };
      addToCart({
        productId: prod.id,
        name: prod.name,
        image: prod.image,
        sizeLabel: firstSize.label,
        unitPrice: Number(firstSize.price),
        qty: 1,
        flavor: '',
        filling: '',
        cakeColor: '',
        forWhom: '',
        referencePhoto: '',
        extra: prod.extraOptions?.[0] || '',
        dedication: '',
        notes: '',
        mix: null
      });
      callbacks.onCartUpdated();
      callbacks.showToast(`💙 Agregado: 1 ${prod.name}`, 'success');
    });
  });
  container.querySelectorAll('[data-product-id]').forEach((card) => {
    card.addEventListener('click', () => openProductModal(card.dataset.productId, callbacks));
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

function renderProductCard(p, opts = {}) {
  const stock = p.trackStock ? (getProductStock(p.id) ?? 0) : null;
  const isSoldOut = p.trackStock && stock <= 0;
  const hasNutWarning = Boolean(p.allergenWarning);
  const canQuickAdd = Boolean(opts.showQuickAdd) && !isSoldOut && !p.comingSoon && !p.isBox;

  return `
    <article
      class="product-card ${isSoldOut ? 'is-sold-out' : ''} ${p.comingSoon ? 'is-coming-soon' : ''}"
      data-product-id="${p.id}"
      role="button"
      tabindex="0"
      aria-label="${p.comingSoon ? 'Ver detalles de' : 'Personalizar'} ${escapeAttr(p.name)}"
    >
      <div class="product-media">
        <img src="${p.image}" alt="${escapeAttr(p.name)}" loading="lazy">
        ${p.badge ? `<span class="product-badge">${escapeHtml(p.badge)}</span>` : ''}
      </div>
      <div class="product-body">
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.subtitle)}</p>
        <div class="product-card-meta-row">
          ${renderStockBadge(p)}
          ${hasNutWarning ? '<span class="allergen-chip allergen-chip--danger">⚠️ Maní / Pistacho</span>' : ''}
          ${!hasNutWarning && p.allergens?.some((a) => a.includes('Lácteos')) ? '<span class="allergen-chip">🥛 Lácteos</span>' : ''}
          ${p.allergens?.some((a) => a.includes('Rompope')) ? '<span class="allergen-chip">🥃 Rompope</span>' : ''}
        </div>
        <div class="product-footer">
          <span class="price-tag">${p.priceLabel}</span>
          ${canQuickAdd
            ? `<button type="button" class="add-pill add-pill--btn" data-quick-add="${p.id}">+ Agregar</button>`
            : `<span class="add-pill">${p.comingSoon ? 'Ver más' : isSoldOut ? 'Agotado' : '+ Elegir'}</span>`}
        </div>
      </div>
    </article>
  `;
}

function openPhotoLightbox(src, title) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" id="galLbBg">
      <div class="modal-panel" style="text-align:center;">
        <div class="modal-header">
          <h3>${escapeHtml(title || 'Trabajo realizado')}</h3>
          <button class="modal-close" id="galLbClose" aria-label="Cerrar">×</button>
        </div>
        <div class="modal-body">
          <img class="lightbox-img" src="${src}" alt="${escapeAttr(title || 'Pastel Mishu-K')}">
          <p style="margin:10px 0 0; font-size:0.84rem; color:var(--muted);">Foto de referencia de nuestro trabajo. Cada pastel se personaliza a tu gusto.</p>
        </div>
      </div>
    </div>
  `;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#galLbClose')?.addEventListener('click', close);
  root.querySelector('#galLbBg')?.addEventListener('click', (e) => { if (e.target.id === 'galLbBg') close(); });
}

// ---------- Split-View Product Customization Modal v3 ----------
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

              ${product.extraOptions ? `
                <div class="field-group">
                  <label class="field-label" for="pmExtra">Preferencia / sabor</label>
                  <select class="select" id="pmExtra">
                    ${product.extraOptions.map((ex) => `<option value="${escapeAttr(ex)}" ${ex === extra ? 'selected' : ''}>${escapeHtml(ex)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}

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
      callbacks.showToast(`💙 Agregado: ${qty} ${product.name}`, 'success');
    });
  };

  render();
}

// ---------- Modal para enviar reseña (privada hasta aprobación de Mishu-K) ----------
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
