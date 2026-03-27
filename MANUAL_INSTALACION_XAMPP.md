# Manual de Instalación - NewsPro en XAMPP (Linux Mint)

## ✅ Requisitos Previos

XAMPP ya instalado con:
- Apache (automático con XAMPP)
- PHP 7.4+ (automático con XAMPP)
- MySQL/MariaDB (automático con XAMPP)
- Puerto: 8080 (ya configurado)
- Usuario BD: `root`
- Contraseña BD: (vacía)

---

## 📋 Paso 1: Verificar que XAMPP está funcionando

### 1.1 Iniciar XAMPP

```bash
# Opción 1: Desde la GUI
sudo /opt/lampp/manager-linux-x64.run

# Opción 2: Desde terminal
cd /opt/lampp
sudo ./xampp start

# O si está en otra ruta:
sudo /opt/lampp/xampp start
```

### 1.2 Verificar que está corriendo

```bash
# Ver estado
sudo /opt/lampp/xampp status

# Salida esperada:
# Checking XAMPP components...
# Apache    is running.
# MySQL     is running.
# ProFTPD   is running.
```

### 1.3 Acceder a XAMPP Dashboard

Abre tu navegador y ve a: **http://localhost:8080**

Deberías ver el dashboard de XAMPP.

---

## 📁 Paso 2: Ubicar y Preparar Directorio htdocs

### 2.1 Encontrar la ruta de htdocs

En XAMPP, la ruta típica es:
```bash
/opt/lampp/htdocs
```

Verifica que existe:
```bash
ls -la /opt/lampp/htdocs
```

### 2.2 Crear carpeta del proyecto

```bash
# Navegar a htdocs
cd /opt/lampp/htdocs

# Crear carpeta del proyecto
sudo mkdir newspro

# Dar permisos
sudo chown -R $USER:$USER newspro
```

---

## 📂 Paso 3: Copiar Archivos del Proyecto

### 3.1 Estructura de archivos a copiar

De tu proyecto v0, necesitas copiar estos archivos a `/opt/lampp/htdocs/newspro/`:

```
newspro/
├── api/                          # (Carpeta completa)
│   ├── config/
│   │   ├── database.php
│   │   └── constants.php
│   ├── middleware/
│   │   └── auth.php
│   ├── utils/
│   │   └── Response.php
│   ├── controllers/
│   │   ├── AuthController.php
│   │   ├── NewsController.php
│   │   ├── CommentController.php
│   │   ├── CategoryController.php
│   │   ├── AdController.php
│   │   └── AdminController.php
│   └── index.php                 # Router principal
├── public/                        # (Carpeta completa)
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── noticia.html
│   ├── admin.html
│   ├── app.js
│   ├── auth.js
│   ├── news.js
│   ├── admin.js
│   └── styles.css
├── database/
│   └── schema.sql
├── .htaccess
└── .env.local
```

### 3.2 Copiar archivos (línea por línea)

```bash
# Copiar desde tu proyecto actual
cp -r /ruta/a/proyecto/v0-project/api /opt/lampp/htdocs/newspro/
cp -r /ruta/a/proyecto/v0-project/public /opt/lampp/htdocs/newspro/
cp -r /ruta/a/proyecto/v0-project/database /opt/lampp/htdocs/newspro/
cp /ruta/a/proyecto/v0-project/.htaccess /opt/lampp/htdocs/newspro/
cp /ruta/a/proyecto/v0-project/.env.example /opt/lampp/htdocs/newspro/.env.local
```

**Si no sabes la ruta del proyecto**, ejecuta desde la carpeta del proyecto:

```bash
# Estando en tu carpeta v0-project
cp -r api /opt/lampp/htdocs/newspro/
cp -r public /opt/lampp/htdocs/newspro/
cp -r database /opt/lampp/htdocs/newspro/
cp .htaccess /opt/lampp/htdocs/newspro/
cp .env.example /opt/lampp/htdocs/newspro/.env.local
```

### 3.3 Verificar permisos

```bash
sudo chown -R nobody:nogroup /opt/lampp/htdocs/newspro
sudo chmod -R 755 /opt/lampp/htdocs/newspro
```

---

## 🗄️ Paso 4: Crear Base de Datos

### 4.1 Acceder a phpMyAdmin

Abre: **http://localhost:8080/phpmyadmin**

- Usuario: `root`
- Contraseña: (dejar en blanco)
- Presionar "Log in"

### 4.2 Crear Base de Datos

1. En phpMyAdmin, en el menú superior, haz clic en **"Bases de datos"**
2. En "Crear base de datos", escribe: **`newspro`**
3. Selecciona "utf8mb4_unicode_ci" como collation
4. Presiona **"Crear"**

### 4.3 Importar Schema SQL

1. Selecciona la BD **`newspro`** (debe resaltarse en azul en la izquierda)
2. Haz clic en la pestaña **"Importar"**
3. Haz clic en **"Seleccionar archivo"** y elige: `/vercel/share/v0-project/database/schema.sql`
4. Presiona **"Importar"**

Deberías ver el mensaje: ✅ **"Importación ejecutada correctamente"**

### 4.4 Verificar tablas

Haz clic en **`newspro`** en el menú izquierdo. Deberías ver estas tablas:
- ✅ usuarios
- ✅ noticias
- ✅ comentarios
- ✅ categorias
- ✅ publicidad

---

## ⚙️ Paso 5: Configurar Variables de Entorno

### 5.1 Crear archivo .env.local

El archivo ya debe estar en: `/opt/lampp/htdocs/newspro/.env.local`

Si no existe, créalo:

```bash
nano /opt/lampp/htdocs/newspro/.env.local
```

### 5.2 Contenido del .env.local

```env
# Base de Datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=newspro

# API
API_PORT=8080
API_URL=http://localhost:8080/newspro/api

# JWT
JWT_SECRET=tu_clave_secreta_super_segura_123!@#
JWT_EXPIRATION=86400

# Google OAuth (opcional, por ahora vacío)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Configuración General
APP_ENV=development
APP_DEBUG=true
CORS_ORIGIN=http://localhost:8080
```

**Guarda el archivo**: Presiona `Ctrl+O`, Enter, `Ctrl+X`

---

## 🔍 Paso 6: Verificar Instalación

### 6.1 Acceder a la página principal

Abre tu navegador y ve a:
```
http://localhost:8080/newspro/public/
```

Deberías ver:
- ✅ La página principal de NewsPro
- ✅ Grid de noticias vacío (normal, BD vacía)
- ✅ Botones de Login/Register en la esquina superior derecha

### 6.2 Probar API directamente

```bash
# Desde terminal, probar que API funciona
curl http://localhost:8080/newspro/api/news/list

# Deberías ver JSON con respuesta de la API
```

### 6.3 Si hay errores

Revisa los logs de Apache:
```bash
tail -f /opt/lampp/logs/error_log
```

Revisa los logs de MySQL:
```bash
tail -f /opt/lampp/logs/mysql_error.log
```

---

## 🧪 Paso 7: Crear Datos de Prueba

### 7.1 Crear categorías iniciales

En phpMyAdmin:
1. Haz clic en la BD **`newspro`**
2. Selecciona tabla **`categorias`**
3. Haz clic en **"Insertar"**

Inserta estas categorías:

```sql
INSERT INTO categorias (nombre, descripcion, slug) VALUES
('Política', 'Noticias de política nacional', 'politica'),
('Tecnología', 'Últimas noticias de tech', 'tecnologia'),
('Deportes', 'Cobertura deportiva', 'deportes'),
('Entretenimiento', 'Cine, música y más', 'entretenimiento'),
('Ciencia', 'Descubrimientos científicos', 'ciencia');
```

### 7.2 Crear usuario de prueba

En phpMyAdmin:
1. Selecciona tabla **`usuarios`**
2. Haz clic en **"Insertar"**

Inserta un usuario de prueba:
```sql
INSERT INTO usuarios (nombre, email, password, rol, estado) VALUES
('Admin Principal', 'admin@newspro.com', '$2y$10$...(hash bcrypt)...', 'admin', 'activo'),
('Periodista Demo', 'periodista@newspro.com', '$2y$10$...(hash bcrypt)...', 'periodista', 'activo');
```

**O mejor, usa el formulario de registro**:
1. Ve a: `http://localhost:8080/newspro/public/register.html`
2. Regístrate con un email y contraseña
3. Tu usuario se creará automáticamente en la BD

---

## 🚀 Comandos Rápidos

### Reiniciar XAMPP
```bash
sudo /opt/lampp/xampp stop
sudo /opt/lampp/xampp start
```

### Ver estado completo
```bash
sudo /opt/lampp/xampp status
```

### Detener XAMPP
```bash
sudo /opt/lampp/xampp stop
```

### Ver logs en tiempo real
```bash
# Apache
tail -f /opt/lampp/logs/access_log
tail -f /opt/lampp/logs/error_log

# MySQL
tail -f /opt/lampp/logs/mysql_error.log
```

---

## 🆘 Solución de Problemas

### Error: "Cannot connect to database"
- Verifica que MySQL está corriendo: `sudo /opt/lampp/xampp status`
- Verifica que la BD existe: Ve a phpMyAdmin
- Verifica el archivo `.env.local` tiene las credenciales correctas

### Error: "404 Not Found" en la API
- Verifica que los archivos están en: `/opt/lampp/htdocs/newspro/api/`
- Verifica que `.htaccess` está en `/opt/lampp/htdocs/newspro/`
- Reinicia Apache: `sudo /opt/lampp/xampp stop && sudo /opt/lampp/xampp start`

### Error: "Permiso denegado" al crear/modificar archivos
```bash
sudo chown -R $USER:$USER /opt/lampp/htdocs/newspro
```

### PHP no ejecuta archivos
- Verifica que Apache está corriendo
- Verifica que mod_rewrite está habilitado en Apache

---

## 📝 Checklist Final

- ✅ XAMPP instalado y corriendo
- ✅ Apache corriendo en puerto 8080
- ✅ MySQL corriendo con usuario root sin contraseña
- ✅ Archivos copiados a `/opt/lampp/htdocs/newspro/`
- ✅ Base de datos `newspro` creada
- ✅ Schema SQL importado (5 tablas)
- ✅ Archivo `.env.local` configurado
- ✅ Página accesible en http://localhost:8080/newspro/public/
- ✅ API respondiendo en http://localhost:8080/newspro/api/

---

## 📞 Próximos Pasos

1. **Crear primer usuario** vía registro
2. **Crear noticias** desde el panel admin
3. **Configurar publicidad** si es necesario
4. **Ajustar JWT_SECRET** a algo más seguro en producción

¡Tu NewsPro portal está listo para usar! 🎉
