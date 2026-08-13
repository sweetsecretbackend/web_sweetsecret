# Sweet Secret Atelier — Web

Tienda online para un negocio de cajas de regalo personalizadas (Instagram: [@sweetsecret.atelier](https://www.instagram.com/sweetsecret.atelier)). Catálogo de productos con carrito de compra.

@AGENTS.md

## Estado del proyecto

Fase actual: **MVP**. Prioridad en funcionalidad, no en diseño/estética.

## Alcance del MVP

Incluye:
- Catálogo de productos, visible **sin necesidad de registro**.
- Registro/login de usuarios (necesario solo para comprar / mantener carrito).
- Carrito de compra.
- Panel de administración básico (CRUD de productos + subida de imágenes) para que la dueña gestione el catálogo sin tocar código. Sin diseño elaborado, solo funcional.

Explícitamente fuera de alcance por ahora:
- Páginas "Sobre mí" y "Colecciones" (aparecían en el diseño de referencia, pero se excluyeron a pedido explícito).
- Formulario de contacto funcional — la página `/contacto` es estática (Instagram real; email/teléfono quedan como placeholder "Próximamente" hasta tener esos datos).
- Filtros del catálogo público (por categoría, precio, etc.) — no implementados, solo el orden (ver abajo) y la paginación. (El panel de admin sí tiene filtros — ver abajo.)

## Diseño del catálogo (página `/`)

Sigue un mockup de referencia que el cliente proporcionó, con estas decisiones tomadas explícitamente (no asumidas):
- **Categoría de producto**: campo de texto libre `Product.category`, editable desde `/admin`. Se muestra como etiqueta sobre el nombre si está definida.
- **Orden**: `Novedades` (por `created_at`), `Precio: menor a mayor`, `Precio: mayor a menor`. Se descartó "Más vendidos" (no hay tracking de ventas) sin reemplazarlo por una versión simulada.
- **Paginación**: real, 12 productos por página, con conteo exacto vía `db.product.count()`.
- **Envío**: coste fijo `SHIPPING_COST = 4.90€`, gratis a partir de `FREE_SHIPPING_THRESHOLD = 49€` (`src/lib/shipping.ts`), usado tanto en el panel lateral como en `/cart`.
- **Carrito**: no hay panel fijo en el catálogo (se quitó — ocupaba espacio permanentemente). El carrito vive en un **drawer global** (`src/components/CartDrawer.tsx`) que se abre desde el ícono del header (`CartBadge`) en cualquier página, con overlay, cierre con X/click fuera/Escape. El estado de apertura (`isDrawerOpen`, `openCart`/`closeCart`/`toggleCart`) vive en el mismo store de `src/lib/cart-context.tsx` que los ítems, para no duplicar lógica. "Finalizar compra" en el drawer navega a `/cart` (que es donde vive todo el flujo real de checkout — ver abajo); "Seguir comprando" solo cierra el drawer.
- **Imagen del hero**: se dejó sin foto (solo el degradado de fondo) porque la imagen del mockup venía de Instagram y no debía hardcodearse. Falta agregar una imagen real del negocio ahí cuando la haya.
- **Menú móvil**: el header público tiene un menú hamburguesa (`src/components/MobileMenu.tsx`) que agrupa Catálogo/Contacto/sesión por debajo del breakpoint `sm`. Catálogo, carrito y checkout (`/cart`) están verificados en viewport de móvil real (375px, sin scroll horizontal); el panel de admin no.

## Panel de administración (`/admin`)

Sigue un mockup de referencia (sidebar + tabla), con estas decisiones:
- **Secciones**: solo `Catálogo` (`/admin`) y `Pedidos` (`/admin/pedidos`). El mockup mostraba también Categorías/Clientes/Ajustes, pero se excluyeron a pedido explícito por no tener funcionalidad real detrás todavía — no se agregaron ni como enlaces muertos.
- **Catálogo**: stats reales (nº productos, categorías distintas, stock total), búsqueda + filtro por categoría/estado + paginación real (todo vía query params, mismo patrón que el catálogo público), y un drawer lateral (`ProductDrawer`) para crear/editar con subida de imagen (drag&drop funcional), categoría (select con las categorías existentes + opción "Nueva categoría") y estado (Publicado/Borrador, mapea a `products.is_active`).
- **Pedidos**: lista real desde `Order` (sin datos inventados — si no hay pedidos, muestra un estado vacío). Muestra nº de pedido (prefijo del UUID), email del cliente (vía la relación `Order.user`), fecha, total y estado. No hay UI para cambiar el estado del pedido todavía (los estados `paid`/`shipped`/`cancelled` están contemplados en el badge de color, pero nada los setea aún — quedará para cuando se integre gestión de envíos).
- **Header en `/admin`**: el link "Admin" del header público se reemplaza por un botón "Ver tienda" (vuelve al catálogo) cuando ya estás dentro de `/admin` (`src/components/AdminNavLink.tsx`, detecta la ruta con `usePathname`).
- **Detalle de pedido**: cada fila de `/admin/pedidos` es desplegable (`OrderRow.tsx`) y muestra los `order_items` con imagen/nombre de producto, notas del cliente, forma de pago (marca + últimos 4 dígitos de la tarjeta, obtenidos de Stripe en el webhook) y dirección de envío completa. El panel de admin en sí no está optimizado para móvil (pensado para escritorio) — el catálogo público, carrito y checkout sí lo están.

## Checkout y pago (`/cart`)

`/cart` es el flujo completo de checkout (no solo una lista del carrito), siguiendo un mockup de referencia: tabla de ítems, breadcrumb "Carrito · Envío · Pago" (decorativo — no hay rutas separadas por paso), y un acordeón con 3 secciones (Dirección de envío, Método de envío, Notas del pedido) + resumen del pedido a la derecha.

- **Dirección de envío**: se guarda una única dirección por usuario en `ShippingAddress` (`userId` único — no es una libreta de múltiples direcciones) cuando el checkbox "Guardar esta dirección" está marcado (por defecto sí). Si el usuario ya tiene una guardada, el formulario se autorrellena (`/cart/page.tsx` la lee server-side).
- **Método de envío**: solo "Envío a domicilio" está implementado — la opción "Punto de recogida" del mockup se excluyó a pedido explícito (no se muestra ni como opción deshabilitada).
- **Provincia**: select real con las 50 provincias de España (`src/lib/spain-provinces.ts`). País: fijo a España por ahora (negocio solo envía dentro de España).
- **Pago**: integrado en **modo test**, vía **Stripe Checkout** (página de pago alojada por Stripe, no Elements embebido). Solo tarjeta por ahora — Bizum se puede activar después desde el dashboard de Stripe sin tocar código.
- **Flujo**: "Continuar al pago" llama a `createCheckoutSession` (`src/app/cart/actions.ts`), que **revalida precio/stock/estado contra la base de datos** (nunca confía en lo que mande el cliente), crea una Checkout Session con `line_items` generados dinámicamente desde el catálogo (no hay productos/precios duplicados en Stripe) y redirige al cliente a Stripe. La dirección y las notas viajan en `metadata` de la sesión.
- **El pedido (`Order`/`OrderItem`) se crea recién cuando el pago se confirma**, no antes — así no quedan pedidos huérfanos por carritos abandonados. Esto lo hace el webhook (`src/app/api/webhooks/stripe/route.ts`), escuchando `checkout.session.completed`. Es idempotente: guarda `Order.stripeCheckoutSessionId` (columna única) y no vuelve a crear el pedido si Stripe reintenta el evento. También copia la dirección/notas desde `metadata`, y la marca/últimos 4 dígitos de la tarjeta consultando el `payment_intent` a la API de Stripe.
- **Envío**: se pasa como `shipping_options` de Stripe (monto fijo calculado con la misma `getShippingCost()` que ya usa el resto del sitio, 4.90€/gratis ≥49€), no como un line item más — así no se confunde con productos al reconstruir `order_items` en el webhook.
- **Página de retorno**: `/cart/success` — consulta la sesión directamente a la API de Stripe (no espera al webhook) para mostrar confirmación inmediata, y vacía el carrito local si `payment_status === 'paid'`.
- **No implementado todavía**: gestión de reembolsos, actualizar `orders.status` a `shipped`/`cancelled` desde el admin, y descuento de `stock` al confirmarse el pago (el stock no baja automáticamente tras una compra).

## Stack

- **Next.js** (App Router) — frontend + rutas de API.
- **Prisma** — ORM sobre Postgres. Esquema en `prisma/schema.prisma`, cliente generado en `src/generated/prisma` (ruta de import: `@/generated/prisma/client` — el nuevo generador `prisma-client` no expone un `index.ts` en la raíz, hay que importar el archivo `client` explícitamente).
- **Postgres gestionado en Seenode** — el mismo proveedor que aloja la app (ver más abajo). Es una base "pelada": sin Auth/Storage/RLS integrados como tendría Supabase, así que esas piezas se resuelven aparte (ver abajo).
- **Better Auth** — registro/login/sesiones (email + contraseña). Configurado en `src/lib/auth.ts` con el adapter de Prisma y el plugin `nextCookies()` (imprescindible: sin él, llamar a `auth.api.*` desde Server Actions no persiste la cookie de sesión). Punto de montaje obligatorio en `src/app/api/auth/[...all]/route.ts`. El rol de admin es un campo adicional `User.isAdmin` (boolean, `input: false` — nunca seteable desde el propio registro del usuario, solo a mano en la base).
- **Verificación de email**: obligatoria (`requireEmailVerification: true`) — al registrarse se crea el usuario (`emailVerified: false`) y no puede iniciar sesión hasta hacer clic en el link del correo. El envío del correo lo hace **Resend** (`src/lib/email.ts`, `sendVerificationEmail`); en desarrollo sin dominio propio verificado en Resend, el remitente por defecto (`onboarding@resend.dev`) solo entrega a la casilla del dueño de la cuenta de Resend — para mandar a clientes reales hace falta verificar un dominio propio ahí y setear `RESEND_FROM_EMAIL`.
- **Cloudflare R2** — almacenamiento de imágenes de producto (compatible con S3). Helper en `src/lib/r2.ts` (`uploadProductImage`), usa `@aws-sdk/client-s3`. Requiere que el bucket tenga acceso público de lectura configurado (o un dominio conectado) para que `R2_PUBLIC_URL` sirva las imágenes.
- **Stripe** — pagos (Checkout + webhooks), modo test.
- **Seenode** — hosting de la app y de la base de datos (no Vercel: el plan gratis de Vercel prohíbe uso comercial, y este es un negocio real). Corre Node.js nativo, sin adaptador, así que Server Actions/webhooks funcionan igual que en local.

## Base de datos y autorización

**No hay Row Level Security** (no es Supabase) — toda la autorización vive en código, replicando exactamente lo que antes eran políticas RLS. Cada acción/página que toca datos de un usuario o de admin valida la sesión a mano vía `auth.api.getSession({ headers: await headers() })`. Reglas vigentes (revisar esta lista si se agrega una tabla nueva, para no dejar un hueco):
- `Product`: lectura pública si `isActive`; solo admin crea/edita/borra.
- `Order`/`OrderItem`: el webhook de Stripe los crea con un cliente Prisma sin restricciones (no hay concepto de "service role" fuera de Supabase — cualquier código del servidor tiene acceso completo; la autorización se hace en la capa de la aplicación, no en la conexión). Los usuarios solo deberían poder leer sus propios pedidos (pendiente exponer una vista "mis pedidos" para clientes; hoy solo el admin los lista).
- `ShippingAddress`: cada usuario solo lee/escribe la suya (`saveShippingAddress` en `src/app/cart/actions.ts` valida `session.user.id` antes de hacer `upsert`).

Para levantar un entorno:
1. Base de datos: crear una Postgres en Seenode (u otro proveedor), poner el connection string en `DATABASE_URL`, y correr `npx prisma db push` (no `migrate dev`: los usuarios de bases gestionadas suelen no tener permiso para crear la "shadow database" que ese comando necesita).
2. Copiar `.env.local.example` a `.env.local` y completar el resto: `BETTER_AUTH_SECRET` (cualquier string aleatorio largo, ej. `openssl rand -hex 32`), `BETTER_AUTH_URL` (la URL del sitio), las credenciales de R2, y las de Stripe (`SECRET_KEY_STRIPE`/`PUBLIC_KEY_STRIPE` desde Stripe → Developers → API keys en modo test; `STRIPE_WEBHOOK_SECRET` desde `stripe listen --forward-to localhost:3000/api/webhooks/stripe` en local, o desde el endpoint de webhook creado en el dashboard apuntando a la URL desplegada, en producción).
3. El primer usuario admin se marca a mano tras registrarse: `update "user" set "isAdmin" = true where email = '<email>';` (la tabla se llama `user` en minúscula, mapeada así por Better Auth).

## Contexto de negocio

- Cliente: compañera de trabajo de la novia del desarrollador. Proyecto informal/de favor, no un contrato comercial formal.
- Motivación: las cotizaciones que había recibido para una web con carrito eran o muy caras, o no incluían carrito.
