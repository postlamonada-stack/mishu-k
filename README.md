# Mishu-K · Coffee & Desserts — Web App Instalable (PWA)

Aplicación web de prueba 100% online para **Mishu-K (`@mishuk_ec`, El Coca – Ecuador)** pensada para agendar pedidos rápido, sin cuentas obligatorias, con mensajes personalizados, recordatorios de fechas especiales y una agenda privada para gestionar entregas.

## Qué incluye
- **Menú visual en color celeste** con el logo real de Mishu-K y sus fotos reales (pasteles personalizados, cuchareables, cheesecakes, tartaletas, bombas de chocolate y mesas de eventos).
- **Armador de cajas y mesas con botones `− 0 +`** que muestra exactamente la cantidad de cada sabor dentro del carrito.
- **Dedicatoria personalizada** con chips rápidos y vista previa de la tarjetita celeste.
- **Agendamiento 100% online (solo domicilio en El Coca)** con calendario interactivo (Vie–Dom 1:00 pm – 5:00 pm regular + opción Lun–Jue bajo coordinación), control de cupos diarios y datos rápidos por cédula, WhatsApp y correo (sin crear cuenta).
- **Mi Perfil y Fechas Especiales** (`Mis Pedidos`): los clientes buscan sus pedidos con su cédula/WhatsApp y pueden guardar cumpleaños o aniversarios para que Mishu-K les recuerde agendar con tiempo.
- **Agenda Mishu-K** (PIN de prueba: `1234`):
  - KPIs de pendientes, entregas de hoy, próximos 7 días y recordatorios por enviar.
  - Sub-vistas de **Pedidos**, **Calendario**, **Recordatorios** y **Clientes**.
  - Centro de mensajes personalizados por WhatsApp/correo con plantillas editables.
  - Enlace mágico `?import=` y `?import_cel=` para pasar pedidos o fechas desde el WhatsApp del cliente directo a la Agenda en 1 toque (sin pagar servidor).
  - Exportación a **Excel (CSV)**, respaldo **JSON** y alarmas de calendario **`.ics`** nativas para iPhone y Android.

## Cómo probarla en tu computadora
```bash
cd /Users/macbookdelei/.gemini/antigravity/scratch/mishu-k
python3 -m http.server 8765
```
Abre `http://localhost:8765` en tu navegador.

## Cómo publicarla gratis (con link para instalar en el celular)
Al ser archivos estáticos puros (`HTML + CSS + JS`), no cuesta **$0**:
1. **GitHub Pages (recomendado):** sube esta carpeta a un repositorio en GitHub y activa *Settings → Pages → Deploy from branch (`main`)*. Te dará un link HTTPS gratuito como `https://tu-usuario.github.io/mishu-k/`.
2. **Netlify Drop:** arrastra la carpeta completa a `https://app.netlify.com/drop` y obtendrás un link HTTPS al instante.

Una vez abierta desde el link en el celular:
- **Android (Chrome):** toca **Instalar App** o menú `⋮ → Instalar aplicación`.
- **iPhone (Safari):** toca **Compartir ↑ → Agregar a pantalla de inicio**.

> **Nota importante sobre datos:** Esta versión de prueba guarda los pedidos en el navegador de cada dispositivo (`localStorage`). Por eso cada pedido genera un enlace directo `?import=...` dentro del mensaje de WhatsApp para que ella lo guarde en su propia agenda en 1 toque. Cuando el negocio crezca y quieran cuentas reales con base de datos compartida y notificaciones push automáticas, se puede conectar fácilmente a Supabase o Firebase.
