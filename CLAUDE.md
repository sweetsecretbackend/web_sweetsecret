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
- Categorías: las crea la admin (`/admin/categorias`), cada una con su **color** (el de sus tarjetas, las flechas de su carrusel y su ficha) y la frase de su tanda en la tienda. Las iniciales: **Velas y aromas**, **Joyas**, **Delicias**.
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

Acceso solo para usuarios con `User.isAdmin = true` (se marca con `npm run admin -- <email>`). Sin diseño elaborado, pero cómodo y funcional.

**Hecho** (`src/app/admin/` + `src/components/admin/`): ruta propia fuera de la tienda (menú lateral, sin cabecera/pie, sin telón ni scroll suave), pensada para escritorio pero usable en estrecho.
- **Productos** (`/admin/productos`): listado por categoría en el orden de la tienda, con buscador, filtro, interruptores de «Oferta» y «Activo» y flechas para ordenar (todo optimista con `useOptimistic`). Ficha (`/nuevo`, `/[id]`): nombre, descripción, etiqueta, categoría, precio (se escribe «12,50»), stock (− / +), variantes (lista editable), foto, activo, oferta y borrar (confirmación en el sitio).
- **Categorías** (`/admin/categorias`): crear, renombrar, color (sugeridos o cualquiera, con vista previa del sombreado), frase de su tanda, ordenar y borrar (solo vacías).
- **Cajas** (`/admin/cajas`): listado en el orden de /regalos con disponibilidad, contenido, interruptores y flechas. Ficha: nombre, ocasión, frase, descripción, precio opcional, stock, encargo, contenido (cada componente «Fijo» o «A elegir» con sus opciones, cada opción con su foto), foto, color (`BOX_TINTS`), activa, oferta, personalizable y borrar. El `slug` se crea solo al dar de alta y no cambia.
- **Pedidos** (`/admin/pedidos`): desplegables con lo pedido, envío y pago.
- **Fotos / galería** (`/admin/fotos` + `src/components/fotos/PhotoLibrary.tsx`): todo lo subido a R2 (`sitio/`, `productos/`, `cajas/` y `biblioteca/`), con buscador, «Sin usar», subida de varias a la vez (se reducen a WebP en el navegador) y dónde se usa cada foto. La misma galería se abre con el botón «Galería» en el modo edición (`ImageEditor`), en la foto de productos y cajas (`PhotoField`) y al pulsar la miniatura de una opción de caja (`NameList`). **Cambiar o quitar una foto ya no la borra de R2**: se queda en la galería; solo se borra a mano y si no la usa nada (`deleteLibraryPhoto` en `src/lib/photo-library-actions.ts`, con `photoUses()` de `src/lib/photos.ts`). La única excepción son las subidas rotas (`discardUpload`). Las claves de R2 llevan el nombre del archivo (`biblioteca/cera-jasmine-2-1a2b3c4d.webp`) y la galería lo enseña. `npm run fotos:importar -- "<carpeta>"` sube de golpe una carpeta del ordenador a `biblioteca/` (HEIC: pasarlos antes a JPG). Las fotos que mandó la dueña (noviembre de 2026) están ya en `biblioteca/`; los originales, fuera del proyecto. Pruebas: `.impeccable/review/probe-galeria.mjs`.
- Acciones en `src/app/admin/actions.ts` (admin y validación en servidor). Variantes, componentes y opciones se actualizan **conservando sus ids** (la cesta guarda la elección por id). Guardar con el botón o Ctrl/Cmd+S; aviso al cerrar con cambios sin guardar. Fotos con `PhotoField` → `src/lib/upload-photo.ts` (el mismo flujo del modo edición) a `productos/` o `cajas/` de R2; la que deja de usarse se queda en la galería. Pruebas: `.impeccable/review/probe-admin.mjs` (crea y borra sus propios datos).
- **Pendiente**: presentaciones de regalo (para «Crea tu regalo») y cambiar el estado de los pedidos.

Debe permitir:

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
- `Category`: `slug` (fijo al crearla; va en las direcciones), `name`, `color` (hexadecimal), `intro` (frase de su tanda) y `order`. Se leen con `getCategories()` (`src/lib/categories.ts`). No se puede borrar con productos (`onDelete: Restrict`). Sustituyó al antiguo enum `ProductCategory` (los datos se migraron).
- `Product` (+ `ProductVariant`): `categoryId`, tag, precio, stock, `isOffer`, `isActive`, imagen. Las variantes comparten el stock del producto. Para la tienda se consultan con `PRODUCT_INCLUDE` y `serializeProduct` deja `product.category = { slug, name, color }`.
- `BoxType` (+ `BoxComponent` + `BoxComponentOption`):
  - `occasion` (etiqueta corta: «Autocuidado»…), `isOffer` (solo etiqueta, como en productos) y `tint` (color de la caja en /regalos: clave de `BOX_TINTS` en `src/lib/catalog.ts`, tokens de la paleta).
  - `price` es opcional: sin precio se muestra "Precio próximamente" y no se puede comprar.
  - Stock propio y `allowBackorder` (compra por encargo).
  - `personalizationEnabled` (solo visual por ahora).
  - Un componente sin opciones es fijo; con opciones, el cliente elige una.
- `GiftPresentation`: presentaciones de regalo con precio, para "Crea tu regalo".
- `SiteText`: textos editables del sitio por posición (`key`, lista en `SITE_TEXTS` de `src/lib/site-texts.ts`, con su texto por defecto). Sin fila se muestra el de por defecto. Marcado mínimo: `*cursiva*` y saltos de línea en titulares. Se leen con `getSiteTexts()` (`src/lib/site-texts-server.ts`) y se pintan con `<Txt k="…">`.
- `SiteImage`: imagen por posición (`key`, lista en `SITE_IMAGE_SLOTS` de `src/lib/catalog.ts`) con punto focal y zoom. Se lee con `getSiteImages()` (`src/lib/site-images.ts`) en el layout raíz, que la pasa con los textos a `SiteContentProvider` (`src/components/edit/SiteContent.tsx`); se pinta con `<SiteImg k="…">` (por posición, sin pasar la imagen por props). El logo es la posición `logo` (`<Wordmark>`): el oficial **completo**, con «MORE THAN A GIFT», en cabecera, pie y telón de carga (decisión del dueño, también en la cabecera). Se pinta como **máscara del color del texto** (`currentColor`), así que tiene que ser PNG/WebP **con fondo transparente** y sale claro u oscuro según dónde esté. Sin él, el nombre en tipografía. El oficial (recortado del PNG de la dueña con `.impeccable/review/logo-oficial.ts`) está en `sitio/` de R2 y en `Documents/SweetSecret-fotos/logo/`.
- `OrderItem`: `kind` (`PRODUCT`/`BOX`/`CUSTOM_GIFT`), snapshots (`name`, `imageUrl`, `selections` como `[{label, value}]`) y `backorder`.
- **Precio y validación**: `priceCartLines` (`src/lib/pricing.ts`) recalcula cada línea de la cesta contra la base de datos: variantes, opciones de componentes, stock agregado y encargo. La cesta (`src/lib/cart-context.tsx`) guarda en cada línea un `payload` con lo que el cliente quiere, nunca el precio que vale.

## Plan por fases

No se hace todo de golpe. Orden previsto:

0. ✅ **Preparación**: actualizar este archivo, instalar las herramientas de diseño y capturas, y borrar el diseño antiguo conservando la lógica. Hecho: se borraron `src/components/`, el configurador antiguo, `/contacto`, el mockup, los SVG de plantilla y las fuentes. Las rutas con lógica quedaron como **esqueletos HTML sin estilos pero funcionales**, marcados con `// Esqueleto sin diseño (Fase 0)` (incluido `src/app/cart/CheckoutForm.tsx`, que conserva el envío a `createCheckoutSession`), y se sustituyen al llegar a su fase.
1. ✅ **Exploración de diseño** (superada por la épica "Atelier" de la fase 2; se conserva como historia): se eligió el mundo **"Papel kraft"** (floristería de mercado): fondo kraft, cada cosa a la venta es una hoja de papel blanco con su foto enmarcada, y los precios cuelgan en etiquetas con cordel. Limpio y cálido. Una primera dirección, "Alicatado" (azulejos de colores saturados), se construyó y **se descartó por demasiado recargada**: no volver a proponer nada en esa línea. Leer antes de tocar cualquier UI pública:
   - `PRODUCT.md`: contexto de producto.
   - `.impeccable/surfaces/src-app-page-tsx.md`: contrato de dirección (paleta, tipografía, primer pantallazo, interacción firma).
   - `.impeccable/mocks/decision2/b-kraft.html`: boceto elegido.
2. 🟡 **Épica "Atelier" (rediseño completo)**. El dueño eligió **[truekindskincare.com](https://truekindskincare.com) como objetivo de diseño**: se copia su **estructura, tamaños, animaciones de scroll y movimientos de componentes**, pero con **nuestra paleta cálida y nuestras fuentes**. Sustituye al mundo kraft y a la portada "Puertas" (ambos descartados). El estudio de la referencia, con capturas, está en `.impeccable/review/truekind/` (regenerable con `.impeccable/study*.mjs`).
   - **Lenguaje**:
     - Lienzo `papel`, paneles `crema`/`kraft`, bloques oscuros `tinta`, botón principal `avellana`. Fondos de tarjeta por categoría: `velas`, `joyas`, `delicias`, `cajas`.
     - Titulares que mezclan MAYÚSCULAS Work Sans (`.titular`) con una línea en cursiva Brygada (`.cursiva`).
     - `.rotulo` (mayúsculas pequeñas), `.pastilla` (píldora fina con la gama o el estado).
     - Acciones en `.pildora` (texto subrayado + `.circulo` con flecha).
     - **Ancho completo**, como la referencia: `.contenedor` no tiene tope y su margen lateral es `--margen` (16 px en móvil; en escritorio, 4,65vw con un mínimo de 40 px = 67 px en 1440). En escritorio, pie y tienda escalan textos y huecos con `vw` (con `clamp`), para que en pantallas grandes no quede todo pequeño y centrado.
     - Todo en `src/app/globals.css`. Las clases antiguas (`hoja`, `etiqueta`, `boton-*`…) siguen solo por compatibilidad con las páginas aún sin rediseñar.
   - **Movimiento** (`src/components/motion/`):
     - `Loader`: telón en **cada carga completa** de la página (no al navegar dentro de la web): aparece el logo completo (entra con CSS en el primer pintado, sin esperar al JS; sin costura dibujada) y, en cuanto lleva ~0,4 s a la vista, el telón se parte en dos por el centro (1 s; toda la carga, ~1,3 s) y se abre a izquierda y derecha, como un regalo. Las dos hojas se solapan 1 px (sin solape, la unión en medio píxel se veía como una línea vertical). El logo no lo cortan las hojas: cada mitad (una palabra con su parte del lema: «Sweet / MORE THAN» y «Secret / A GIFT») va en su propia capa por encima del telón y se mueve con su hoja. Como en el logo oficial las palabras se montan (la «S» de Secret entra bajo la «t»), cada mitad es el logo recortado por una línea que pasa entre ellas sin tocar la tinta (`WORDS_CUT` en `Loader.tsx`, calculada segmentando el PNG por componentes conexos con `.impeccable/review/logo-corte.cjs`), y cada palabra arranca 0,1 s antes que su hoja y se aparta un poco (`WORDS_APART`), así ninguna asoma por el hueco: es un único movimiento. Se reconoce por el nombre del archivo (`logo-sweet-secret-completo`); con otro logo, corte recto por el centro. Capturas: `.impeccable/review/probe-logo.mjs`. Emite la señal de `src/lib/ready.ts`, que esperan las entradas.
     - `SmoothScroll`: Lenis global (no en `/admin`), con `getLenis()`.
     - `Reveals`: apariciones declarativas con atributos `data-reveal`, `data-split` (líneas con máscara, SplitText) y `data-delay`. Sirven en componentes de servidor.
     - `Parallax`: foto que se mueve más despacio que la página.
   - **Cabecera y pie** (`src/components/site/`):
     - `SiteHeader` (`overlay` en la portada): fija, se esconde al bajar, con una píldora oscura con la cesta y la cuenta (`AccountMenu`). En móvil, menú a pantalla completa.
     - `SiteFooter`: franja de foto (`footer`) con una tarjeta oscura de Instagram encima y columnas de enlaces.
     - `Carousel`: carrusel horizontal con imán y flechas.
   - Etapas:
     1. ✅ Sistema, carga, scroll suave, cabecera y pie.
     2. ✅ **Portada** (`src/app/page.tsx` + `src/components/home/`):
        - `Hero`: foto a sangre que se asienta mientras se abre el telón, titular por líneas y píldora "Ver todos los productos".
        - `QueEncontraras`: el texto en el centro y las fotos de Productos y Regalos a los lados, que llegan giradas con el scroll, con tarjetitas flotantes y una línea que se dibuja.
        - `NuestrasCajas`: foto grande a sangre y carrusel de cajas prediseñadas.
        - `CreaTuRegalo`: la caja en el centro y los productos del catálogo entrando a su alrededor.
        - Imágenes de la admin: `home.hero`, `home.productos`, `home.regalos`, `home.cajas`, `home.crea` y `footer`.
     3. ✅ **Tienda** `/productos` (`src/app/(tienda)/productos/page.tsx` + `src/components/tienda/`):
        - `TiendaHero`: foto `tienda.hero` a sangre, «Conoce nuestros / *productos*», una línea que se dibuja y una tarjeta «¿Es para regalar?» que lleva a /regalos.
        - `Tienda`: filtros a la izquierda (fijos al bajar; en móvil, desplegable) y, sin filtro, una tanda por categoría. Cada tanda lleva su frase (`Category.intro`, se edita en `/admin/categorias`) y un carrusel con las flechas de su color. Con filtro, el nombre de la categoría y una cuadrícula.
        - Al cambiar de filtro, el contenido se desvanece y las tarjetas vuelven a entrar girando un poco. El filtro va en `?categoria=` (con `history.replaceState`, sin navegar). `/productos/[categoria]` redirige ahí.
        - Fondo de la tienda: `crema` (el de la portada). La cabecera flota transparente sobre la foto, como en la portada (`OVERLAY_ROUTES` en `HeaderShell`).
        - `ProductCard`: tarjeta blanca con un **sombreado suave** del color de su categoría (`tint`: arena, lavanda gris, rosa; clase `.sombra-tinte` con la variable `--tinte`; también las flechas del carrusel). La foto va entera y más pequeña en el centro. Botón redondo para añadir directo a la cesta; si hay variantes, lleva a la ficha. Entrada con `useCardsEntrance` (`CardsEntrance.tsx`).
        - **Sin verde** por decisión del dueño: el token `salvia` se reasignó a un tono cálido; lo nuevo usa `tinta`/`avellana`.
     4. ✅ **Ficha** `/productos/[categoria]/[id]` (`src/app/(tienda)/productos/[categoria]/[id]/` + `src/components/ficha/`):
        - Transición: al pulsar una tarjeta, el color de fondo (`crema`) crece desde ella hasta la pantalla completa (`src/lib/curtain.ts`) y la ficha lo retira al montarse (`CurtainRelease`).
        - Como la referencia: a la izquierda la foto (sombreado del color de la categoría) sobre crema; a la derecha un **bloque blanco de esquinas rectas, pegado al borde derecho y de arriba abajo** (la cabecera no deja hueco en las fichas: `isFlush` en `HeaderShell`) con `ProductPanel`: gama (vuelve a la tienda filtrada), nombre, precio, descripción, opciones, cantidad y «Añadir a la cesta» (grande) con estados «Añadiendo…» → «Añadido» → abre la cesta, y las ventajas. Sin «Combina con». En escritorio, textos y botón crecen con la pantalla.
        - Productos con **varias opciones**: cada opción es su propia línea de la cesta. Tras añadir, `AddedNotice` (`src/components/ficha/`, compartido con la ficha de caja) confirma «Añadido · Dorada» y ofrece «Preparar otro con otra opción» (vacía la elección); en la cesta, la línea lleva «Otro con otra opción» (`CartItem.href`, mismo mecanismo que las cajas). Capturas: `.impeccable/review/probe-otro-producto.mjs`.
        - `CurvedArrow` (`src/components/ficha/`): flecha curva que sale de la foto (`[data-foto]`) y entra en el bloque blanco de la información (`[data-panel]`), señalándolo en general; se mide en vivo, así que siempre los une (también en la ficha de caja).
        - **Esquinas rectas** en todo lo que es un producto o una caja: tarjetas de la tienda (`ProductCard`), fotos de las fichas, miniaturas y tarjetas de opciones.
        - Debajo: una frase con un asterisco que gira, «todo sobre el producto» en desplegables (`Accordion`: descripción, opciones, envío, para regalar) y un carrusel «Más de …» con la misma categoría.
     5. ✅ **Cuenta** (Fase 8) en `src/app/(cuenta)/` (`/login`, `/signup`, `/forgot-password`, `/reset-password`; layout propio: solo la cabecera, sin pie, y la foto `cuenta` a la izquierda con el formulario en tarjeta blanca sobre crema). Formularios con `useActionState` (`src/components/cuenta/`): los errores de Better Auth se traducen por código y el email escrito se conserva. `?next=` vuelve a la página de origen (solo rutas internas); `?aviso=` muestra avisos fijos (`contrasena`, `comprar`). Contraseña mínima: 8 (la de Better Auth). Con sesión, `/login` y `/signup` redirigen.
     6. ✅ **Modo edición: textos y fotos** (parte de la Fase 9): la admin ve en la web pública un botón «Editar textos y fotos» (`src/components/edit/EditBar.tsx`). El modo edición recarga la página sin telón ni apariciones (marca `ss-editar` en sessionStorage → clase `ss-editando` desde el script de arranque del Loader), cada `<Txt>` lleva un contorno y al pulsarlo se escribe encima en crudo (con sus asteriscos); se guarda al salir con la acción `saveSiteText` (solo admin; vacío vuelve al texto por defecto). **Mismas reglas en todos los textos**: Intro guarda, Mayús+Intro salta de línea, Esc deshace y «Volver al original» (en la barra, mientras se escribe) recupera el texto por defecto. Un texto vacío se guarda vacío: desaparece de la web (su contenedor se oculta con `:empty`) y en modo edición queda un hueco «+ Añadir texto». **Se ve tal cual se escribe**: los textos editables no heredan el `text-transform` de `.titular`/`.pastilla`/`.pildora`/`.rotulo`, así que los textos por defecto de esas posiciones ya vienen en mayúsculas. Algunos textos llevan datos que se rellenan solos (`{categoria}`, con `vars`). Desde componentes de servidor, `<Txt>` recibe `lineClass` (no funciones). Los textos dentro de enlaces se editan sin navegar. Mientras se escribe, el texto va sin `text-transform` y se lee del DOM sin pasar por el CSS (con `innerText` se guardaba en mayúsculas). Editables: portada (secciones 1-4), tienda (cabecera, tarjeta «para regalar», frases de las tandas), ficha (frase y títulos), cuenta (etiqueta, titulares y frases; la admin puede ver /login y /signup con sesión para editarlos) y pie. Fijos en el código: navegación, etiquetas de formularios y la cesta.
        - **Fotos** (`src/components/edit/ImageEditor.tsx`): cada `<SiteImg>` deja en modo edición una marca invisible; una capa fija pone encima de cada foto visible (recortada por sus marcos) un botón «Cambiar/Añadir foto»; pulsar la propia foto también la abre (igual que los textos), aunque esté dentro de un enlace. El logo se edita desde cualquier sitio donde salga. El panel lateral muestra la foto entera con un recuadro de lo que se ve en el marco de la página (se pulsa para fijar el punto focal; si la foto ya llena el ancho del marco, solo se mueve en vertical hasta acercar con el zoom), zoom de 0,5× a 2,5× (por debajo de 1 se aleja y `<SiteImg>` rellena los huecos con la misma foto desenfocada), descripción (alt), subir otra o quitarla; todo se ve al momento en la página y se guarda con «Guardar» (`saveSiteImage`/`removeSiteImage` en `src/lib/site-image-actions.ts`, solo admin). La subida reduce la foto en el navegador (WebP, 2400 px; el logo, 1200; si no puede leerla, sube el original hasta 10 MB) y comprueba que se ve antes de aceptarla. La vista previa y esa comprobación van por el optimizador (`/_next/image`), igual que la web: el navegador nunca pide las fotos a R2 directamente, solo a nuestro dominio (en España, los bloqueos de LaLiga cortan a ratos las IP de Cloudflare, incluido `r2.dev`). El optimizador guarda su copia en el disco efímero del servidor (en Seenode, gratis; se rehace tras cada reinicio) y va por `POST /api/admin/upload` (no por Server Action, que limita a 1 MB) a la carpeta `sitio/` de R2. Al sustituir, quitar o cancelar, la foto anterior se queda en la galería (ver «Fotos / galería» en el panel). `npm run fotos:limpiar` lista las que no usa nada (`-- --borrar` las borra todas de golpe; lo normal es borrar desde la galería).
     7. 🟡 **Regalos** `/regalos` (`src/app/(tienda)/regalos/page.tsx` + `src/components/regalos/Escaparate.tsx`): recorrido horizontal a pantalla completa, **igual en escritorio y en móvil**. La sección se fija desde el primer scroll (la cabecera no deja hueco en esta ruta: `FLUSH_ROUTES` en `HeaderShell`) y la pista pasa panel a panel: entrada (foto `regalos.intro` de alto a alto a la izquierda; su botón lleva a la primera caja) → una caja por panel, las activas en su `order` (sirve para 1, 2, 5…) → cierre «Crea tu regalo» (foto `regalos.crea` a la derecha). Cada panel ocupa la pantalla entera (no asoma el siguiente). El ritmo va en `PACE` (al principio del archivo): `dwell` (quieto en cada panel) y `travel` (paso al siguiente), en pantallas de scroll. Movimiento: el fondo cambia al color de la caja (`BoxType.tint`), la foto se abre al llegar y se desliza por dentro, el número grande va a su aire, los datos entran escalonados al verse un tercio del panel, las fotos se inclinan con la velocidad y, sobre las cajas, contador + progreso + nombres (o puntos) para saltar. Cada caja muestra ocasión, oferta, nombre, frase, descripción (solo en pantallas altas), «Qué lleva» (los componentes; los que tienen opciones dicen «a elegir» solos), personalizable, precio («Próximamente» sin precio), disponibilidad y «Ver la caja» (`/cajas/[slug]`). Se fija con **`position: sticky`** dentro de un contenedor tan alto como el recorrido, no con el `pin` de ScrollTrigger: en móviles reales (scroll en otro hilo, con inercia, y la barra del navegador que cambia el alto) el pin daba tirones y dejaba una franja abajo; el contenedor se pinta del mismo color que el panel. **En pantallas táctiles, un deslizamiento = un panel** (sea cual sea la fuerza: con la inercia se pasaba caja y media): mientras la sección está fijada, el dedo no mueve la página y al soltar se va suave al panel siguiente o anterior (`glide`), en vertical o en horizontal; menos de 30 px no cambia; varios seguidos encadenan paneles (se lleva la cuenta en `current`). El gesto se decide y se cancela en el **primer** `touchmove`: iOS decide ahí si hace scroll nativo y, si no se cancela ese, los demás ya no se pueden cancelar (daba un pequeño scroll vertical y luego se pisaban scroll y deslizamiento). Solo al bajar desde el cierre el scroll es el normal (hasta el pie); mientras la sección aún asoma, deslizar hacia abajo vuelve al cierre. Escritorio, sin cambios. Prueba: `.impeccable/review/probe-regalos-gestos.mjs`. Movimiento reducido: sin fijar, la pista se desliza en nativo. Textos `regalos.*`. Capturas: `.impeccable/review/probe-regalos.mjs` (escritorio y móvil) y `probe-regalos-movil.mjs` (WebKit como iPhone y Chromium como Android con gestos táctiles reales; WebKit se instala con `npx playwright install webkit`).
     8. Ficha de caja (Fase 5), Crea tu regalo (Fase 6), cesta/checkout (7) y el resto del admin (9), con el mismo lenguaje.
   - **Rutas**: la portada lleva `SiteHeader overlay` y su pie. El resto vive en `src/app/(tienda)/` (cabecera y pie). Las páginas a sangre (como `/productos`) cuelgan directamente de ahí; las de contenido centrado van en el subgrupo `(tienda)/(pagina)/`, cuyo layout añade el `contenedor`, y las de cuenta en su propio grupo `src/app/(cuenta)/` (cabecera, foto + tarjeta, sin pie).
   - Capturas: `.impeccable/flow-home.mjs [url] [ancho] [alto] [pasos]` (carga + recorrido con scroll) y `.impeccable/sheet.mjs` (hoja de contactos).
   - Pendiente al final: revisión de impeccable + `DESIGN.md`.
3. ✅ **Modelo de datos**: esquema descrito arriba, aplicado con `npx prisma db push`. Checkout (`createCheckoutSession`) y webhook ya adaptados a los tres tipos de línea.
4. ✅ **Productos**: `/productos` y `/productos/[categoria]` (`src/components/site/CatalogPage.tsx`), y la ficha `/productos/[categoria]/[id]`, con selector de variante, cantidad limitada al stock (contando lo que ya está en la cesta) y "Añadir a la cesta", que abre el drawer.
   - "Oferta" es una etiqueta salvia sobre la foto.
   - Agotado: la hoja se apaga y dice "Agotado" en lugar del precio (no se puede añadir).
   - Sin foto: hueco de papel de seda.
   - Flujo verificado en móvil con `.impeccable/flow-product.mjs`.
5. ✅ **Cajas prediseñadas**: listado (`/regalos`) y ficha `/cajas/[slug]` (`src/app/(tienda)/cajas/[slug]/` + `src/components/cajas/BoxShowcase.tsx`), diseño «híbrido» elegido por el dueño: misma estructura que la ficha de producto (la foto, fija al bajar; el bloque blanco a la derecha). En «Qué lleva», lo fijo va marcado como incluido y cada componente «a elegir» se despliega con tarjetas de foto de sus opciones (`BoxComponentOption.imageUrl`, se sube en el admin); al pasar por una opción, la foto grande la enseña; al elegir, se abre el siguiente pendiente y aparece su miniatura bajo la foto. «Añadir» pide lo que falte. **Varias del mismo tipo con elecciones distintas**: cada configuración es una línea propia de la cesta (`lineId`); la cantidad sirve para «iguales». Tras añadir, la ficha ofrece «Preparar otra con otra elección» (vacía lo elegido y abre el primer componente), y en la cesta cada caja con opciones lleva «Otra con otra elección» (`CartItem.href`; si ya se está en esa ficha, la vacía con el evento `ANOTHER_LINE_EVENT` sin navegar). Capturas: `.impeccable/review/probe-otra-caja.mjs`. La línea de cesta lleva `choices` (componente → opción) y `pricing.ts` lo revalida. Encargo sin stock: hasta 10 por pedido. Capturas: `.impeccable/review/probe-caja.mjs`.
6. **Crea tu regalo**: constructor por pasos.
7. **Carrito y checkout**: rediseño y adaptación de Stripe y el webhook a los nuevos tipos de línea.
8. ✅ **Auth**: rediseño de login, registro y recuperación (ver la épica, etapa 5).
9. 🟡 **Admin**: ✅ productos, cajas y pedidos (ver «Panel de administración») y ✅ textos y fotos (modo edición). Falta: presentaciones de regalo y estado de los pedidos.

**Pendiente para más adelante**: personalización real (foto, carta, QR), descuento de stock al pagar, cambiar el estado del pedido desde el admin, reembolsos y reactivar la verificación de email.

## Forma de trabajo

- **Diseño**: aplicar las skills de diseño instaladas en el proyecto (`.claude/skills/`; la mayoría son symlinks a `.agents/skills/`, no borrar esa carpeta): `impeccable`, `transitions-dev`, `gsap-*` (core, timeline, scrolltrigger, react, plugins, utils, performance, frameworks), `make-interfaces-feel-better` y `vercel-react-view-transitions`. Para verificar animaciones: `.impeccable/flow-home.mjs` (carga + recorrido con scroll) y `.impeccable/sheet.mjs` (hoja de contactos). Se pueden sumar otras si hacen falta. Las skills no se versionan (son symlinks locales): se restauran desde `skills-lock.json` con `npx skills experimental_install`, o se reinstalan con `npx skills add <repo> --skill '*' --agent claude-code -y` (no usar `--all`: instala para 73 agentes y crea carpetas basura como `agent/`).
- **Capturas obligatorias** durante el desarrollo del diseño (Playwright), en escritorio y móvil (375px, sin scroll horizontal). No abusar de ellas en cambios ínfimos.
- **Subagentes con modelos inferiores** (Sonnet/Haiku) para ahorrar tokens, **solo para tareas acotadas y mecánicas** (búsquedas, refactors repetitivos, CRUD rutinario, revisar capturas contra una checklist). Las decisiones de diseño, arquitectura, modelo de datos y lógica de pago/autorización **no se delegan** a modelos inferiores.

## Stack

- **Next.js** (App Router, versión con cambios incompatibles: ver `AGENTS.md` y `node_modules/next/dist/docs/`) — frontend y rutas de API.
- **Tailwind CSS v4**.
- **Prisma** sobre Postgres. Cliente generado en `src/generated/prisma` (import: `@/generated/prisma/client`; el generador `prisma-client` no expone `index.ts`). **Sin motor nativo** (`engineType = "client"`): se conecta con `pg` vía `@prisma/adapter-pg`, así que todo `new PrismaClient(...)` lleva `{ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) }` (`src/lib/db.ts` y los scripts de `prisma/`). Con el motor nativo, Vercel no copiaba `libquery_engine-*.so.node` y en Windows su DLL quedaba bloqueada con el servidor en marcha (EPERM).
- **Postgres gestionado en Seenode**: base "pelada", sin Auth, Storage ni RLS integrados.
- **Better Auth** (sesiones), **Resend** (email), **Cloudflare R2** (imágenes, compatible con S3 vía `@aws-sdk/client-s3`; el bucket necesita lectura pública o un dominio para `R2_PUBLIC_URL`), **Stripe** (Checkout + webhooks, modo test).
- **Seenode**: hosting de producción previsto (no Vercel, cuyo plan gratis prohíbe el uso comercial). Node.js nativo.
- **Vista previa para la dueña durante el desarrollo**: Vercel (proyecto `sweetsecret`, https://sweetsecret-delta.vercel.app) + Neon (Postgres, Frankfurt; copia de la base local del 20-11-2026). Se publica sola con cada push a `rediseno-atelier` (rama de producción del proyecto en Vercel). Funciones en `fra1`. Variables: las de `.env.local` con la `DATABASE_URL` del *pooler* de Neon y `BETTER_AUTH_URL` = la URL de Vercel. Es una base distinta de la local: lo que se cambie en una no aparece en la otra.

## Autorización

No hay RLS: toda la autorización vive en código. Cada acción o página que toca datos de usuario o de admin valida la sesión con `auth.api.getSession({ headers: await headers() })`. Revisar estas reglas al añadir tablas:
- Catálogo (productos, cajas, presentaciones, imágenes del sitio): lectura pública si está activo; **solo admin** crea, edita o borra.
- `Order`/`OrderItem`: los crea el webhook de Stripe. Solo el admin los lista.
- `ShippingAddress`: cada usuario solo lee y escribe la suya (validar `session.user.id`).

## Levantar un entorno

1. Crear una Postgres, poner el connection string en `DATABASE_URL` y ejecutar `npx prisma db push`. No usar `migrate dev`: las bases gestionadas no suelen permitir la "shadow database".
2. Copiar `.env.local.example` a `.env.local` y completar: `BETTER_AUTH_SECRET` (`openssl rand -hex 32`), `BETTER_AUTH_URL`, Resend, R2 y Stripe (`SECRET_KEY_STRIPE`/`PUBLIC_KEY_STRIPE` en modo test; `STRIPE_WEBHOOK_SECRET` desde `stripe listen --forward-to localhost:3000/api/webhooks/stripe` en local, o desde el endpoint del dashboard en producción).
3. Datos: `npm run seed` crea las 3 cajas reales (sin precio y por encargo, idempotente). `npm run seed:demo` añade datos de demostración para diseñar: productos, variantes, presentaciones, precios provisionales y fotos de `public/`. `npm run seed:demo -- --remove` los borra (usan ids fijos `00000000-0000-4000-8000-…`).
4. Marcar el primer admin: registrarse en `/signup` y ejecutar `npm run admin -- <email>` (`--quitar` para retirarlo; sin email lista los admins). Luego recargar la web.

## Contexto de negocio

- Cliente: compañera de trabajo de la novia del desarrollador. Proyecto informal, de favor.
- Motivación: los presupuestos que había recibido para una web con carrito eran muy caros o no incluían carrito.
