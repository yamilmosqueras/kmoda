# Cambios de API: de localStorage a Supabase

## Resumen Rápido

Todas las funciones de storage.js ahora son **asíncronas** y usan **Supabase** en lugar de localStorage.

---

## Cambios Principales

### 1. Obtener Productos

**ANTES (localStorage - síncrono)**
```javascript
const products = getAllProducts();  // Retorna array inmediatamente
```

**AHORA (Supabase - asíncrono)**
```javascript
const products = await getAllProducts();  // Espera respuesta del servidor
```

### 2. Obtener Un Producto

**ANTES**
```javascript
const product = getProductById(5);
```

**AHORA**
```javascript
const product = await getProductById(5);
```

### 3. Agregar Producto (Admin)

**ANTES**
```javascript
const newProduct = {
    id: 11,
    name: 'Nueva Blusa',
    category: 'Blusas',
    description: 'Descripción',
    price: 50000,
    stock: 20,
    image: base64String
};
products.push(newProduct);
saveAllProducts(products);
```

**AHORA**
```javascript
const newProduct = {
    name: 'Nueva Blusa',
    category: 'Blusas',
    description: 'Descripción',
    price: 50000,
    stock: 20,
    image: base64String
};
const result = await addProduct(newProduct);
```

### 4. Actualizar Producto

**ANTES**
```javascript
const products = getAllProducts();
const product = products.find(p => p.id === 5);
product.price = 60000;
saveAllProducts(products);
```

**AHORA**
```javascript
await updateProduct(5, { price: 60000 });
```

### 5. Stock

**ANTES**
```javascript
const stock = getProductStock(5);
updateProductStock(5, 30);
subtractProductStock(5, 2);
```

**AHORA**
```javascript
const stock = await getProductStock(5);
await updateProductStock(5, 30);
await subtractProductStock(5, 2);
```

### 6. Crear Orden

**ANTES**
```javascript
const orders = getAllOrders();  // No existía, se guardaba en localStorage
orders.push({
    id: 'ORD-xxx',
    items: [...],
    total: 50000,
    // ...
});
saveAllOrders(orders);
clearCart();
```

**AHORA**
```javascript
await createOrder({
    email: 'cliente@example.com',
    name: 'Juan Pérez',
    address: 'Calle 1',
    city: 'Bogotá',
    postalCode: '110111'
});
// Stock se resta automáticamente
```

---

## Patrones de Uso en app.js

### ❌ INCORRECTO (viejo código)

```javascript
function loadProducts() {
    const products = getAllProducts();  // ❌ localStorage
    
    products.forEach(product => {
        const card = createProductCard(product);
        grid.appendChild(card);
    });
}
```

### ✅ CORRECTO (nuevo código)

```javascript
async function loadProducts() {
    const products = await getAllProducts();  // ✅ Supabase
    
    products.forEach(product => {
        const card = createProductCard(product);
        grid.appendChild(card);
    });
    
    // Escuchar cambios en tiempo real
    subscribeToProductChanges((payload) => {
        console.log('Productos actualizados:', payload);
        loadProducts();  // Recargar cuando hay cambios
    });
}
```

### Patrón: Mostrar "Cargando..."

```javascript
async function loadProductDetails() {
    // Mostrar indicador de carga
    document.getElementById('productName').textContent = 'Cargando...';
    
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));
        
        const product = await getProductById(productId);
        
        if (product) {
            document.getElementById('productName').textContent = product.name;
            document.getElementById('productPrice').textContent = formatPrice(product.price);
            // ... más campos
        }
    } catch (error) {
        console.error('Error cargando producto:', error);
        document.getElementById('productName').textContent = 'Error cargando producto';
    }
}
```

---

## Patrones en admin.js

### ❌ INCORRECTO

```javascript
function handleAddProduct() {
    const product = {
        id: generateId(),
        name: document.getElementById('productName').value,
        // ...
    };
    
    const products = getAllProducts();
    products.push(product);
    saveAllProducts(products);
    
    alert('Producto agregado');
    loadProductsList();
}
```

### ✅ CORRECTO

```javascript
async function handleAddProduct() {
    const btn = event.target;
    btn.disabled = true;
    btn.textContent = 'Guardando...';
    
    try {
        await addProduct({
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            description: document.getElementById('productDescription').value,
            price: parseInt(document.getElementById('productPrice').value),
            stock: parseInt(document.getElementById('productStock').value),
            image: document.getElementById('productImage').value
        });
        
        showToast('✅ Producto agregado correctamente');
        document.getElementById('productForm').reset();
        
        // Recargar lista (se sincronizará automáticamente en otros clientes)
        await loadProductsList();
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ Error: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Agregar Producto';
    }
}
```

### Patrón: Validar Stock Antes de Comprar

```javascript
async function addToCartWithValidation(productId, quantity) {
    try {
        // Verificar stock en Supabase (tiempo real)
        const hasEnough = await hasStock(productId, quantity);
        
        if (!hasEnough) {
            const actualStock = await getProductStock(productId);
            showToast(`❌ Stock insuficiente. Disponible: ${actualStock}`);
            return false;
        }
        
        // Stock OK, agregar al carrito local
        addToCart(productId, quantity);
        showToast('✅ Agregado al carrito');
        return true;
    } catch (error) {
        showToast('❌ Error verificando stock: ' + error.message);
        return false;
    }
}
```

### Patrón: Sincronizar Carrito en Tiempo Real

```javascript
async function loadCart() {
    const cart = getCart();
    let hasChanges = false;
    
    for (const item of cart) {
        const product = await getProductById(item.id);
        
        // Verificar si el producto aún existe
        if (!product) {
            removeFromCart(item.id);
            hasChanges = true;
            continue;
        }
        
        // Verificar si hay suficiente stock
        if (product.stock < item.quantity) {
            updateCartItemQuantity(item.id, product.stock);
            hasChanges = true;
        }
    }
    
    if (hasChanges) {
        showToast('⚠️ Tu carrito fue actualizado debido a cambios en el stock');
    }
    
    // Renderizar carrito
    renderCartItems();
}
```

---

## Errores Comunes y Soluciones

### Error: "Cannot read property 'then' of undefined"

**Causa:** Olvidaste `await`

**MALO:**
```javascript
const product = getProductById(5);  // Retorna Promise, no datos
console.log(product.name);  // ❌ undefined
```

**BIEN:**
```javascript
const product = await getProductById(5);  // Espera a tener los datos
console.log(product.name);  // ✅ "Blusa Casual"
```

### Error: "await is only valid in async function"

**Causa:** `await` usado en función no async

**MALO:**
```javascript
function loadProducts() {
    const products = await getAllProducts();  // ❌ Error
}
```

**BIEN:**
```javascript
async function loadProducts() {
    const products = await getAllProducts();  // ✅ OK
}
```

### Error: "Cannot add to cart - product doesn't exist"

**Causa:** Intento de agregar producto que no existe o fue eliminado

**Solución:**
```javascript
async function addToCartSafely(productId, quantity) {
    const product = await getProductById(productId);
    
    if (!product) {
        showToast('❌ Este producto ya no está disponible');
        return false;
    }
    
    addToCart(productId, quantity);
    return true;
}
```

---

## Nuevas Capacidades

### 1. Sincronización en Tiempo Real

```javascript
// Cuando otro cliente actualiza stock, tú lo ves automáticamente
subscribeToProductChanges((change) => {
    console.log('Alguien cambió:', change);
    // Recargar productos
    loadProducts();
});
```

### 2. Validación Centralizada

```javascript
// Stock verificado en el servidor, no puede hacerse trampa
const order = await createOrder(data);
// El servidor SIEMPRE verifica que haya stock antes de crear orden
```

### 3. Auditoría de Cambios

```javascript
// Cada cambio de stock se registra en stock_audit
// Puedes ver: quién cambió, qué, cuándo, por qué
```

---

## Funciones que NO Cambiaron

Estas funciones siguen siendo síncronas (localStorage local):

```javascript
// Carrito (almacenado localmente, por sesión)
const cart = getCart();
addToCart(1, 2);
removeFromCart(1);
clearCart();

// Formato de precios
const formatted = formatPrice(50000);  // "COP 50.000"

// Admin session (localStorage)
setAdminSession(true);
isAdminAuthenticated();
logoutAdmin();
```

---

## Checklist para Actualizar app.js

- [ ] Marcar `loadProducts()` como `async`
- [ ] Agregar `await` a `getAllProducts()`
- [ ] Agregar `await` a `getProductById()`
- [ ] Agregar `await` a `getProductsByCategory()`
- [ ] Agregar manejo de errores con try/catch
- [ ] Agregar `subscribeToProductChanges()` para sincronización
- [ ] Actualizar validación de stock con `await hasStock()`
- [ ] Añadir indicadores de carga (spinners, "Cargando...")

---

## Checklist para Actualizar admin.js

- [ ] Marcar `handleAddProduct()` como `async`
- [ ] Marcar `handleEditProduct()` como `async`
- [ ] Marcar `handleDeleteProduct()` como `async`
- [ ] Marcar `loadProductsList()` como `async`
- [ ] Agregar `await` a todas las funciones de storage
- [ ] Agregar try/catch para errores
- [ ] Agregar feedback visual (botones deshabilitados, "Guardando...")
- [ ] Agregar `subscribeToProductChanges()` para actualizar lista en tiempo real

---

## Soporte y Debugging

### Ver logs en Consola del Navegador

```
F12 → Console
```

Busca logs como:
```
✅ Supabase Storage inicializado
📦 Cambio detectado en productos
❌ Error obteniendo productos
```

### Ver queries de Supabase

```javascript
// En app.js o admin.js
const DEBUG = true;

if (DEBUG) {
    console.log('Query:', productId);
    console.log('Response:', result);
}
```

### Ver datos en Supabase

1. Abre https://supabase.com
2. Dashboard → tu proyecto
3. Click en **Table Editor**
4. Selecciona `products`
5. Verifica que tus datos están allí

¡Listo! Ahora sabes cómo usar el nuevo sistema de Supabase. 🎉
