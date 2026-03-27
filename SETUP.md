# NewsPro Portal - Guía de Configuración e Implementación

## Descripción del Proyecto

NewsPro es un portal de noticias completo con:
- Backend REST API en PHP puro (sin frameworks)
- Frontend React moderno
- Base de datos MySQL
- Sistema de autenticación con JWT y Google OAuth
- Módulo de comentarios con moderación
- Panel de administración con estadísticas
- Sistema de publicidad

---

## Estructura del Proyecto

```
/
├── api/                          # Backend PHP
│   ├── config/
│   │   ├── database.php         # Conexión PDO
│   │   └── constants.php        # Constantes globales
│   ├── controllers/             # Lógica de negocio
│   │   ├── AuthController.php
│   │   ├── NewsController.php
│   │   ├── CommentController.php
│   │   ├── CategoryController.php
│   │   ├── AdController.php
│   │   └── AdminController.php
│   ├── middleware/
│   │   └── auth.php            # JWT y seguridad
│   ├── utils/
│   │   └── Response.php        # Respuestas JSON
│   └── index.php               # Router principal
├── src/                         # Frontend React
│   ├── api/
│   │   └── client.ts           # Cliente HTTP
│   ├── context/
│   │   └── AuthContext.tsx     # Estado global
│   ├── components/
│   │   ├── Auth/
│   │   ├── News/
│   │   ├── Comments/
│   │   ├── Ads/
│   │   ├── Admin/
│   │   └── Layout/
│   ├── App.tsx
│   └── index.tsx
├── database/
│   └── schema.sql              # Schema MySQL
├── .htaccess                   # Configuración Apache
├── .env.example                # Variables de entorno
└── cloud.md                    # Guía de deploy
```

---

## Fase 1: Configuración Local

### Requisitos
- PHP 7.4+
- MySQL 5.7+
- Node.js 14+
- npm o yarn

### Pasos

#### 1. Clonar y preparar el proyecto
```bash
# Clonar o descargar el proyecto
cd newspro-portal

# Instalar dependencias de npm (para build de React)
npm install
```

#### 2. Configurar variables de entorno
```bash
# Backend PHP
cp .env.example .env
# Editar .env con valores reales

# Frontend React
cp .env.local.example .env.local
```

#### 3. Crear base de datos MySQL
```sql
CREATE DATABASE newspro_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'newspro_user'@'localhost' IDENTIFIED BY 'password_seguro';
GRANT ALL PRIVILEGES ON newspro_db.* TO 'newspro_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 4. Importar schema
```bash
mysql -u newspro_user -p newspro_db < database/schema.sql
```

#### 5. Generar hash para usuario admin
```php
php -r "echo password_hash('admin123', PASSWORD_BCRYPT, ['cost' => 10]);"
```

Copiar el hash generado y actualizar en `database/schema.sql` en la línea del usuario admin.

---

## Fase 2: Desarrollo Local

### Backend PHP

El API se ejecuta en Apache en `http://localhost/api/`

Todos los endpoints retornan JSON:
```json
{
  "success": true,
  "message": "Éxito",
  "data": {},
  "timestamp": "2024-03-24 10:30:00"
}
```

**Endpoints principales:**
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil del usuario
- `GET /api/news` - Listar noticias
- `GET /api/news/:id` - Detalle noticia
- `GET /api/categories` - Categorías
- `POST /api/comments` - Crear comentario
- `GET /api/admin/stats` - Estadísticas (admin)

Ver `api/index.php` para la lista completa.

### Frontend React

```bash
# Instalar dependencias
npm install

# Desarrollo con hot reload
npm start

# Build para producción
npm run build
```

El frontend se compila a `/build` con todos los assets estáticos.

---

## Fase 3: Autenticación

### JWT (JSON Web Tokens)

La API usa JWT para autenticación stateless:
1. Usuario hace login → API retorna token
2. Cliente almacena token en localStorage
3. Cliente envía token en header: `Authorization: Bearer <token>`
4. Servidor valida token en cada request

### Google OAuth

Integración con Google Sign-In:
1. Crear OAuth app en [Google Cloud Console](https://console.cloud.google.com/)
2. Obtener Client ID y Client Secret
3. Configurar en `.env` variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
4. En React, agregar Client ID en `GoogleLoginButton.tsx`

---

## Fase 4: Componentes Principales

### Autenticación
- **LoginForm**: Formulario de login con email/contraseña
- **RegisterForm**: Registro de nuevos usuarios
- **GoogleLoginButton**: Login con Google

### Noticias
- **NewsCard**: Tarjeta resumida de noticia
- **NewsList**: Listado paginado de noticias
- **NewsDetail**: Detalle completo con comentarios

### Comentarios
- **CommentList**: Listado de comentarios aprobados
- **CommentForm**: Formulario para crear comentarios

### Administración
- **AdminStats**: Estadísticas y KPIs
- **AdminModeration**: Panel de moderación de comentarios

### Publicidad
- **AdBanner**: Banner de publicidad posicionable

---

## Fase 5: Deploy en Producción

### Servidor Recomendado: cPanel / Hosting Tradicional

#### Paso 1: Preparar proyecto
```bash
# Build de React
npm run build

# Resultado en /build
```

#### Paso 2: Estructura en servidor
```
/public_html
├── /api           (carpeta PHP)
├── /build         (React compilado)
├── /database      (scripts SQL)
├── /uploads       (archivos de usuarios)
├── /logs          (logs de aplicación)
├── .htaccess      (rewrite rules)
└── index.html     (React router)
```

#### Paso 3: Configurar Apache

En cPanel:
1. Habilitar mod_rewrite
2. Subir `.htaccess` a `public_html`
3. Configurar directorios públicos

#### Paso 4: Base de datos
1. Crear BD en phpMyAdmin
2. Importar `database/schema.sql`
3. Configurar credenciales en `api/config/database.php`

#### Paso 5: SSL/HTTPS
- Usar AutoSSL en cPanel (Let's Encrypt)
- Redirigir HTTP → HTTPS en `.htaccess`

#### Paso 6: Configuración de seguridad
1. Cambiar JWT_SECRET a valor aleatorio
2. Cambiar contraseña usuario admin
3. Usar HTTPS obligatorio
4. Configurar CORS si es necesario
5. Habilitar rate limiting

---

## Variables de Entorno Importantes

### Backend (.env)
```
APP_ENV=production
APP_DEBUG=false
APP_URL=https://newspro.com

DB_HOST=localhost
DB_USER=newspro_user
DB_PASS=contraseña_segura
DB_NAME=newspro_db

JWT_SECRET=valor_aleatorio_largo_y_seguro

GOOGLE_CLIENT_ID=tu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu_client_secret
```

### Frontend (.env.local)
```
REACT_APP_API_URL=https://newspro.com/api
REACT_APP_FRONTEND_URL=https://newspro.com
REACT_APP_GOOGLE_CLIENT_ID=tu_client_id.apps.googleusercontent.com
```

---

## Seguridad

### Implementado
- Contraseñas hasheadas con bcrypt
- JWT tokens con expiración
- CORS configurado
- Prepared statements (prevención de SQL injection)
- Validación de inputs
- Rate limiting en login
- HTTPS en producción

### Buenas Prácticas
1. **Never** guardar tokens en cookies sin httpOnly
2. **Cambiar** JWT_SECRET en producción
3. **Usar** HTTPS siempre
4. **Validar** todos los inputs
5. **Mantener** PHP actualizado
6. **Monitorear** logs de errores

---

## Troubleshooting

### Error 404 en React routes
- Verificar `.htaccess` está subido
- Verificar mod_rewrite está habilitado
- Revisar permisos de archivos (755)

### Error de conexión a BD
- Verificar credenciales en `.env`
- Verificar host/port de MySQL
- Verificar usuario tiene permisos

### Token expirado
- Implementar refresh token (próxima versión)
- Actualizar exp en JWT_EXPIRATION

### CORS errors
- Configurar CORS headers en `api/index.php`
- Agregar origen en Access-Control-Allow-Origin

---

## Próximas Mejoras

- [ ] Refresh tokens
- [ ] Newsletter subscription
- [ ] Sistema de búsqueda avanzada
- [ ] Notificaciones en tiempo real
- [ ] Analytics integrado
- [ ] Editor de noticias WYSIWYG
- [ ] Sistema de tags
- [ ] Bookmarks de usuarios

---

## Soporte

Ver archivos adicionales:
- `RAZONAMIENTO_ARQUITECTURA.md` - Decisiones técnicas
- `cloud.md` - Guía de despliegue en cloud
- `api/index.php` - Documentación de endpoints

Última actualización: 2024-03-24
