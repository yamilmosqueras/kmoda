# Actualizar admin.js para Supabase

## Cambios Necesarios

Tu archivo `js/admin.js` actual usa funciones síncronas de localStorage. Necesitas convertirlas a asíncronas para Supabase.

---

## 1. Función `handleLogin()`

### ANTES (localStorage)
```javascript
function handleLogin() {
    const password = document.getElementById('passwordInput').value;
    
    if (validateAdminPassword(password)) {
        setAdminSession(true);
        document.body.innerHTML = '<p>Login exitoso, redirigiendo...</p>';
        setTimeout(() => window.location.href = 'admin.html', 1000);
    } else {
        document.getElementById('loginForm').innerHTML = '<p class="error">Contraseña incorrecta</p>';
    }
}
```

### DESPUÉS (Supabase)
```javascript
async function handleLogin() {
    const passwordInput = document.getElementById('passwordInput');
    const password = passwordInput.value;
    const btn = event.target;
    
    btn.disabled = true;
    btn.textContent = 'Validando...';
    
    try {
        // Validar contraseña
        if (!validateAdminPassword(password)) {
            showAdminToast('❌ Contraseña incorrecta', 'error');
            btn.disabled = false;
            btn.textContent = 'Entrar';
            return;
        }
        
        // Establecer sesión (localStorage)
        setAdminSession(true);
        
        showAdminToast('✅ Login exitoso, redirigiendo...', 'success');
        
        // Esperar y redirigir
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
        
    } catch (error) {
        console.error('Error en login:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Entrar';
    }
}
```

---

## 2. Función `loadProductsList()`

### ANTES
```javascript
function loadProductsList() {
    const products = getAllProducts();
    const tbody = document.querySelector('#productsTable tbody');
    
    tbody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${product.stock}</td>
            <td>
                <button onclick="editProduct(${product.id})">Editar</button>
                <button onclick="deleteProduct(${product.id})">Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}
```

### DESPUÉS
```javascript
async function loadProductsList() {
    const tbody = document.querySelector('#productsTable tbody');
    
    // Mostrar "cargando"
    if (tbody) tbody.innerHTML = '<tr><td colspan="6">Cargando productos...</td></tr>';
    
    try {
        const products = await getAllProducts();
        
        if (tbody) tbody.innerHTML = '';
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No hay productos</td></tr>';
            return;
        }
        
        products.forEach(product => {
            const row = document.createElement('tr');
            row.id = `product-row-${product.id}`;
            row.innerHTML = `
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${formatPrice(product.price)}</td>
                <td>
                    <input type="number" class="stock-input" id="stock-${product.id}" value="${product.stock}" min="0" aria-label="Stock para ${product.name}">
                    <button onclick="updateStock(${product.id})" class="btn-small">Actualizar</button>
                </td>
                <td>
                    <button class="btn-small btn-edit" onclick="prepareEditProduct(${product.id})">Editar</button>
                    <button class="btn-small btn-danger" onclick="confirmDelete(${product.id})">Eliminar</button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        // NUEVO: Escuchar cambios en tiempo real
        subscribeToProductChanges(() => {
            console.log('📦 Productos actualizados, refrescando lista...');
            loadProductsList();
        });
        
    } catch (error) {
        console.error('Error cargando productos:', error);
        if (tbody) tbody.innerHTML = `<tr><td colspan="6">❌ Error: ${error.message}</td></tr>`;
    }
}
```

---

## 3. Función `handleAddProduct()`

### ANTES
```javascript
function handleAddProduct() {
    const product = {
        id: generateNextId(),
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        description: document.getElementById('productDescription').value,
        price: parseInt(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value),
        image: document.getElementById('productImage').value
    };
    
    const products = getAllProducts();
    products.push(product);
    saveAllProducts(products);
    
    alert('Producto agregado');
    document.getElementById('productForm').reset();
    loadProductsList();
}
```

### DESPUÉS
```javascript
async function handleAddProduct() {
    const btn = event.target;
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Guardando...';
    
    try {
        // Validar campos requeridos
        const name = document.getElementById('productName').value.trim();
        const category = document.getElementById('productCategory').value;
        const description = document.getElementById('productDescription').value.trim();
        const priceStr = document.getElementById('productPrice').value;
        const stockStr = document.getElementById('productStock').value;
        
        if (!name || !category || !description || !priceStr || !stockStr) {
            showAdminToast('❌ Todos los campos son requeridos', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        const price = parseInt(priceStr);
        const stock = parseInt(stockStr);
        
        if (price <= 0 || stock < 0) {
            showAdminToast('❌ Precio y stock deben ser válidos', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        // Crear producto en Supabase
        const product = await addProduct({
            name: name,
            category: category,
            description: description,
            price: price,
            stock: stock,
            image: document.getElementById('productImage').value || null
        });
        
        showAdminToast('✅ Producto agregado correctamente', 'success');
        document.getElementById('productForm').reset();
        
        // Recargar lista (se sincronizará automáticamente por Realtime)
        await loadProductsList();
        
    } catch (error) {
        console.error('Error agregando producto:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}
```

---

## 4. Función `handleEditProduct()`

### ANTES
```javascript
function handleEditProduct() {
    const productId = parseInt(document.getElementById('editProductId').value);
    
    const updates = {
        name: document.getElementById('editProductName').value,
        category: document.getElementById('editProductCategory').value,
        description: document.getElementById('editProductDescription').value,
        price: parseInt(document.getElementById('editProductPrice').value),
        stock: parseInt(document.getElementById('editProductStock').value)
    };
    
    const products = getAllProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        Object.assign(product, updates);
        saveAllProducts(products);
        alert('Producto actualizado');
        loadProductsList();
    }
}
```

### DESPUÉS
```javascript
async function handleEditProduct() {
    const btn = event.target;
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Guardando...';
    
    try {
        const productId = parseInt(document.getElementById('editProductId').value);
        
        // Validar campos
        const name = document.getElementById('editProductName').value.trim();
        const category = document.getElementById('editProductCategory').value;
        const description = document.getElementById('editProductDescription').value.trim();
        const priceStr = document.getElementById('editProductPrice').value;
        const stockStr = document.getElementById('editProductStock').value;
        
        if (!name || !category || !description || !priceStr || !stockStr) {
            showAdminToast('❌ Todos los campos son requeridos', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        const price = parseInt(priceStr);
        const stock = parseInt(stockStr);
        
        if (price <= 0 || stock < 0) {
            showAdminToast('❌ Precio y stock deben ser válidos', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        // Actualizar en Supabase
        await updateProduct(productId, {
            name: name,
            category: category,
            description: description,
            price: price,
            stock: stock,
            image: document.getElementById('editProductImage').value || null
        });
        
        showAdminToast('✅ Producto actualizado correctamente', 'success');
        
        // Cerrar modal
        closeEditModal();
        
        // Recargar lista
        await loadProductsList();
        
    } catch (error) {
        console.error('Error actualizando producto:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}
```

---

## 5. Función `handleDeleteProduct()`

### ANTES
```javascript
function handleDeleteProduct(productId) {
    if (confirm('¿Estás seguro?')) {
        const products = getAllProducts();
        const index = products.findIndex(p => p.id === productId);
        
        if (index !== -1) {
            products.splice(index, 1);
            saveAllProducts(products);
            alert('Producto eliminado');
            loadProductsList();
        }
    }
}
```

### DESPUÉS
```javascript
async function handleDeleteProduct(productId) {
    try {
        await deleteProduct(productId);
        
        showAdminToast('✅ Producto eliminado', 'success');
        
        // Animar desaparición de fila
        const row = document.getElementById(`product-row-${productId}`);
        if (row) {
            row.style.opacity = '0';
            row.style.transition = 'opacity 0.3s';
            setTimeout(() => row.remove(), 300);
        }
        
        // Recargar lista después de 1 segundo
        setTimeout(() => loadProductsList(), 1000);
        
    } catch (error) {
        console.error('Error eliminando producto:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
    }
}

function confirmDelete(productId) {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        handleDeleteProduct(productId);
    }
}
```

---

## 6. Función para actualizar stock

### NUEVA FUNCIÓN
```javascript
async function updateStock(productId) {
    const input = document.getElementById(`stock-${productId}`);
    const newStock = parseInt(input.value);
    
    const btn = event.target;
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Actualizando...';
    
    try {
        if (newStock < 0) {
            showAdminToast('❌ El stock no puede ser negativo', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
            return;
        }
        
        await updateProductStock(productId, newStock);
        showAdminToast('✅ Stock actualizado', 'success');
        
    } catch (error) {
        console.error('Error actualizando stock:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}
```

---

## 7. Funciones de Modal para Editar

### Nueva función para preparar edición
```javascript
async function prepareEditProduct(productId) {
    try {
        const product = await getProductById(productId);
        
        if (!product) {
            showAdminToast('❌ Producto no encontrado', 'error');
            return;
        }
        
        // Llenar formulario de edición
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductCategory').value = product.category;
        document.getElementById('editProductDescription').value = product.description;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductStock').value = product.stock;
        document.getElementById('editProductImage').value = product.image || '';
        
        // Mostrar modal
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.style.display = 'block';
        }
        
    } catch (error) {
        console.error('Error preparando edición:', error);
        showAdminToast('❌ Error: ' + error.message, 'error');
    }
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.style.display = 'none';
    }
}
```

---

## 8. Función para notificaciones admin

### Nueva función auxiliar
```javascript
function showAdminToast(message, type = 'info') {
    const toast = document.getElementById('adminToast');
    
    if (!toast) {
        const newToast = document.createElement('div');
        newToast.id = 'adminToast';
        newToast.className = `admin-toast admin-toast-${type}`;
        newToast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'error' ? '#f8d7da' : '#d4edda'};
            color: ${type === 'error' ? '#721c24' : '#155724'};
            border: 1px solid ${type === 'error' ? '#f5c6cb' : '#c3e6cb'};
            border-radius: 4px;
            z-index: 10000;
        `;
        newToast.textContent = message;
        document.body.appendChild(newToast);
        
        setTimeout(() => newToast.remove(), 3000);
    } else {
        toast.textContent = message;
        toast.className = `admin-toast admin-toast-${type}`;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}
```

---

## 9. Verificar Autenticación

### Actualizar al cargar página

```javascript
document.addEventListener('DOMContentLoaded', async () => {
    // Verificar si está autenticado
    if (!isAdminAuthenticated()) {
        showAdminToast('❌ Debes iniciar sesión', 'error');
        window.location.href = 'admin.html';
        return;
    }
    
    // Cargar productos
    await loadProductsList();
    
    // Botones
    document.getElementById('addProductBtn').addEventListener('click', handleAddProduct);
    document.getElementById('editProductBtn').addEventListener('click', handleEditProduct);
    document.getElementById('logoutBtn').addEventListener('click', () => {
        logoutAdmin();
        window.location.href = 'admin.html';
    });
});
```

---

## 10. HTML para Admin Panel

### Recomendaciones de estructura

```html
<!-- Tabla de productos -->
<table id="productsTable">
    <thead>
        <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
        </tr>
    </thead>
    <tbody>
        <!-- Cargado por JavaScript -->
    </tbody>
</table>

<!-- Modal para agregar/editar -->
<div id="editModal" style="display: none;">
    <form id="editProductForm" onsubmit="return false;">
        <input type="hidden" id="editProductId">
        <input id="editProductName" placeholder="Nombre" required>
        <select id="editProductCategory" required>
            <option value="Blusas">Blusas</option>
            <option value="Jeans">Jeans</option>
            <option value="Shorts">Shorts</option>
            <option value="Busos">Busos</option>
            <option value="Accesorios">Accesorios</option>
        </select>
        <textarea id="editProductDescription" placeholder="Descripción" required></textarea>
        <input type="number" id="editProductPrice" placeholder="Precio" required min="1">
        <input type="number" id="editProductStock" placeholder="Stock" required min="0">
        <input id="editProductImage" placeholder="URL de imagen">
        <button type="button" onclick="handleEditProduct()" id="editProductBtn">Guardar Cambios</button>
        <button type="button" onclick="closeEditModal()">Cancelar</button>
    </form>
</div>
```

---

## Resumen de Cambios

| Función | Antes | Después | Cambio Principal |
|---------|-------|---------|------------------|
| `handleLogin()` | Síncrona | `async` | Preparado para Supabase auth |
| `loadProductsList()` | Síncrona | `async` | Cargar desde Supabase + Realtime |
| `handleAddProduct()` | Síncrona | `async` | Insertar en Supabase |
| `handleEditProduct()` | Síncrona | `async` | Actualizar en Supabase |
| `handleDeleteProduct()` | Síncrona | `async` | Eliminar de Supabase |
| `updateStock()` | NO EXISTE | NUEVA | Actualizar stock desde tabla |

---

## Testing

Después de actualizar admin.js:

1. **Abre DevTools** (F12)
2. **Ve a Console** y verifica que NO hay errores
3. **Inicia sesión** con contraseña: `admin123`
4. **Intenta agregar un producto** - debe aparecer en Supabase
5. **Abre otro navegador** - el producto debe sincronizarse automáticamente
6. **Edita un producto** - cambios deben ser inmediatos
7. **Actualiza stock** - debe reflejarse en tiempo real

¡Listo! Tu admin.js ahora usa Supabase. 🎉
