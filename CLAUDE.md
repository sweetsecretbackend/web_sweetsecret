# Sweet Secret Atelier — Web

Tienda online de **productos individuales** y **cajas de regalo** con estética cálida, orientada al bienestar y el autocuidado (Instagram: [@sweetsecret.atelier](https://www.instagram.com/sweetsecret.atelier)).

@AGENTS.md

> **Fuente de verdad**: `ACTUALIDAD.md` (escrito por el desarrollador) + las decisiones registradas en este archivo. Si algo del código contradice este archivo, manda este archivo. Ante incoherencias nuevas, **consultar antes de actuar**.

## Estado del proyecto

El proyecto **cambió de rumbo**. El diseño anterior (páginas, componentes, estilos, fuentes, mockups) **se descarta por completo y se rehace desde cero**. Solo se conserva la **lógica interna recuperable** (ver "Lógica que se conserva"). Comentarios o textos del código antiguo del tipo "esto llega en la próxima fase" o "solo lectura por ahora" **se ignoran**: no reflejan el plan actual.

Prioridad actual, con diferencia: **el diseño**. Un diseño visual base bueno, elegante, coherente y de calidad. La implementación técnica completa viene después y es lo menos laborioso.

## Qué es la web

Dos secciones principales, que la portada debe presentar de forma clara y fácil de entender:

### 1. Productos individuales
- Tres categorías: **Velas y aromas**, **Joyas**, **Delicias**.
- Cada producto se puede comprar por separado.
- **Todos los productos tienen exactamente la misma estructura**: foto, nombre, descripción, tag, precio, stock y flag de oferta.
- **Oferta** = solo una etiqueta visual. No hay precio tachado ni descuento calculado: el precio es el que ponga el admin.
- **Sin stock no se puede comprar** (los productos individuales no admiten encargo).
- Un producto puede tener **variantes** (p. ej. aromas de una vela) si el admin las define; si no, no tiene. Son variantes **del mismo producto** (no productos distintos) y **comparten el stock del producto**: no hay stock por variante, por ahora. El cliente elige la variante al comprar (y en "Crea tu regalo").

### 2. Regalos (cajas)

**a) Cajas prediseñadas.** Tipos iniciales (el admin puede crear más):

- **Care & Cozy**: autocuidado y bienestar, para una misma o para regalar a una amiga. Contenido previsto: vela, delicia gourmet, joya, mascarilla facial, aceite de masaje, matcha y accesorios de autocuidado.
- **Mom & Baby**: acompañar el embarazo, el nacimiento y las primeras visitas al bebé. Contenido previsto: vela, delicia gourmet, joya, aceite antiestrías, patucos y un producto para el bebé.
- **Love & Chill**: parejas, aniversarios, San Valentín y ocasiones especiales. Contenido previsto: vela, delicia gourmet, joya, mascarilla facial, aceite de masaje, juego para parejas y complementos opcionales.

Reglas de las cajas prediseñadas:
- Cada caja muestra **contenido, precio, opciones disponibles y disponibilidad** ("en stock" o "se prepara por encargo").
- **Precio fijado por el admin** por caja.
- **Packaging premium incluido** en el precio.
- **Stock propio de la caja**, independiente del stock de los productos individuales (no se comparte, por ahora).
- **Se puede comprar por encargo** aunque no haya stock (a diferencia de los productos individuales).
- Los **componentes** (el contenido de la caja) los define el admin **dentro de la propia caja**, de forma libre: no tienen por qué existir como producto individual en la web. Hay componentes que solo existen en cajas (mascarilla, aceite, matcha, patucos, juego para parejas...).
- Cada componente puede ser **fijo** o tener **varias opciones a elegir** por el cliente (p. ej. joya A / joya B). Lo decide el admin.
- **Personalización** (foto, carta, tarjeta con QR musical — p. ej. en Love & Chill): debe aparecer como apartado/opción en la UI, pero **por ahora no hace nada** (no se recogen datos ni se cobra). Se implementará más adelante.
- Si no hay componentes definidos, la caja **se muestra igualmente** (tiene su sitio porque está definida), sin contenido.

**b) Crea tu regalo (caja personalizada).** Texto del propietario:
> Una opción para combinar productos individuales y preparar un regalo personalizado sin tener que comprar una de las tres cajas prediseñadas. El cliente podrá elegir entre los productos disponibles y, cuando corresponda, seleccionar aromas, joyas u otras variantes. Al terminar de elegir los productos, podrá añadir la presentación de regalo, con su precio claramente indicado. La presentación podrá incluir caja, papel de seda, cinta y tarjeta, según el formato que se defina.

- Se compone **por pasos**, como en las apps de comida a domicilio (Uber Eats): ir eligiendo productos y variantes, ver el resumen y el precio en todo momento, y terminar con la presentación de regalo.
- Usa los **productos individuales** del catálogo (con su stock: sin stock no se puede elegir).
- La **presentación de regalo** tiene precio propio y visible. Formatos y precios a definir (gestionables por el admin).

### Reglas generales
- **Nada hardcodeado.** Si no hay productos creados, no se muestra ningún producto. No hay datos de ejemplo inventados en la UI.
- **Todas las imágenes visuales del sitio (incluido el logo) las gestiona el admin.** Ninguna foto en el código. Las imágenes de `public/` pueden quedarse solo para pruebas locales, nunca referenciadas en el código.
- **Comprar exige sesión** (login o registro), como en cualquier tienda actual. Navegar no.
- **Móvil al 100%** en toda la web pública, incluidos auth, carrito y checkout. Se diseña y desarrolla **en paralelo** para escritorio y móvil, no como adaptación posterior. El admin está pensado para escritorio y no necesita versión móvil.
- **Estética cálida.**
- **Fuera de alcance (se borra si existe)**: todo lo que no esté mencionado aquí. En concreto: página de contacto, "Sobre mí", "Colecciones", vista "Mis pedidos" para clientes y filtros del catálogo antiguo.

## Panel de administración (`/admin`)

Acceso solo para usuarios con `User.isAdmin = true` (ya implementado; se marca a mano en la base de datos). Sin diseño elaborado, pero cómodo y funcional. Debe permitir:

1. **Productos individuales**: control total (CRUD). Foto, nombre, descripción, tag, precio, stock, flag de oferta, categoría y variantes. Mismo formulario para cualquier categoría.
2. **Cajas prediseñadas**: control total. Foto, nombre, descripción, precio, stock, permitir encargo, componentes (añadir, editar, quitar, fijo o con opciones) y creación de nuevas cajas.
3. **Imágenes del sitio** (portada, presentación, logo...): editor visual tipo Squarespace, pero limitado a fotos. El admin ve una **vista previa de la web**. Cada foto editable tiene un **botón de edición** para elegir otra imagen y ajustar parámetros de tamaño, relación de aspecto y encuadre.
4. **Presentaciones de regalo** para "Crea tu regalo": formatos y precios.
5. **Pedidos**: listado con detalle desplegable (ítems con sus selecciones/variantes, notas, pago, dirección). Se conserva de la versión anterior (confirmado).

## Lógica que se conserva

Se reutiliza, adaptando lo necesario al nuevo modelo de datos:

- **Auth (Better Auth)**: `src/lib/auth.ts`, `src/app/api/auth/[...all]/route.ts`. Email y contraseña, plugin `nextCookies()` (imprescindible para que `auth.api.*` en Server Actions persista la cookie) y campo `isAdmin` con `input: false`. Flujos de login, registro, recuperar y restablecer contraseña (`*/actions.ts`). La **verificación de email está desactivada temporalmente** (`requireEmailVerification: false`, `sendOnSignUp: false`) porque Resend aún usa el remitente sandbox, que solo entrega al dueño de la cuenta. Hay que reactivarla cuando haya dominio verificado y `RESEND_FROM_EMAIL`.
- **Email (Resend)**: `src/lib/email.ts`.
- **Imágenes (Cloudflare R2)**: `src/lib/r2.ts` (`uploadProductImage`, se generalizará para cualquier imagen).
- **Carrito**: store en `src/lib/cart-context.tsx` (`useSyncExternalStore` + localStorage, descarta líneas con formato antiguo). Admite tres tipos de línea: producto, caja prediseñada configurada y regalo personalizado.
- **Envío**: `src/lib/shipping.ts`. 4,90 € fijo, gratis a partir de 49 €.
- **Provincias**: `src/lib/spain-provinces.ts`. País fijo: España.
- **Dirección guardada**: modelo `ShippingAddress`, una por usuario, se autorrellena en checkout.
- **Stripe Checkout (modo test)**: `src/app/cart/actions.ts` → `createCheckoutSession`, que **revalida precio, stock, estado y opciones contra la base de datos** (nunca confía en el cliente). Los `line_items` se generan dinámicamente (sin productos duplicados en Stripe), el envío va como `shipping_options` y la dirección y las notas viajan en `metadata`.
- **Webhook**: `src/app/api/webhooks/stripe/route.ts`. Crea `Order`/`OrderItem` **solo al confirmarse el pago** (`checkout.session.completed`). Es idempotente vía `Order.stripeCheckoutSessionId` y guarda la marca y los últimos 4 dígitos de la tarjeta.
- **Página de retorno**: `/cart/success`. Consulta la sesión a Stripe y vacía el carrito si `payment_status === 'paid'`.

### Modelo de datos (`prisma/schema.prisma`)
- `Product` (+ `ProductVariant`): categoría (enum `VELAS_AROMAS`/`JOYAS`/`DELICIAS`; nombres visibles y slugs en `src/lib/catalog.ts`), tag, precio, stock, `isOffer`, `isActive`, imagen. Las variantes comparten el stock del producto.
- `BoxType` (+ `BoxComponent` + `BoxComponentOption`):
  - `price` es opcional: sin precio se muestra "Precio próximamente" y no se puede comprar.
  - Stock propio y `allowBackorder` (compra por encargo).
  - `personalizationEnabled` (solo visual por ahora).
  - Un componente sin opciones es fijo; con opciones, el cliente elige una.
- `GiftPresentation`: presentaciones de regalo con precio, para "Crea tu regalo".
- `SiteImage`: imagen por posición (`key`, lista en `SITE_IMAGE_SLOTS` de `src/lib/catalog.ts`) con punto focal y zoom. Se lee con `getSiteImages()` (`src/lib/site-images.ts`) y se pinta con `<SiteImg>`. El logo es la posición `logo`; sin ella se muestra el nombre en tipografía.
- `OrderItem`: `kind` (`PRODUCT`/`BOX`/`CUSTOM_GIFT`), snapshots (`name`, `imageUrl`, `selections` como `[{label, value}]`) y `backorder`.
- **Precio y validación**: `priceCartLines` (`src/lib/pricing.ts`) recalcula cada línea de la cesta contra la base de datos: variantes, opciones de componentes, stock agregado y encargo. La cesta (`src/lib/cart-context.tsx`) guarda en cada línea un `payload` con lo que el cliente quiere, nunca el precio que vale.

## Plan por fases

No se hace todo de golpe. Orden previsto:

0. ✅ **Preparación**: actualizar este archivo, instalar las herramientas de diseño y capturas, y borrar el diseño antiguo conservando la lógica. Hecho: se borraron `src/components/`, el configurador antiguo, `/contacto`, el mockup, los SVG de plantilla y las fuentes. Las rutas con lógica quedaron como **esqueletos HTML sin estilos pero funcionales**, marcados con `// Esqueleto sin diseño (Fase 0)` (incluido `src/app/cart/CheckoutForm.tsx`, que conserva el envío a `createCheckoutSession`), y se sustituyen al llegar a su fase.
1. ✅ **Exploración de diseño**: elegido el mundo **"Alicatado"** (azulejo de Talavera): la tienda es una pared de piezas separadas por juntas, cada pieza es un producto o una sección, las cajas son paneles terminados y "Crea tu regalo" esmalta piezas de bizcocho. El contexto de producto está en `PRODUCT.md`, el contrato de dirección (paleta, tipografía, primer pantallazo, interacción firma) en `.impeccable/surfaces/src-app-page-tsx.md`, y el boceto elegido en `.impeccable/mocks/decision/assigned.html`. Leerlos antes de tocar cualquier UI pública.
2. 🟡 **Sistema visual base**: tokens (color, tipografía, espaciado), layout (header, footer, menú móvil, drawer del carrito), portada y estados vacíos. Hecho:
   - Tokens y clases de pieza (`.muro`, `.pieza`, `.pieza-{estano,miel,naranja,cobre,bizcocho}`, `.motivo`) en `src/app/globals.css`.
   - Fuentes vía `next/font` (Young Serif + Hanken Grotesk) e iconos de `lucide-react`.
   - Componentes en `src/components/site/`: cenefa (header), menú móvil, botón y drawer de la cesta, zócalo (footer) y wordmark (logotipo tipográfico hasta que la admin suba uno).
   - Portada en `src/app/page.tsx`.
   - Las páginas aún en esqueleto llevan un fondo `pieza-estano` provisional para ser legibles.
   
   Pendiente: verla con contenido real (cajas y fotos) y la revisión final de impeccable + `DESIGN.md`.
3. ✅ **Modelo de datos**: esquema descrito arriba, aplicado con `npx prisma db push`. Checkout (`createCheckoutSession`) y webhook ya adaptados a los tres tipos de línea.
4. ✅ **Productos**: `/productos` y `/productos/[categoria]` (`src/components/site/CatalogPage.tsx`), y la ficha `/productos/[categoria]/[id]`, con selector de variante, cantidad limitada al stock (contando lo que ya está en la cesta) y "Añadir a la cesta", que abre el drawer.
   - Estados pintados en la pieza: "Oferta" como esquina naranja; agotado como pieza en bizcocho con la foto apagada (no se puede añadir).
   - Producto sin foto: clase `.mosaico`.
   - Flujo verificado en móvil con `.impeccable/flow-product.mjs`.
5. **Cajas prediseñadas**: listado, ficha y configurador de opciones.
6. **Crea tu regalo**: constructor por pasos.
7. **Carrito y checkout**: rediseño y adaptación de Stripe y el webhook a los nuevos tipos de línea.
8. **Auth**: rediseño de login, registro y recuperación.
9. **Admin**: CRUD de productos, cajas y presentaciones, y editor de imágenes con vista previa.

**Pendiente para más adelante**: personalización real (foto, carta, QR), descuento de stock al pagar, cambiar el estado del pedido desde el admin, reembolsos y reactivar la verificación de email.

## Forma de trabajo

- **Diseño**: aplicar las skills de diseño instaladas en el proyecto (`.claude/skills/`; la mayoría son symlinks a `.agents/skills/`, no borrar esa carpeta): `impeccable`, `transitions-dev`, `gsap-*` (core, timeline, scrolltrigger, react, plugins, utils, performance, frameworks) y `make-interfaces-feel-better`. Se pueden sumar otras si hacen falta. Las skills no se versionan (son symlinks locales): se restauran desde `skills-lock.json` con `npx skills experimental_install`, o se reinstalan con `npx skills add <repo> --skill '*' --agent claude-code -y` (no usar `--all`: instala para 73 agentes y crea carpetas basura como `agent/`).
- **Capturas obligatorias** durante el desarrollo del diseño (Playwright), en escritorio y móvil (375px, sin scroll horizontal). No abusar de ellas en cambios ínfimos.
- **Subagentes con modelos inferiores** (Sonnet/Haiku) para ahorrar tokens, **solo para tareas acotadas y mecánicas** (búsquedas, refactors repetitivos, CRUD rutinario, revisar capturas contra una checklist). Las decisiones de diseño, arquitectura, modelo de datos y lógica de pago/autorización **no se delegan** a modelos inferiores.

## Stack

- **Next.js** (App Router, versión con cambios incompatibles: ver `AGENTS.md` y `node_modules/next/dist/docs/`) — frontend y rutas de API.
- **Tailwind CSS v4**.
- **Prisma** sobre Postgres. Cliente generado en `src/generated/prisma` (import: `@/generated/prisma/client`; el generador `prisma-client` no expone `index.ts`).
- **Postgres gestionado en Seenode**: base "pelada", sin Auth, Storage ni RLS integrados.
- **Better Auth** (sesiones), **Resend** (email), **Cloudflare R2** (imágenes, compatible con S3 vía `@aws-sdk/client-s3`; el bucket necesita lectura pública o un dominio para `R2_PUBLIC_URL`), **Stripe** (Checkout + webhooks, modo test).
- **Seenode**: hosting (no Vercel, cuyo plan gratis prohíbe el uso comercial). Node.js nativo.

## Autorización

No hay RLS: toda la autorización vive en código. Cada acción o página que toca datos de usuario o de admin valida la sesión con `auth.api.getSession({ headers: await headers() })`. Revisar estas reglas al añadir tablas:
- Catálogo (productos, cajas, presentaciones, imágenes del sitio): lectura pública si está activo; **solo admin** crea, edita o borra.
- `Order`/`OrderItem`: los crea el webhook de Stripe. Solo el admin los lista.
- `ShippingAddress`: cada usuario solo lee y escribe la suya (validar `session.user.id`).

## Levantar un entorno

1. Crear una Postgres, poner el connection string en `DATABASE_URL` y ejecutar `npx prisma db push`. No usar `migrate dev`: las bases gestionadas no suelen permitir la "shadow database".
2. Copiar `.env.local.example` a `.env.local` y completar: `BETTER_AUTH_SECRET` (`openssl rand -hex 32`), `BETTER_AUTH_URL`, Resend, R2 y Stripe (`SECRET_KEY_STRIPE`/`PUBLIC_KEY_STRIPE` en modo test; `STRIPE_WEBHOOK_SECRET` desde `stripe listen --forward-to localhost:3000/api/webhooks/stripe` en local, o desde el endpoint del dashboard en producción).
3. Datos: `npm run seed` crea las 3 cajas reales (sin precio y por encargo, idempotente). `npm run seed:demo` añade datos de demostración para diseñar: productos, variantes, presentaciones, precios provisionales y fotos de `public/`. `npm run seed:demo -- --remove` los borra (usan ids fijos `00000000-0000-4000-8000-…`).
4. Marcar el primer admin a mano: `update "user" set "isAdmin" = true where email = '<email>';`.

## Contexto de negocio

- Cliente: compañera de trabajo de la novia del desarrollador. Proyecto informal, de favor.
- Motivación: los presupuestos que había recibido para una web con carrito eran muy caros o no incluían carrito.
