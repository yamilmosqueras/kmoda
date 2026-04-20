# Setup Supabase para KMODA

## Paso 1: Crear Proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Haz clic en "Sign Up" (si no tienes cuenta)
3. Crea un nuevo proyecto:
   - **Nombre**: kmoda-ecommerce
   - **Contraseña database**: Guarda en lugar seguro (mínimo 16 caracteres)
   - **Región**: Elige la más cercana a tu ubicación
4. Espera a que se cree (1-2 minutos)

## Paso 2: Obtener Credenciales

En Supabase Dashboard:

1. Ve a **Settings** (engranaje inferior izquierda)
2. Click en **API** en el menú izquierdo
3. Copia estas dos claves:
   - **Project URL** (ejemplo: `https://xxxxx.supabase.co`)
   - **anon public** (en Anon key)

## Paso 3: Crear Tablas

En Supabase SQL Editor, ejecuta esto:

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

-- Tabla de Carrito (temporal, por sesión)
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id BIGINT REFERENCES products(id),
  quantity INT NOT NULL,
  cart_session_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Pedidos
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

-- Tabla de Auditoría de Stock
CREATE TABLE stock_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id BIGINT REFERENCES products(id),
  old_stock INT,
  new_stock INT,
  change_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes para performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_cart_session ON cart_items(cart_session_id);
CREATE INDEX idx_orders_email ON orders(customer_email);
```

## Paso 4: Habilitar Realtime

En Supabase:

1. Ve a **Database** → **Publications**
2. Click en el ícono "play" (realtime) en la fila `products`
3. Selecciona: INSERT, UPDATE, DELETE
4. Guarda

Repite para `cart_items` y `orders`

## Paso 5: Crear archivo de configuración

El archivo `js/supabase-config.js` ya está creado con tus credenciales.

## Paso 6: Probar Conexión

En la consola del navegador (F12):

```javascript
console.log('Supabase client:', supabase);
// Si ves un objeto, la conexión está bien
```

---

## URLs y Credenciales

Reemplaza en `js/supabase-config.js`:

```javascript
const SUPABASE_URL = 'YOUR_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
```

**NO** hagas commit de credenciales a Git. Usa variables de entorno en producción.

---

## Estructura de Datos

### Tabla `products`
```json
{
  "id": 1,
  "name": "Blusa Casual Blanca",
  "category": "Blusas",
  "description": "Blusa casual de algodón...",
  "price": 35000,
  "stock": 20,
  "image": "base64 string",
  "created_at": "2026-04-20T10:00:00"
}
```

### Tabla `cart_items`
```json
{
  "id": "uuid",
  "product_id": 1,
  "quantity": 2,
  "cart_session_id": "user-session-uuid",
  "created_at": "2026-04-20T10:00:00"
}
```

### Tabla `orders`
```json
{
  "id": "ORD-1234567890",
  "customer_email": "cliente@email.com",
  "customer_name": "Juan Pérez",
  "customer_address": "Calle 1 #2-3",
  "customer_city": "Bogotá",
  "customer_postal_code": "110111",
  "items": [{"productId": 1, "quantity": 2, "price": 35000}],
  "total": 83300,
  "status": "pending",
  "created_at": "2026-04-20T10:00:00"
}
```

---

## Sincronización en Tiempo Real

El sistema ahora usa **Supabase Realtime** para:

✅ Actualizar stock automáticamente cuando otros clientes compran
✅ Sincronizar carrito entre pestañas
✅ Mostrar notificaciones de cambios

Ejemplo:
- Cliente 1 (Bogotá) compra 5 jeans → stock baja a 0
- Cliente 2 (Medellín) ve automáticamente: "Agotado" (sin recargar)

---

## Próximos Pasos

1. ✅ Setup Supabase (este archivo)
2. ⏳ Integración en storage.js
3. ⏳ Sincronización realtime en app.js
4. ⏳ Pruebas multi-cliente

