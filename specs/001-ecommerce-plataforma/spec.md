# Feature Specification: Plataforma de E-Commerce KMODA

**Feature Branch**: `001-ecommerce-plataforma`  
**Created**: 18 de abril de 2026  
**Status**: Draft  
**Input**: User description: "Quiero realizar una página web moderna de venta de ropa que se llame KMODA en la cual pueda subir fotos y organizarla por categorías como blusas, jeans, shorts, busos y accesorios y que sea fácil agregar los productos y sus precios."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Administrador agrega productos nuevos (Priority: P1)

Como administrador de la tienda, quiero poder agregar nuevos productos con fotos, nombre, descripción y precio de forma rápida y sencilla para poder mantener el catálogo actualizado sin necesidad de conocimientos técnicos.

**Why this priority**: Esta es la funcionalidad core de la plataforma. Sin la capacidad de agregar productos, la plataforma no tiene contenido que vender. Es el primer paso para que el sitio sea viable.

**Independent Test**: El administrador accede al panel de administración, completa el formulario de nuevo producto (nombre, descripción, precio, categoría, sube una foto), hace clic en "Guardar" y el producto aparece inmediatamente en la página de categoría correspondiente. Esto demuestra que el sistema puede recibir, almacenar y mostrar productos.

**Acceptance Scenarios**:

1. **Given** el administrador está en el formulario de nuevo producto, **When** completa todos los campos requeridos (nombre, descripción, precio, categoría, foto) y hace clic en "Guardar", **Then** el producto se guarda sin errores y aparece en el catálogo dentro de 2 segundos, y el administrador ve una confirmación visual.

2. **Given** el administrador intenta guardar un producto sin llenar un campo requerido, **When** hace clic en "Guardar", **Then** el sistema muestra un mensaje de error claro indicando qué campo falta y no guarda el producto.

3. **Given** el administrador sube una imagen para un producto, **When** la imagen es más de 5MB, **Then** el sistema muestra un mensaje de error indicando que la imagen es muy grande y sugiere comprimirla o reducir dimensiones.

4. **Given** el administrador ha guardado un producto correctamente, **When** recarga la página, **Then** el producto aún está presente en el catálogo (verificando persistencia).

---

### User Story 2 - Cliente navega por categorías de ropa (Priority: P1)

Como cliente, quiero poder explorar productos organizados por categorías (Blusas, Jeans, Shorts, Busos, Accesorios) para encontrar fácilmente lo que busco sin tener que ver todo el catálogo de una vez.

**Why this priority**: Es el segundo pilar del MVP. Los clientes necesitan poder navegar el catálogo de forma organizada. Sin categorización clara, la experiencia de compra es frustante.

**Independent Test**: El cliente accede al sitio, ve un menú o sección de categorías, hace clic en "Blusas" y ve solo productos de la categoría Blusas en una cuadrícula. Esto demuestra que el filtrado por categoría funciona correctamente.

**Acceptance Scenarios**:

1. **Given** el cliente está en la página principal, **When** ve la sección de navegación de categorías, **Then** cada categoría (Blusas, Jeans, Shorts, Busos, Accesorios) es claramente visible y clickeable.

2. **Given** el cliente hace clic en la categoría "Jeans", **When** la página carga, **Then** solo muestra productos de la categoría Jeans, organizados en un grid responsivo con imagen, nombre y precio visible.

3. **Given** el cliente está viendo productos de la categoría "Shorts", **When** hace clic en otra categoría como "Accesorios", **Then** la página cambia rápidamente (sin recargar completamente) mostrando productos de Accesorios.

4. **Given** una categoría tiene cero productos en ese momento, **When** el cliente hace clic en esa categoría, **Then** ve un mensaje amable como "No hay productos en esta categoría aún. Vuelva pronto." en lugar de una página vacía confusa.

---

### User Story 3 - Cliente visualiza detalles de producto y lo agrega al carrito (Priority: P1)

Como cliente, quiero poder ver la foto en alta calidad, descripción completa, precio y otras características del producto, y ser capaz de agregarlo al carrito con un solo clic para comprar productos que me interesan.

**Why this priority**: Complete el ciclo de conversión. Sin poder ver detalles y agregar al carrito, el cliente no puede comprar, y el negocio fracasa. Es la culminación del flujo de compra.

**Independent Test**: El cliente hace clic en un producto en el catálogo, ve una página de detalles con foto ampliada, descripción completa y precio, hace clic en "Agregar al Carrito" y el producto se añade. La confirmación visual (toast, badge de carrito) indica que se agregó correctamente.

**Acceptance Scenarios**:

1. **Given** el cliente está viendo el catálogo de productos, **When** hace clic en un producto, **Then** se abre una página o modal de detalles que muestra: imagen ampliada, nombre, descripción completa, precio, categoría y botón "Agregar al Carrito".

2. **Given** el cliente está en la página de detalles de un producto, **When** hace clic en "Agregar al Carrito", **Then** el producto se agrega al carrito (sin recargar la página) y ve una confirmación visual (ej: "Producto agregado al carrito" o el icono del carrito muestra un número actualizado).

3. **Given** el cliente agrega el mismo producto al carrito dos veces, **When** abre el carrito, **Then** muestra 2 unidades del mismo producto (cantidad actualizada) en lugar de dos líneas separadas.

4. **Given** el cliente ha agregado un producto al carrito hace 1 hora, **When** recarga la página o vuelve mañana, **Then** el producto aún está en su carrito (persistencia en localStorage).

---

### User Story 4 - Administrador edita o elimina productos existentes (Priority: P2)

Como administrador, quiero poder modificar los detalles de productos existentes (nombre, descripción, precio, imagen) o eliminarlos del catálogo cuando ya no están disponibles, sin tener que crear un nuevo producto.

**Why this priority**: Mejora la experiencia del administrador y la mantenibilidad del catálogo. Es importante pero no es crítico para el MVP inicial; se puede solucionar manualmente si es necesario.

**Independent Test**: El administrador busca un producto en la lista del panel admin, hace clic en "Editar", cambia el precio, guarda, y el cambio se refleja inmediatamente en el sitio. Alternativamente, hace clic en "Eliminar", confirma, y el producto desaparece del catálogo.

**Acceptance Scenarios**:

1. **Given** el administrador está en el panel de admin viendo la lista de productos, **When** hace clic en el botón "Editar" de un producto, **Then** se abre un formulario pre-poblado con los datos actuales del producto (nombre, descripción, precio, categoría, imagen).

2. **Given** el administrador ha hecho cambios en el formulario de edición, **When** hace clic en "Guardar", **Then** los cambios se guardan y reflejan inmediatamente en el catálogo público.

3. **Given** el administrador hace clic en el botón "Eliminar" de un producto, **When** confirma la acción en un diálogo de confirmación, **Then** el producto se elimina del catálogo y ya no aparece en ninguna categoría.

4. **Given** un producto ha sido eliminado, **When** el administrador intenta acceder a la URL de detalles de ese producto directamente, **Then** ve un mensaje "Producto no encontrado" o se redirige a la página principal.

---

### User Story 5 - Cliente completa el proceso de compra (checkout) (Priority: P1)

Como cliente, quiero poder proceder desde mi carrito a un checkout seguro, proporcionar información de envío, y completar el pago de forma segura para finalizar mi compra.

**Why this priority**: Es el momento crítico donde se convierte la intención de compra en una venta real. Sin un checkout seguro y funcional, no hay ingresos.

**Independent Test**: El cliente tiene productos en el carrito, hace clic en "Proceder al Checkout", completa un formulario de envío, es redirigido a una pasarela de pago segura (Stripe/PayPal), completa el pago, y recibe una confirmación de pedido con número de orden.

**Acceptance Scenarios**:

1. **Given** el cliente tiene al menos un producto en su carrito, **When** hace clic en el botón "Proceder al Checkout", **Then** se navega a una página de checkout con un resumen de los productos, cantidad y total a pagar.

2. **Given** el cliente está en la página de checkout, **When** ve un formulario de envío, **Then** el formulario solicita: email, nombre completo, dirección, ciudad, código postal y es claro qué campos son obligatorios.

3. **Given** el cliente ha completado el formulario de envío correctamente, **When** hace clic en "Continuar al Pago", **Then** se redirige a una pasarela de pago segura (iframe o popup de Stripe/PayPal) sin exponer datos sensibles en la página.

4. **Given** el cliente ha completado el pago exitosamente, **When** vuelve a la página de confirmación, **Then** ve un mensaje de éxito con número de orden, resumen del pedido y confirmación de que se envió un email de confirmación.

5. **Given** el cliente falla al completar el pago, **When** regresa a la página de checkout, **Then** el carrito aún contiene sus productos y puede reintentar el pago sin perder su información.

---

### User Story 6 - Cliente busca productos en el catálogo (Priority: P2)

Como cliente, quiero poder buscar productos por nombre o palabras clave para encontrar rápidamente lo que estoy buscando sin tener que navegar por todas las categorías.

**Why this priority**: Mejora significativamente la experiencia de usuario y la tasa de conversión, pero el MVP puede funcionar sin búsqueda si el catálogo es pequeño. Se prioriza después de P1.

**Independent Test**: El cliente hace clic en el campo de búsqueda, escribe "jeans azules", y ve una lista de productos que coinciden con esa búsqueda en tiempo real o después de hacer clic en "Buscar".

**Acceptance Scenarios**:

1. **Given** el cliente está en la página principal o cualquier página, **When** ve un campo de búsqueda en la navegación principal, **Then** el campo está claramente visible y es accessible.

2. **Given** el cliente escribe en el campo de búsqueda "blusas rojas", **When** presiona Enter o hace clic en el botón Buscar, **Then** ve resultados de búsqueda que coinciden con el término (productos con "blusas" o "rojas" en nombre o descripción).

3. **Given** no hay productos que coincidan con la búsqueda "pantalones morados", **When** el cliente busca ese término, **Then** ve un mensaje "No se encontraron productos que coincidan con 'pantalones morados'" en lugar de una página vacía.

4. **Given** el cliente es un usuario de móvil, **When** intenta usar la búsqueda, **Then** funciona correctamente con el teclado móvil y los resultados son igual de precisos que en desktop.

---

### User Story 7 - Cliente revisa y modifica su carrito antes del checkout (Priority: P1)

Como cliente, quiero poder ver todos los items en mi carrito, cambiar la cantidad de cada producto, remover productos que no quiero, y ver el total antes de pagar para asegurarme de que tengo lo correcto.

**Why this priority**: Es una parte integral del flujo de compra. Los clientes necesitan poder revisar su carrito antes de comprometer dinero. Muchas compras se pierden si esto no funciona bien.

**Independent Test**: El cliente agrega varios productos con diferentes cantidades, abre el carrito, ve una lista clara de todos los items con imagen, nombre, cantidad, precio unitario y total, puede aumentar/disminuir cantidades con botones +/-, puede eliminar items, y ve el total actualizado en tiempo real.

**Acceptance Scenarios**:

1. **Given** el cliente tiene productos en su carrito, **When** abre el carrito (icono de carrito en navegación), **Then** ve una lista clara de todos los productos con: imagen pequeña, nombre, cantidad, precio unitario, total por producto y total general.

2. **Given** el cliente está viendo su carrito, **When** hace clic en el botón "+" de un producto, **Then** la cantidad aumenta en 1 y el total se actualiza inmediatamente sin recargar la página.

3. **Given** el cliente está viendo su carrito, **When** hace clic en el botón "-" de un producto con cantidad 2, **Then** la cantidad disminuye a 1 y el total se actualiza.

4. **Given** el cliente está viendo su carrito, **When** hace clic en el icono eliminar (X o papelera) de un producto, **Then** ese producto se remueve del carrito y el total se actualiza.

5. **Given** el carrito está vacío, **When** el cliente lo abre, **Then** ve un mensaje amable como "Tu carrito está vacío" con un botón "Continuar comprando" que lo lleva de vuelta al catálogo.

---

### Edge Cases

- **¿Qué sucede cuando el administrador sube una imagen corrupta o en formato no soportado?** El sistema debe mostrar un error claro como "Formato de imagen no soportado. Por favor usa JPG, PNG o WebP" y no guardar el producto.

- **¿Cómo maneja el sistema productos con precio de $0 o precios negativos?** El sistema debe validar que el precio sea mayor a 0 y mostrar un error si no lo es. Se asume que no hay productos gratuitos en KMODA.

- **¿Qué sucede cuando un cliente intenta agregar al carrito un producto que fue eliminado mientras estaba navegando?** El sistema debe mostrar "Este producto ya no está disponible" y no permitir agregarlo.

- **¿Cómo maneja el sistema cuando localStorage está lleno o deshabilitado?** El carrito debe usar localStorage como fallback, pero se asume que navegadores modernos lo soportan. Si localStorage falla, se debe mostrar un advertencia al usuario.

- **¿Qué sucede si la imagen de un producto tarda mucho en cargar en conexiones lentas?** Las imágenes deben usar lazy loading y placeholder de color para mantener buena percepción de performance.

- **¿Cómo se manejan los caracteres especiales o emojis en nombres de productos?** El sistema debe permitirlos pero sanitizarlos para evitar inyección de código (XSS).

- **¿Qué pasa si el carrito tiene muchos productos (ej: 100+)?** La interfaz debe seguir siendo performante y usable en móvil; considerar paginación o scroll infinito si es necesario.

- **¿Cómo maneja el sistema cuando no hay conexión a internet?** Página offline: El carrito debe funcionar offline si localStorage está disponible. El checkout requiere conexión. Mostrar mensaje claro si falta conexión durante checkout.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Gestión de Productos

- **FR-001**: El sistema DEBE permitir al administrador agregar nuevos productos con: nombre (requerido, máx 100 caracteres), descripción (requerida, máx 500 caracteres), precio en formato decimal (requerido, mayor a 0), categoría (requerida, selección de lista predefinida), stock (requerido, ≥0), y al menos una imagen (requerida, JPG/PNG/WebP, máximo 5MB).

- **FR-002**: El sistema DEBE almacenar los datos de producto en localStorage (JSON) de forma persistente, permitiendo que sobrevivan a recargas de página y cambios de sesión.

- **FR-003**: El sistema DEBE permitir al administrador editar productos existentes actualizando cualquiera de sus atributos (nombre, descripción, precio, categoría, stock, imagen).

- **FR-004**: El sistema DEBE permitir al administrador eliminar productos del catálogo, con confirmación previa para evitar eliminaciones accidentales.

- **FR-005**: El sistema DEBE mostrar una lista de todos los productos en el panel de administración con opciones para Editar, Eliminar y ver vista previa, incluyendo mostrar el stock disponible de cada producto.

#### Gestión de Stock

- **FR-005a**: El sistema DEBE permitir al administrador especificar la cantidad de stock (inventario) para cada producto al agregarlo o editarlo.

- **FR-005b**: El sistema DEBE restar automáticamente el stock de un producto cuando se confirma una compra (al procesar el checkout exitosamente).

- **FR-005c**: El sistema DEBE mostrar el stock disponible en cada tarjeta de producto en el catálogo (ej: "En stock: 15 disponibles").

- **FR-005d**: El sistema DEBE mostrar un indicador visual diferente cuando el stock es bajo (<5 unidades): ej: "¡Solo X disponibles!" en color naranja.

- **FR-005e**: El sistema DEBE mostrar un estado "Agotado" y deshabilitar el botón "Agregar al Carrito" cuando el stock es 0.

- **FR-005f**: El sistema DEBE mostrar el stock disponible en la página de detalles de producto, permitiendo al cliente ver exactamente cuántas unidades hay antes de comprar.

- **FR-005g**: El sistema DEBE validar que hay suficiente stock disponible al procesar el checkout; si falta stock, mostrar error y no procesar la compra.

- **FR-005h**: El sistema DEBE limitar la cantidad máxima que puede seleccionar un cliente según el stock disponible (ej: si hay 5 unidades, el selector de cantidad máximo debe ser 5).

#### Organización por Categorías

- **FR-006**: El sistema DEBE soportar exactamente 5 categorías predefinidas: Blusas, Jeans, Shorts, Busos, Accesorios. (No permitir categorías personalizadas en v1).

- **FR-007**: El sistema DEBE mostrar en la página principal o navegación principal un menú de categorías donde cada categoría es clickeable y lleva a una página que muestra solo productos de esa categoría.

- **FR-008**: El sistema DEBE filtrar productos por categoría en tiempo real (client-side) sin recargar la página.

- **FR-009**: El sistema DEBE mostrar un contador de productos por categoría (ej: "Blusas (3)") para que el cliente vea cuántos productos hay en cada categoría.

#### Galería/Catálogo de Productos

- **FR-010**: El sistema DEBE mostrar productos en un grid responsivo que se adapte a diferentes tamaños de pantalla (1 columna en móvil, 2-3 columnas en tablet, 3-4 columnas en desktop).

- **FR-011**: El sistema DEBE mostrar cada producto con: imagen (thumbnail), nombre, precio en formato moneda ($X.XX), y ser clickeable para ver detalles.

- **FR-012**: El sistema DEBE mostrar una página de detalles de producto (al hacer click) con: imagen ampliada, nombre, descripción completa, precio, categoría, y botón "Agregar al Carrito".

- **FR-013**: El sistema DEBE permitir que la imagen de producto se vea más grande en desktop (ej: hover zoom) o tenga vista ampliada en móvil.

- **FR-014**: El sistema DEBE usar lazy loading para imágenes en el catálogo para mejorar performance en páginas con muchos productos.

#### Carrito de Compras

- **FR-015**: El sistema DEBE permitir al cliente agregar productos al carrito especificando cantidad (mínimo 1, máximo [NEEDS CLARIFICATION: límite de cantidad máxima no especificado - se asume 999 como valor razonable]).

- **FR-016**: El sistema DEBE persistir el carrito en localStorage de forma que sobreviva a recargas de página, cambios de pestaña y cierres de navegador.

- **FR-017**: El sistema DEBE mostrar un icono/badge de carrito en la navegación que indica la cantidad total de items en el carrito (ej: "Carrito (5)").

- **FR-018**: El sistema DEBE permitir al cliente ver el carrito completo con lista de productos, cantidades, precios unitarios, subtotal por producto y total general.

- **FR-019**: El sistema DEBE permitir al cliente aumentar/disminuir la cantidad de cada producto en el carrito usando botones +/- sin recargar la página.

- **FR-020**: El sistema DEBE permitir al cliente remover productos específicos del carrito.

- **FR-021**: El sistema DEBE calcular automáticamente subtotales y total general del carrito con precisión en cálculos decimales.

- **FR-022**: El sistema DEBE mostrar mensaje claro cuando el carrito está vacío con botón para "Continuar Comprando".

#### Checkout y Pago

- **FR-023**: El sistema DEBE mostrar un botón "Proceder al Checkout" en la página del carrito que lleva a una página de checkout segura.

- **FR-024**: El sistema DEBE recolectar información de envío del cliente en el checkout: email (requerido, validado), nombre completo (requerido), dirección (requerida), ciudad (requerida), código postal (requerido).

- **FR-025**: El sistema DEBE validar campos de formulario en el cliente mostrando errores claros para campos vacíos o inválidos.

- **FR-026**: El sistema DEBE usar HTTPS para todas las páginas del checkout.

- **FR-027**: El sistema DEBE integrar una pasarela de pago segura (Stripe o PayPal) en iframe para que el cliente complete el pago sin exponer datos sensibles a KMODA.

- **FR-028**: El sistema DEBE procesar el pago de forma segura a través de la pasarela y recibir confirmación de éxito/fracaso.

- **FR-029**: El sistema DEBE mostrar una página de confirmación de pedido después de pago exitoso con: número de orden único, resumen del pedido, total pagado, información de envío, y confirmación de email enviado.

- **FR-030**: El sistema DEBE permitir al cliente retentar el pago si falla, manteniendo los items en carrito.

- **FR-031**: El sistema DEBE enviar un email de confirmación de pedido al cliente (integración básica; se asume mailgun/sendgrid).

#### Búsqueda (P2)

- **FR-032**: El sistema DEBE proporcionar un campo de búsqueda en la navegación principal que busque en nombre y descripción de productos.

- **FR-033**: El sistema DEBE mostrar resultados de búsqueda en tiempo real o al presionar Enter, filtrando productos que coincidan con el término de búsqueda.

- **FR-034**: El sistema DEBE mostrar mensaje claro "No se encontraron productos" si no hay coincidencias.

#### Navegación y Experiencia

- **FR-035**: El sistema DEBE tener una navegación clara en la página principal con acceso a: Inicio, Categorías, Carrito, Panel Admin, y vínculos a redes sociales/contacto.

- **FR-036**: El sistema DEBE tener breadcrumb en páginas de detalles de producto mostrando: Inicio > Categoría > Producto.

- **FR-037**: El sistema DEBE ser completamente responsivo funcionando perfectamente en: dispositivos móviles (320px+), tablets (768px+) y desktops (1024px+).

- **FR-038**: El sistema DEBE ser navegable completamente con teclado (Tab, Enter, Escape) para accesibilidad.

- **FR-039**: El sistema DEBE cumplir con WCAG 2.1 AA: color contrast ≥4.5:1 para texto, alt text en todas las imágenes, labels en todos los inputs.

#### Performance y Assets

- **FR-040**: El sistema DEBE optimizar todas las imágenes (WebP con fallback JPG/PNG, máximo 500KB por imagen después de optimización).

- **FR-041**: El sistema DEBE minificar CSS y JavaScript.

- **FR-042**: El sistema DEBE lograr Lighthouse score ≥90 en mobile y desktop.

- **FR-043**: El sistema DEBE tener Time-to-Interactive (TTI) <3 segundos en conexión 3G.

#### SEO

- **FR-044**: El sistema DEBE tener unique `<title>` y `<meta description>` en cada página (50-60 chars y 150-160 chars respectivamente).

- **FR-045**: El sistema DEBE incluir Open Graph tags (og:title, og:description, og:image, og:url) en todas las páginas.

- **FR-046**: El sistema DEBE usar structured data JSON-LD Schema.org para productos.

- **FR-047**: El sistema DEBE tener sitemap.xml y robots.txt configurados.

- **FR-048**: El sistema DEBE usar semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).

#### Validación de Entrada

- **FR-049**: El sistema DEBE validar y sanitizar todas las entradas de usuario para prevenir XSS, escapando caracteres especiales en HTML.

- **FR-050**: El sistema DEBE validar tipos de datos (números para precios, emails para email, etc.) tanto en cliente como lógicamente (no confiar solo en el cliente).

### Key Entities *(include if feature involves data)*

- **Product (Producto)**: Representa un artículo de ropa en venta. Atributos: id (único), name (string), description (string), price (decimal), category (enum: Blusas/Jeans/Shorts/Busos/Accesorios), imageUrl (string), imageAlt (string), createdAt (timestamp). Relaciones: pertenece a una Categoría, puede estar en múltiples Órdenes.

- **Category (Categoría)**: Representa una clasificación de productos. Atributos: id, name (Blusas, Jeans, Shorts, Busos, Accesorios - valores fijos). Relaciones: contiene múltiples Productos.

- **CartItem (Item del Carrito)**: Representa un producto agregado al carrito. Atributos: productId (referencia a Product), quantity (número), addedAt (timestamp). Relaciones: pertenece a un Carrito, referencia un Producto.

- **Cart (Carrito)**: Representa el carrito de compras de un cliente. Atributos: id (sessionId o UUID), items (array de CartItem), subtotal (decimal), total (decimal). Almacenado en localStorage. Relaciones: contiene múltiples CartItems.

- **Order (Pedido)**: Representa un pedido completado. Atributos: id (único, número de orden), cartData (snapshot de items), subtotal, total, customerEmail, customerName, shippingAddress, shippingCity, shippingPostalCode, orderDate (timestamp), paymentStatus (success/pending/failed), paymentId (de Stripe/PayPal). Relaciones: contiene snapshot de CartItems, referencia al Cliente.

- **Customer (Cliente)**: Información del cliente. Atributos: email (único), name, shippingAddress (dirección actual), shippingCity, shippingPostalCode. Relaciones: crea múltiples Orders.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Los usuarios cliente pueden navegar de la página de inicio a ver un producto específico en su categoría en menos de 3 segundos en conexión 4G.

- **SC-002**: Los usuarios administrador pueden agregar un nuevo producto completo (con foto) en menos de 2 minutos desde acceso al panel hasta confirmación de guardado.

- **SC-003**: El sitio logra una puntuación Lighthouse de 90+ en mobile y desktop (evaluado en Chrome DevTools).

- **SC-004**: El tiempo-a-interactivo (TTI) es menor a 3 segundos en conexión 3G (medido con Lighthouse).

- **SC-005**: 100% de las imágenes tienen alt text descriptivo (auditado manualmente).

- **SC-006**: El contraste de color en textos es ≥4.5:1 contra fondos (validado con verificador WCAG).

- **SC-007**: El sitio es completamente navegable con teclado (Tab, Enter, Escape) sin dependencias de mouse (probado manualmente).

- **SC-008**: El carrito persiste al recargar la página y después de cerrar y reabrir el navegador (probado en múltiples navegadores).

- **SC-009**: Los clientes pueden completar un flujo de compra de inicio a fin (agregar producto, revisión de carrito, checkout) en menos de 5 minutos en dispositivo móvil.

- **SC-010**: 95% de los productos con imágenes optimizadas cargan en menos de 1 segundo en conexión 4G (medido con Chrome DevTools).

- **SC-011**: Las páginas de producto tienen unique meta descriptions y OpenGraph tags correctos (auditado con SEO checker).

- **SC-012**: El sitio tiene 0 errores de validación HTML (W3C Validator).

- **SC-013**: El 100% de las pruebas de aceptación de User Stories pasan en navegadores: Chrome (desktop/mobile), Firefox (desktop), Safari (desktop/iPad).

- **SC-014**: El carrito es accesible en todos los navegadores modernos (Chrome, Firefox, Safari, Edge últimas 2 versiones).

- **SC-015**: Las imágenes de producto escalan responsivamente sin pixelarse en dispositivos hasta 4K (probado en múltiples resoluciones).

---

## Assumptions

- **Target Users**: Clientes de e-commerce modernos (adultos jóvenes, 18-45 años) con dispositivos iOS/Android y acceso a internet móvil; administrador es una persona con conocimientos mínimos de tecnología.

- **Browser Support**: Se asume navegadores modernos (Chrome/Firefox/Safari/Edge últimas 2 versiones lanzadas) que soportan localStorage, ES6, CSS Grid, Flexbox.

- **Image Storage**: Se asume que las imágenes se almacenan en un servicio de almacenamiento como Cloudinary, AWS S3 o similar (no en el servidor mismo). El administrador recibe un URL de imagen que pega en el formulario. Se podría mejorar con upload directo en versiones futuras.

- **Payment Processing**: Se asume integración con Stripe o PayPal para procesamiento de pagos. KMODA nunca ve datos de tarjeta de crédito; todo se maneja en iframe de la pasarela.

- **Email Notifications**: Se asume acceso a servicio de email como Mailgun, SendGrid o similar para enviar confirmaciones de pedido. Estas son funcionalidad backend mínima.

- **localStorage Availability**: Se asume que localStorage está disponible y habilitado en navegadores de usuario. No hay fallback a cookies en v1.

- **Single Admin User**: Se asume en v1 hay un solo administrador. No hay sistema de multi-usuario, permisos, o login robusto; el panel admin está protegido por contraseña simple o está en ruta privada.

- **Inventory**: Se asume que no hay gestión de inventario en v1; productos no tienen stock limitado. Un producto está disponible indefinidamente o hasta que el administrador lo elimina.

- **Shipping**: Se asume que KMODA no calcula costos de envío automáticos. El precio mostrado es precio de producto; costos de envío se negocian con cliente o son nacionales fijos (fuera de scope de este sistema).

- **Currencies**: Se asume moneda única (ej: USD o peso local). No hay conversión de divisas en v1.

- **Mobile-First Development**: El diseño se desarrolla primero para mobile (320px+) y luego se enhancia para desktop. No hay "mobile version" separada; es responsive.

- **No Login for Shopping**: Los clientes pueden comprar sin crear cuenta. El checkout recolecta email y dirección para ese pedido solamente. No hay "mi cuenta" o historial de pedidos en v1.

- **Static Site Generation Possible**: Aunque HTML/CSS/JS vanilla se ejecutan en navegador, se asume que la estructura permite potencial migración a SSG (Static Site Generator) en futuro sin cambios mayores a arquitectura.

- **Third-Party Risks**: Se asume que Stripe/PayPal/Cloudinary/SendGrid estarán disponibles y confiables. Si caen, parte de funcionalidad está afectada (checkout, imágenes, emails).

- **No Real-Time Sync**: No hay WebSocket o real-time sync en v1. Si dos administradores editan simultáneamente, la última edición sobrescribe (edición offline-first).

- **Datos Pequeños**: Se asume catálogo < 1000 productos en v1. LocalStorage puede manejar este volumen sin degradación notable.

- **Constitution Alignment**: La especificación sigue estrictamente los 5 principios de la Constitución: Performance First, Mobile-First, Accesibilidad WCAG 2.1 AA, SEO Essential, Seguridad Básica. Cualquier desviación de estos principios requiere justificación explícita.

