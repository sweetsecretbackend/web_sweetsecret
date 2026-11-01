Actualmente tenemos la web de sweetsecret, donde es una tienda online de productos y creacion de cajas de regalo, orientado en el bienestar y farmaceutico.
Se debe de actualizar el archivo de CLAUDE.md con la informacion que se mencione abajo, en caso de incoherencias se debe de tomar como palabra de verdad
lo qeu se va a decir a continuación. Actualmente la web esta a mitad de desarrollo, con un diseño y una infraestructura, pero esto ha tomado un cambio de rumbo
por lo que se exige que el diseño se comience desde CERO. Todo lo relacionado al diseño que hay actualmente se debe de borrar y rehacer. Lo unico que se debe de
recuperar es la logica interna que sea recuperable. Cualqueir duda respecto a incoherencias que puedan haber se debe de consultar previamente.

Para el desarrollo futuro se debe de considerar el uso de subagentes con modelos inferiores para reducir el gasto de tokens, pero esta delegacion de tareas
debe de ser meticulosamente cuidada para no delegar tareas complejas a modelos incapaces. 

Que queremos:

Tienda online de productos. Venta de productos normales y regalos de cajas. Dentro de los productos normales o individuales, tenemos velas y aromas, Joyas y delicias. Esas 3 categorias.
El cliente tiene la opcion de pedir cualquiera de estos productos de manera individual.

Por otro lado el cliente debe de tener la opcion de crear su propio regalo, esto incluye lo siguiente:

Creacion de una caja especial de regalo, donde el cliente podra elegir los componentes.
Eleccion de una caja prediseñada, donde habrían varios tipos: 
  Care & Cozy

  Una caja centrada en el autocuidado, el bienestar y los pequeños detalles para una misma o para regalar a una amiga.

  Contenido previsto: vela, delicia gourmet, joya, mascarilla facial, aceite de masaje, matcha y accesorios de autocuidado, según la configuración definitiva.

  Mom & Baby

  Una caja pensada para acompañar el embarazo, el nacimiento y las primeras visitas al bebé.

  Contenido previsto: vela, delicia gourmet, joya, aceite antiestrías, patucos y un producto para el bebé, según las opciones disponibles.

  Love & Chill

  Una caja para parejas, aniversarios, San Valentín y ocasiones especiales.

  Contenido previsto: vela, delicia gourmet, joya, mascarilla facial, aceite de masaje, juego para parejas y complementos opcionales. La fotografía, carta o tarjeta con QR musical podrán ofrecerse como opciones de personalización.

  En las tres cajas se indicarán el contenido, el precio, las opciones disponibles y si están en stock o se preparan por encargo.

  El packaging premium estará incluido en el precio de las cajas completas.

En cuanto al diseño general. Se busca algo entendible facilmente por el cliente. Sobre todo la parte de los regalos, tanto lso prediseñados como los creables. En el inicio de la web se debe de presentar de manera entendible las dos 
secciones principales que tiene la web, que seria la venta de productos y los regalos. La idea es ver diseños y buscar el mejor para esto. Dentro de los productos ya se encontraran las distintas categorias y eso. En cajas se debe de 
mostrar debidamente los tipos preestablecidos, y luego la creacion de la caja personalizada. En la creacion, al ser una composicion de varios productos, mas una joya, y una vela, se debe de gestionar de manera clara y entendible, 
tal y como se hace por ejemplo en las aplicaciones de pedidos de comida como uber eats, donde se va por pasos componiendo un pedido concreto que necesite personalizaicon.

Por otro lado, y muy importante, la web tiene que tener una parte de administracion por el dueño, el cual tendra acceso especifico por la base de datos, cosa que ya esta implementada. En esta administracion se debe de poder controlar 
lo siguiente:

  Control total y absoluto de todos los productos individuales. Esto engloba seleccion de la foto, nombre, descripcion, tag, precio, stock, activacion de flag de oferta. Todo esto estructurado exactamente igual para todo tipo de producto individual.
  Control total de las cajas prediseñadas. Foto, nombre, ingredientes (modificable), adicion de más cajas especializadas, etc.
  Control total de las imagenes utilizadas en la portada/presentacion. Un poco como hacen aplicaciones como squarespace, donde el propietario puede cambiar el diseño de manera rapida, pero en nuestro caso solo sería con las fotos utilizadas. 
  Por lo tanto, cualquier foto puesta en la web en cuanto a la parte visual debe de estar preconfigurada por la parte del administrador, nada de imagenes hardcodeadas. Para la edicion de estas fotos, la idea es que el administrador pueda ver una preview de la web
  y que cada elemento (foto) que sea editable tenga un boton de edicion donde pueda elegir una foto distinta, ajustando ciertos parametros de tamaño/relacion de aspecto.


No se quiere nada hardcodeado, por lo que por lo pronto, si no hay productos creados, no se debe de mostrar nada. Unicamente las cajas prediseñadas como mucho, donde por ahora no tendrán ingredientes, pero si tendran su lugar ya que si
estan definidas. Pero el objetivo actual es crear un diseño visual base que sea coherente, y leugo pasamos con la completa implementacion tecnica, cosa que es lo menos laborioso de este trabajo.
Lo importante de todo esto es con mucha diferencia el diseño. Se busca un diseño bueno, elegante, y de calidad, por lo que se exige que se revisen y apliquen las siguientes tools para diseño de webs, con la posibilidad tambien de 
usar otras tools si son necesarias.

tools for desing:
impeccable
transitions.dev 
gasp-skills
make-interfaces-feel-better


Para el desarrollo del diseño, es IMPRESCINDIBLE que se vayan tomando capturas de la web para que se ajuste el diseño a lo que realmente se busca. No se debe de abusar de capturas cunando los cambios son infimos, pero si se que þdeben 
de utilizar para hacer un correcto desarrollo del diseño.

Por otro lado, también completamente IMPRESCINDIBLE, es que el diseño debe de estar adaptado para movil correctamente. El 100% de la web. Excepto la parte de administracion. Por lo tanto el desarrollo se debe de hacer paralelamente 
para web como para movil. 

Para comenzar con el desarrollo, se debe de plantear distintas formas de cómo va a ser el diseño incial de la portada y del resto de componentes, opciones, para aclarar un camino de sobre como queremos abarcar el diseño. Tambien se debe de intalar todas las herramientas necesarias mencionadas y otras que se 
consideren necesarias para el desarrollo.

