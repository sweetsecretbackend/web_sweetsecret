# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Clientes en España que compran **tanto para regalar** (a una amiga, a una embarazada o recién mamá, a su pareja) **como para cuidarse a sí mismos** (velas, aromas, delicias, joyas como capricho propio), a partes similares. Llegan sobre todo desde Instagram (@sweetsecret.atelier), en buena medida desde el móvil. La tarea: encontrar un regalo con intención o un detalle de autocuidado sin esfuerzo, y entender rápido qué va dentro de cada caja y cuánto cuesta.

Segundo usuario: **la dueña** (administradora), que gestiona productos, cajas, imágenes del sitio y pedidos sin tocar código, desde escritorio.

## Product Purpose
Tienda online con dos caminos claros:
1. **Productos individuales**: Velas y aromas, Joyas, Delicias.
2. **Regalos**: cajas prediseñadas (Care & Cozy, Mom & Baby, Love & Chill y las que se añadan) y "Crea tu regalo", donde se combinan productos individuales paso a paso y se añade una presentación de regalo con precio propio.

El éxito es que una visitante entienda en segundos las dos secciones, elija o componga un regalo sin confusión y complete la compra en el móvil.

## Positioning
Atelier pequeño de regalos con intención: cajas curadas por temática vital (autocuidado, maternidad, pareja), con componentes que la propia dueña elige y presenta, y un constructor que permite armar el regalo propio con la misma lógica guiada que una app de pedidos.

## Operating Context
- Tráfico principal desde Instagram, en el móvil.
- Envío solo dentro de España: 4,90 € fijo, gratis desde 49 €.
- Comprar exige cuenta (login o registro); navegar no.
- Pago con tarjeta vía Stripe Checkout (página alojada por Stripe).
- Las cajas prediseñadas pueden estar en stock o prepararse por encargo; los productos individuales solo se venden con stock.

## Capabilities and Constraints
- Toda imagen visual del sitio, incluido el logo, la sube y la cambia la dueña desde el admin. Nada hardcodeado: sin productos creados, no se muestran productos.
- Las cajas prediseñadas existen aunque no tengan contenido todavía, y deben verse bien sin él.
- Productos con variantes opcionales (p. ej. aromas) que comparten stock.
- La etiqueta "Oferta" es solo un distintivo; no hay precios tachados.
- La personalización de cajas (foto, carta, QR musical) se muestra como opción, pero aún no es funcional.
- La web pública debe funcionar al 100 % en móvil; el admin es solo de escritorio.
- Fuera de alcance: contacto, "Sobre mí", "Mis pedidos", blog.

## Brand Commitments
- Nombre: **Sweet Secret** (Instagram @sweetsecret.atelier). Idioma: español, tuteo.
- Estética **cálida y limpia, nada exagerada** (requisito explícito del desarrollador). Se descartó una primera dirección ("Alicatado", pared de azulejos de colores saturados) por demasiado recargada; se eligió "Papel kraft" en una ronda de propuestas sobrias.
- Identidad visual **libre**: el logo actual (círculo rosa pálido, "Pequeños detalles · Grandes momentos") y el lema del packaging ("More than a gift") existen, pero **no son vinculantes**; la web puede proponer.
- La dueña es farmacéutica, pero la web **no** comunica nada farmacéutico por ahora.

## Evidence on Hand
- Fotos de muestra en `public/` (caja envuelta, joyas, dulces, logos), **solo para pruebas locales**; nunca se referencian en el código porque las imágenes reales las sube la dueña.
- No hay testimonios, reseñas, cifras de ventas ni prensa: **no inventarlos**.
- Precios y contenidos definitivos de las cajas: pendientes; los fija la dueña en el admin.

## Product Principles
1. **Claridad antes que adorno**: cualquiera debe entender en segundos qué puede comprar y qué va dentro de cada caja.
2. **Guiado como una app de pedidos**: componer un regalo es una secuencia clara de pasos con el precio siempre visible.
3. **Nada inventado**: lo que no está en la base de datos no aparece; los estados vacíos son dignos, no rellenos.
4. **El móvil es el escaparate**: se diseña a la vez para móvil y escritorio, nunca como adaptación posterior.
5. **La dueña controla la imagen**: cada foto del sitio es editable sin código.
