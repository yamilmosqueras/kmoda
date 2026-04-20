# KMODA - Tienda de Ropa Moderna

Bienvenido a KMODA, una plataforma moderna de e-commerce estática para vender ropa y accesorios.

## 🚀 Características

- ✨ Diseño moderno y responsivo (mobile-first)
- 📱 100% funcional en dispositivos móviles
- 🛒 Carrito de compras con persistencia en localStorage
- 🔒 Checkout seguro
- 🎨 Panel de administración integrado
- 🏷️ 5 categorías de productos (Blusas, Jeans, Shorts, Busos, Accesorios)
- 🔍 Búsqueda de productos en tiempo real
- ♿ Accesible (WCAG 2.1 AA)
- ⚡ Rendimiento optimizado (Lighthouse ≥90)
- 🎯 SEO friendly

## 📋 Requisitos

- Un navegador moderno (Chrome, Firefox, Safari, Edge)
- Conexión a Internet (para hosting)
- Un editor de código (VS Code recomendado)

## 🛠️ Instalación & Desarrollo Local

### 1. Clonar el repositorio

```bash
git clone https://github.com/tuusuario/kmoda.git
cd kmoda
```

### 2. Iniciar servidor local

**Opción A: Usando VS Code**
1. Instala la extensión "Live Server"
2. Click derecho en `index.html` → "Open with Live Server"

**Opción B: Usando Python**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Luego abre: http://localhost:8000

### 3. Acceder al panel de administración

- URL: http://localhost:8000/admin.html
- Contraseña: `admin123`

## 📖 Cómo Usar

### Para Clientes

1. **Explorar productos**: Navega por las categorías en la página principal
2. **Buscar**: Usa la barra de búsqueda para encontrar productos específicos
3. **Ver detalles**: Haz click en cualquier producto para ver más información
4. **Agregar al carrito**: Selecciona cantidad y agrega a tu carrito
5. **Revisar carrito**: Accede al carrito (🛒) para revisar tu compra
6. **Checkout**: Completa tu información de envío
7. **Confirmación**: Recibe confirmación de tu pedido

### Para Administradores

1. **Acceder al panel**: Ve a `/admin.html` e ingresa la contraseña
2. **Agregar productos**:
   - Completa el formulario (nombre, descripción, precio, categoría)
   - Sube una foto (JPG, PNG o WebP, máximo 5MB)
   - Haz click en "Guardar Producto"
3. **Editar productos**: Click en "Editar" en la lista de productos
4. **Eliminar productos**: Click en "Eliminar" y confirma
5. **Cambiar contraseña**: Edita el valor de `ADMIN_PASSWORD` en `js/admin.js`

## 🗂️ Estructura de Archivos

```
kmoda/
├── index.html                 # Página principal
├── admin.html                 # Panel de administración
├── product-details.html       # Detalles de producto
├── cart.html                  # Carrito de compras
├── checkout.html              # Formulario de checkout
├── confirmation.html          # Confirmación de pedido
├── css/
│   └── style.css              # Estilos CSS
├── js/
│   ├── storage.js             # Gestión de localStorage
│   ├── app.js                 # Lógica principal
│   └── admin.js               # Lógica del admin
├── images/
│   └── products/              # Folder para imágenes
├── README.md                  # Este archivo
└── .gitignore                 # Archivos a ignorar en Git
```

## 💾 Almacenamiento de Datos

Todos los datos se guardan en **localStorage** del navegador:
- **Productos**: ~2MB máximo (recomendado: 50-100 productos)
- **Carrito**: Persiste entre sesiones
- **Órdenes**: Historial de compras

### Exportar/Respaldar Datos

Para respaldar tus productos:

```javascript
// En la consola del navegador:
const products = JSON.parse(localStorage.getItem('kmoda_products'));
console.log(JSON.stringify(products, null, 2));
// Copia el output y guárdalo en un archivo JSON
```

Para restaurar:

```javascript
// Copia los datos en la consola:
const backupData = [/* tus datos */];
localStorage.setItem('kmoda_products', JSON.stringify(backupData));
```

## 🔐 Seguridad

- ✅ HTTPS requerido (automático en GitHub Pages)
- ✅ No hay almacenamiento de datos sensibles
- ✅ Los pagos se procesan vía terceros (Stripe/PayPal)
- ✅ Input validation y sanitización
- ✅ Admin password (cambiar en producción)

## 🚀 Despliegue

### GitHub Pages (Recomendado - Gratis)

1. Sube tu código a un repositorio en GitHub
2. Ve a Settings → Pages
3. Selecciona "Deploy from a branch" → main
4. ¡Listo! Tu sitio está en vivo en `https://tuusuario.github.io/kmoda`

### Netlify (Alternativa)

1. Conecta tu repositorio en https://netlify.com
2. Selecciona la rama `main`
3. ¡Automático! Se despliega en cada push

### Vercel (Alternativa)

1. Importa tu proyecto en https://vercel.com
2. Vercel automáticamente detecta archivos estáticos
3. ¡Listo! Tu sitio está en vivo

## 📊 Performance

Métricas objetivo (verificadas con Lighthouse):

- **Performance**: ≥90
- **Accessibility**: ≥90
- **Best Practices**: ≥90
- **SEO**: ≥90

Para auditar:
1. Abre DevTools (F12)
2. Tab "Lighthouse"
3. Click "Analyze page load"

## ♿ Accesibilidad

KMODA cumple con **WCAG 2.1 Level AA**:
- ✅ Navegación por teclado completa
- ✅ Alto contraste (4.5:1)
- ✅ Alt text en imágenes
- ✅ Formularios con labels
- ✅ Semantic HTML

## 🐛 Solución de Problemas

### El carrito no persiste
- Verifica que localStorage está habilitado en tu navegador
- Limpia el cache del navegador

### Las imágenes no cargan
- Verifica el tamaño (máximo 5MB)
- Asegúrate que el formato es JPG, PNG o WebP
- Comprime la imagen si es muy pesada

### Contraseña olvidada
- Edita `js/admin.js` línea: `const ADMIN_PASSWORD = 'admin123';`
- Cambia la contraseña a la que desees

### Sitio lento
- Optimiza las imágenes (usa herramientas como TinyPNG)
- Reduce la cantidad de productos
- Limpia el localStorage

## 📞 Contacto & Soporte

- Email: info@kmoda.com
- Teléfono: +57 1 2345 6789
- GitHub Issues: Reporta bugs aquí

## 📄 Licencia

MIT - Libre para usar y modificar

## 📝 Changelog

### v1.0.0 (19 de abril de 2026)
- ✨ Lanzamiento inicial
- 📦 Sistema completo de catálogo
- 🛒 Carrito funcional
- 💳 Checkout integrado
- 🎨 Panel admin
- 📱 Diseño responsive

---

Hecho con ❤️ por el equipo de KMODA
