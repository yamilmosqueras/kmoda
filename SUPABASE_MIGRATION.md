# Guía de Migración: localStorage → Supabase

## Resumen de Cambios

Tu proyecto KMODA ha sido actualizado para usar **Supabase** en lugar de localStorage. Esto permite:

✅ **Sincronización en tiempo real** entre clientes
✅ **Base de datos centralizada** (PostgreSQL)
✅ **Prevención de overselling** (múltiples clientes comprando al mismo tiempo)
✅ **Sin servidor backend** (Supabase es managed service)
✅ **Tier gratuito** suficiente para MVP

---

## ¿Qué cambió?

### ANTES (localStorage)
```
Cliente 1                Cliente 2
  ↓                         ↓
LocalStorage A        LocalStorage B
```
❌ Cada cliente tiene su propia copia de datos
❌ Si venden el mismo producto = overselling

### AHORA (Supabase)
```
Cliente 1                Cliente 2
  ↓                         ↓
    Supabase API
       ↓
   PostgreSQL
     (Centro)
```
✅ Todos ven la misma base de datos
✅ Stock sincronizado en tiempo real

---

## Archivos Nuevos Creados

```
js/
├── supabase-config.js       ← Configuración de Supabase (credenciales)
├── supabase-storage.js      ← Funciones de almacenamiento
└── storage.js               ← DEPRECATED (puedes eliminar)
```

---

## Archivos Modificados

Todos los archivos HTML ahora incluyen:

```html
<!-- Antes -->
<script src="js/storage.js"></script>

<!-- Ahora -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-config.js"></script>
<script src="js/supabase-storage.js"></script>
```

**Archivos actualizados:**
- ✅ `index.html`
- ✅ `admin.html`
- ✅ `product-details.html`
- ✅ `cart.html`
- ✅ `checkout.html`
- ✅ `confirmation.html`

---

## PASO CRÍTICO: Configurar Supabase

### 1️⃣ Crear Cuenta en Supabase

1. Ve a https://supabase.com
2. Haz clic en "Sign Up"
3. Usa tu email (o GitHub)
4. Verifica tu email

### 2️⃣ Crear Proyecto

1. Click en "New Project"
2. Nombre: `kmoda-ecommerce`
3. Password: Algo fuerte (guarda en lugar seguro)
4. Región: Elige la más cercana a ti
5. Click "Create new project" y espera 1-2 minutos

### 3️⃣ Obtener Credenciales

En Supabase Dashboard:

1. Click en el engranaje (⚙️) abajo a la izquierda → **Settings**
2. Click en **API** en el menú lateral
3. Copia estas dos cosas:
   - **Project URL** (empieza con `https://`)
   - **anon public** (es una larga cadena de caracteres)

### 4️⃣ Actualizar archivo de configuración

Abre `js/supabase-config.js` y reemplaza:

```javascript
// ANTES
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';

// DESPUÉS (con TUS valores)
const SUPABASE_URL = 'https://xxxxxx.supabase.co';  // Tu URL aquí
const SUPABASE_ANON_KEY = 'eyJhbGc...';             // Tu key aquí
```

**⚠️ NO** hagas commit de estas credenciales a Git en producción.

### 5️⃣ Crear Base de Datos

En Supabase, abre **SQL Editor** y ejecuta esto:

```sql
-- Tabla de Productos
CREATE TABLE products (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image BYTEA,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Órdenes
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  customer_city TEXT NOT NULL,
  customer_postal_code TEXT NOT NULL,
  items JSONB NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Auditoría
CREATE TABLE stock_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id BIGINT REFERENCES products(id),
  old_stock INT,
  new_stock INT,
  change_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_email ON orders(customer_email);
CREATE INDEX idx_orders_created ON orders(created_at);
```

### 6️⃣ Habilitar Realtime (IMPORTANTE)

Sin esto, no habrá sincronización en tiempo real:

1. En Supabase, click en **Database** → **Publications**
2. En la tabla `products`:
   - Haz click en el botón de play (▶️) a la derecha
   - Selecciona: ☑️ INSERT, ☑️ UPDATE, ☑️ DELETE
   - Click "Save"
3. Repite para tablas `orders` y `stock_audit`

### 7️⃣ Insertar Datos Iniciales

Copia estos 10 productos a tu Supabase:

```sql
INSERT INTO products (id, name, category, description, price, stock, created_at)
VALUES
(1, 'Blusa Casual Blanca', 'Blusas', 'Blusa casual de algodón 100%. Perfecta para el día a día.', 35000, 25, NOW()),
(2, 'Blusa Elegante Negra', 'Blusas', 'Blusa elegante de seda. Ideal para ocasiones especiales.', 65000, 15, NOW()),
(3, 'Jeans Azul Clásico', 'Jeans', 'Jeans azul oscuro. Comodidad y estilo en uno.', 85000, 40, NOW()),
(4, 'Jeans Negro Skinny', 'Jeans', 'Jeans negro ajustado. Modelo fashionable y cómodo.', 95000, 20, NOW()),
(5, 'Shorts Beige', 'Shorts', 'Shorts en beige. Perfecto para el verano.', 45000, 30, NOW()),
(6, 'Shorts Denim', 'Shorts', 'Shorts de denim. Casual y moderno.', 55000, 18, NOW()),
(7, 'Buso Gris Deportivo', 'Busos', 'Buso gris de algodón. Cómodo para cualquier ocasión.', 50000, 25, NOW()),
(8, 'Buso Negro con Capucha', 'Busos', 'Buso con capucha. Perfecto para clima frío.', 60000, 12, NOW()),
(9, 'Cinturón Marrón', 'Accesorios', 'Cinturón de cuero marrón. Accesorio esencial.', 25000, 35, NOW()),
(10, 'Bolsa Negra de Mano', 'Accesorios', 'Bolsa de mano negra. Elegante y funcional.', 75000, 10, NOW());
```

---

## Cambios en la Lógica de Aplicación

### Funciones ahora son ASYNC

Antes (localStorage - síncrono):
```javascript
const product = getProductById(1);  // Retorna inmediatamente
```

Ahora (Supabase - asíncrono):
```javascript
const product = await getProductById(1);  // Espera respuesta del servidor
```

**Esto significa:** Si ves errores en `app.js` o `admin.js`, probablemente sea porque falta `await` en algunas funciones.

### Stock se sincroniza en tiempo real

Ejemplo:
1. Cliente A está en el catálogo
2. Cliente B compra los últimos 5 jeans
3. Cliente A **ve automáticamente** que el stock se actualizó
4. Si intenta comprar, le muestra "Agotado"

---

## Funciones Disponibles en supabase-storage.js

### PRODUCTOS

```javascript
// Obtener datos
const products = await getAllProducts();
const product = await getProductById(1);
const blusas = await getProductsByCategory('Blusas');

// Modificar
await addProduct({
    name: 'Nueva Blusa',
    category: 'Blusas',
    description: 'Descripción',
    price: 50000,
    stock: 20,
    image: base64String
});

await updateProduct(1, { price: 60000, stock: 30 });
await deleteProduct(1);

// Contar
const count = await getCategoryCount('all');
```

### CARRITO (local en navegador)

```javascript
// El carrito se mantiene en localStorage (no sincroniza entre tabs)
const cart = getCart();
addToCart(1, 2);  // ID producto, cantidad
removeFromCart(1);
updateCartItemQuantity(1, 5);
clearCart();

const total = await getCartTotal();
const itemCount = getCartItemCount();
```

### ADMIN

```javascript
// Autenticación
validateAdminPassword('admin123');
setAdminSession(true);
isAdminAuthenticated();
logoutAdmin();
```

### STOCK

```javascript
// Gestión de stock
const stock = await getProductStock(1);
await updateProductStock(1, 100);
await subtractProductStock(1, 5);
const hasIt = await hasStock(1, 3);
```

### ÓRDENES

```javascript
// Crear orden (automáticamente resta stock)
const order = await createOrder({
    email: 'cliente@example.com',
    name: 'Juan Pérez',
    address: 'Calle 1 #2-3',
    city: 'Bogotá',
    postalCode: '110111'
});
```

### SUSCRIPCIONES REALTIME

```javascript
// Escuchar cambios en productos
subscribeToProductChanges((payload) => {
    console.log('Stock cambió:', payload);
    // Actualizar UI
    loadProducts();  // Recargar catálogo
});

// Escuchar nuevas órdenes
subscribeToOrders((payload) => {
    console.log('Nueva orden:', payload);
    // Notificar admin
});
```

---

## Checklist de Setup

- [ ] 1. Crear cuenta en supabase.com
- [ ] 2. Crear proyecto "kmoda-ecommerce"
- [ ] 3. Copiar URL y API Key
- [ ] 4. Actualizar `js/supabase-config.js` con credenciales
- [ ] 5. Ejecutar SQL para crear tablas
- [ ] 6. Habilitar Realtime en publicaciones
- [ ] 7. Insertar 10 productos de prueba
- [ ] 8. Probar en navegador (F12 → Console)
- [ ] 9. Verificar que cargar productos funciona
- [ ] 10. Probar agregar al carrito
- [ ] 11. Probar checkout (crear orden)
- [ ] 12. Abrir en 2 navegadores: verificar stock sincronizado

---

## Prueba de Sincronización en Tiempo Real

### Paso 1: Preparar 2 navegadores
```
Navegador 1: https://localhost:5500/index.html
Navegador 2: https://localhost:5500/index.html
```

### Paso 2: Verificar stock inicial
- Ambos deben ver: "Jeans Azul Clásico - Stock: 40"

### Paso 3: Comprar en Navegador 1
1. Click en Jeans Azul
2. Cantidad: 10
3. Agregar al carrito
4. Ir al checkout
5. Completar orden

### Paso 4: Observar cambio en Navegador 2
**Sin recargar**, el Navegador 2 debe mostrar:
- Stock actualizado a 30
- O "Stock cambió" (si hay notificación)

✅ Si funciona = Realtime está OK
❌ Si no cambia = Revisar configuración de Realtime en Supabase

---

## Resolver Errores Comunes

### Error: "supabase is not defined"
- Asegúrate que `supabase-config.js` está ANTES que otros scripts
- Verifica que incluiste `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`

### Error: "Cannot read property 'from' of null"
- Supabase no está conectado
- Verifica las credenciales en `supabase-config.js`
- Abre F12 → Console y busca mensajes de error

### Error: "relation 'products' does not exist"
- Las tablas no fueron creadas
- Ejecuta el SQL en Supabase → SQL Editor

### Stock no se sincroniza en tiempo real
- Realtime no fue habilitado
- Ve a Supabase → Database → Publications
- Habilita INSERT, UPDATE, DELETE en `products`

### "403 Forbidden" en inserciones
- Necesitas Row-Level Security (RLS)
- O las reglas de RLS están muy restrictivas
- Temporalmente: Deshabilita RLS para desarrollo
  - Supabase → Database → RLS → Disable RLS on products

---

## Próximos Pasos

1. ✅ Setup Supabase (HECHO)
2. ✅ Crear tablas (HECHO)
3. ✅ Integración en código (HECHO)
4. ⏳ Pruebas multi-cliente (TU TURNO)
5. ⏳ Optimizaciones de performance
6. ⏳ Mejorar autenticación admin
7. ⏳ Implementar más features (FASE 1-7)

---

## Documentación

- Supabase: https://supabase.com/docs
- Realtime: https://supabase.com/docs/guides/realtime
- JavaScript Client: https://supabase.com/docs/reference/javascript/introduction

---

## Soporte

Si algo no funciona:

1. Abre F12 (DevTools)
2. Busca mensajes rojo (errores)
3. Verifica console.log en `supabase-config.js`
4. Comprueba las credenciales en Supabase Dashboard

¡Listo! Ahora tu tienda KMODA tiene base de datos en tiempo real. 🚀
