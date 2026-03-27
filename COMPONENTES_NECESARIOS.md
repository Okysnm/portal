# Componentes Necesarios para NewsPro en XAMPP

## 🖥️ Sistema Operativo
- **Linux Mint** (cualquier versión reciente)
- **XAMPP para Linux** (ya instalado)

---

## ✅ Componentes que vienen con XAMPP

### Apache Web Server
- **Estado**: ✅ Ya incluido en XAMPP
- **Puerto**: 8080 (ya configurado)
- **Módulos necesarios**: 
  - `mod_rewrite` (para URLs limpias)
  - `mod_headers` (para CORS)
- **Verificar**: `sudo /opt/lampp/xampp status`

### PHP
- **Versión mínima**: 7.4+
- **Estado**: ✅ Ya incluido en XAMPP
- **Extensiones necesarias**:
  - `pdo` - Para conexión a BD ✅
  - `pdo_mysql` - Para MySQL ✅
  - `curl` - Para Google OAuth (opcional)
  - `json` - Para API responses ✅
  - `mbstring` - Para UTF-8 ✅
  - `openssl` - Para JWT ✅
- **Verificar**: Ve a `http://localhost:8080/dashboard` → phpInfo

### MySQL / MariaDB
- **Estado**: ✅ Ya incluido en XAMPP
- **Usuario**: `root`
- **Contraseña**: (vacía)
- **Puerto**: 3306 (por defecto)
- **Verificar**: `sudo /opt/lampp/xampp status`

---

## 🛠️ Herramientas Necesarias

### 1. phpMyAdmin
- **Estado**: ✅ Ya incluido en XAMPP
- **Acceso**: http://localhost:8080/phpmyadmin
- **Usuario**: `root`
- **Contraseña**: (vacía)
- **Para qué sirve**: Gestionar BD gráficamente

### 2. Terminal / Bash
- **Ya incluida** en Linux Mint
- **Comandos que usarás**:
  ```bash
  sudo /opt/lampp/xampp start
  sudo /opt/lampp/xampp stop
  sudo /opt/lampp/xampp status
  ```

### 3. Editor de Texto (opcional, para .env)
Elige uno:
- **nano** (ya incluido): `nano archivo.txt`
- **vim** (ya incluido): `vim archivo.txt`
- **VS Code** (si quieres más features)
  ```bash
  sudo snap install code --classic
  ```

---

## 📦 Componentes del Proyecto

### Backend (PHP)
| Componente | Archivo | Tamaño | Estado |
|-----------|---------|--------|--------|
| Router API | `api/index.php` | ~271 líneas | ✅ Listo |
| AuthController | `api/controllers/AuthController.php` | ~304 líneas | ✅ Listo |
| NewsController | `api/controllers/NewsController.php` | ~398 líneas | ✅ Listo |
| CommentController | `api/controllers/CommentController.php` | ~197 líneas | ✅ Listo |
| CategoryController | `api/controllers/CategoryController.php` | ~207 líneas | ✅ Listo |
| AdController | `api/controllers/AdController.php` | ~218 líneas | ✅ Listo |
| AdminController | `api/controllers/AdminController.php` | ~275 líneas | ✅ Listo |
| Auth Middleware | `api/middleware/auth.php` | ~194 líneas | ✅ Listo |
| Database Config | `api/config/database.php` | ~74 líneas | ✅ Listo |
| Constants | `api/config/constants.php` | ~75 líneas | ✅ Listo |
| Response Utility | `api/utils/Response.php` | ~112 líneas | ✅ Listo |

**Total Backend**: 11 archivos PHP, ~2,325 líneas de código

### Frontend (HTML/JS/CSS)
| Componente | Archivo | Tamaño | Estado |
|-----------|---------|--------|--------|
| Home Page | `public/index.html` | ~72 líneas | ✅ Listo |
| Login Page | `public/login.html` | ~96 líneas | ✅ Listo |
| Register Page | `public/register.html` | ~130 líneas | ✅ Listo |
| News Detail | `public/noticia.html` | ~109 líneas | ✅ Listo |
| Admin Panel | `public/admin.html` | ~152 líneas | ✅ Listo |
| Core App | `public/app.js` | ~131 líneas | ✅ Listo |
| Auth JS | `public/auth.js` | ~89 líneas | ✅ Listo |
| News JS | `public/news.js` | ~252 líneas | ✅ Listo |
| Admin JS | `public/admin.js` | ~335 líneas | ✅ Listo |
| Styles | `public/styles.css` | ~982 líneas | ✅ Listo |

**Total Frontend**: 10 archivos, ~2,248 líneas

### Configuración
| Archivo | Propósito | Estado |
|---------|-----------|--------|
| `.htaccess` | Reescritura de URLs y routing | ✅ Listo |
| `.env.local` | Variables de entorno | ✅ Listo |
| `database/schema.sql` | Estructura de base de datos | ✅ Listo |

---

## 🔧 Versiones Recomendadas

### XAMPP
- **Versión**: XAMPP 8.0+ (la que ya tienes)
- **Incluye**:
  - Apache 2.4+
  - PHP 7.4+ (8.0+ es mejor)
  - MySQL 5.7+ o MariaDB 10.3+
- **Descargar**: https://www.apachefriends.org/

### Navegadores (para pruebas)
- **Firefox** (ya incluido en Linux Mint)
- **Chrome** (opcional)
- **Edge** (opcional)

---

## 🧠 Requisitos de Memoria

| Componente | Requisito |
|-----------|-----------|
| Linux Mint | 2 GB RAM mínimo |
| XAMPP | 512 MB RAM |
| Navegador | 256 MB RAM |
| **Total recomendado** | **4 GB RAM** |

---

## 📋 Checklist de Instalación

### Antes de empezar
- [ ] XAMPP instalado en `/opt/lampp`
- [ ] Linux Mint funcionando
- [ ] Conexión a Internet (para descargar, si es necesario)
- [ ] Permisos de administrador (necesitarás `sudo`)

### Durante la instalación
- [ ] XAMPP iniciado (`sudo /opt/lampp/xampp start`)
- [ ] Apache corriendo en puerto 8080
- [ ] MySQL corriendo con credenciales correctas
- [ ] Archivos copiados a `/opt/lampp/htdocs/newspro/`
- [ ] Base de datos `newspro` creada
- [ ] Schema SQL importado
- [ ] `.env.local` configurado con credenciales correctas

### Después de la instalación
- [ ] Página accesible en `http://localhost:8080/newspro/public/`
- [ ] API respondiendo en `http://localhost:8080/newspro/api/news/list`
- [ ] phpMyAdmin accesible en `http://localhost:8080/phpmyadmin`
- [ ] Poder registrar un usuario nuevo
- [ ] Poder iniciar sesión

---

## 🆘 Verificar que todo funciona

### Verificar XAMPP está corriendo
```bash
sudo /opt/lampp/xampp status
```

**Salida esperada:**
```
Checking XAMPP components...
Apache    is running.
MySQL     is running.
ProFTPD   is running.
```

### Verificar Apache responde
```bash
curl http://localhost:8080/
```

**Deberías ver** el HTML de XAMPP dashboard

### Verificar MySQL responde
```bash
mysql -u root -p -e "SHOW DATABASES;"
# Presionar Enter cuando pida contraseña (es vacía)
```

**Deberías ver**:
```
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| newspro            |  ← Tu base de datos
+--------------------+
```

### Verificar PHP funciona
```bash
php -v
```

**Deberías ver**: PHP 7.4+ o PHP 8.0+

---

## 🎯 Resumen Final

### ¿Qué NECESITAS?
1. ✅ XAMPP (ya tienes)
2. ✅ Linux Mint (ya tienes)
3. ✅ Terminal (ya tienes)
4. ✅ Los archivos del proyecto (te los pasé)

### ¿Qué NO necesitas?
- ❌ Node.js
- ❌ npm o yarn
- ❌ Webpack o compiladores
- ❌ Docker
- ❌ Servidores adicionales

### ¿Es suficiente?
**Sí, 100%**. Todo lo que necesitas está aquí. Solo sigue el manual paso a paso.

---

## 📞 Si algo no funciona

1. **Verifica XAMPP**: `sudo /opt/lampp/xampp status`
2. **Verifica la carpeta**: `ls -la /opt/lampp/htdocs/newspro/`
3. **Verifica la BD**: Ve a phpMyAdmin
4. **Lee los logs**: `tail -f /opt/lampp/logs/error_log`
5. **Pregunta**: Si necesitas ayuda específica, cuéntame qué error ves

¡Estoy aquí para ayudarte! 🚀
