// Datos oficiales v2 y catálogo real de Mishu-K · Coffee & Desserts (El Coca, Ecuador)

export const CATEGORIES = [
  { id: 'all', name: 'Todo el menú', shortName: 'Todo', image: './assets/hero-banner.png', emoji: '✨' },
  { id: 'pasteles', name: 'Pasteles Personalizados', shortName: 'Pasteles', image: './assets/pastel-coquette.jpg', emoji: '🎂' },
  { id: 'cuchareables', name: 'Cuchareables', shortName: 'Cuchareables', image: './assets/cuchareable-fresas.jpg', emoji: '🥄' },
  { id: 'postres', name: 'Postres & Tarta Vasca', shortName: 'Postres', image: './assets/cheesecake-frutos-rojos.jpg', emoji: '🍓' },
  { id: 'temporada', name: 'Fechas Especiales', shortName: 'Temporada', image: './assets/bombas-chocolate.jpg', emoji: '🎁' },
  { id: 'fit', name: 'Saludables / Fit', shortName: 'Fit', image: './assets/tartaleta-fresa.jpg', emoji: '💪' },
  { id: 'eventos', name: 'Mesas de Eventos', shortName: 'Eventos', image: './assets/mesas-eventos.png', emoji: '🎉' }
];

// Reglas oficiales de Pasteles Personalizados
export const CAKE_TIERS = [
  {
    id: 'mini2',
    label: 'Mini · 2 porciones',
    price: 8.00,
    fixedRecipe: true,
    fixedFlavor: 'Vainilla',
    fixedFilling: 'Manjar (fijo)',
    note: 'Diseño súper sencillo · Bizcocho de vainilla y relleno de manjar fijos'
  },
  {
    id: 'p8_10',
    label: '8 a 10 porciones',
    price: 37.00,
    fixedRecipe: false,
    note: 'Diseño sencillo o semi-elaborado'
  },
  {
    id: 'p12_15',
    label: 'Mediano · 12 a 15 porciones',
    price: 48.00,
    fixedRecipe: false,
    note: 'Diseño sencillo o semi-elaborado'
  }
];

export const CAKE_FLAVORS = ['Vainilla', 'Chocolate'];

export const CAKE_FILLINGS = [
  'Ganache de chocolate',
  'Manjar (dulce de leche)',
  'Crema de queso suave',
  'Frutos rojos con crema'
];

export const FLAVORS = CAKE_FLAVORS;
export const FILLINGS = CAKE_FILLINGS;

export const QUICK_DEDICATIONS = [
  '¡Feliz Cumpleaños! 🎂💙',
  'Te quiero muchísimo ✨',
  'Feliz Aniversario 💙',
  '¡Felicidades por tu logro! 🎉',
  'Para la persona más dulce',
  'Gracias por existir 💕'
];

export const CELEBRATION_TYPES = [
  { id: 'cumpleanos', label: 'Cumpleaños', icon: '🎂' },
  { id: 'aniversario', label: 'Aniversario', icon: '💙' },
  { id: 'graduacion', label: 'Graduación', icon: '🎓' },
  { id: 'baby_shower', label: 'Baby Shower / Revelación', icon: '🍼' },
  { id: 'evento', label: 'Evento especial', icon: '✨' }
];

export const ORDER_STATUSES = [
  { id: 'pending', label: 'Por confirmar', shortLabel: 'Por confirmar', color: '#C97B12', bg: '#FFF5E4', step: 1, icon: '⏳' },
  { id: 'confirmed', label: 'Agendado', shortLabel: 'Agendado', color: '#2C6C92', bg: '#E3F3FB', step: 2, icon: '📅' },
  { id: 'preparing', label: 'En preparación', shortLabel: 'Preparando', color: '#6F5CE6', bg: '#F0ECFF', step: 3, icon: '🧁' },
  { id: 'ready', label: 'Listo / En camino', shortLabel: 'En camino', color: '#0F8B8D', bg: '#E2F6F6', step: 3.5, icon: '🛵' },
  { id: 'delivered', label: 'Entregado', shortLabel: 'Entregado', color: '#188253', bg: '#E4F7EE', step: 4, icon: '✅' },
  { id: 'cancelled', label: 'Cancelado', shortLabel: 'Cancelado', color: '#C43850', bg: '#FCEBEF', step: 0, icon: '✖️' }
];

export const PAYMENT_STATUSES = [
  { id: 'unpaid', label: 'Sin abono', color: '#C97B12', bg: '#FFF5E4' },
  { id: 'deposit', label: 'Abono 50%', color: '#2C6C92', bg: '#E3F3FB' },
  { id: 'paid', label: 'Pagado 100%', color: '#188253', bg: '#E4F7EE' }
];

export const PRODUCTS = [
  // ---------- PASTELES PERSONALIZADOS ----------
  {
    id: 'pastel-coquette',
    category: 'pasteles',
    name: 'Pastel Coquette Personalizado',
    subtitle: 'Lazos, corazones y dedicatoria hecha a mano',
    description: 'Nuestro diseño más pedido en El Coca. Decoración delicada estilo vintage con lazos de satín, corazones y tu mensaje personalizado. Disponible en tonos celeste, rosa, blanco o a tu gusto. Para más de 15 porciones o diseños muy elaborados, escríbenos por WhatsApp.',
    price: 8.00,
    priceLabel: 'Desde $8.00',
    badge: 'Más pedido',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    requiresForWhom: true,
    allowReferencePhoto: true,
    requiresDeposit: true,
    image: './assets/pastel-coquette.jpg',
    sizes: CAKE_TIERS,
    flavors: CAKE_FLAVORS,
    fillings: CAKE_FILLINGS,
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Horario de entrega pasteles: 8:00 am – 3:00 pm · Abono 50% para separar fecha'
  },
  {
    id: 'pastel-cerezas',
    category: 'pasteles',
    name: 'Pastel Vintage Cerezas',
    subtitle: 'Estilo retro con bordes en crema y cerezas',
    description: 'Clásico pastel vintage decorado a manga con bordes en contraste, lazos finos y cerezas dibujadas. Perfecto para cumpleaños elegantes y celebraciones íntimas. En tamaños de 8–10 o 12–15 porciones eliges bizcocho (Vainilla o Chocolate) y relleno.',
    price: 8.00,
    priceLabel: 'Desde $8.00',
    badge: 'Personalizable',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    requiresForWhom: true,
    allowReferencePhoto: true,
    requiresDeposit: true,
    image: './assets/pastel-cerezas.jpg',
    sizes: CAKE_TIERS,
    flavors: CAKE_FLAVORS,
    fillings: CAKE_FILLINGS,
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Puedes elegir el color de los bordes · Abono 50% para agendar'
  },
  {
    id: 'pastel-cumple',
    category: 'pasteles',
    name: 'Pastel Cumpleaños Temático',
    subtitle: 'Con toppers, perlas y estilo divertido',
    description: 'Torta personalizada con toppers impresos o mensajes divertidos, grageas de colores y perlas comestibles. Cuéntanos tu temática o sube tu foto de referencia y la hacemos realidad.',
    price: 8.00,
    priceLabel: 'Desde $8.00',
    badge: 'Temático',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    requiresForWhom: true,
    allowReferencePhoto: true,
    requiresDeposit: true,
    image: './assets/pastel-cumple.jpg',
    sizes: CAKE_TIERS,
    flavors: CAKE_FLAVORS,
    fillings: CAKE_FILLINGS,
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Diseños muy elaborados o +15 porciones se cotizan por WhatsApp'
  },

  // ---------- CUCHAREABLES REALES (stock en vivo + precio editable) ----------
  {
    id: 'cuchareable-chocomoka',
    category: 'cuchareables',
    name: 'Cuchareable Choco Moka',
    subtitle: 'Chocolate en tres leches, crema de café y manjar',
    description: 'Bizcocho de chocolate mojado en tres leches, crema de café artesanal y manjar cremoso. Sellado con nuestro sticker “¡Gracias por tu compra, disfrútalo!”.',
    price: 3.50,
    priceLabel: '$3.50',
    badge: 'Favorito',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 10,
    usesCuchareablePrice: true,
    image: './assets/cuchareable-chocomoka.jpg',
    sizes: [
      { id: 'ind', label: 'Unidad individual', price: 3.50 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Entregas de cuchareables: 1:00 pm – 4:30 pm · Conservar refrigerado'
  },
  {
    id: 'cuchareable-franui',
    category: 'cuchareables',
    name: 'Cuchareable Franui',
    subtitle: 'Vainilla en tres leches, manjar, frutos rojos y Franui',
    description: 'Bizcocho de vainilla mojado en tres leches, manjar, trocitos de chocolate, salsa de frutos rojos y topping Franui. ¡Una mezcla dulce y adictiva!',
    price: 3.50,
    priceLabel: '$3.50',
    badge: 'Más pedido',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 8,
    usesCuchareablePrice: true,
    image: './assets/cuchareable-fresas.jpg',
    sizes: [
      { id: 'ind', label: 'Unidad individual', price: 3.50 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Entregas de cuchareables: 1:00 pm – 4:30 pm · Pago 100% transferencia'
  },
  {
    id: 'cuchareable-tres-leches',
    category: 'cuchareables',
    name: 'Cuchareable Tres Leches',
    subtitle: 'Bizcocho clásico mojado en tres leches',
    description: 'Nuestro clásico irresistible: bizcocho esponjoso artesanal mojado en nuestra receta cremosa de tres leches.',
    price: 3.50,
    priceLabel: '$3.50',
    badge: 'Clásico',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 6,
    usesCuchareablePrice: true,
    image: './assets/vasitos-frutos-rojos.jpg',
    sizes: [
      { id: 'ind', label: 'Unidad individual', price: 3.50 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Entregas de cuchareables: 1:00 pm – 4:30 pm · Preparado fresco'
  },
  {
    id: 'cuchareable-pistacho',
    category: 'cuchareables',
    name: 'Cuchareable Pistacho',
    subtitle: 'Chocolate en tres leches, frutos rojos y salsa de pistacho',
    description: 'Bizcocho de chocolate mojado en tres leches, salsa de frutos rojos y salsa cremosa de pistacho. Elaborado con ingredientes reales.',
    price: 3.50,
    priceLabel: '$3.50',
    badge: '¡Con Pistacho!',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 3,
    usesCuchareablePrice: true,
    image: './assets/cuchareable-chocomoka.jpg',
    sizes: [
      { id: 'ind', label: 'Unidad individual', price: 3.50 }
    ],
    allergens: ['🥜 Maní y Pistacho', '🥛 Lácteos / Lactosa', '🌾 Gluten'],
    allergenWarning: '⚠️ ALÉRGENO IMPORTANTE: Este postre contiene pistacho y maní (frutos secos), además de lácteos.',
    allowDedication: true,
    leadNote: 'Revisa los alérgenos antes de agendar · Entregas 1:00 pm – 4:30 pm'
  },
  {
    id: 'cuchareable-la-manaba',
    category: 'cuchareables',
    name: 'Cuchareable La Manaba',
    subtitle: 'Vainilla mojado en rompope artesanal y manjar',
    description: 'Bizcocho de vainilla mojado en rompope artesanal (¡es el único cuchareable que NO lleva tres leches!) acompañado de manjar suave.',
    price: 3.50,
    priceLabel: '$3.50',
    badge: 'Nuevo',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 5,
    usesCuchareablePrice: true,
    image: './assets/cuchareable-fresas.jpg',
    sizes: [
      { id: 'ind', label: 'Unidad individual', price: 3.50 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🥃 Rompope', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Receta especial sin tres leches · Contiene rompope y lácteos'
  },

  // ---------- POSTRES & TARTA VASCA ----------
  {
    id: 'tarta-vasca',
    category: 'postres',
    name: 'Tarta Vasca',
    subtitle: 'Cremosa por dentro, doradita y caramelizada por fuera',
    description: 'Nuestra auténtica Tarta Vasca (San Sebastián) horneada a alta temperatura para lograr ese interior súper cremoso y superficie caramelizada irresistible. Disponible por porción o torta entera.',
    price: 4.50,
    priceLabel: 'Desde $4.50',
    badge: 'Nuevo',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 6,
    usesTartaVascaPrice: true,
    image: './assets/cheesecake-frutos-rojos.jpg',
    sizes: [
      { id: 'slice', label: 'Porción individual', price: 4.50 },
      { id: 'whole', label: 'Torta entera · 8 porciones', price: 28.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🥚 Huevo', '🌾 Gluten'],
    allowDedication: true,
    leadNote: 'Puedes pedirla sola o acompañar con salsa de frutos rojos'
  },
  {
    id: 'cheesecake-frutos-rojos',
    category: 'postres',
    name: 'Cheesecake Frutos Rojos',
    subtitle: 'Cremoso con coulis artesanal, fresas y arándanos',
    description: 'Base crocante de galleta, relleno ultra cremoso de queso crema y cobertura brillante de frutos rojos con fresas, cerezas y arándanos frescos.',
    price: 4.50,
    priceLabel: 'Desde $4.50',
    badge: 'Más pedido',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 6,
    image: './assets/cheesecake-frutos-rojos.jpg',
    sizes: [
      { id: 'slice', label: 'Porción individual', price: 4.50 },
      { id: 'duo', label: 'Dúo (2 porciones)', price: 8.50 },
      { id: 'whole', label: 'Entero (8 porciones)', price: 24.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Fruta fresca seleccionada el día de tu entrega'
  },
  {
    id: 'vasitos-marmoleados',
    category: 'postres',
    name: 'Pack Vasitos Marmoleados (x6)',
    subtitle: 'Cheesecake frío marmoleado de frutos rojos',
    description: 'Seis vasitos listos para servir y sorprender en reuniones, oficina o celebraciones. Suave textura cremosa con espiral marmoleado artesanal de frutos rojos.',
    price: 18.00,
    priceLabel: '$18.00',
    badge: 'Para compartir',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/vasitos-frutos-rojos.jpg',
    sizes: [
      { id: 'pack6', label: 'Pack de 6 vasitos', price: 18.00 },
      { id: 'pack12', label: 'Pack de 12 vasitos', price: 34.00 }
    ],
    extraOptions: ['Frutos rojos marmoleado', 'Mix frutos rojos y maracuyá', 'Mix frutos rojos y chocolate'],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten'],
    allowDedication: true,
    leadNote: 'Mantener refrigerado hasta el momento de servir'
  },
  {
    id: 'tartaleta-fresa',
    category: 'postres',
    name: 'Tartaleta de Fresa Fresca',
    subtitle: 'Masa quebrada, crema pastelera y fresas brillosas',
    description: 'Deliciosa base horneada artesanalmente, rellena de crema pastelera suave de vainilla y coronada con abanico de fresas frescas y toque de menta.',
    price: 3.75,
    priceLabel: 'Desde $3.75',
    badge: 'Artesanal',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    trackStock: true,
    defaultStock: 8,
    image: './assets/tartaleta-fresa.jpg',
    sizes: [
      { id: 'unit', label: 'Individual (1 unidad)', price: 3.75 },
      { id: 'box4', label: 'Caja regalo (4 unidades)', price: 14.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Ideal para acompañar tu café de la tarde'
  },

  // ---------- FECHAS ESPECIALES / TEMPORADA (paquetes cerrados, NO armables) ----------
  {
    id: 'temp-navidad-chocobombas',
    category: 'temporada',
    name: 'Navidad: Caja Chocobombas (x4)',
    subtitle: 'Paquete cerrado de 4 chocobombas navideñas',
    description: 'Paquete cerrado edición navideña con 4 esferas de chocolate artesanal rellenas de cacao y mini malvaviscos, decoradas con temática festiva.',
    price: 12.00,
    priceLabel: '$12.00',
    badge: 'Navidad',
    popular: false,
    customizable: true,
    isBox: false,
    isClosedPackage: true,
    isEvent: false,
    image: './assets/bombas-chocolate.jpg',
    sizes: [
      { id: 'box4', label: 'Paquete cerrado · 4 chocobombas', price: 12.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten'],
    allowDedication: true,
    leadNote: 'Paquete cerrado de temporada (no armable individualmente)'
  },
  {
    id: 'temp-navidad-casita',
    category: 'temporada',
    name: 'Navidad: Kit Casita de Jengibre',
    subtitle: 'Kit completo para armar y decorar en familia',
    description: 'Incluye piezas horneadas de galleta de jengibre, glaseado listo para usar y dulces temáticos navideños para armar una casita adorable en casa.',
    price: 18.00,
    priceLabel: '$18.00',
    badge: 'Navidad',
    popular: false,
    customizable: true,
    isBox: false,
    isClosedPackage: true,
    isEvent: false,
    image: './assets/hero-banner.png',
    sizes: [
      { id: 'kit', label: 'Kit completo familiar', price: 18.00 }
    ],
    allergens: ['🌾 Gluten', '🥚 Huevo', '🥛 Lácteos / Lactosa'],
    allowDedication: true,
    leadNote: 'Paquete cerrado edición especial · Cupos limitados en diciembre'
  },
  {
    id: 'temp-madre-caja',
    category: 'temporada',
    name: 'Día de la Madre: Caja Variada Especial',
    subtitle: 'Cupcake de flor, galletas con manjar, mini pastelito y tarjetita',
    description: 'Nuestro paquete cerrado diseñado con muchísimo amor para mamá: 1 cupcake adornado de flor, galletas artesanales con manjar, 1 mini pastelito y tarjetita personalizada.',
    price: 22.00,
    priceLabel: '$22.00',
    badge: 'Edición Especial',
    popular: false,
    customizable: true,
    isBox: false,
    isClosedPackage: true,
    isEvent: false,
    image: './assets/pastel-coquette.jpg',
    sizes: [
      { id: 'box', label: 'Caja cerrada especial Día de la Madre', price: 22.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Incluye tarjetita dedicada · Disponible bajo reserva de temporada'
  },
  {
    id: 'temp-fechas-especiales',
    category: 'temporada',
    name: 'Paquetes San Valentín / Mujer / Hombre',
    subtitle: 'Cajas cerradas listas para sorprender en cada temporada',
    description: 'Lanzamos ediciones cerradas y temáticas para San Valentín / Amor y Amistad, Día de la Mujer y Día del Hombre. Incluye presentación lista para regalar y dedicatoria.',
    price: 16.00,
    priceLabel: '$16.00',
    badge: 'Temporada',
    popular: false,
    customizable: true,
    isBox: false,
    isClosedPackage: true,
    isEvent: false,
    image: './assets/pastel-cerezas.jpg',
    sizes: [
      { id: 'sv', label: 'Paquete Amor y Amistad / San Valentín', price: 16.00 },
      { id: 'mujer', label: 'Paquete Día de la Mujer', price: 16.00 },
      { id: 'hombre', label: 'Paquete Día del Hombre', price: 16.00 }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Paquetes cerrados de temporada (no armables)'
  },

  // ---------- OPCIONES SALUDABLES / FIT (Próximamente) ----------
  {
    id: 'fit-carrot-cake',
    category: 'fit',
    name: 'Carrot Cake Fit (con proteína)',
    subtitle: 'Zanahoria, especias suaves y proteína para público gym',
    description: 'Próximamente en Mishu-K: versión saludable de Carrot Cake enriquecida con proteína y menos azúcar, pensada para darte un gusto sin salirte de tus metas.',
    price: 5.00,
    priceLabel: 'Próximamente',
    badge: 'Próximamente',
    popular: false,
    comingSoon: true,
    customizable: false,
    isBox: false,
    isEvent: false,
    image: './assets/tartaleta-fresa.jpg',
    sizes: [],
    allergens: ['🥛 Lácteos / Lactosa', '🥚 Huevo', '🥜 Puede contener frutos secos'],
    allowDedication: false,
    leadNote: 'Escríbenos por WhatsApp para avisarte el día del lanzamiento Fit'
  },
  {
    id: 'fit-banana-cake',
    category: 'fit',
    name: 'Pastel de Banano Fit (con proteína)',
    subtitle: 'Banano maduro, proteína y textura húmeda deliciosa',
    description: 'Próximamente en Mishu-K: pastel saludable de banano con proteína, ideal como snack pre o post entreno en El Coca.',
    price: 5.00,
    priceLabel: 'Próximamente',
    badge: 'Próximamente',
    popular: false,
    comingSoon: true,
    customizable: false,
    isBox: false,
    isEvent: false,
    image: './assets/cuchareable-chocomoka.jpg',
    sizes: [],
    allergens: ['🥛 Lácteos / Lactosa', '🥚 Huevo'],
    allowDedication: false,
    leadNote: 'Toca “Avísame por WhatsApp” para ser de los primeros en probarlo'
  },

  // ---------- MESAS DE EVENTOS ----------
  {
    id: 'mesa-eventos',
    category: 'eventos',
    name: 'Mesa de Eventos Mishu-K',
    subtitle: 'Mix de bocaditos dulces y salados para celebraciones',
    description: 'Ideal para cumpleaños, baby showers, grados o reuniones en El Coca. Elige la combinación exacta de postres y bocaditos para tus invitados y añade los colores o temática de tu evento.',
    price: 45.00,
    priceLabel: 'Desde $45.00',
    badge: 'Eventos',
    popular: false,
    customizable: true,
    isBox: true,
    isEvent: true,
    requiresDeposit: true,
    image: './assets/mesas-eventos.png',
    sizes: [
      { id: 'p20', label: 'Paquete Íntimo · 20 bocaditos', price: 45.00, requiredTotal: 20 },
      { id: 'p40', label: 'Paquete Fiesta · 40 bocaditos', price: 85.00, requiredTotal: 40 },
      { id: 'p60', label: 'Paquete Gran Evento · 60 bocaditos', price: 125.00, requiredTotal: 60 }
    ],
    mixItems: [
      { id: 'mini_cheesecake', label: 'Mini cheesecakes de frutos rojos' },
      { id: 'mini_tartaleta', label: 'Mini tartaletas de fresa' },
      { id: 'trufas', label: 'Trufas artesanales de chocolate' },
      { id: 'mini_cuchareable', label: 'Mini cuchareables (surtidos)' },
      { id: 'empanaditas', label: 'Empanaditas y bocaditos de sal' }
    ],
    allergens: ['🥛 Lácteos / Lactosa', '🌾 Gluten', '🥚 Huevo'],
    allowDedication: true,
    leadNote: 'Abono 50% para separar fecha · Agendar con al menos 5 días de anticipación'
  }
];

export const DEFAULT_STOCK = Object.fromEntries(
  PRODUCTS.filter((p) => p.trackStock).map((p) => [p.id, Number(p.defaultStock ?? 0)])
);

export const HERO_SLIDES = [
  {
    id: 'hero-1',
    pill: '100% Tienda Online · El Coca',
    title: 'Robamos miradas y conquistamos paladares',
    subtitle: 'Agenda pasteles personalizados desde $8, cuchareables frescos con stock en vivo y Tarta Vasca. Sin crear cuenta.',
    image: './assets/hero-banner.png',
    primaryLabel: 'Ver menú y agendar',
    primaryAction: 'scroll-menu',
    secondaryLabel: 'Personalizar pastel',
    secondaryAction: 'open-coquette'
  },
  {
    id: 'hero-2',
    pill: 'Pasteles 8:00 am – 3:00 pm · Cuchareables 1:00 pm – 4:30 pm',
    title: 'Fechas especiales, fidelidad y mesas dulces',
    subtitle: 'Acumula 15 pedidos y gana 1 postre pequeño gratis (según disponibilidad). Además, te recordamos tus celebraciones.',
    image: './assets/mesas-eventos.png',
    primaryLabel: 'Ver Fechas Especiales',
    primaryAction: 'filter-temporada',
    secondaryLabel: 'Ver mi tarjeta de fidelidad',
    secondaryAction: 'go-lookup'
  }
];

export const DEFAULT_TEMPLATES = {
  received: '¡Hola {cliente}! 💙 Recibimos tu pedido *#{codigo}* en *Mishu-K*:\n\n{productos}\n📅 Entrega: {fecha} · {hora}\n📍 Domicilio: {direccion}\n💌 Dedicatoria: {dedicatoria}\n💵 Total: {total}\n\nEn breve te confirmamos disponibilidad y comprobante. ¡Miau, gracias por elegirnos! 🐱✨',
  confirmed: '¡Hola {cliente}! 💙 Tu pedido *#{codigo}* en *Mishu-K* ya quedó *AGENDADO* ✅\n\n📅 Fecha: {fecha}\n⏰ Horario: {hora}\n📍 Entrega a domicilio: {direccion}\n💵 Total: {total}\n\n¡Lo prepararemos con muchísimo cariño para ti! ✨',
  deposit: '¡Hola {cliente}! 💙 Para separar definitivamente tu cupo del pedido *#{codigo}* ({fecha} · {hora}) en *Mishu-K*, recuerda enviarnos el *abono del 50%* ({abono}) y el comprobante por aquí. (Los gatitos de Mishu-K no tienen sueltos, preferimos transferencia 🐱💙).',
  balance_reminder: '¡Hola {cliente}! 🐱💙 Te recordamos que tu pedido *#{codigo}* se entrega el *{fecha}* ({hora}).\n\n💵 Saldo restante (50%): *{saldo}*\n\nComo los gatitos de Mishu-K no tienen sueltos, preferimos *transferencia bancaria* antes de la entrega. ¡Nos ayudas enviando el comprobante por aquí! ✨',
  preparing: '¡Hola {cliente}! 🧁✨ Ya empezamos a preparar tu pedido *#{codigo}* en *Mishu-K* para que llegue fresquito el {fecha} ({hora}). ¡Te avisamos apenas vaya en camino! 💙',
  ready: '¡Hola {cliente}! 🛵💙 Tu pedido *#{codigo}* de *Mishu-K* ya está *LISTO Y EN CAMINO* a {direccion}. ¡Que lo disfrutes muchísimo! ✨',
  thanks: '¡Gracias por tu compra, {cliente}! 💙 Esperamos que hayas disfrutado tu pedido *#{codigo}* de *Mishu-K*. ¡Gracias por tu compra, disfrútalo! 🧁✨ Recuerda que cada pedido suma para tu tarjeta de fidelidad (15 = 1 postre pequeño gratis).',
  celebration_reminder: '¡Hola {cliente}! 💙 En *Mishu-K* recordamos con cariño que en *{dias} días* es *{celebracion}* ({fecha}). 🎂✨ ¿Te gustaría agendar con tiempo {sugerencia} para celebrar y no quedarte sin cupo?',
  stock_available: '¡Hola! 💙 Ya hay postres y cuchareables frescos disponibles hoy en *Mishu-K*:\n\n{lista}\n\n⏰ Entregas de cuchareables: 1:00 pm – 4:30 pm\n¡Reserva antes de que se acaben! 🐱✨'
};

export const DEFAULT_SETTINGS = {
  businessName: 'Mishu-K',
  subtitle: 'Coffee & Desserts',
  city: 'El Coca, Ecuador',
  isOnlineOnly: true,
  whatsapp: '593981147393',
  countryCode: '593',
  instagram: 'mishuk_ec',
  openDays: [5, 6, 0], // Viernes (5), Sábado (6), Domingo (0)
  allowSpecialWeekdays: true,
  cakeTimeSlots: ['08:00 - 10:00', '10:00 - 12:00', '12:00 - 14:00', '14:00 - 15:00'],
  dessertTimeSlots: ['13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:30'],
  timeSlots: ['08:00 - 10:00', '10:00 - 12:00', '12:00 - 14:00', '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:30'],
  cuchareablePrice: 3.50,
  tartaVascaSlicePrice: 4.50,
  tartaVascaWholePrice: 28.00,
  loyaltyGoal: 15,
  blockedDates: [], // [{ date: 'YYYY-MM-DD', reason: 'Feriado' }]
  dailyCapacity: 8,
  deliveryFee: 2.00,
  pinEnabled: true,
  adminPin: '1234',
  notificationsEnabled: false,
  templates: { ...DEFAULT_TEMPLATES }
};

// Local date helper (nunca usar new Date("YYYY-MM-DD"))
export function formatLocalYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function nextDayOffset(fromDate, targetDayIndex) {
  const d = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const diff = (targetDayIndex - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + diff);
  return formatLocalYMD(d);
}

function addDaysLocal(baseDate, days) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + days);
  return formatLocalYMD(d);
}

export function createSeedOrders() {
  const now = new Date();
  const today = formatLocalYMD(now);
  const tomorrow = addDaysLocal(now, 1);
  const fri = nextDayOffset(now, 5);
  const sat = nextDayOffset(now, 6);
  const sun = nextDayOffset(now, 0);

  return [
    {
      id: 'ord-demo-1',
      code: 'MK-2401',
      status: 'confirmed',
      paymentStatus: 'deposit',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 95).toISOString(),
      deliveryDate: tomorrow,
      timeSlot: '10:00 - 12:00',
      exactTime: '11:00',
      isSpecialDay: true,
      orderKind: 'cake',
      deliveryMode: 'delivery',
      address: 'Av. 9 de Octubre y Napo',
      sector: 'Centro',
      reference: 'Casa celeste frente al parque, timbre izquierdo',
      forWhom: 'Valeria Paredes (hermana)',
      depositorName: 'Camila Paredes',
      depositAmount: 19.50,
      balanceDue: 19.50,
      referencePhoto: '',
      paymentReceipt1: '',
      paymentReceipt2: '',
      customer: {
        cedula: '2200456789',
        name: 'Camila Paredes',
        whatsapp: '0994123456',
        email: 'camila.paredes@correo.com'
      },
      items: [
        {
          productId: 'pastel-coquette',
          name: 'Pastel Coquette Personalizado',
          image: './assets/pastel-coquette.jpg',
          sizeLabel: '8 a 10 porciones',
          unitPrice: 37.00,
          qty: 1,
          flavor: 'Chocolate',
          filling: 'Ganache de chocolate',
          cakeColor: 'Celeste pastel con lazos blancos',
          forWhom: 'Valeria Paredes (hermana)',
          dedication: '¡Feliz Cumpleaños Valeria! 🎂💙',
          notes: 'Lazos celestes y corazones blancos',
          mix: null
        }
      ],
      subtotal: 37.00,
      deliveryFee: 2.00,
      total: 39.00,
      notes: 'Escribir antes de salir a entregar.',
      adminNotes: 'Abonó 50% por transferencia Pichincha.'
    },
    {
      id: 'ord-demo-2',
      code: 'MK-2402',
      status: 'pending',
      paymentStatus: 'unpaid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 12).toISOString(),
      deliveryDate: tomorrow,
      timeSlot: '14:00 - 15:00',
      exactTime: '14:30',
      isSpecialDay: false,
      orderKind: 'dessert',
      deliveryMode: 'delivery',
      address: 'Barrio El Paraíso, calle Los Ríos Mz. 4',
      sector: 'El Paraíso',
      reference: 'Junto a farmacia San Francisco',
      forWhom: '',
      depositorName: 'Mateo Zambrano',
      depositAmount: 0,
      balanceDue: 12.50,
      customer: {
        cedula: '2200123456',
        name: 'Mateo Zambrano',
        whatsapp: '0987654321',
        email: 'mateo.z@correo.com'
      },
      items: [
        {
          productId: 'cuchareable-chocomoka',
          name: 'Cuchareable Choco Moka',
          image: './assets/cuchareable-chocomoka.jpg',
          sizeLabel: 'Unidad individual',
          unitPrice: 3.50,
          qty: 2,
          dedication: 'Te quiero muchísimo ✨',
          notes: '',
          mix: null
        },
        {
          productId: 'cuchareable-pistacho',
          name: 'Cuchareable Pistacho',
          image: './assets/cuchareable-chocomoka.jpg',
          sizeLabel: 'Unidad individual',
          unitPrice: 3.50,
          qty: 1,
          dedication: '',
          notes: 'Sin problema con pistacho/maní',
          mix: null
        }
      ],
      subtotal: 10.50,
      deliveryFee: 2.00,
      total: 12.50,
      notes: 'Es sorpresa de aniversario.',
      adminNotes: ''
    },
    {
      id: 'ord-demo-3',
      code: 'MK-2403',
      status: 'preparing',
      paymentStatus: 'paid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 44).toISOString(),
      deliveryDate: today,
      timeSlot: '13:00 - 14:00',
      exactTime: '13:30',
      isSpecialDay: false,
      orderKind: 'dessert',
      deliveryMode: 'delivery',
      address: 'Av. Alejandro Labaka km 1',
      sector: 'La Victoria',
      reference: 'Edificio blanco portón negro',
      depositorName: 'Sofía Medina',
      depositAmount: 34.50,
      balanceDue: 0,
      customer: {
        cedula: '2200778899',
        name: 'Sofía Medina',
        whatsapp: '0998877665',
        email: 'sofia.medina@correo.com'
      },
      items: [
        {
          productId: 'tarta-vasca',
          name: 'Tarta Vasca',
          image: './assets/cheesecake-frutos-rojos.jpg',
          sizeLabel: 'Torta entera · 8 porciones',
          unitPrice: 28.00,
          qty: 1,
          dedication: '¡Felicidades por tu logro! 🎉',
          notes: '',
          mix: null
        },
        {
          productId: 'cuchareable-la-manaba',
          name: 'Cuchareable La Manaba',
          image: './assets/cuchareable-fresas.jpg',
          sizeLabel: 'Unidad individual',
          unitPrice: 4.50,
          qty: 1,
          dedication: '',
          notes: '',
          mix: null
        }
      ],
      subtotal: 32.50,
      deliveryFee: 2.00,
      total: 34.50,
      notes: '',
      adminNotes: 'Pagado completo.'
    },
    {
      id: 'ord-demo-4',
      code: 'MK-2404',
      status: 'confirmed',
      paymentStatus: 'deposit',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 70).toISOString(),
      deliveryDate: sun,
      timeSlot: '10:00 - 12:00',
      exactTime: '11:30',
      isSpecialDay: false,
      orderKind: 'cake',
      deliveryMode: 'delivery',
      address: 'Urbanización Las Palmas, casa 12',
      sector: 'Las Palmas',
      reference: 'Portón azul',
      forWhom: 'Baby Shower Luciana',
      depositorName: 'Andrea Villavicencio',
      depositAmount: 43.50,
      balanceDue: 43.50,
      customer: {
        cedula: '2200334455',
        name: 'Andrea Villavicencio',
        whatsapp: '0983322110',
        email: ''
      },
      items: [
        {
          productId: 'mesa-eventos',
          name: 'Mesa de Eventos Mishu-K',
          image: './assets/mesas-eventos.png',
          sizeLabel: 'Paquete Fiesta · 40 bocaditos',
          unitPrice: 85.00,
          qty: 1,
          dedication: 'Baby Shower Luciana 💙',
          notes: 'Cintas en celeste pastel y blanco',
          mix: [
            { label: 'Mini cheesecakes de frutos rojos', qty: 10 },
            { label: 'Mini tartaletas de fresa', qty: 10 },
            { label: 'Trufas artesanales de chocolate', qty: 10 },
            { label: 'Empanaditas y bocaditos de sal', qty: 10 }
          ]
        }
      ],
      subtotal: 85.00,
      deliveryFee: 2.00,
      total: 87.00,
      notes: 'Coordinar ubicación exacta una hora antes.',
      adminNotes: 'Anticipo 50% recibido.'
    },
    {
      id: 'ord-demo-5',
      code: 'MK-2405',
      status: 'delivered',
      paymentStatus: 'paid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      deliveryDate: fri,
      timeSlot: '08:00 - 10:00',
      exactTime: '09:00',
      isSpecialDay: false,
      orderKind: 'cake',
      deliveryMode: 'delivery',
      address: 'Av. 9 de Octubre y Napo',
      sector: 'Centro',
      reference: 'Casa celeste',
      forWhom: 'Mi novio Leider',
      depositorName: 'Camila Paredes',
      depositAmount: 10.00,
      balanceDue: 0,
      customer: {
        cedula: '2200456789',
        name: 'Camila Paredes',
        whatsapp: '0994123456',
        email: 'camila.paredes@correo.com'
      },
      items: [
        {
          productId: 'pastel-cerezas',
          name: 'Pastel Vintage Cerezas',
          image: './assets/pastel-cerezas.jpg',
          sizeLabel: 'Mini · 2 porciones',
          unitPrice: 8.00,
          qty: 1,
          flavor: 'Vainilla',
          filling: 'Manjar (fijo)',
          forWhom: 'Mi novio Leider',
          dedication: 'Te amo 💙',
          notes: '',
          mix: null
        }
      ],
      subtotal: 8.00,
      deliveryFee: 2.00,
      total: 10.00,
      notes: '',
      adminNotes: 'Entregado y feliz.'
    },
    {
      id: 'ord-demo-6',
      code: 'MK-2406',
      status: 'delivered',
      paymentStatus: 'paid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 20).toISOString(),
      deliveryDate: sat,
      timeSlot: '14:00 - 15:00',
      exactTime: '',
      isSpecialDay: false,
      orderKind: 'dessert',
      deliveryMode: 'delivery',
      address: 'Av. 9 de Octubre y Napo',
      sector: 'Centro',
      reference: 'Casa celeste',
      depositorName: 'Camila Paredes',
      depositAmount: 16.00,
      balanceDue: 0,
      customer: {
        cedula: '2200456789',
        name: 'Camila Paredes',
        whatsapp: '0994123456',
        email: 'camila.paredes@correo.com'
      },
      items: [
        {
          productId: 'cuchareable-franui',
          name: 'Cuchareable Franui',
          image: './assets/cuchareable-fresas.jpg',
          sizeLabel: 'Unidad individual',
          unitPrice: 3.50,
          qty: 4,
          dedication: '',
          notes: '',
          mix: null
        }
      ],
      subtotal: 14.00,
      deliveryFee: 2.00,
      total: 16.00,
      notes: '',
      adminNotes: ''
    },
    {
      id: 'ord-demo-7',
      code: 'MK-2407',
      status: 'delivered',
      paymentStatus: 'paid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 28).toISOString(),
      deliveryDate: sun,
      timeSlot: '15:00 - 16:30',
      exactTime: '',
      isSpecialDay: false,
      orderKind: 'dessert',
      deliveryMode: 'delivery',
      address: 'Barrio El Paraíso',
      sector: 'El Paraíso',
      reference: 'Farmacia San Francisco',
      depositorName: 'Mateo Zambrano',
      depositAmount: 9.00,
      balanceDue: 0,
      customer: {
        cedula: '2200123456',
        name: 'Mateo Zambrano',
        whatsapp: '0987654321',
        email: 'mateo.z@correo.com'
      },
      items: [
        {
          productId: 'cuchareable-tres-leches',
          name: 'Cuchareable Tres Leches',
          image: './assets/vasitos-frutos-rojos.jpg',
          sizeLabel: 'Unidad individual',
          unitPrice: 3.50,
          qty: 2,
          dedication: '',
          notes: '',
          mix: null
        }
      ],
      subtotal: 7.00,
      deliveryFee: 2.00,
      total: 9.00,
      notes: '',
      adminNotes: ''
    },
    {
      id: 'ord-demo-8',
      code: 'MK-2408',
      status: 'delivered',
      paymentStatus: 'paid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 30).toISOString(),
      deliveryDate: today,
      timeSlot: '13:00 - 14:00',
      exactTime: '',
      isSpecialDay: false,
      orderKind: 'cake',
      deliveryMode: 'delivery',
      address: 'Barrio Central',
      sector: 'Centro',
      reference: 'Frente a la iglesia',
      forWhom: 'Mi esposa Gabriela',
      depositorName: 'Diego Morales',
      depositAmount: 50.00,
      balanceDue: 0,
      customer: {
        cedula: '2200991122',
        name: 'Diego Morales',
        whatsapp: '0995544332',
        email: ''
      },
      items: [
        {
          productId: 'pastel-cumple',
          name: 'Pastel Cumpleaños Temático',
          image: './assets/pastel-cumple.jpg',
          sizeLabel: 'Mediano · 12 a 15 porciones',
          unitPrice: 48.00,
          qty: 1,
          flavor: 'Vainilla',
          filling: 'Frutos rojos con crema',
          forWhom: 'Mi esposa Gabriela',
          dedication: '¡Feliz cumpleaños mi amor!',
          notes: '',
          mix: null
        }
      ],
      subtotal: 48.00,
      deliveryFee: 2.00,
      total: 50.00,
      notes: '',
      adminNotes: ''
    }
  ];
}

export function createSeedCelebrations() {
  const now = new Date();
  return [
    {
      id: 'cel-demo-1',
      isDemo: true,
      customer: {
        cedula: '2200456789',
        name: 'Camila Paredes',
        whatsapp: '0994123456',
        email: 'camila.paredes@correo.com'
      },
      type: 'cumpleanos',
      title: 'Cumpleaños de mamá',
      date: addDaysLocal(now, 3),
      notifyDaysBefore: 5,
      preferredProduct: 'Pastel Coquette celeste (12–15 porciones)',
      channel: 'whatsapp',
      remindedForYear: null,
      notes: 'Le encantan los sabores de frutos rojos y poco azúcar.',
      createdAt: now.toISOString()
    },
    {
      id: 'cel-demo-2',
      isDemo: true,
      customer: {
        cedula: '2200123456',
        name: 'Mateo Zambrano',
        whatsapp: '0987654321',
        email: 'mateo.z@correo.com'
      },
      type: 'aniversario',
      title: 'Aniversario con Daniela',
      date: addDaysLocal(now, 6),
      notifyDaysBefore: 7,
      preferredProduct: 'Cuchareables Franui + Choco Moka',
      channel: 'whatsapp',
      remindedForYear: null,
      notes: 'Prefiere entrega tipo 3:00 pm sorpresa.',
      createdAt: now.toISOString()
    },
    {
      id: 'cel-demo-3',
      isDemo: true,
      customer: {
        cedula: '2200778899',
        name: 'Sofía Medina',
        whatsapp: '0998877665',
        email: 'sofia.medina@correo.com'
      },
      type: 'evento',
      title: 'Reunión familiar de fin de mes',
      date: addDaysLocal(now, 12),
      notifyDaysBefore: 7,
      preferredProduct: 'Tarta Vasca entera',
      channel: 'whatsapp',
      remindedForYear: null,
      notes: 'Siempre pide vasitos marmoleados y tartaletas.',
      createdAt: now.toISOString()
    }
  ];
}

export function createSeedReviews() {
  const now = new Date();
  return [
    {
      id: 'rev-demo-1',
      isDemo: true,
      customerName: 'Camila Paredes',
      rating: 5,
      productTag: 'Pastel Coquette Personalizado',
      comment: '¡Quedó hermoso el pastel celeste! El ganache de chocolate estuvo increíble y la entrega súper puntual.',
      status: 'approved',
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 6).toISOString()
    },
    {
      id: 'rev-demo-2',
      isDemo: true,
      customerName: 'Sofía Medina',
      rating: 5,
      productTag: 'Cuchareable La Manaba',
      comment: 'Ameee La Manaba con rompope, de verdad se nota el toque artesanal. ¡10/10!',
      status: 'approved',
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 4).toISOString()
    },
    {
      id: 'rev-demo-3',
      isDemo: true,
      customerName: 'Mateo Zambrano',
      rating: 5,
      productTag: 'Cuchareable Franui',
      comment: 'El Franui y el Choco Moka volaron en mi casa. Ya quiero volver a pedir cuando abran stock.',
      status: 'approved',
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2).toISOString()
    },
    {
      id: 'rev-demo-4',
      isDemo: true,
      customerName: 'Diego Morales',
      rating: 5,
      productTag: 'Pastel Cumpleaños Temático',
      comment: 'Excelente atención y el pastel de 12–15 porciones alcanzó perfecto para todos. ¡Recomendadísima!',
      status: 'pending',
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString()
    }
  ];
}
