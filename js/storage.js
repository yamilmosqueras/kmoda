/**
 * Storage Module - Gestión de datos en localStorage
 * Maneja productos, carrito, admin session y configuración
 */

// Default password for admin (change this in production!)
const ADMIN_PASSWORD = 'admin123';
const ADMIN_SESSION_KEY = 'kmoda_admin_session';
const PRODUCTS_KEY = 'kmoda_products';
const CART_KEY = 'kmoda_cart';
const CATEGORIES = ['Blusas', 'Jeans', 'Shorts', 'Busos', 'Accesorios'];

// Format price in Colombian Pesos (COP)
function formatPrice(price) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(price);
}

// Initialize localStorage with default data if empty
function initializeStorage() {
    if (!localStorage.getItem(PRODUCTS_KEY)) {
        const defaultProducts = [
            {
                id: 1,
                name: 'Blusa Casual Blanca',
                category: 'Blusas',
                description: 'Blusa casual de algodón, perfecta para el día a día. Cómoda y versátil.',
                price: 35000,
                stock: 20,
                image: getPlaceholderImage('Blusa Blanca')
            },
            {
                id: 2,
                name: 'Blusa Elegante Negra',
                category: 'Blusas',
                description: 'Blusa elegante de tela premium. Ideal para ocasiones especiales.',
                price: 65000,
                stock: 15,
                image: getPlaceholderImage('Blusa Negra')
            },
            {
                id: 3,
                name: 'Jeans Azul Clásico',
                category: 'Jeans',
                description: 'Jeans clásicos en azul oscuro. Corte perfecto, comodidad garantizada.',
                price: 75000,
                stock: 25,
                image: getPlaceholderImage('Jeans Azul')
            },
            {
                id: 4,
                name: 'Jeans Skinny Negro',
                category: 'Jeans',
                description: 'Jeans ajustados en negro. Diseño moderno y versátil.',
                price: 70000,
                stock: 18,
                image: getPlaceholderImage('Jeans Negro')
            },
            {
                id: 5,
                name: 'Shorts Denim Azul',
                category: 'Shorts',
                description: 'Shorts de denim azul, perfecto para el verano. Cómodo y fresco.',
                price: 45000,
                stock: 30,
                image: getPlaceholderImage('Shorts Azul')
            },
            {
                id: 6,
                name: 'Shorts Negro Deportivo',
                category: 'Shorts',
                description: 'Shorts deportivos negros. Ideal para actividades deportivas.',
                price: 50000,
                stock: 22,
                image: getPlaceholderImage('Shorts Negro')
            },
            {
                id: 7,
                name: 'Buso Gris Cómodo',
                category: 'Busos',
                description: 'Buso suave y cómodo en color gris. Perfecto para relajarse.',
                price: 55000,
                stock: 16,
                image: getPlaceholderImage('Buso Gris')
            },
            {
                id: 8,
                name: 'Buso Blanco Básico',
                category: 'Busos',
                description: 'Buso básico blanco. Esencial en cualquier guardarropa.',
                price: 40000,
                stock: 28,
                image: getPlaceholderImage('Buso Blanco')
            },
            {
                id: 9,
                name: 'Cinturón Marrón',
                category: 'Accesorios',
                description: 'Cinturón de cuero marrón. Accesorio versátil.',
                price: 28000,
                stock: 35,
                image: getPlaceholderImage('Cinturón')
            },
            {
                id: 10,
                name: 'Gorro Negro',
                category: 'Accesorios',
                description: 'Gorro cómodo color negro. Perfecto para cualquier clima.',
                price: 22000,
                stock: 40,
                image: getPlaceholderImage('Gorro')
            }
        ];
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
    }

    if (!localStorage.getItem(CART_KEY)) {
        localStorage.setItem(CART_KEY, JSON.stringify([]));
    }
}

// Get placeholder image as base64 (simple colored square for now)
function getPlaceholderImage(title) {
    // Returns a simple data URI with a colored square
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    
    // Different colors based on category
    const colors = {
        'Blusa': '#FF6B9D',
        'Jeans': '#4A90E2',
        'Shorts': '#50E3C2',
        'Buso': '#B8E986',
        'Accesorios': '#F5A623'
    };
    
    // Extract category from title
    let color = '#999';
    for (const [key, val] of Object.entries(colors)) {
        if (title.includes(key)) {
            color = val;
            break;
        }
    }
    
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 300, 300);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 150, 150);
    
    return canvas.toDataURL('image/png');
}

// Products Functions
function getAllProducts() {
    initializeStorage();
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
}

function getProductById(id) {
    const products = getAllProducts();
    return products.find(p => p.id === parseInt(id));
}

function getProductsByCategory(category) {
    const products = getAllProducts();
    if (category === 'all') return products;
    return products.filter(p => p.category === category);
}

function addProduct(product) {
    const products = getAllProducts();
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    const newProduct = {
        id: newId,
        ...product,
        price: parseFloat(product.price)
    };
    products.push(newProduct);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return newProduct;
}

function updateProduct(id, updates) {
    const products = getAllProducts();
    const index = products.findIndex(p => p.id === id);
    if (index >= 0) {
        products[index] = {
            ...products[index],
            ...updates,
            price: parseFloat(updates.price || products[index].price)
        };
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return products[index];
    }
    return null;
}

function deleteProduct(id) {
    const products = getAllProducts();
    const filtered = products.filter(p => p.id !== id);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
    return true;
}

function getCategoryCount(category) {
    const products = getProductsByCategory(category);
    return products.length;
}

// Cart Functions
function getCart() {
    initializeStorage();
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const product = getProductById(productId);
    
    if (!product) return null;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += parseInt(quantity);
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: parseInt(quantity)
        });
    }
    
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return cart;
}

function removeFromCart(productId) {
    const cart = getCart();
    const filtered = cart.filter(item => item.id !== productId);
    localStorage.setItem(CART_KEY, JSON.stringify(filtered));
    return filtered;
}

function updateCartItemQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        const qty = parseInt(quantity);
        if (qty <= 0) {
            return removeFromCart(productId);
        }
        item.quantity = qty;
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
    
    return cart;
}

function clearCart() {
    localStorage.setItem(CART_KEY, JSON.stringify([]));
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// Admin Functions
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
    // Session valid for 24 hours
    const sessionDuration = 24 * 60 * 60 * 1000;
    return data.authenticated && (Date.now() - data.timestamp) < sessionDuration;
}

function logoutAdmin() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
}

// Order Functions
function createOrder(orderData) {
    const orderId = 'ORD-' + Date.now();
    const order = {
        id: orderId,
        ...orderData,
        items: getCart(),
        total: getCartTotal(),
        timestamp: new Date().toISOString(),
        status: 'confirmed'
    };
    
    // Save order (could be in localStorage or sent to server)
    const orders = JSON.parse(localStorage.getItem('kmoda_orders')) || [];
    orders.push(order);
    localStorage.setItem('kmoda_orders', JSON.stringify(orders));
    
    // Subtract stock for each item in the order
    getCart().forEach(item => {
        subtractProductStock(item.id, item.quantity);
    });
    
    // Clear cart
    clearCart();
    
    return order;
}

// Stock Functions
function getProductStock(productId) {
    const product = getProductById(productId);
    return product ? product.stock || 0 : 0;
}

function updateProductStock(productId, newStock) {
    const products = getAllProducts();
    const product = products.find(p => p.id === productId);
    if (product) {
        product.stock = Math.max(0, newStock);
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return true;
    }
    return false;
}

function subtractProductStock(productId, quantity) {
    const currentStock = getProductStock(productId);
    const newStock = Math.max(0, currentStock - quantity);
    return updateProductStock(productId, newStock);
}

function hasStock(productId, quantity) {
    const stock = getProductStock(productId);
    return stock >= quantity;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeStorage,
        formatPrice,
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
        createOrder,
        getProductStock,
        updateProductStock,
        subtractProductStock,
        hasStock,
        CATEGORIES
    };
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeStorage);
