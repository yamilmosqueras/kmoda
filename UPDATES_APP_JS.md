# Actualizar app.js para Supabase

## Cambios Necesarios

Tu archivo `js/app.js` actual usa funciones síncronas de localStorage. Necesitas convertirlas a asíncronas para usar Supabase.

---

## 1. Función `loadProducts()`

### ANTES (localStorage)
```javascript
function loadProducts(categoryFilter = 'all', searchTerm = '') {
    const productsGrid = document.getElementById('productsGrid');
    
    let products = categoryFilter === 'all' 
        ? getAllProducts() 
        : getProductsByCategory(categoryFilter);
    
    // ... render
}
```

### DESPUÉS (Supabase)
```javascript
async function loadProducts(categoryFilter = 'all', searchTerm = '') {
    const productsGrid = document.getElementById('productsGrid');
    
    // Mostrar indicador de carga
    if (productsGrid) productsGrid.innerHTML = '<p>Cargando productos...</p>';
    
    try {
        let products = categoryFilter === 'all' 
            ? await getAllProducts() 
            : await getProductsByCategory(categoryFilter);
        
        // Filter by search term
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            products = products.filter(p => 
                p.name.toLowerCase().includes(term) || 
                p.description.toLowerCase().includes(term)
            );
        }
        
        productsGrid.innerHTML = '';
        
        if (products.length === 0) {
            productsGrid.style.display = 'none';
            document.getElementById('emptyMessage').style.display = searchTerm ? 'none' : 'block';
            document.getElementById('searchEmptyMessage').style.display = searchTerm ? 'block' : 'none';
            return;
        }
        
        productsGrid.style.display = 'grid';
        document.getElementById('emptyMessage').style.display = 'none';
        document.getElementById('searchEmptyMessage').style.display = 'none';
        
        products.forEach(product => {
            const productCard = createProductCard(product);
            productsGrid.appendChild(productCard);
        });
        
        updateCartBadge();
        
        // NUEVO: Escuchar cambios en tiempo real
        subscribeToProductChanges(() => {
            console.log('📦 Productos actualizados, recargando...');
            loadProducts(categoryFilter, searchTerm);
        });
        
    } catch (error) {
        console.error('Error cargando productos:', error);
        if (productsGrid) {
            productsGrid.innerHTML = `
                <div class="error-message">
                    <p>❌ Error cargando productos</p>
                    <button onclick="location.reload()" class="btn-primary">Reintentar</button>
                </div>
            `;
        }
    }
}
```

---

## 2. Función `addToCartQuick()`

### ANTES
```javascript
function addToCartQuick(productId, event) {
    event.preventDefault();
    
    // Validate stock
    if (!hasStock(productId, 1)) {
        showToast('Producto agotado', 'error');
        return;
    }
    
    addToCart(productId, 1);
    showToast('Agregado al carrito');
    updateCartBadge();
}
```

### DESPUÉS
```javascript
async function addToCartQuick(productId, event) {
    event.preventDefault();
    
    const btn = event.target;
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Validando...';
    
    try {
        // Validate stock (ASYNC - verifica en Supabase)
        const hasEnough = await hasStock(productId, 1);
        
        if (!hasEnough) {
            showToast('Producto agotado', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        addToCart(productId, 1);
        showToast('✅ Agregado al carrito');
        updateCartBadge();
    } catch (error) {
        console.error('Error:', error);
        showToast('Error: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}
```

---

## 3. Función `loadProductDetails()`

### ANTES
```javascript
function loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    const product = getProductById(productId);
    
    if (!product) {
        // Show error
        return;
    }
    
    // Fill form
    document.getElementById('productName').textContent = product.name;
    // ...
}
```

### DESPUÉS
```javascript
async function loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    // Mostrar "cargando"
    document.getElementById('productName').textContent = 'Cargando...';
    
    try {
        const product = await getProductById(productId);
        
        if (!product) {
            document.getElementById('productName').textContent = 'Producto no encontrado';
            return;
        }
        
        // Fill form
        document.getElementById('productName').textContent = product.name;
        document.getElementById('productPrice').textContent = formatPrice(product.price);
        document.getElementById('productCategory').textContent = product.category;
        document.getElementById('productDescription').textContent = product.description;
        
        // Update stock display
        updateProductStockDisplay(product);
        
        // Load related products
        await loadRelatedProducts(product.category, productId);
        
        // NUEVO: Escuchar cambios en este producto
        subscribeToProductChanges((change) => {
            if (change.new?.id === productId) {
                console.log('⚠️ Producto fue actualizado, recargando detalles...');
                loadProductDetails();
            }
        });
        
    } catch (error) {
        console.error('Error cargando producto:', error);
        document.getElementById('productName').textContent = 'Error cargando producto';
    }
}

function updateProductStockDisplay(product) {
    const stockDiv = document.getElementById('productStock');
    const addBtn = document.getElementById('addToCartBtn');
    
    const stock = product.stock || 0;
    
    if (stock === 0) {
        stockDiv.innerHTML = '<p class="stock-unavailable">Agotado</p>';
        addBtn.disabled = true;
        addBtn.textContent = 'Agotado';
    } else if (stock < 5) {
        stockDiv.innerHTML = `<p class="stock-warning">¡Solo ${stock} disponibles!</p>`;
        addBtn.disabled = false;
        addBtn.textContent = 'Agregar al Carrito';
    } else {
        stockDiv.innerHTML = `<p class="stock-available">En stock: ${stock} unidades</p>`;
        addBtn.disabled = false;
        addBtn.textContent = 'Agregar al Carrito';
    }
}
```

---

## 4. Función `loadCart()`

### ANTES
```javascript
function loadCart() {
    const cart = getCart();
    const cartTable = document.getElementById('cartTable');
    
    if (cart.length === 0) {
        // Show empty message
        return;
    }
    
    cartTable.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const product = getProductById(item.id);
        // Render row
        total += product.price * item.quantity;
    });
}
```

### DESPUÉS
```javascript
async function loadCart() {
    const cart = getCart();
    const cartTable = document.getElementById('cartTable');
    
    if (cartTable) cartTable.innerHTML = '<tr><td colspan="5">Cargando carrito...</td></tr>';
    
    try {
        if (cart.length === 0) {
            if (cartTable) cartTable.innerHTML = '<tr><td colspan="5">Tu carrito está vacío</td></tr>';
            document.getElementById('cartSummary').innerHTML = '';
            return;
        }
        
        cartTable.innerHTML = '';
        let total = 0;
        let hasChanges = false;
        
        for (const item of cart) {
            const product = await getProductById(item.id);
            
            // Validar que el producto aún existe
            if (!product) {
                removeFromCart(item.id);
                hasChanges = true;
                continue;
            }
            
            // Validar stock disponible
            if (product.stock < item.quantity) {
                updateCartItemQuantity(item.id, product.stock);
                item.quantity = product.stock;
                hasChanges = true;
                
                if (product.stock === 0) {
                    removeFromCart(item.id);
                    continue;
                }
            }
            
            // Render row
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${formatPrice(product.price)}</td>
                <td><input type="number" value="${item.quantity}" min="1" max="${product.stock}" onchange="updateQuantity(${item.id}, this.value)"></td>
                <td>${formatPrice(product.price * item.quantity)}</td>
                <td><button onclick="removeFromCart(${item.id}); loadCart();" class="btn-danger">Eliminar</button></td>
            `;
            cartTable.appendChild(row);
            
            total += product.price * item.quantity;
        }
        
        if (hasChanges) {
            showToast('⚠️ Tu carrito fue actualizado por cambios en el stock', 'warning');
        }
        
        // Render summary
        const taxRate = 0.19;
        const tax = total * taxRate;
        const finalTotal = total + tax;
        
        document.getElementById('cartSummary').innerHTML = `
            <p>Subtotal: ${formatPrice(total)}</p>
            <p>Impuesto (19%): ${formatPrice(tax)}</p>
            <p><strong>Total: ${formatPrice(finalTotal)}</strong></p>
            <button onclick="proceedToCheckout()" class="btn-primary btn-large">Continuar a Pago</button>
        `;
        
    } catch (error) {
        console.error('Error cargando carrito:', error);
        if (cartTable) cartTable.innerHTML = '<tr><td colspan="5">❌ Error cargando carrito</td></tr>';
    }
}
```

---

## 5. Función `handleCheckout()`

### ANTES
```javascript
function handleCheckout() {
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        postalCode: document.getElementById('postalCode').value
    };
    
    // Create order
    const order = createOrder(formData);
    
    // Redirect
    window.location.href = 'confirmation.html?orderId=' + order.id;
}
```

### DESPUÉS
```javascript
async function handleCheckout() {
    const btn = event.target;
    btn.disabled = true;
    btn.textContent = 'Procesando...';
    
    try {
        // Validar formulario
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            postalCode: document.getElementById('postalCode').value
        };
        
        if (!formData.name || !formData.email || !formData.address || !formData.city) {
            showToast('Por favor completa todos los campos', 'error');
            btn.disabled = false;
            btn.textContent = 'Procesar Pago';
            return;
        }
        
        // Validar carrito no esté vacío
        const cart = getCart();
        if (cart.length === 0) {
            showToast('Tu carrito está vacío', 'error');
            btn.disabled = false;
            btn.textContent = 'Procesar Pago';
            return;
        }
        
        // Crear orden en Supabase (ASYNC)
        const order = await createOrder(formData);
        
        // Guardar orden en sessionStorage para confirmation page
        sessionStorage.setItem('lastOrderId', order.id);
        
        // Redirect
        window.location.href = 'confirmation.html?orderId=' + order.id;
        
    } catch (error) {
        console.error('Error en checkout:', error);
        showToast('❌ Error: ' + error.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Procesar Pago';
    }
}
```

---

## 6. Función `loadConfirmation()`

### ANTES
```javascript
function loadConfirmation() {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    
    const orders = getAllOrders();
    const order = orders.find(o => o.id === orderId);
    
    // Display order
    document.getElementById('orderId').textContent = order.id;
}
```

### DESPUÉS
```javascript
async function loadConfirmation() {
    try {
        const orderId = sessionStorage.getItem('lastOrderId');
        
        if (!orderId) {
            document.body.innerHTML = '<p>Error: Orden no encontrada</p>';
            return;
        }
        
        // En la versión actual, mostramos un mensaje genérico
        // En futuro, consultaremos Supabase para datos de orden
        document.getElementById('orderId').textContent = orderId;
        document.getElementById('orderMessage').innerHTML = `
            <p>✅ Tu orden ha sido registrada exitosamente</p>
            <p>ID de Orden: <strong>${orderId}</strong></p>
            <p>Recibirás confirmación por correo electrónico</p>
            <p><strong>¡Gracias por tu compra!</strong></p>
        `;
        
        // Limpiar carrito
        clearCart();
        
        // Limpiar sessionStorage
        sessionStorage.removeItem('lastOrderId');
        
    } catch (error) {
        console.error('Error cargando confirmación:', error);
    }
}
```

---

## 7. Agregar Funciones Auxiliares

### Función para mostrar notificaciones

```javascript
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
        const newToast = document.createElement('div');
        newToast.id = 'toast';
        newToast.className = `toast toast-${type}`;
        newToast.textContent = message;
        document.body.appendChild(newToast);
        
        setTimeout(() => newToast.remove(), 3000);
    } else {
        toast.textContent = message;
        toast.className = `toast toast-${type}`;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}
```

### Función para actualizar cantidad en carrito

```javascript
async function updateQuantity(productId, newQuantity) {
    newQuantity = parseInt(newQuantity);
    
    try {
        // Verificar stock
        const hasEnough = await hasStock(productId, newQuantity);
        
        if (!hasEnough) {
            const stock = await getProductStock(productId);
            showToast(`Stock disponible: ${stock}`, 'error');
            return;
        }
        
        updateCartItemQuantity(productId, newQuantity);
        await loadCart();
    } catch (error) {
        showToast('Error: ' + error.message, 'error');
    }
}
```

### Función para cargar productos relacionados

```javascript
async function loadRelatedProducts(category, excludeId) {
    try {
        const products = await getProductsByCategory(category);
        const related = products
            .filter(p => p.id !== excludeId)
            .slice(0, 4);
        
        const grid = document.getElementById('relatedGrid');
        grid.innerHTML = '';
        
        related.forEach(product => {
            const card = createProductCard(product);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error cargando productos relacionados:', error);
    }
}
```

---

## Cambios en Inicialización

### Actualizar llamada inicial

**ANTES**
```javascript
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartBadge();
});
```

**DESPUÉS**
```javascript
document.addEventListener('DOMContentLoaded', async () => {
    // Esperar a que Supabase esté listo
    await new Promise(resolve => {
        if (window.supabase) {
            resolve();
        } else {
            window.addEventListener('supabase-ready', resolve);
        }
    });
    
    await loadProducts();
    updateCartBadge();
});
```

---

## Resumen de Cambios

| Función | Antes | Después | Cambio Principal |
|---------|-------|---------|------------------|
| `loadProducts()` | Síncrona | `async` | Agregar `await` |
| `loadProductDetails()` | Síncrona | `async` | Agregar `await`, mostrar carga |
| `loadCart()` | Síncrona | `async` | Validar stock en tiempo real |
| `handleCheckout()` | Síncrona | `async` | Crear orden en Supabase |
| `addToCartQuick()` | Síncrona | `async` | Validar stock remoto |

---

## Testing

Después de actualizar app.js:

1. **Abre F12** (Developer Tools)
2. **Ve a Console** y verifica que NO hay errores rojos
3. **Prueba cargando productos** - deben aparecer en 1-2 segundos
4. **Intenta agregar al carrito** - debe validar stock
5. **Abre en 2 navegadores** - el stock debe sincronizarse

¡Listo! Tu app.js ahora usa Supabase. 🎉
