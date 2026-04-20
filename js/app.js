/**
 * App Module - Lógica principal de la aplicación
 * Gestiona catálogo, carrito, búsqueda y flujo de compra
 */

// Update cart badge on all pages
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const count = getCartItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// Load products and display them

async function loadProducts(categoryFilter = 'all', searchTerm = '') {
    let productsGrid = document.getElementById('productsGrid');
    
    // Si no existe, esperar a que aparezca
    if (!productsGrid) {
        console.warn('⏳ productsGrid no existe todavía, esperando...');
        
        productsGrid = await new Promise((resolve) => {
            // Verificar cada 100ms hasta 5 segundos
            const maxWait = 50; // 5000ms / 100ms
            let attempts = 0;
            
            const checker = setInterval(() => {
                const grid = document.getElementById('productsGrid');
                if (grid) {
                    clearInterval(checker);
                    console.log('✅ productsGrid encontrado');
                    resolve(grid);
                } else if (++attempts >= maxWait) {
                    clearInterval(checker);
                    console.error('❌ timeout esperando productsGrid');
                    resolve(null);
                }
            }, 100);
        });
    }
    
    if (!productsGrid) {
        console.error('❌ elemento productsGrid no encontrado en el DOM');
        return;
    }
    
    // Mostrar indicador de carga
    productsGrid.innerHTML = '<p>Cargando productos...</p>';
    
    try {
        let products = categoryFilter === 'all' 
            ? await getAllProducts() 
            : await getProductsByCategory(categoryFilter);
        
        if (!products || !Array.isArray(products)) {
            console.error('❌ No se obtuvieron productos válidos', products);
            productsGrid.innerHTML = `
                <div class="error-message">
                    <p>❌ Error cargando productos</p>
                    <button onclick="location.reload()" class="btn-primary">Reintentar</button>
                </div>
            `;
            return;
        }
        
        // Filter by search term
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            products = products.filter(p => {
                const name = (p.nombre || p.name || '').toLowerCase();
                const desc = (p.descripción || p.description || '').toLowerCase();
                return name.includes(term) || desc.includes(term);
            });
        }
        
        productsGrid.innerHTML = '';
        
        if (products.length === 0) {
            productsGrid.style.display = 'none';
            const emptyMsg = document.getElementById('emptyMessage');
            const searchMsg = document.getElementById('searchEmptyMessage');
            if (emptyMsg) emptyMsg.style.display = searchTerm ? 'none' : 'block';
            if (searchMsg) searchMsg.style.display = searchTerm ? 'block' : 'none';
            return;
        }
        
        productsGrid.style.display = 'grid';
        const emptyMsg = document.getElementById('emptyMessage');
        const searchMsg = document.getElementById('searchEmptyMessage');
        if (emptyMsg) emptyMsg.style.display = 'none';
        if (searchMsg) searchMsg.style.display = 'none';
        
        products.forEach(product => {
            const productCard = createProductCard(product);
            if (productCard) {
                productsGrid.appendChild(productCard);
            }
        });
        
        updateCartBadge();
        
        // NUEVO: Escuchar cambios en tiempo real
        subscribeToProductChanges(() => {
            console.log('📦 Productos actualizados, recargando...');
            loadProducts(categoryFilter, searchTerm);
        });
        
    } catch (error) {
        console.error('Error cargando productos:', error);
        productsGrid.innerHTML = `
            <div class="error-message">
                <p>❌ Error cargando productos</p>
                <button onclick="location.reload()" class="btn-primary">Reintentar</button>
            </div>
        `;
    }
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Mapear campos de Supabase a variables locales
    const id = product.identificac || product.id || '';
    const name = product.nombre || product.name || '';
    const price = product.precio || product.price || 0;
    const stock = product.existencias || product.stock || 0;
    const image = product.imagen || product.image || '';
    
    const priceFormatted = formatPrice(price);
    const hasStock = stock > 0;
    
    let stockDisplay = '';
    if (stock <= 5 && stock > 0) {
        stockDisplay = `<p class="stock-warning">¡Solo ${stock} disponibles!</p>`;
    } else if (stock === 0) {
        stockDisplay = `<p class="stock-unavailable">Agotado</p>`;
    }
    
    const buttonDisabled = hasStock ? '' : 'disabled';
    const buttonClass = hasStock ? 'btn-add-cart' : 'btn-add-cart disabled';
    
    card.innerHTML = `
        <a href="product-details.html?id=${id}" class="product-link">
            <img src="${image}" alt="${name}" class="product-thumb" loading="lazy">
            <h3>${name}</h3>
            <p class="product-price">${priceFormatted}</p>
            ${stockDisplay}
        </a>
        <button class="${buttonClass}" onclick="addToCartQuick(${id}, event)" ${buttonDisabled} aria-label="Agregar ${name} al carrito">
            ${hasStock ? 'Agregar' : 'Agotado'}
        </button>
    `;
    
    return card;
}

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

// Category filtering
function setupCategoryButtons() {
    const buttons = document.querySelectorAll('.category-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            buttons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });
            
            // Add active class to clicked button
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');
            
            // Load products for selected category
            const category = this.dataset.category;
            loadProducts(category);
        });
    });
}

function updateCategoryCounts() {
    const buttons = document.querySelectorAll('.category-btn');
    
    buttons.forEach(button => {
        const category = button.dataset.category;
        const countSpan = button.querySelector('.category-count');
        
        if (countSpan) {
            if (category === 'all') {
                const total = getAllProducts().length;
                countSpan.textContent = `(${total})`;
            } else {
                const count = getCategoryCount(category);
                countSpan.textContent = `(${count})`;
            }
        }
    });
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.trim();
        loadProducts('all', searchTerm);
    });
}

function clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
        loadProducts('all', '');
    }
}

function resetCategory() {
    const allButton = document.querySelector('[data-category="all"]');
    if (allButton) {
        allButton.click();
    }
}

// Product Details Page
async function loadProductDetails() {
    console.log('⏳ Cargando detalles del producto...');
    
    // Esperar a que Supabase esté completamente listo
    if (!window.supabaseReady) {
        console.log('⏳ Esperando a que Supabase esté listo...');
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    
    console.log('🔍 ID de producto de URL:', productId);
    
    if (!productId) {
        window.location.href = 'index.html';
        return;
    }
    
    const product = await getProductById(productId);
    
    if (!product) {
        console.error('❌ Producto no encontrado:', productId);
        document.querySelector('.product-details').innerHTML = `
            <div class="error-message">
                <p>Producto no encontrado</p>
                <a href="index.html" class="btn-primary">Volver al catálogo</a>
            </div>
        `;
        return;
    }
    
    console.log('✅ Producto encontrado:', product.nombre);
    
    // Mapear campos de Supabase
    const id = product.identificac || product.id || '';
    const name = product.nombre || product.name || '';
    const category = product.categoria || product.category || '';
    const image = product.imagen || product.image || '';
    const price = product.precio || product.price || 0;
    const stock = product.existencias || product.stock || 0;
    const description = product.descripción || product.description || '';
    
    // Update page metadata
    document.title = `${name} - KMODA`;
    
    // Update breadcrumb
    document.getElementById('breadcrumbCategory').textContent = category;
    document.getElementById('breadcrumbProduct').textContent = name;
    
    // Populate product details
    document.getElementById('productImage').src = image;
    document.getElementById('productImage').alt = name;
    document.getElementById('productName').textContent = name;
    document.getElementById('productCategory').textContent = category;
    document.getElementById('productDescription').textContent = description;
    
    const priceFormatted = formatPrice(price);
    
    document.getElementById('productPrice').textContent = priceFormatted;
    
    // Display stock status
    const stockDisplay = document.getElementById('productStock');
    if (stockDisplay) {
        if (stock > 0) {
            stockDisplay.textContent = `En stock: ${stock} disponibles`;
            stockDisplay.className = 'stock-available';
        } else {
            stockDisplay.textContent = 'Agotado';
            stockDisplay.className = 'stock-unavailable';
        }
    }
    
    // Load related products
    await loadRelatedProducts(category, id);
    
    // Setup add to cart with stock validation
    const addToCartBtn = document.getElementById('addToCartBtn');
    const quantityInput = document.getElementById('quantity');
    
    // Update max quantity based on stock
    quantityInput.max = stock;
    quantityInput.disabled = stock === 0;
    addToCartBtn.disabled = stock === 0;
    
    if (stock === 0) {
        addToCartBtn.textContent = 'Agotado';
        addToCartBtn.className = 'btn-primary disabled';
    }
    
    addToCartBtn.onclick = () => {
        const quantity = parseInt(quantityInput.value);
        
        if (!hasStock(id, quantity)) {
            showToast('No hay suficiente stock disponible', 'error');
            return;
        }
        
        addToCart(id, quantity);
        showToast('Producto agregado al carrito');
        updateCartBadge();
    };
    
    // Update max quantity when input changes
    quantityInput.addEventListener('input', function() {
        this.value = Math.min(this.value, stock);
    });
    
    updateCartBadge();
    console.log('✅ Detalles del producto cargados');
}

async function loadRelatedProducts(category, currentProductId) {
    const relatedGrid = document.getElementById('relatedGrid');
    if (!relatedGrid) return;
    
    const products = await getProductsByCategory(category);
    
    if (!Array.isArray(products)) {
        console.warn('⚠️ getProductsByCategory no retornó un array', products);
        return;
    }
    
    const related = products
        .filter(p => (p.identificac || p.id) !== currentProductId)
        .slice(0, 4);
    
    relatedGrid.innerHTML = '';
    related.forEach(product => {
        const card = createProductCard(product);
        if (card) {
            relatedGrid.appendChild(card);
        }
    });
}

function increaseQuantity() {
    const input = document.getElementById('quantity');
    if (input) {
        input.value = Math.min(parseInt(input.value) + 1, 999);
    }
}

function decreaseQuantity() {
    const input = document.getElementById('quantity');
    if (input) {
        input.value = Math.max(parseInt(input.value) - 1, 1);
    }
}

// Cart Page
async function loadCart() {
    let cart = getCart();
    const emptyMessage = document.getElementById('emptyCartMessage');
    const cartContainer = document.getElementById('cartContainer');
    const cartItemsList = document.getElementById('cartItemsList');
    
    updateCartBadge();
    
    // Filtrar productos nulos del carrito
    cart = cart.filter(item => item && item.id);
    
    if (cart.length === 0) {
        if (emptyMessage) emptyMessage.style.display = 'block';
        if (cartContainer) cartContainer.style.display = 'none';
        
        // Si el carrito tenía productos nulos, limpiar
        if (getCart().length > 0) {
            clearCart();
        }
        return;
    }
    
    if (emptyMessage) emptyMessage.style.display = 'none';
    if (cartContainer) cartContainer.style.display = 'block';
    
    if (cartItemsList) {
        cartItemsList.innerHTML = '';
        
        for (const item of cart) {
            const product = await getProductById(item.id);
            
            if (!product) {
                console.warn(`⚠️ Producto ${item.id} no encontrado, omitiendo`);
                continue;
            }
            
            // Mapear campos de Supabase
            const name = product.nombre || product.name || 'Producto sin nombre';
            const price = product.precio || product.price || 0;
            const image = product.imagen || product.image || '';
            
            const priceFormatted = formatPrice(price);
            const totalFormatted = formatPrice(price * item.quantity);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="cart-product">
                    <img src="${image}" alt="${name}" class="cart-thumb">
                    <span>${name}</span>
                </td>
                <td>${priceFormatted}</td>
                <td>
                    <div class="quantity-control">
                        <button onclick="decreaseCartQty(${item.id})" data-id="${item.id}">−</button>
                        <input type="number" value="${item.quantity}" min="1" max="999" data-id="${item.id}" class="qty-input">
                        <button onclick="increaseCartQty(${item.id})" data-id="${item.id}">+</button>
                    </div>
                </td>
                <td>${totalFormatted}</td>
                <td>
                    <button class="btn-remove" onclick="removeFromCartUI(${item.id})" aria-label="Eliminar ${name}">🗑️</button>
                </td>
            `;
            cartItemsList.appendChild(row);
        }
    }
    
    await updateCartSummary();
}

async function updateCartQty(productId, quantity) {
    const qty = parseInt(quantity);
    if (qty <= 0) {
        await removeFromCartUI(productId);
    } else if (qty > 999) {
        showToast('Cantidad máxima: 999');
    } else {
        updateCartItemQuantity(productId, qty);
        await loadCart();
    }
}

async function decreaseCartQty(productId) {
    const cart = getCart();
    const item = cart.find(i => i.id === parseInt(productId));
    if (item) {
        await updateCartQty(productId, item.quantity - 1);
    }
}

async function increaseCartQty(productId) {
    const cart = getCart();
    const item = cart.find(i => i.id === parseInt(productId));
    if (item) {
        await updateCartQty(productId, item.quantity + 1);
    }
}

async function removeFromCartUI(productId) {
    if (confirm('¿Eliminar este producto del carrito?')) {
        removeFromCart(productId);
        await loadCart();
        showToast('Producto eliminado del carrito');
    }
}

async function updateCartSummary() {
    const total = await getCartTotal();
    const tax = total * 0.19; // 19% tax (Colombian standard)
    const subtotal = total;
    
    const subtotalFormatted = formatPrice(subtotal);
    const taxFormatted = formatPrice(tax);
    const totalFormatted = formatPrice(total + tax);
    
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (subtotalEl) subtotalEl.textContent = subtotalFormatted;
    if (taxEl) taxEl.textContent = taxFormatted;
    if (totalEl) totalEl.textContent = totalFormatted;
}

// Checkout Page
async function loadCheckout() {
    const cart = getCart();
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    const total = await getCartTotal();
    const tax = total * 0.19;
    
    const checkoutSummary = document.getElementById('checkoutSummary');
    const checkoutTotal = document.getElementById('checkoutTotal');
    
    if (checkoutSummary) {
        checkoutSummary.innerHTML = '';
        
        for (const item of cart) {
            const product = await getProductById(item.id);
            
            if (!product) continue;
            
            // Mapear campos de Supabase
            const name = product.nombre || product.name || 'Producto sin nombre';
            const price = product.precio || product.price || 0;
            const priceFormatted = formatPrice(price);
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'summary-item';
            itemDiv.innerHTML = `
                <span>${name} x${item.quantity}</span>
                <span>${priceFormatted}</span>
            `;
            checkoutSummary.appendChild(itemDiv);
        }
    }
    
    const totalFormatted = formatPrice(total + tax);
    
    if (checkoutTotal) {
        checkoutTotal.textContent = totalFormatted;
    }
    
    updateCartBadge();
}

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

// Confirmation Page
function loadConfirmation() {
    const order = JSON.parse(sessionStorage.getItem('lastOrder'));
    
    if (!order) {
        window.location.href = 'index.html';
        return;
    }
    
    // Order number
    document.getElementById('orderNumber').textContent = order.id;
    
    // Order summary
    const confirmationSummary = document.getElementById('confirmationSummary');
    if (confirmationSummary) {
        confirmationSummary.innerHTML = '';
        order.items.forEach(item => {
            const priceFormatted = formatPrice(item.price);
            
            const div = document.createElement('div');
            div.className = 'summary-item';
            div.innerHTML = `
                <span>${item.name} x${item.quantity}</span>
                <span>${priceFormatted}</span>
            `;
            confirmationSummary.appendChild(div);
        });
    }
    
    // Customer info
    document.getElementById('confirmName').textContent = order.fullName;
    document.getElementById('confirmEmail').textContent = order.email;
    document.getElementById('confirmAddress').textContent = `${order.address}, ${order.city} ${order.postalCode}`;
    
    // Calculate delivery estimate (3-5 business days)
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    document.getElementById('deliveryEstimate').textContent = deliveryDate.toLocaleDateString('es-CO');
    
    // Clear sessionStorage
    sessionStorage.removeItem('lastOrder');
    updateCartBadge();
}

// Toast notifications
function showToast(message) {
    let toast = document.getElementById('toast');
    
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    
    toast.textContent = message;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🔄 Inicializando aplicación - Modo Supabase ONLY');
    
    try {
        // Paso 1: Esperar a que Supabase esté listo
        console.log('⏳ Paso 1: Esperando Supabase...');
        if (window.supabaseReady) {
            await window.supabaseReady;
            console.log('✅ Paso 1: Supabase listo');
        } else {
            console.warn('⚠️ window.supabaseReady no existe');
        }
        
        // Pequeño delay para asegurar que window.supabase esté set
        console.log('⏳ Esperando 500ms para asegurar que window.supabase esté disponible...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Paso 2: Verificar que window.supabase existe
        console.log('⏳ Paso 2: Verificando window.supabase...');
        console.log('typeof window.supabase:', typeof window.supabase);
        console.log('window.supabase es null?:', window.supabase === null);
        console.log('window.supabase es undefined?:', window.supabase === undefined);
        
        if (!window.supabase || typeof window.supabase.from !== 'function') {
            console.error('❌ window.supabase no está disponible o no tiene método from');
            console.log('Claves en window que contienen supabase:', Object.keys(window).filter(k => k.toLowerCase().includes('supa')));
            throw new Error('Supabase no está disponible');
        }
        console.log('✅ Paso 2: window.supabase disponible y válido');
        
        // Paso 3: Inicializar storage
        console.log('⏳ Paso 3: Inicializando almacenamiento...');
        if (typeof initializeSupabaseStorage === 'function') {
            const initialized = await initializeSupabaseStorage();
            if (!initialized) {
                console.error('❌ Error: No se pudo conectar a Supabase');
                const grid = document.getElementById('productsGrid');
                if (grid) {
                    grid.innerHTML = `
                        <p style="color: red; text-align: center; padding: 20px;">
                            ❌ Error de conexión con Supabase<br>
                            Por favor recarga la página
                        </p>
                    `;
                }
                return;
            }
            console.log('✅ Paso 3: Almacenamiento inicializado');
        } else {
            console.error('❌ initializeSupabaseStorage no es función');
            throw new Error('initializeSupabaseStorage no está disponible');
        }
        
        // Paso 4: Cargar productos (solo si existe productsGrid - index.html)
        console.log('⏳ Paso 4: Cargando productos...');
        
        // Verificar si estamos en la página de inicio (tiene productsGrid)
        const hasProductsGrid = document.getElementById('productsGrid');
        
        if (hasProductsGrid) {
            // Setup category buttons listeners
            const categoryBtns = document.querySelectorAll('.category-btn');
            if (categoryBtns.length > 0) {
                categoryBtns.forEach(btn => {
                    btn.addEventListener('click', function() {
                        categoryBtns.forEach(b => b.classList.remove('active'));
                        this.classList.add('active');
                        const category = this.getAttribute('data-category');
                        loadProducts(category, '');
                    });
                });
            }
            
            // Setup search listener
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.addEventListener('input', function(e) {
                    const activeBtn = document.querySelector('.category-btn.active');
                    const categoryFilter = activeBtn ? activeBtn.getAttribute('data-category') : 'all';
                    loadProducts(categoryFilter, e.target.value);
                });
            }
            
            // Load initial products
            await loadProducts('all', '');
            console.log('✅ Paso 4: Productos cargados');
        } else {
            // Si no estamos en index.html, verificar si es cart.html o product-details.html
            const isCartPage = document.getElementById('cartItemsList') !== null;
            const isDetailPage = document.getElementById('productImage') !== null;
            
            if (isCartPage) {
                console.log('📱 Página: Carrito');
                await loadCart();
            } else if (isDetailPage) {
                console.log('📱 Página: Detalles del producto');
                await loadProductDetails();
            }
        }
        
        updateCartBadge();
        console.log('✅ Aplicación lista');
        
    } catch (error) {
        console.error('❌ Error fatal:', error);
        const grid = document.getElementById('productsGrid');
        if (grid) {
            grid.innerHTML = `
                <p style="color: red; text-align: center; padding: 20px;">
                    ❌ Error inicializando aplicación<br>
                    Revisa la consola (F12) para más detalles
                </p>
            `;
        }
    }
});
