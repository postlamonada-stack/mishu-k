// Datos oficiales y catálogo de Mishu-K · Coffee & Desserts (El Coca, Ecuador)

export const CATEGORIES = [
  { id: 'all', name: 'Todo el menú', shortName: 'Todo', image: './assets/hero-banner.png', emoji: '✨' },
  { id: 'pasteles', name: 'Pasteles Personalizados', shortName: 'Pasteles', image: './assets/pastel-coquette.jpg', emoji: '🎂' },
  { id: 'cuchareables', name: 'Cuchareables', shortName: 'Cuchareables', image: './assets/cuchareable-fresas.jpg', emoji: '🥄' },
  { id: 'postres', name: 'Postres & Cheesecakes', shortName: 'Postres', image: './assets/cheesecake-frutos-rojos.jpg', emoji: '🍓' },
  { id: 'bombas', name: 'Bombas de Chocolate', shortName: 'Bombas', image: './assets/bombas-chocolate.jpg', emoji: '🍫' },
  { id: 'eventos', name: 'Mesas de Eventos', shortName: 'Eventos', image: './assets/mesas-eventos.png', emoji: '🎉' }
];

export const FLAVORS = [
  'Vainilla con chispas',
  'Chocolate húmedo',
  'Red Velvet',
  'Tres leches',
  'Limón y arándanos',
  'Moka / Café artesanal'
];

export const FILLINGS = [
  'Manjar (dulce de leche)',
  'Crema de queso suave',
  'Ganache de chocolate',
  'Frutos rojos con crema',
  'Nutella artesanal',
  'Crema pastelera de vainilla'
];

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
  { id: 'paid', label: 'Pagado', color: '#188253', bg: '#E4F7EE' }
];

export const PRODUCTS = [
  {
    id: 'pastel-coquette',
    category: 'pasteles',
    name: 'Pastel Coquette Personalizado',
    subtitle: 'Lazos, corazones y dedicatoria hecha a mano',
    description: 'Nuestro diseño más pedido en El Coca. Decoración delicada estilo vintage con lazos de satín, corazones y tu mensaje personalizado. Disponible en tonos celeste, rosa, blanco o a tu gusto.',
    price: 28.00,
    priceLabel: 'Desde $28.00',
    badge: 'Más pedido',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/pastel-coquette.jpg',
    sizes: [
      { id: '8p', label: 'Pequeño · 8 porciones', price: 28.00 },
      { id: '15p', label: 'Mediano · 15 porciones', price: 38.00 },
      { id: '25p', label: 'Grande · 25 porciones', price: 54.00 }
    ],
    flavors: FLAVORS,
    fillings: FILLINGS,
    allowDedication: true,
    leadNote: 'Ideal agendar con 2 días de anticipación'
  },
  {
    id: 'pastel-cerezas',
    category: 'pasteles',
    name: 'Pastel Vintage Cerezas',
    subtitle: 'Estilo retro con bordes en crema y cerezas',
    description: 'Clásico pastel vintage decorado a manga con bordes en contraste, lazos finos y cerezas dibujadas. Perfecto para cumpleaños elegantes, fotos y celebraciones íntimas.',
    price: 26.00,
    priceLabel: 'Desde $26.00',
    badge: 'Personalizable',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/pastel-cerezas.jpg',
    sizes: [
      { id: '8p', label: 'Pequeño · 8 porciones', price: 26.00 },
      { id: '15p', label: 'Mediano · 15 porciones', price: 36.00 },
      { id: '25p', label: 'Grande · 25 porciones', price: 52.00 }
    ],
    flavors: FLAVORS,
    fillings: FILLINGS,
    allowDedication: true,
    leadNote: 'Puedes elegir el color de los bordes'
  },
  {
    id: 'pastel-cumple',
    category: 'pasteles',
    name: 'Pastel Cumpleaños Temático',
    subtitle: 'Con toppers, perlas y estilo divertido',
    description: 'Torta alta personalizada con toppers impresos o mensajes divertidos, grageas de colores y perlas comestibles. Cuéntanos tu temática y la hacemos realidad.',
    price: 30.00,
    priceLabel: 'Desde $30.00',
    badge: 'Temático',
    popular: false,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/pastel-cumple.jpg',
    sizes: [
      { id: '10p', label: 'Clásico · 10 porciones', price: 30.00 },
      { id: '15p', label: 'Mediano · 15 porciones', price: 42.00 },
      { id: '25p', label: 'Celebración · 25 porciones', price: 58.00 }
    ],
    flavors: FLAVORS,
    fillings: FILLINGS,
    allowDedication: true,
    leadNote: 'Incluye decoración básica; fotos/toppers se coordinan por WhatsApp'
  },
  {
    id: 'cuchareable-chocomoka',
    category: 'cuchareables',
    name: 'Cuchareable Choco Moka',
    subtitle: 'Crema de café, cacao húmedo y crumble',
    description: 'Postre cremoso para disfrutar a cucharadas: bizcocho húmedo de chocolate, mousse suave de moka, hilos de dulce de leche y crumble crujiente de cacao. ¡Irresistible para amantes del café!',
    price: 5.50,
    priceLabel: 'Desde $5.50',
    badge: 'Favorito',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/cuchareable-chocomoka.jpg',
    sizes: [
      { id: 'ind', label: 'Individual (250 ml)', price: 5.50 },
      { id: 'share', label: 'Para compartir (500 ml)', price: 9.50 }
    ],
    extraOptions: ['Sin topping extra', 'Extra crumble de chocolate', 'Doble salsa de café'],
    allowDedication: true,
    leadNote: 'Conservar refrigerado · Incluye sticker Mishu-K'
  },
  {
    id: 'cuchareable-fresas',
    category: 'cuchareables',
    name: 'Cuchareable Fresas con Crema',
    subtitle: 'Fresas frescas, arándanos y crema batida',
    description: 'Nuestra receta más dulce y fresca: capas suaves de bizcocho, crema de la casa ligeramente rosada, fresas picadas y arándanos seleccionados. Sellado con nuestro sticker "¡Disfrútalo!".',
    price: 5.50,
    priceLabel: 'Desde $5.50',
    badge: 'Más pedido',
    popular: true,
    customizable: true,
    isBox: false,
    isEvent: false,
    image: './assets/cuchareable-fresas.jpg',
    sizes: [
      { id: 'ind', label: 'Individual (250 ml)', price: 5.50 },
      { id: 'share', label: 'Para compartir (500 ml)', price: 9.50 }
    ],
    extraOptions: ['Clásico con fresas y arándanos', 'Extra leche condensada', 'Con chispas de chocolate blanco'],
    allowDedication: true,
    leadNote: 'Preparado el mismo día de entrega'
  },
  {
    id: 'caja-mix-cuchareables',
    category: 'cuchareables',
    name: 'Caja Mix de 4 Cuchareables',
    subtitle: 'Arma tu caja eligiendo la cantidad de cada sabor',
    description: 'Combina tus 4 cuchareables favoritos como tú prefieras usando los botones + y −. Ideal para regalar, compartir en familia o probar varios sabores de Mishu-K.',
    price: 20.00,
    priceLabel: '$20.00',
    badge: 'Arma tu caja',
    popular: false,
    customizable: true,
    isBox: true,
    isEvent: false,
    image: './assets/cuchareable-fresas.jpg',
    sizes: [
      { id: 'box4', label: 'Caja de 4 cuchareables', price: 20.00, requiredTotal: 4 },
      { id: 'box6', label: 'Caja de 6 cuchareables', price: 29.00, requiredTotal: 6 }
    ],
    mixItems: [
      { id: 'choco_moka', label: 'Choco Moka' },
      { id: 'fresas_crema', label: 'Fresas con Crema' },
      { id: 'frutos_rojos', label: 'Frutos Rojos' },
      { id: 'tres_leches', label: 'Tres Leches Clásico' },
      { id: 'oreo_cream', label: 'Oreo Cream' },
      { id: 'maracuya', label: 'Maracuyá Cremoso' }
    ],
    allowDedication: true,
    leadNote: 'Incluye tarjetita personalizada gratis'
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
    image: './assets/cheesecake-frutos-rojos.jpg',
    sizes: [
      { id: 'slice', label: 'Porción individual', price: 4.50 },
      { id: 'duo', label: 'Dúo (2 porciones)', price: 8.50 },
      { id: 'whole', label: 'Entero (8 porciones)', price: 24.00 }
    ],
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
    image: './assets/tartaleta-fresa.jpg',
    sizes: [
      { id: 'unit', label: 'Individual (1 unidad)', price: 3.75 },
      { id: 'box4', label: 'Caja regalo (4 unidades)', price: 14.00 }
    ],
    allowDedication: true,
    leadNote: 'Ideal para acompañar tu café de la tarde'
  },
  {
    id: 'bombas-chocolate',
    category: 'bombas',
    name: 'Caja Bombas de Chocolate',
    subtitle: 'Chocolate artesanal relleno de cacao y malvaviscos',
    description: 'Esferas de chocolate listas para derretirse en leche caliente y revelar su interior de cacao cremoso y mini malvaviscos. ¡Arma tu caja con los sabores que prefieras!',
    price: 12.00,
    priceLabel: 'Desde $12.00',
    badge: 'Arma tu caja',
    popular: false,
    customizable: true,
    isBox: true,
    isEvent: false,
    image: './assets/bombas-chocolate.jpg',
    sizes: [
      { id: 'box4', label: 'Caja de 4 bombas', price: 12.00, requiredTotal: 4 },
      { id: 'box6', label: 'Caja de 6 bombas', price: 17.00, requiredTotal: 6 }
    ],
    mixItems: [
      { id: 'clasico', label: 'Chocolate clásico + malvaviscos' },
      { id: 'blanco', label: 'Chocolate blanco y chispas' },
      { id: 'moka', label: 'Café moka intenso' },
      { id: 'cookies', label: 'Cookies & Cream' }
    ],
    allowDedication: true,
    leadNote: 'Puedes pedir decoración en tonos celestes o temáticos'
  },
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
    allowDedication: true,
    leadNote: 'Recomendado agendar con al menos 5 días de anticipación'
  }
];

export const HERO_SLIDES = [
  {
    id: 'hero-1',
    pill: '100% Tienda Online · El Coca',
    title: 'Robamos miradas y conquistamos paladares',
    subtitle: 'Agenda pasteles personalizados, cuchareables, postres y mesas de eventos en menos de 1 minuto. Sin crear cuenta.',
    image: './assets/hero-banner.png',
    primaryLabel: 'Ver menú y agendar',
    primaryAction: 'scroll-menu',
    secondaryLabel: 'Personalizar pastel',
    secondaryAction: 'open-coquette'
  },
  {
    id: 'hero-2',
    pill: 'Entregas Vie – Dom · 1:00 pm a 5:00 pm',
    title: 'Mesas dulces y detalles para tus celebraciones',
    subtitle: 'Arma tu combinación exacta de bocaditos, añade un mensaje personalizado y recibe recordatorios para tus fechas especiales.',
    image: './assets/mesas-eventos.png',
    primaryLabel: 'Armar Mesa de Eventos',
    primaryAction: 'open-eventos',
    secondaryLabel: 'Guardar fecha especial',
    secondaryAction: 'go-lookup'
  }
];

export const DEFAULT_TEMPLATES = {
  received: '¡Hola {cliente}! 💙 Recibimos tu pedido *#{codigo}* en *Mishu-K*:\n\n{productos}\n📅 Entrega: {fecha} · {hora}\n📍 Domicilio: {direccion}\n💌 Dedicatoria: {dedicatoria}\n💵 Total estimado: {total}\n\nEn breve te confirmamos disponibilidad y datos para el abono. ¡Gracias por elegirnos! ✨',
  confirmed: '¡Hola {cliente}! 💙 Tu pedido *#{codigo}* en *Mishu-K* ya quedó *AGENDADO* ✅\n\n📅 Fecha: {fecha}\n⏰ Horario: {hora}\n📍 Entrega a domicilio: {direccion}\n💵 Total: {total}\n\n¡Lo prepararemos con muchísimo cariño para ti! ✨',
  deposit: '¡Hola {cliente}! 💙 Para separar definitivamente tu cupo del pedido *#{codigo}* ({fecha} · {hora}) en *Mishu-K*, puedes realizar un abono del 50% y enviarnos el comprobante por aquí. ¡Gracias por confiar en nosotros! 🧁',
  preparing: '¡Hola {cliente}! 🧁✨ Ya empezamos a preparar tu pedido *#{codigo}* en *Mishu-K* para que llegue fresquito el {fecha} ({hora}). ¡Te avisamos apenas vaya en camino! 💙',
  ready: '¡Hola {cliente}! 🛵💙 Tu pedido *#{codigo}* de *Mishu-K* ya está *LISTO Y EN CAMINO* a {direccion}. ¡Que lo disfrutes muchísimo! ✨',
  thanks: '¡Gracias por tu compra, {cliente}! 💙 Esperamos que hayas disfrutado tu pedido *#{codigo}* de *Mishu-K*. ¡Gracias por tu compra, disfrútalo! 🧁✨ Si tienes una próxima fecha especial, cuéntanos y te recordamos agendar con tiempo.',
  celebration_reminder: '¡Hola {cliente}! 💙 En *Mishu-K* recordamos con cariño que en *{dias} días* es *{celebracion}* ({fecha}). 🎂✨ ¿Te gustaría agendar con tiempo {sugerencia} para celebrar y no quedarte sin cupo?'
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
  allowSpecialWeekdays: true, // Lun–Jue visibles como "Bajo coordinación especial"
  timeSlots: ['13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00'],
  dailyCapacity: 6,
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
  d.setDate(d.getDate() + (diff === 0 ? 0 : diff));
  return formatLocalYMD(d);
}

function addDaysLocal(baseDate, days) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + days);
  return formatLocalYMD(d);
}

export function createSeedOrders() {
  const now = new Date();
  const fri = nextDayOffset(now, 5);
  const sat = nextDayOffset(now, 6);
  const sun = nextDayOffset(now, 0);
  const today = formatLocalYMD(now);

  return [
    {
      id: 'ord-demo-1',
      code: 'MK-2401',
      status: 'pending',
      paymentStatus: 'unpaid',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 95).toISOString(),
      deliveryDate: fri,
      timeSlot: '14:00 - 15:00',
      exactTime: '14:30',
      isSpecialDay: false,
      deliveryMode: 'delivery',
      address: 'Av. 9 de Octubre y Napo',
      sector: 'Centro',
      reference: 'Casa celeste frente al parque, timbre izquierdo',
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
          sizeLabel: 'Mediano · 15 porciones',
          unitPrice: 38.00,
          qty: 1,
          flavor: 'Red Velvet',
          filling: 'Crema de queso suave',
          dedication: '¡Feliz Cumpleaños Valeria! 🎂💙',
          notes: 'Lazos celestes y corazones blancos',
          mix: null
        }
      ],
      subtotal: 38.00,
      deliveryFee: 2.00,
      total: 40.00,
      notes: 'Escribir antes de salir a entregar.',
      adminNotes: ''
    },
    {
      id: 'ord-demo-2',
      code: 'MK-2402',
      status: 'confirmed',
      paymentStatus: 'deposit',
      isDemo: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 20).toISOString(),
      deliveryDate: sat,
      timeSlot: '15:00 - 16:00',
      exactTime: '',
      isSpecialDay: false,
      deliveryMode: 'delivery',
      address: 'Barrio El Paraíso, calle Los Ríos Mz. 4',
      sector: 'El Paraíso',
      reference: 'Junto a farmacia San Francisco',
      customer: {
        cedula: '2200123456',
        name: 'Mateo Zambrano',
        whatsapp: '0987654321',
        email: 'mateo.z@correo.com'
      },
      items: [
        {
          productId: 'caja-mix-cuchareables',
          name: 'Caja Mix de 4 Cuchareables',
          image: './assets/cuchareable-fresas.jpg',
          sizeLabel: 'Caja de 4 cuchareables',
          unitPrice: 20.00,
          qty: 1,
          dedication: 'Te quiero muchísimo ✨',
          notes: '',
          mix: [
            { label: 'Choco Moka', qty: 2 },
            { label: 'Fresas con Crema', qty: 2 }
          ]
        }
      ],
      subtotal: 20.00,
      deliveryFee: 2.00,
      total: 22.00,
      notes: 'Es sorpresa de aniversario.',
      adminNotes: 'Abonó $11 por transferencia Pichincha.'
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
      deliveryMode: 'delivery',
      address: 'Av. Alejandro Labaka km 1',
      sector: 'La Victoria',
      reference: 'Edificio blanco portón negro',
      customer: {
        cedula: '2200778899',
        name: 'Sofía Medina',
        whatsapp: '0998877665',
        email: 'sofia.medina@correo.com'
      },
      items: [
        {
          productId: 'cheesecake-frutos-rojos',
          name: 'Cheesecake Frutos Rojos',
          image: './assets/cheesecake-frutos-rojos.jpg',
          sizeLabel: 'Entero (8 porciones)',
          unitPrice: 24.00,
          qty: 1,
          dedication: '¡Felicidades por tu logro! 🎉',
          notes: 'Sin azúcar extra en la fruta',
          mix: null
        },
        {
          productId: 'tartaleta-fresa',
          name: 'Tartaleta de Fresa Fresca',
          image: './assets/tartaleta-fresa.jpg',
          sizeLabel: 'Caja regalo (4 unidades)',
          unitPrice: 14.00,
          qty: 1,
          dedication: '',
          notes: '',
          mix: null
        }
      ],
      subtotal: 38.00,
      deliveryFee: 2.00,
      total: 40.00,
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
      timeSlot: '16:00 - 17:00',
      exactTime: '16:00',
      isSpecialDay: false,
      deliveryMode: 'delivery',
      address: 'Urbanización Las Palmas, casa 12',
      sector: 'Las Palmas',
      reference: 'Portón azul',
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
      adminNotes: 'Anticipo $45 recibido.'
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
      preferredProduct: 'Pastel Coquette celeste (15 porciones)',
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
      preferredProduct: 'Caja Mix de 4 Cuchareables',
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
      preferredProduct: 'Mesa de Eventos Mishu-K (20 bocaditos)',
      channel: 'whatsapp',
      remindedForYear: null,
      notes: 'Siempre pide vasitos marmoleados y tartaletas.',
      createdAt: now.toISOString()
    }
  ];
}
