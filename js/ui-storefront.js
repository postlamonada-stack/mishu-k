// Storefront principal de Mishu-K + Modal de personalización tipo Smart Roll mejorado
import {
  CATEGORIES,
  PRODUCTS,
  HERO_SLIDES,
  QUICK_DEDICATIONS
} from './data.js';
import {
  getSettings,
  getNextOpenDate,
  formatHumanDate,
  formatCurrency,
  addToCart
} from './store.js';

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
  const popularProducts = PRODUCTS.filter((p) => p.popular).slice(0, 4);

  const filtered = getFilteredProducts();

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

      <!-- Barra informativa NO BLOQUEANTE (100% Online · Domicilio El Coca) -->
      <section class="schedule-strip" aria-label="Información de entregas">
        <div class="schedule-items">
          <div class="schedule-item">
            <span class="dot-live"></span>
            <span><strong>100% Tienda Online</strong> · Domicilio en El Coca</span>
          </div>
          <div class="schedule-item">
            <span>⏰</span>
            <span>Vie – Dom · 1:00 pm a 5:00 pm</span>
          </div>
          <div class="schedule-item">
            <span>📅</span>
            <span>Próxima entrega: <strong>${formatHumanDate(nextDate)}</strong></span>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" id="stripAgendaBtn">Agendar fecha →</button>
      </section>

      <!-- Categorías visuales -->
      <section aria-label="Categorías">
        <div class="section-head">
          <div>
            <h2>¿Qué te provoca hoy?</h2>
            <p>Explora libremente y arma tu pedido con tu mensaje personalizado</p>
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

      <!-- Los más pedidos (4 tarjetas completas) -->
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
            <p>Toca cualquier dulce para elegir tamaño, sabores y tu dedicatoria</p>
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
              placeholder="Buscar pastel, cuchareable, fresa..."
              value="${escapeAttr(state.search)}"
              aria-label="Buscar en el menú"
            >
          </div>
          <div class="chip-row">
            <button class="filter-chip ${state.quickFilter === 'all' ? 'is-active' : ''}" data-qfilter="all">Todos</button>
            <button class="filter-chip ${state.quickFilter === 'box' ? 'is-active' : ''}" data-qfilter="box">Arma tu caja</button>
            <button class="filter-chip ${state.quickFilter === 'cake' ? 'is-active' : ''}" data-qfilter="cake">Pasteles</button>
            <button class="filter-chip ${state.quickFilter === 'event' ? 'is-active' : ''}" data-qfilter="event">Eventos</button>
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

      <!-- Promo de Fechas Especiales (Recordatorios de Mishu-K) -->
      <section class="celebration-promo" aria-label="Recordatorios de celebraciones">
        <div>
          <h3>🎂 ¿Tienes un cumpleaños o aniversario pronto?</h3>
          <p>Guarda tu fecha especial sin crear contraseña. Así en <strong>Mishu-K</strong> te recordamos con tiempo por WhatsApp o correo para que nunca te quedes sin tu pastel favorito.</p>
        </div>
        <button class="btn btn-primary" id="promoCelebrationBtn">Guardar una fecha especial ✨</button>
      </section>
    </div>
  `;

  // Listeners Hero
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
      } else if (action === 'open-eventos') {
        openProductModal('mesa-eventos', callbacks);
      } else if (action === 'go-lookup') {
        callbacks.navigate('lookup');
      }
    });
  });

  container.querySelector('#stripAgendaBtn')?.addEventListener('click', () => callbacks.openCartOrCheckout());
  container.querySelector('#promoCelebrationBtn')?.addEventListener('click', () => callbacks.navigate('lookup'));

  // Categorías y filtros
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
      renderStorefront(container, callbacks);
    });
  });

  const searchInput = container.querySelector('#menuSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      const catalogGrid = container.querySelector('#catalogo');
      const cursorPos = e.target.selectionStart;
      renderStorefront(container, callbacks);
      const nextInput = container.querySelector('#menuSearch');
      if (nextInput) {
        nextInput.focus();
        try { nextInput.setSelectionRange(cursorPos, cursorPos); } catch {}
      }
      if (catalogGrid) {
        // Mantiene la vista estable
      }
    });
  }

  container.querySelector('#clearFiltersBtn')?.addEventListener('click', () => {
    state.category = 'all';
    state.quickFilter = 'all';
    state.search = '';
    renderStorefront(container, callbacks);
  });

  // Tarjetas de producto
  container.querySelectorAll('[data-product-id]').forEach((card) => {
    card.addEventListener('click', () => {
      openProductModal(card.dataset.productId, callbacks);
    });
  });
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    if (state.category !== 'all' && p.category !== state.category) return false;
    if (state.quickFilter === 'box' && !p.isBox) return false;
    if (state.quickFilter === 'cake' && p.category !== 'pasteles') return false;
    if (state.quickFilter === 'event' && !p.isEvent) return false;
    if (q) {
      const hay = `${p.name} ${p.subtitle} ${p.description} ${p.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderProductCard(p) {
  return `
    <article class="product-card" data-product-id="${p.id}" role="button" tabindex="0" aria-label="Personalizar ${p.name}">
      <div class="product-media">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.subtitle}</p>
        <div class="product-footer">
          <span class="price-tag">${p.priceLabel}</span>
          <span class="add-pill">+ Elegir</span>
        </div>
      </div>
    </article>
  `;
}

// ---------- Split-View Product Customization Modal ----------
export function openProductModal(productId, callbacks) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  let selectedSizeIdx = 0;
  let flavor = product.flavors ? product.flavors[0] : '';
  let filling = product.fillings ? product.fillings[0] : '';
  let extra = product.extraOptions ? product.extraOptions[0] : '';
  let dedication = '';
  let notes = '';
  let qty = 1;
  const mixCounts = {};
  if (product.isBox && product.mixItems) {
    product.mixItems.forEach((m) => { mixCounts[m.id] = 0; });
  }

  const root = document.getElementById('modalRoot');

  const getRequiredTotal = () => {
    const sz = product.sizes?.[selectedSizeIdx];
    return sz?.requiredTotal || 0;
  };

  const getCurrentMixTotal = () => Object.values(mixCounts).reduce((a, b) => a + b, 0);

  const render = () => {
    const currentSize = product.sizes?.[selectedSizeIdx] || { label: '', price: product.price };
    const reqTotal = getRequiredTotal();
    const curTotal = getCurrentMixTotal();
    const boxIncomplete = product.isBox && curTotal !== reqTotal;
    const lineTotal = Number(currentSize.price) * qty;

    root.innerHTML = `
      <div class="modal-backdrop" id="prodModalBackdrop">
        <div class="modal-panel modal-panel--wide" role="dialog" aria-modal="true" aria-label="${product.name}">
          <div class="modal-header">
            <h3>✨ Personaliza tu pedido</h3>
            <button class="modal-close" id="closeProdModal" aria-label="Cerrar">×</button>
          </div>

          <div class="product-modal-split">
            <div class="pm-visual">
              <div class="pm-photo">
                <img src="${product.image}" alt="${product.name}">
              </div>
              <div class="pm-info">
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <span class="pm-lead-note">💡 ${product.leadNote}</span>
              </div>
            </div>

            <div class="pm-options">
              <!-- Tamaños -->
              ${product.sizes?.length ? `
                <div class="field-group">
                  <div class="field-label">
                    <span>1. Elige tamaño o paquete</span>
                    <span class="field-req is-done">Obligatorio</span>
                  </div>
                  <div class="size-grid">
                    ${product.sizes.map((sz, i) => `
                      <div class="size-option ${i === selectedSizeIdx ? 'is-selected' : ''}" data-size-idx="${i}" role="radio" aria-checked="${i === selectedSizeIdx}" tabindex="0">
                        <strong>${sz.label}</strong>
                        <span>${formatCurrency(sz.price)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Sabor / Relleno (Pasteles) -->
              ${product.flavors ? `
                <div class="form-grid-2">
                  <div class="field-group">
                    <label class="field-label" for="pmFlavor">Sabor del bizcocho</label>
                    <select class="select" id="pmFlavor">
                      ${product.flavors.map((f) => `<option value="${escapeAttr(f)}" ${f === flavor ? 'selected' : ''}>${f}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="pmFilling">Relleno</label>
                    <select class="select" id="pmFilling">
                      ${product.fillings.map((f) => `<option value="${escapeAttr(f)}" ${f === filling ? 'selected' : ''}>${f}</option>`).join('')}
                    </select>
                  </div>
                </div>
              ` : ''}

              <!-- Extra option -->
              ${product.extraOptions ? `
                <div class="field-group">
                  <label class="field-label" for="pmExtra">Preferencia / topping</label>
                  <select class="select" id="pmExtra">
                    ${product.extraOptions.map((ex) => `<option value="${escapeAttr(ex)}" ${ex === extra ? 'selected' : ''}>${ex}</option>`).join('')}
                  </select>
                </div>
              ` : ''}

              <!-- Armador de caja con steppers - 0 + -->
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
                          <span class="mix-row-label">${m.label}</span>
                          <div class="stepper">
                            <button type="button" data-mix-minus="${m.id}" ${c <= 0 ? 'disabled' : ''} aria-label="Quitar ${m.label}">−</button>
                            <span>${c}</span>
                            <button type="button" data-mix-plus="${m.id}" ${curTotal + step > reqTotal ? 'disabled' : ''} aria-label="Sumar ${m.label}">+</button>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Dedicatoria personalizada + vista previa -->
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
                    ${QUICK_DEDICATIONS.map((q) => `<button type="button" class="mini-chip" data-quick-ded="${escapeAttr(q)}">${q}</button>`).join('')}
                  </div>
                  <div class="gift-tag-preview" id="giftTagPreview">
                    <small>Vista previa tarjetita Mishu-K</small>
                    <p>${dedication ? escapeHtml(dedication) : '¡Gracias por tu compra, disfrútalo! 💙'}</p>
                  </div>
                </div>
              ` : ''}

              <!-- Notas especiales -->
              <div class="field-group">
                <label class="field-label" for="pmNotes">Colores, temática o notas (opcional)</label>
                <textarea class="textarea" id="pmNotes" placeholder="Ej: Decoración en celeste pastel y blanco, sin nueces...">${escapeHtml(notes)}</textarea>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <div class="stepper">
              <button type="button" id="pmQtyMinus" ${qty <= 1 ? 'disabled' : ''} aria-label="Menos cantidad">−</button>
              <span id="pmQtyVal">${qty}</span>
              <button type="button" id="pmQtyPlus" aria-label="Más cantidad">+</button>
            </div>
            <button class="btn btn-primary" id="pmAddBtn" ${boxIncomplete ? 'disabled' : ''}>
              ${boxIncomplete ? `Elige ${reqTotal - curTotal} más para continuar` : `Agregar al pedido · ${formatCurrency(lineTotal)}`}
            </button>
          </div>
        </div>
      </div>
    `;

    // Bindings
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#closeProdModal')?.addEventListener('click', close);
    root.querySelector('#prodModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'prodModalBackdrop') close();
    });

    root.querySelectorAll('[data-size-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedSizeIdx = Number(el.dataset.sizeIdx);
        // Si reduce el tamaño de caja, resetear para evitar exceder
        if (product.isBox && getCurrentMixTotal() > getRequiredTotal()) {
          Object.keys(mixCounts).forEach((k) => { mixCounts[k] = 0; });
        }
        render();
      });
    });

    root.querySelector('#pmFlavor')?.addEventListener('change', (e) => { flavor = e.target.value; });
    root.querySelector('#pmFilling')?.addEventListener('change', (e) => { filling = e.target.value; });
    root.querySelector('#pmExtra')?.addEventListener('change', (e) => { extra = e.target.value; });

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
        if (previewEl) {
          previewEl.textContent = dedication || '¡Gracias por tu compra, disfrútalo! 💙';
        }
      });
    }

    root.querySelectorAll('[data-quick-ded]').forEach((chip) => {
      chip.addEventListener('click', () => {
        dedication = chip.dataset.quickDed;
        if (dedInput) dedInput.value = dedication;
        if (previewEl) previewEl.textContent = dedication;
      });
    });

    root.querySelector('#pmNotes')?.addEventListener('input', (e) => { notes = e.target.value; });

    root.querySelector('#pmQtyMinus')?.addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      render();
    });
    root.querySelector('#pmQtyPlus')?.addEventListener('click', () => {
      qty += 1;
      render();
    });

    root.querySelector('#pmAddBtn')?.addEventListener('click', () => {
      if (boxIncomplete) return;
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
        qty,
        flavor,
        filling,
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
