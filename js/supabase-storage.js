/**
 * Supabase Storage Module - Gestión de datos con Supabase + Realtime
 * Reemplaza storage.js con sincronización en tiempo real
 */

const ADMIN_PASSWORD = 'admin123';
const ADMIN_SESSION_KEY = 'kmoda_admin_session';
const CATEGORIES = ['Blusas', 'Jeans', 'Shorts', 'Busos', 'Accesorios'];

// Referencia a cliente Supabase
let db = null;
let sessionId = null;
let isInitialized = false;

// Esperar a que Supabase esté listo
async function initializeSupabaseStorage() {
    if (isInitialized) {
        console.log('✅ Supabase Storage ya inicializado');
        return true;
    }
    
    console.log('⏳ Inicializando Supabase Storage...');
    
    // Esperar a que la promesa global se resuelva
    try {
        if (window.supabaseReady) {
            console.log('⏳ Esperando window.supabaseReady...');
            await window.supabaseReady;
            console.log('✅ window.supabaseReady resuelto');
        }
    } catch (error) {
        console.error('❌ Error en window.supabaseReady:', error);
        return false;
    }
    
    // Ahora verificar que window.supabase existe
    if (!window.supabase) {
        console.error('❌ window.supabase no está disponible después de esperar');
        console.log('Contenido de window:', Object.keys(window).filter(k => k.includes('supabase')));
        return false;
    }
    
    // Verificar que sea un cliente válido
    if (typeof window.supabase.from !== 'function') {
        console.error('❌ window.supabase.from no es función');
        console.log('Tipo de window.supabase:', typeof window.supabase);
        console.log('Keys:', Object.keys(window.supabase));
        return false;
    }
    
    db = window.supabase;
    sessionId = window.SUPABASE_CONFIG?.sessionId || null;
    isInitialized = true;
    
    console.log('✅ Supabase Storage inicializado correctamente');
    console.log('Session ID:', sessionId);
    console.log('db.from es función?:', typeof db.from === 'function');
    
    return true;
}

// ============================================================
// PRODUCTOS - Funciones CRUD
// ============================================================

// Obtener todos los productos
async function getAllProducts() {
    // Asegurar que está inicializado
    if (!isInitialized) {
        console.log('⏳ Inicializando almacenamiento...');
        const initialized = await initializeSupabaseStorage();
        if (!initialized) {
            console.error('❌ No se pudo inicializar Supabase');
            return [];
        }
    }
    
    if (!db) {
        console.error('❌ Base de datos (db) no está disponible');
        return [];
    }
    
    if (typeof db.from !== 'function') {
        console.error('❌ db.from no es una función');
        return [];
    }
    
    try {
        console.log('📥 Cargando productos de Supabase...');
        const { data, error } = await db
            .from('products')
            .select('*')
            .order('id', { ascending: true });
        
        if (error) {
            console.error('❌ Error en query:', error.message);
            throw error;
        }
        
        const count = data?.length || 0;
        console.log(`✅ ${count} productos cargados de Supabase`);
        return data || [];
    } catch (error) {
        console.error('❌ Error obteniendo productos:', error.message);
        return [];
    }
}

// Mantener copia en memoria para performance
let productsCache = [];
let productsCacheExpiry = 0;

async function loadAllProducts() {
    const now = Date.now();
    // Recargar si pasó más de 30 segundos
    if (productsCache.length === 0 || now > productsCacheExpiry) {
        productsCache = await getAllProducts();
        productsCacheExpiry = now + 30000; // 30 segundos
    }
    return productsCache;
}

// Obtener producto por ID
async function getProductById(productId) {
    const products = await loadAllProducts();
    const parsedId = parseInt(productId);
    
    console.log(`🔍 Buscando producto ID: ${productId} (parsedId: ${parsedId})`);
    console.log(`📦 Total de productos en BD: ${products.length}`);
    
    // Buscar por id
    const product = products.find(p => {
        const pId = p.id;
        const match = parseInt(pId) === parsedId;
        if (match) {
            console.log(`✅ Producto encontrado:`, p.name, `(id: ${p.id})`);
        }
        return match;
    });
    
    if (!product) {
        console.warn(`⚠️ Producto ${productId} (parsedId: ${parsedId}) no encontrado`);
    }
    
    return product;
}

// Obtener productos por categoría
async function getProductsByCategory(category) {
    const products = await loadAllProducts();
    if (category === 'all') return products;
    return products.filter(p => p.category === category);
}

// Subir imagen a Supabase Storage
async function uploadProductImage(file) {
    if (!db) {
        console.error('❌ db no está disponible para subir imagen');
        throw new Error('Storage no inicializado');
    }
    
    if (!file) {
        throw new Error('No se proporcionó archivo');
    }
    
    try {
        // Generar nombre único para la imagen
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const fileName = `${timestamp}-${randomStr}-${file.name}`;
        
        console.log(`📸 Subiendo imagen: ${fileName}`);
        
        // Subir a Supabase Storage en bucket 'product-images'
        const { data, error } = await db.storage
            .from('product-images')
            .upload(`public/${fileName}`, file);
        
        if (error) {
            console.error('❌ Error subiendo imagen:', error.message);
            throw error;
        }
        
        // Obtener URL pública
        const { data: publicData } = db.storage
            .from('product-images')
            .getPublicUrl(`public/${fileName}`);
        
        const imageUrl = publicData.publicUrl;
        console.log('✅ Imagen subida:', imageUrl);
        
        return imageUrl;
    } catch (error) {
        console.error('❌ Error en uploadProductImage:', error);
        throw error;
    }
}

// Agregar nuevo producto
async function addProduct(product) {
    try {
        // Generar ID basado en máximo actual
        const products = await loadAllProducts();
        const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
        const newId = maxId + 1;
        
        const { data, error } = await db
            .from('products')
            .insert([{
                id: newId,
                name: product.nombre || product.name,
                category: product.categoria || product.category,
                description: product.descripcion || product.description,
                price: product.precio || product.price,
                stock: product.existencias || product.stock || 0,
                image: product.imagen || product.image
            }])
            .select();
        
        if (error) throw error;
        
        // Limpiar cache
        productsCache = [];
        
        console.log('✅ Producto agregado:', data[0]);
        return data[0];
    } catch (error) {
        console.error('Error agregando producto:', error);
        throw error;
    }
}

// Actualizar producto
async function updateProduct(productId, updates) {
    try {
        // Asegurar que el cache se limpie primero
        productsCache = [];
        
        // Convertir a parseInt para matching
        const parsedId = parseInt(productId);
        
        // Mapear campos si es necesario
        const mappedUpdates = {};
        
        if (updates.name !== undefined) mappedUpdates.name = updates.name;
        if (updates.nombre !== undefined) mappedUpdates.name = updates.nombre;
        if (updates.category !== undefined) mappedUpdates.category = updates.category;
        if (updates.categoria !== undefined) mappedUpdates.category = updates.categoria;
        if (updates.description !== undefined) mappedUpdates.description = updates.description;
        if (updates.descripcion !== undefined) mappedUpdates.description = updates.descripcion;
        if (updates.price !== undefined) mappedUpdates.price = updates.price;
        if (updates.precio !== undefined) mappedUpdates.price = updates.precio;
        if (updates.stock !== undefined) mappedUpdates.stock = updates.stock;
        if (updates.existencias !== undefined) mappedUpdates.stock = updates.existencias;
        if (updates.image !== undefined) mappedUpdates.image = updates.image;
        if (updates.imagen !== undefined) mappedUpdates.image = updates.imagen;
        
        console.log('📝 Actualizando producto:', parsedId, mappedUpdates);
        
        const { data, error } = await db
            .from('products')
            .update(mappedUpdates)
            .eq('id', parsedId)
            .select();
        
        if (error) {
            console.error('❌ Error en updateProduct:', error);
            throw error;
        }
        
        console.log('✅ Producto actualizado:', data[0]);
        return data[0];
    } catch (error) {
        console.error('Error actualizando producto:', error);
        throw error;
    }
}

// Eliminar producto
async function deleteProduct(productId) {
    try {
        const parsedId = parseInt(productId);
        
        const { error } = await db
            .from('products')
            .delete()
            .eq('id', parsedId);
        
        if (error) throw error;
        
        // Limpiar cache
        productsCache = [];
        
        console.log('✅ Producto eliminado:', productId);
        return true;
    } catch (error) {
        console.error('Error eliminando producto:', error);
        throw error;
    }
}

// Contar productos por categoría
async function getCategoryCount(category) {
    const products = await loadAllProducts();
    if (category === 'all') return products.length;
    return products.filter(p => (p.categoria || p.category) === category).length;
}

// ============================================================
// CARRITO - Funciones (localStorage local)
// ============================================================
// El carrito se mantiene en localStorage para performance
// No se sincroniza entre navegadores (cada usuario tiene su carrito local)

function getCart() {
    const cart = localStorage.getItem('kmoda_cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('kmoda_cart', JSON.stringify(cart));
}

function clearCart() {
    localStorage.setItem('kmoda_cart', JSON.stringify([]));
    console.log('🗑️ Carrito vaciado');
}

function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === parseInt(productId));
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: parseInt(productId),
            quantity: quantity
        });
    }
    
    saveCart(cart);
    return cart;
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== parseInt(productId));
    saveCart(cart);
    return cart;
}

function updateCartItemQuantity(productId, newQuantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === parseInt(productId));
    
    if (item) {
        if (newQuantity <= 0) {
            return removeFromCart(productId);
        }
        item.quantity = newQuantity;
        saveCart(cart);
    }
    
    return cart;
}

function clearCart() {
    localStorage.setItem('kmoda_cart', JSON.stringify([]));
}

async function getCartTotal() {
    const cart = getCart();
    let total = 0;
    
    for (const item of cart) {
        const product = await getProductById(item.id);
        if (product) {
            const price = product.precio || product.price || 0;
            total += price * item.quantity;
        }
    }
    
    return total;
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// ============================================================
// ADMIN - Funciones de autenticación
// ============================================================

function validateAdminPassword(password) {
    return password === ADMIN_PASSWORD;
}

function setAdminSession(isAuthenticated) {
    if (isAuthenticated) {
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
            authenticated: true,
            timestamp: Date.now()
        }));
    } else {
        localStorage.removeItem(ADMIN_SESSION_KEY);
    }
}

function isAdminAuthenticated() {
    const session = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!session) return false;
    
    const data = JSON.parse(session);
    const sessionDuration = 24 * 60 * 60 * 1000; // 24 horas
    return data.authenticated && (Date.now() - data.timestamp) < sessionDuration;
}

function logoutAdmin() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
}

// ============================================================
// STOCK - Gestión
// ============================================================

async function getProductStock(productId) {
    const product = await getProductById(productId);
    return product ? (product.existencias || product.stock || 0) : 0;
}

async function updateProductStock(productId, newStock) {
    try {
        newStock = Math.max(0, newStock);
        return await updateProduct(productId, { existencias: newStock });
    } catch (error) {
        console.error('Error actualizando stock:', error);
        throw error;
    }
}

async function subtractProductStock(productId, quantity) {
    const currentStock = await getProductStock(productId);
    const newStock = Math.max(0, currentStock - quantity);
    return await updateProductStock(productId, newStock);
}

async function hasStock(productId, quantity) {
    const stock = await getProductStock(productId);
    return stock >= quantity;
}

// ============================================================
// FORMATO DE PRECIOS
// ============================================================

function formatPrice(price) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(price);
}

// ============================================================
// ÓRDENES - Creación
// ============================================================

async function createOrder(orderData) {
    try {
        const orderId = 'ORD-' + Date.now();
        const cart = getCart();
        let items = [];
        let total = 0;
        
        // Obtener detalles de productos en el carrito
        for (const cartItem of cart) {
            const product = await getProductById(cartItem.id);
            if (product) {
                const itemTotal = product.price * cartItem.quantity;
                items.push({
                    productId: product.id,
                    name: product.name,
                    quantity: cartItem.quantity,
                    price: product.price,
                    total: itemTotal
                });
                total += itemTotal;
            }
        }
        
        // Calcular tax (19%)
        const tax = total * 0.19;
        const finalTotal = total + tax;
        
        // Insertar orden en Supabase
        const { data, error } = await db
            .from('orders')
            .insert([{
                id: orderId,
                customer_email: orderData.email,
                customer_name: orderData.name,
                customer_address: orderData.address,
                customer_city: orderData.city,
                customer_postal_code: orderData.postalCode,
                items: items,
                total: finalTotal,
                status: 'confirmed'
            }])
            .select();
        
        if (error) throw error;
        
        // Restar stock de cada producto
        for (const item of items) {
            await subtractProductStock(item.productId, item.quantity);
        }
        
        // Limpiar carrito
        clearCart();
        
        console.log('✅ Orden creada:', orderId);
        return data[0];
    } catch (error) {
        console.error('Error creando orden:', error);
        throw error;
    }
}

// ============================================================
// SUSCRIPCIONES EN TIEMPO REAL
// ============================================================

// Escuchar cambios en productos (para sincronizar stock)
function subscribeToProductChanges(callback) {
    if (!db) return null;
    
    const subscription = db
        .channel('products_changes')
        .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'products' },
            (payload) => {
                console.log('📦 Cambio detectado en productos:', payload);
                
                // Limpiar cache para forzar recarga
                productsCache = [];
                
                // Llamar callback con los datos
                if (callback) callback(payload);
            }
        )
        .subscribe();
    
    return subscription;
}

// Escuchar nuevas órdenes
function subscribeToOrders(callback) {
    if (!db) return null;
    
    const subscription = db
        .channel('orders_changes')
        .on('postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'orders' },
            (payload) => {
                console.log('🛒 Nueva orden:', payload);
                if (callback) callback(payload);
            }
        )
        .subscribe();
    
    return subscription;
}

// ============================================================
// INICIALIZACIÓN
// ============================================================

// Inicializar cuando el documento esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSupabaseStorage);
} else {
    initializeSupabaseStorage();
}

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeSupabaseStorage,
        getAllProducts,
        getProductById,
        getProductsByCategory,
        addProduct,
        updateProduct,
        deleteProduct,
        getCategoryCount,
        getCart,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        getCartTotal,
        getCartItemCount,
        validateAdminPassword,
        setAdminSession,
        isAdminAuthenticated,
        logoutAdmin,
        getProductStock,
        updateProductStock,
        subtractProductStock,
        hasStock,
        formatPrice,
        createOrder,
        subscribeToProductChanges,
        subscribeToOrders,
        CATEGORIES
    };
}
