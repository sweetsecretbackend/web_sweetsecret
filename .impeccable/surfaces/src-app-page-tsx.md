---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/layout.tsx"]
---

## Scope
Portada pública (`/`). Modo: Persuade. Mundo visual del sitio entero (decidido aquí); las demás superficies públicas lo heredan.

## Brief
- Audiencia: clientes que llegan desde Instagram, mayoritariamente en el móvil, y compran tanto para regalar como para cuidarse.
- Tarea: entender en segundos los dos caminos (Productos y Regalos) y entrar a uno; "Crea tu regalo" es la acción principal de Regalos.
- Contenido: categorías (Velas y aromas, Joyas, Delicias), cajas prediseñadas desde la base de datos (pueden no tener contenido) y fotos subidas por la admin (ninguna en el código). Sin productos no hay rejilla de productos.
- Restricciones: limpio y cálido, nada exagerado (preferencia explícita tras descartar "Alicatado" por recargado); móvil al 100 %; no inventar testimonios ni cifras.

## Direction contract
THESIS: La tienda es papel kraft sobre el que se apoyan hojas de papel blanco: cada cosa a la venta es una hoja con su foto enmarcada, y los precios cuelgan en etiquetas con cordel, como en una floristería de mercado. Rechaza tanto la pared recargada (Alicatado) como el hero fotográfico con texto blanco encima.
OWN-WORLD: Fondo kraft #e6d4b9; hojas de papel #fbf7f0 con radio de 6 px y una sombra suave y baja (sin bordes); fotos insertadas dentro de la hoja con 12-14 px de margen y radio de 4 px; tinta #2e2a22 y tinta suave #665c4c; verde salvia #66775a solo para acciones y lo activo; cordel #b9a582 para etiquetas y bordes discontinuos de lo vacío. Display Brygada 1918 (400/500) y texto Work Sans. Precio en etiqueta colgante (rectángulo con un lado redondeado y un agujero con anilla).
STORY: La visitante ve dos hojas (Productos y Regalos), entiende los dos caminos, reconoce las tres cajas por su ocasión y su precio colgado, y encuentra "Crea tu regalo" como franja salvia al final.
FIRST VIEWPORT: Cabecera sin caja sobre el kraft: logo, navegación, Entrar y Cesta con contador salvia. Debajo, dos hojas a la mitad, cada una con el titular abajo a la izquierda y la foto enmarcada a la derecha. Debajo, tres hojas de categoría y tres de caja. En el móvil, una sola columna de hojas con la foto arriba.
FORM: Papel kraft (floristería de mercado), registro safer, ronda 2. seed:92352946860afaa2
Signature interaction: en "Crea tu regalo", cada producto elegido se "etiqueta" (la etiqueta con cordel entra con un pequeño balanceo) y el total vive en una etiqueta fija; el resto del sitio usa un movimiento mínimo (hojas que se elevan 2 px al pasar el ratón).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions
- Color de "Oferta": etiqueta salvia rellena (sin añadir un acento nuevo).
- Lo vacío o pendiente: hoja con borde discontinuo de cordel sobre el kraft.
