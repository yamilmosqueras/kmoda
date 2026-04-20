/**
 * Admin Module - Lógica del panel de administración
 * Gestiona autenticación, agregar/editar/eliminar productos
 */

function handleLogin(event) {
    event.preventDefault();
    
    const password = document.getElementById('adminPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    if (validateAdminPassword(password)) {
        setAdminSession(true);
        showAdminDashboard();
        document.getElementById('loginForm').reset();
        errorDiv.style.display = 'none';
    } else {
        errorDiv.style.display = 'block';
        errorDiv.textContent = 'Contraseña incorrecta';
        errorDiv.className = 'error-message';
    }
}

function logout() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        logoutAdmin();
        hideAdminDashboard();
        document.getElementById('loginForm').reset();
    }
}

function showAdminDashboard() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'block';
    loadProductsList();
}

function hideAdminDashboard() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'none';
}

function checkAdminAuth() {
    if (isAdminAuthenticated()) {
        showAdminDashboard();
    } else {
        hideAdminDashboard();
    }
}

async function handleAddProduct(event) {
    event.preventDefault();
    
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const description = document.getElementById('productDescription').value;
    const price = document.getElementById('productPrice').value;
    const stock = document.getElementById('productStock').value;
    const imageInput = document.getElementById('productImage');
    const messageDiv = document.getElementById('formMessage');
    
    // Validate inputs
    if (!name || !category || !description || !price || !stock || !imageInput.files.length) {
        showMessage(messageDiv, 'Por favor completa todos los campos requeridos', 'error');
        return;
    }
    
    // Validate price
    if (parseFloat(price) <= 0) {
        showMessage(messageDiv, 'El precio debe ser mayor a 0', 'error');
        return;
    }
    
    // Validate stock
    if (parseInt(stock) < 0) {
        showMessage(messageDiv, 'El stock no puede ser negativo', 'error');
        return;
    }
    
    // Validate image
    const file = imageInput.files[0];
    if (file.size > 5 * 1024 * 1024) { // 5MB
        showMessage(messageDiv, 'La imagen es muy grande (máximo 5MB)', 'error');
        return;
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        showMessage(messageDiv, 'Formato de imagen no válido. Usa JPG, PNG o WebP', 'error');
        return;
    }
    
    try {
        // Ensure Supabase Storage is initialized
        await initializeSupabaseStorage();
        
        // Show loading message
        showMessage(messageDiv, '📸 Subiendo imagen a Supabase Storage...', 'info');
        
        // Upload image to Supabase Storage
        const imageUrl = await uploadProductImage(file);
        
        const product = {
            name: name,
            category: category,
            description: description,
            price: parseFloat(price),
            stock: parseInt(stock),
            image: imageUrl
        };
        
        // Add product to database
        showMessage(messageDiv, '💾 Guardando producto en base de datos...', 'info');
        await addProduct(product);
        
        // Clear form
        document.getElementById('productForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
        
        // Show success message
        showMessage(messageDiv, '✅ Producto agregado correctamente', 'success');
        
        // Update products list
        loadProductsList();
        updateCategoryCounts();
        
        // Reset message after 3 seconds
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 3000);
    } catch (error) {
        console.error('Error agregando producto:', error);
        showMessage(messageDiv, '❌ Error: ' + error.message, 'error');
    }
}

async function handleEditProduct(event) {
    event.preventDefault();
    
    const productId = parseInt(document.getElementById('editProductId').value);
    const name = document.getElementById('editProductName').value;
    const category = document.getElementById('editProductCategory').value;
    const description = document.getElementById('editProductDescription').value;
    const price = document.getElementById('editProductPrice').value;
    const stock = document.getElementById('editProductStock').value;
    const imageInput = document.getElementById('editProductImage');
    
    // Validate
    if (!name || !category || !description || !price || stock === '') {
        alert('Por favor completa todos los campos requeridos');
        return;
    }
    
    if (parseFloat(price) <= 0) {
        alert('El precio debe ser mayor a 0');
        return;
    }
    
    if (parseInt(stock) < 0) {
        alert('El stock no puede ser negativo');
        return;
    }
    
    const updates = {
        name: name,
        category: category,
        description: description,
        price: parseFloat(price),
        stock: parseInt(stock)
    };
    
    try {
        // If new image provided, upload it
        if (imageInput.files.length > 0) {
            const file = imageInput.files[0];
            
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen es muy grande (máximo 5MB)');
                return;
            }
            
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                alert('Formato de imagen no válido');
                return;
            }
            
            // Upload new image to Storage
            const imageUrl = await uploadProductImage(file);
            updates.image = imageUrl;
        }
        
        // Update product
        await updateProduct(productId, updates);
        closeEditModal();
        loadProductsList();
        updateCategoryCounts();
    } catch (error) {
        console.error('Error actualizando producto:', error);
        alert('Error: ' + error.message);
    }
}

async function loadProductsList() {
    const productsList = document.getElementById('productsList');
    const products = await loadAllProducts();
    
    productsList.innerHTML = '';
    
    if (products.length === 0) {
        productsList.innerHTML = '<p>No hay productos aún. Agrega uno nuevo.</p>';
        return;
    }
    
    const table = document.createElement('table');
    table.className = 'products-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
            </tr>
        </thead>
        <tbody id="productsTableBody">
        </tbody>
    `;
    
    const tbody = table.querySelector('#productsTableBody');
    
    products.forEach(product => {
        const price = product.price || product.precio || 0;
        const name = product.name || product.nombre || 'Sin nombre';
        const category = product.category || product.categoria || 'Sin categoría';
        const image = product.image || product.imagen || '';
        const stock = product.stock || product.existencias || 0;
        const id = product.id;
        
        const priceFormatted = formatPrice(price);
        const stockDisplay = stock || 0;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${image}" alt="${name}" class="table-thumb" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
            <td>${name}</td>
            <td>${category}</td>
            <td>${priceFormatted}</td>
            <td>${stockDisplay}</td>
            <td>
                <button class="btn-edit" onclick="openEditModal(${id})">Editar</button>
                <button class="btn-delete" onclick="deleteProductConfirm(${id})">Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    productsList.appendChild(table);
}

async function openEditModal(productId) {
    const product = await getProductById(productId);
    
    if (!product) {
        alert('Producto no encontrado');
        return;
    }
    
    const id = product.id;
    const name = product.name;
    const category = product.category;
    const description = product.description;
    const price = product.price;
    const stock = product.stock || 0;
    const image = product.image;
    
    document.getElementById('editProductId').value = id;
    document.getElementById('editProductName').value = name;
    document.getElementById('editProductCategory').value = category;
    document.getElementById('editProductDescription').value = description;
    document.getElementById('editProductPrice').value = price;
    document.getElementById('editProductStock').value = stock;
    
    // Show current image preview
    const imagePreview = document.getElementById('editImagePreview');
    imagePreview.innerHTML = `
        <img src="${image}" alt="Current image" style="width: 150px; height: 150px; object-fit: cover; border-radius: 4px;">
        <p>Imagen actual</p>
    `;
    
    document.getElementById('editModal').style.display = 'block';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editForm').reset();
    document.getElementById('editImagePreview').innerHTML = '';
}

async function deleteProductConfirm(productId) {
    const product = await getProductById(productId);
    const name = product.name || 'Producto';
    
    if (confirm(`¿Estás seguro de que quieres eliminar "${name}"?`)) {
        await deleteProduct(productId);
        await loadProductsList();
        await updateCategoryCounts();
    }
}

// Image preview on file select
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize Supabase Storage
    console.log('🔄 Inicializando Storage...');
    await initializeSupabaseStorage();
    console.log('✅ Storage inicializado');
    
    const productImage = document.getElementById('productImage');
    const imagePreview = document.getElementById('imagePreview');
    
    if (productImage) {
        productImage.addEventListener('change', function(e) {
            const file = e.target.files[0];
            
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    alert('La imagen es muy grande. Máximo 5MB');
                    this.value = '';
                    imagePreview.innerHTML = '';
                    return;
                }
                
                const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
                if (!validTypes.includes(file.type)) {
                    alert('Formato no válido. Usa JPG, PNG o WebP');
                    this.value = '';
                    imagePreview.innerHTML = '';
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(event) {
                    imagePreview.innerHTML = `
                        <img src="${event.target.result}" alt="Preview" style="max-width: 200px; max-height: 200px; border-radius: 4px;">
                    `;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    const editProductImage = document.getElementById('editProductImage');
    if (editProductImage) {
        editProductImage.addEventListener('change', function(e) {
            const file = e.target.files[0];
            
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    alert('La imagen es muy grande. Máximo 5MB');
                    this.value = '';
                    return;
                }
                
                const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
                if (!validTypes.includes(file.type)) {
                    alert('Formato no válido. Usa JPG, PNG o WebP');
                    this.value = '';
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(event) {
                    const preview = document.getElementById('editImagePreview');
                    preview.innerHTML = `
                        <img src="${event.target.result}" alt="New image preview" style="max-width: 200px; max-height: 200px; border-radius: 4px;">
                        <p>Nueva imagen</p>
                    `;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Check admin auth on page load
    checkAdminAuth();
    
    // Close modal when clicking outside
    const modal = document.getElementById('editModal');
    if (modal) {
        window.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeEditModal();
            }
        });
    }
});

// Helper function to show messages
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = type === 'success' ? 'success-message' : 'error-message';
    element.style.display = 'block';
}

// Stub function for category counts update
async function updateCategoryCounts() {
    // Esta función actualiza los conteos de categorías si es necesario
    console.log('📊 Actualizando conteos de categorías...');
}
