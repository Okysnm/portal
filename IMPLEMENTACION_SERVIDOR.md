# Guía de Implementación - NewsPro Portal

## Estructura del Proyecto

```
/
├── /api/                          # Backend API PHP
│   ├── index.php                  # Router principal
│   ├── /controllers/              # Controllers (Auth, News, Comment, etc)
│   ├── /middleware/               # Middleware de autenticación
│   ├── /utils/                    # Utilidades (Response, etc)
│   └── /config/                   # Configuración (database, constants)
├── /database/
│   └── schema.sql                 # SQL para crear tablas
├── /public/                       # Frontend (HTML, JS, CSS)
│   ├── index.html                 # Página principal
│   ├── login.html                 # Login
│   ├── register.html              # Registro
│   ├── noticia.html               # Detalle de noticia
│   ├── admin.html                 # Panel admin
│   ├── app.js                     # Funciones globales + API client
│   ├── auth.js                    # Gestión de autenticación
│   ├── news.js                    # Funciones de noticias
│   ├── admin.js                   # Funciones de admin
│   └── styles.css                 # Estilos CSS
├── .htaccess                      # Configuración Apache
├── .env.example                   # Variables de entorno (ejemplo)
└── .env.local.example             # Variables locales (ejemplo)
```

## Pasos para Implementar en Servidor

### 1. Preparar Base de Datos

#### 1.1 Crear archivo `.env`

```bash
# Copia .env.example a .env
cp .env.example .env
```

Edita `.env` con tus credenciales:

```php
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASS=tu_contraseña
DB_NAME=newspro_db
DB_PORT=3306

JWT_SECRET=tu_clave_secreta_muy_fuerte
JWT_EXPIRATION=86400

GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
```

#### 1.2 Crear base de datos

```sql
-- En tu panel MySQL o cPanel
CREATE DATABASE newspro_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 1.3 Ejecutar schema

```bash
# Opción 1: Desde línea de comandos
mysql -u tu_usuario -p newspro_db < database/schema.sql

# Opción 2: Desde cPanel phpMyAdmin
# 1. Abre phpMyAdmin
# 2. Selecciona tu base de datos
# 3. Ve a "Importar"
# 4. Carga el archivo database/schema.sql
# 5. Haz clic en "Ejecutar"
```

### 2. Subir Archivos al Servidor

#### 2.1 Por FTP (recomendado)

```bash
# Usando FileZilla o similar:
# 1. Conecta a tu servidor
# 2. Sube TODO el contenido del proyecto a: /home/tu_usuario/public_html/

Estructura final en el servidor:
/home/tu_usuario/public_html/
├── api/
├── public/
├── database/
├── .env
├── .htaccess
└── otros archivos
```

#### 2.2 Por SSH (si tienes acceso)

```bash
scp -r ./* usuario@tu_servidor.com:/home/tu_usuario/public_html/
```

### 3. Verificar Permisos

En cPanel o SSH:

```bash
# Dar permisos de lectura a archivos
chmod 644 public/* api/* database/*

# Dar permisos de ejecución a carpetas
chmod 755 api public database api/controllers api/middleware api/config

# Si necesitas que Apache pueda escribir en algún directorio:
chmod 755 /ruta/a/carpeta
```

### 4. Configurar Apache

#### 4.1 Verificar .htaccess

El archivo `.htaccess` ya está incluido y hace lo siguiente:

1. **Habilita mod_rewrite** para URLs limpias
2. **Redirige API requests** a `/api/index.php`
3. **Sirve archivos estáticos** correctamente
4. **Redirige React Router** para SPA (si lo necesitas)

```apache
# Parte importante del .htaccess
<IfModule mod_rewrite.c>
    RewriteEngine On
    
    # Requests a archivos reales y carpetas pasan sin cambios
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    
    # API routing
    RewriteRule ^api/(.*)$ api/index.php?$1 [QSA,L]
    
    # Página SPA (opcional)
    RewriteRule ^(?!api|public|database).+$ public/index.html [QSA,L]
</IfModule>
```

#### 4.2 Si no funciona .htaccess

Si tienes errores 404 en la API:

1. En cPanel, ve a "MultiPHP Manager"
2. Asegúrate que el dominio usa PHP 8.0 o superior
3. En "Settings" → "Configure PHP" asegúrate que `mod_rewrite` está habilitado

### 5. Verificar PHP y Extensiones

El servidor debe tener:

- **PHP 8.0 o superior** (idealmente 8.2+)
- **Extensión PDO** (para MySQL)
- **Extensión JSON** (para respuestas API)
- **Extensión OpenSSL** (para JWT)

Crea un archivo `test.php` en `/public/` para verificar:

```php
<?php
phpinfo();
?>
```

Accede a `tu_dominio.com/test.php` y verifica que tengas estas extensiones.

Después elimina `test.php`.

### 6. Probar la Instalación

#### 6.1 Verificar Base de Datos

Accede a: `tu_dominio.com/api/index.php?action=health`

Deberías ver:
```json
{
  "success": true,
  "message": "API funcionando correctamente"
}
```

#### 6.2 Acceder a la Aplicación

1. Abre: `tu_dominio.com/public/index.html`
2. Deberías ver la página principal
3. Prueba el registro: `tu_dominio.com/public/register.html`
4. Prueba el login: `tu_dominio.com/public/login.html`

#### 6.3 Panel Admin

1. Crea una cuenta de admin en la BD:

```sql
-- En tu base de datos
INSERT INTO usuarios (name, email, password, role, created_at) VALUES (
    'Admin',
    'admin@example.com',
    '$2y$10$...',  -- Contraseña hasheada con bcrypt
    'admin',
    NOW()
);
```

O genera el hash en PHP:

```php
<?php
echo password_hash('tu_contraseña', PASSWORD_BCRYPT);
?>
```

2. Accede a: `tu_dominio.com/public/admin.html`

## Troubleshooting

### "Error de conexión a la base de datos"

**Solución:**
- Verifica que `.env` tenga credenciales correctas
- Confirma que la BD existe
- Verifica que el usuario MySQL tiene permisos
- En cPanel: "MySQL Databases" → "Current User"

### "404 en API requests"

**Solución:**
- Verifica que `.htaccess` está en la raíz
- Activa `mod_rewrite` en Apache
- Prueba accediendo directamente: `tu_dominio.com/api/index.php?action=news&method=list`

### "Problema CORS"

**Solución:**
- Los headers CORS ya están configurados en `/api/index.php`
- Si aún tienes problemas, verifica que tu dominio está en la lista blanca

### "JWT expirado o inválido"

**Solución:**
- Limpia localStorage del navegador: `localStorage.clear()`
- Vuelve a hacer login
- En desarrollo, puedes aumentar `JWT_EXPIRATION` en `.env`

### "Las imágenes no se cargan"

**Solución:**
- Las imágenes se cargan desde URLs externas
- Si usas URLs relativas, asegúrate que están en `/public/uploads/`
- Crea la carpeta si no existe: `mkdir /public/uploads`

## Configuración SSL/HTTPS

Si tu servidor tiene SSL (recomendado):

```apache
# En .htaccess, agregar al final:
<IfModule mod_rewrite.c>
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
```

## Optimización para Producción

### 1. Caché

Agrega a `.htaccess`:

```apache
<FilesMatch "\.(?:jpg|jpeg|png|gif|ico|css|js)$">
    Header set Cache-Control "max-age=2592000, public"
</FilesMatch>
```

### 2. Compresión

```apache
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>
```

### 3. Desactiva debug mode

En `api/config/constants.php`:

```php
define('DEBUG', false);  // Cambiar a false en producción
```

## Variables de Entorno (Referencia)

```
# Base de Datos
DB_HOST=localhost
DB_USER=usuario
DB_PASS=contraseña
DB_NAME=newspro_db
DB_PORT=3306

# JWT
JWT_SECRET=clave_muy_fuerte_minimo_32_caracteres
JWT_EXPIRATION=86400  # 24 horas

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx

# Modo Debug
DEBUG=true  # false en producción

# Paginación
ITEMS_PER_PAGE=10
```

## Contacto y Soporte

Si tienes problemas:

1. Revisa los logs de Apache: `public_html/error_log`
2. Activa logs en `api/config/constants.php` (DEBUG=true)
3. Verifica la consola del navegador (F12) para errores JavaScript
4. Consulta la documentación en `README.md` y `RAZONAMIENTO_ARQUITECTURA.md`

## Estructura API REST

### Endpoints Principales

```
GET  /api/index.php?action=news&method=list         # Listar noticias
GET  /api/index.php?action=news&method=detail&id=1  # Detalle de noticia
POST /api/index.php?action=news&method=create       # Crear noticia (auth)
PUT  /api/index.php?action=news&method=update&id=1  # Editar noticia (auth)
DELETE /api/index.php?action=news&method=delete&id=1 # Eliminar noticia (auth)

POST /api/index.php?action=auth&method=register     # Registro
POST /api/index.php?action=auth&method=login        # Login
POST /api/index.php?action=auth&method=refresh      # Refrescar token

GET  /api/index.php?action=comment&method=list      # Listar comentarios
POST /api/index.php?action=comment&method=create    # Crear comentario (auth)
DELETE /api/index.php?action=comment&method=delete  # Eliminar comentario (admin)

GET  /api/index.php?action=category&method=list     # Listar categorías

GET  /api/index.php?action=admin&method=stats       # Estadísticas (admin)
GET  /api/index.php?action=admin&method=news        # Noticias (admin)
GET  /api/index.php?action=admin&method=comments    # Comentarios (admin)
GET  /api/index.php?action=admin&method=users       # Usuarios (admin)
```

Todos los requests deben incluir header: `Authorization: Bearer <token>`

¡Éxito con tu implementación!
