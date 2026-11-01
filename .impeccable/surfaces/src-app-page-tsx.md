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
- Restricciones: cálido; móvil al 100 %; no inventar testimonios ni cifras.

## Direction contract
THESIS: La tienda es una pared alicatada: cada pieza es un producto o una sección, cada caja prediseñada es un panel ya terminado, y crear tu regalo es esmaltar piezas sobre bizcocho. Rechaza el hero con foto, lema y fila de tarjetas iguales sobre crema.
OWN-WORLD: Juntas (llaga) de manganeso #3b2722 entre piezas de esquinas apenas redondeadas; esmaltes miel #e7a935 y naranja #cf6a2c que cubren paneles enteros; blanco estannífero #f4ead7 en las piezas de contenido; bizcocho #d9b48f con borde discontinuo para lo vacío o pendiente; verde cobre #3f7a55 reservado solo para lo activo o seleccionado. Cenefas con motivo geométrico simple. Display Young Serif y texto Hanken Grotesk. Jerarquía solo por escala. Los estados (stock, encargo, oferta) se pintan en la pieza.
STORY: La visitante ve el muro, entiende "productos sueltos" frente a "regalos", reconoce las tres cajas por su ocasión y ve un zócalo vacío que la invita a crear su regalo. Elige un camino.
FIRST VIEWPORT: Rejilla de 12 columnas con llaga de 6 px. Cenefa superior con logo y navegación (Productos, Regalos, Entrar, Cesta). Debajo, dos paneles a la mitad: el miel de Productos con titular grande y 3 piezas de categoría con foto de la admin, y el naranja de Regalos con titular y 3 piezas de caja. Zócalo inferior: la pieza CTA verde cobre "Crea tu regalo" y una hilera de piezas en bizcocho. En el móvil, los paneles se apilan como una columna de piezas: primero el titular y las categorías, luego Regalos y el zócalo como una tira horizontal.
FORM: Alicatado (azulejo de Talavera), nº 6 de mi lista de 7. seed:92352946860afaa2
Raises: un esmalte reservado para lo activo (de los autómatas); pasos numerados en la cenefa (de la película); superficie esmaltada = progreso exacto (de la partitura Laban); sin zonas blancas de plantilla (del panel lowbrow); jerarquía por escala (del espécimen tipográfico); estados pintados en la pieza (de la terminal).
Signature interaction: en "Crea tu regalo" cada producto elegido esmalta una pieza del zócalo (de bizcocho a color, con una transición breve), y el precio vive en la cenefa.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions
- Patrón exacto de las cenefas y piezas decorativas (sobrio, geométrico; nada de souvenir).
- Cómo se ve una caja prediseñada sin contenido: panel con piezas en bizcocho y la etiqueta "contenido próximamente".
