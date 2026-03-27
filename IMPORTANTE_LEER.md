# NewsPro Portal - Conversión a PHP/HTML/JavaScript Vanilla

## Cambios Realizados

Se ha convertido el proyecto de **React** a **PHP/HTML/JavaScript vanilla** para mayor simplificidad en la implementación del servidor.

### Lo que se eliminó:
- ❌ `/src/` (componentes React)
- ❌ Configuración Webpack/Vite
- ❌ `package.json` (dependencias Node)
- ❌ TypeScript
- ❌ React Router

### Lo que se agregó:
- ✅ `/public/` con 5 páginas HTML estáticas
- ✅ 4 archivos JavaScript vanilla (sin dependencias)
- ✅ CSS responsive (982 líneas, sin frameworks)
- ✅ Compatibilidad total con PHP backend

## Archivos Principales

### Frontend (en `/public/`)

| Archivo | Descripción |
|---------|-------------|
| `index.html` | Página principal con listado de noticias |
| `login.html` | Página de inicio de sesión |
| `register.html` | Página de registro de usuarios |
| `noticia.html` | Página de detalle de artículo + comentarios |
| `admin.html` | Panel de administración (protegido) |
| `app.js` | Funciones globales + cliente HTTP/API |
| `auth.js` | Gestión de autenticación y sesiones |
| `news.js` | Funciones para cargar y mostrar noticias |
| `admin.js` | Funciones del panel administrativo |
| `styles.css` | Estilos CSS (mobile-first, responsive) |

### Backend (en `/api/`)

| Archivo | Descripción |
|---------|-------------|
| `index.php` | Router principal que dirige requests a controllers |
| `AuthController.php` | Manejo de login, registro, JWT |
| `NewsController.php` | CRUD de noticias con búsqueda y filtros |
| `CommentController.php` | Gestión de comentarios |
| `CategoryController.php` | Categorías de noticias |
| `AdController.php` | Sistema de publicidad |
| `AdminController.php` | Panel administrativo |

### Configuración

| Archivo | Descripción |
|---------|-------------|
| `.env.example` | Variables de entorno (renombra a `.env` en producción) |
| `.htaccess` | Configuración Apache para URLs limpias |
| `database/schema.sql` | Script SQL para crear tablas |

## Cómo Funciona (Flujo)

### 1. Usuario visita la página
```
usuario@dominio.com/public/index.html
                    ↓
            HTML carga JavaScript
                    ↓
            app.js, auth.js, news.js, admin.js
                    ↓
            Llama a funciones JavaScript
```

### 2. JavaScript llama a API PHP
```
JavaScript (apiCall())
    ↓
GET /api/index.php?action=news&method=list
    ↓
Router de PHP (index.php)
    ↓
NewsController->list()
    ↓
Consulta MySQL
    ↓
Respuesta JSON
    ↓
JavaScript renderiza en HTML
```

### 3. Autenticación con JWT
```
login.html → handleLogin() → POST /api/?action=auth&method=login
                           ← Token JWT en respuesta
                           → localStorage.setItem('token', token)
                           → Siguiente request: Authorization: Bearer <token>
```

## Diferencias Clave con React

### Antes (React)
```javascript
// Componente React con state
const [news, setNews] = useState([]);
useEffect(() => {
  loadNews();
}, []);

return <NewsCard news={news} />
```

### Ahora (Vanilla)
```javascript
// Función JavaScript pura
async function loadNews(page = 1) {
  const data = await apiCall('GET', endpoint);
  renderNews(data.news);  // Renderizar directamente en HTML
}

// Al cargar la página:
document.addEventListener('DOMContentLoaded', loadNews);
```

## Ventajas de Esta Implementación

✅ **Sin build process** - Sube directamente a servidor y funciona
✅ **Sin dependencias** - Solo PHP y JavaScript vanilla
✅ **Rápido** - Archivos pequeños, carga instantánea
✅ **Seguro** - JWT + HTTPS en producción
✅ **Escalable** - Backend PHP con controllers reutilizables
✅ **Responsive** - Mobile-first CSS, funciona en todos los dispositivos
✅ **Simple** - Código legible y mantenible
✅ **Bajo recurso** - Funciona en hosting compartido

## Para Implementar en Servidor

### Paso 1: Preparar Base de Datos
```bash
# Crear BD y ejecutar schema
mysql -u user -p database < database/schema.sql
```

### Paso 2: Crear `.env`
```php
DB_HOST=localhost
DB_USER=tu_user
DB_PASS=tu_pass
DB_NAME=newspro_db
JWT_SECRET=clave_super_fuerte_minimo_32_caracteres
```

### Paso 3: Subir archivos por FTP
```
/home/usuario/public_html/
├── api/
├── public/
├── database/
├── .env
├── .htaccess
└── etc.
```

### Paso 4: Verificar permisos
```bash
chmod 755 api/ public/ database/
chmod 644 api/* public/* database/*
```

### Paso 5: Probar
```
Abre: tu_dominio.com/public/index.html
```

**Documentación completa:** Lee `IMPLEMENTACION_SERVIDOR.md`

## Características Incluidas

### Frontend
- ✅ Página principal con noticias en grid
- ✅ Búsqueda y filtrado por categoría
- ✅ Paginación
- ✅ Login y registro con validación
- ✅ Detalle de artículos con comentarios
- ✅ Sistema de comentarios (moderado)
- ✅ Panel de administración
- ✅ Anuncios publicitarios
- ✅ Diseño responsive (móvil, tablet, desktop)

### Backend
- ✅ API REST con 6 controllers
- ✅ Autenticación JWT
- ✅ Roles de usuario (lector, periodista, admin)
- ✅ CRUD completo de noticias
- ✅ Sistema de comentarios con moderación
- ✅ Categorías
- ✅ Publicidad
- ✅ Estadísticas del admin
- ✅ Rate limiting en login
- ✅ Validación de inputs

### Seguridad
- ✅ Contraseñas hasheadas con bcrypt
- ✅ JWT con expiración configurable
- ✅ Prepared statements (previene SQL injection)
- ✅ CORS configurado
- ✅ Sanitización de HTML
- ✅ Validación server-side

## Soporte de Navegadores

Funciona en:
- ✅ Chrome/Edge (últimas 2 versiones)
- ✅ Firefox (últimas 2 versiones)
- ✅ Safari (últimas 2 versiones)
- ✅ Navegadores móviles modernos

## Próximos Pasos

1. **Edita `.env.example`** → renómbralo a `.env` con tus credenciales
2. **Lee `IMPLEMENTACION_SERVIDOR.md`** para instrucciones paso a paso
3. **Sube todo a tu servidor** por FTP
4. **Ejecuta `database/schema.sql`** en tu MySQL
5. **Accede a `tu_dominio.com/public/`** y ¡listo!

## Problemas Comunes

### "404 en API"
- Verifica que `.htaccess` está en la raíz
- Activa `mod_rewrite` en Apache

### "Error de conexión BD"
- Verifica `.env` con credenciales correctas
- Confirma que la BD existe

### "CORS error"
- Los headers ya están configurados en `api/index.php`
- Si persiste, agrega tu dominio a la lista blanca

## Documentación

- **`README.md`** - Visión general del proyecto
- **`IMPLEMENTACION_SERVIDOR.md`** - Guía paso a paso para servidor
- **`RAZONAMIENTO_ARQUITECTURA.md`** - Decisiones técnicas
- **`cloud.md`** - Guía de despliegue en AWS/DigitalOcean
- **`SETUP.md`** - Configuración detallada

## Notas Importantes

- **NO necesitas Node.js** para correr esto
- **NO necesitas build process**
- **Solo necesitas:** PHP 8.0+, MySQL 5.7+, Apache con mod_rewrite
- Todo funciona **directamente del servidor sin compilación**
- Los archivos están **listos para producción**

## Contacto y Problemas

Si tienes dudas:

1. Revisa `IMPLEMENTACION_SERVIDOR.md` (tiene troubleshooting)
2. Verifica los logs de Apache: `public_html/error_log`
3. Abre consola del navegador (F12) para errores JavaScript
4. Consulta `RAZONAMIENTO_ARQUITECTURA.md` para entender el diseño

---

**¡Tu portal de noticias está listo para ser deployado!**

Simplemente sube los archivos a tu servidor y funciona. No es más complicado que eso.

¡Éxito! 🚀
