# Referencia Rápida - NewsPro en XAMPP

## 🚀 Comandos Esenciales

### Iniciar/Detener XAMPP

```bash
# Iniciar todo
sudo /opt/lampp/xampp start

# Ver estado
sudo /opt/lampp/xampp status

# Detener todo
sudo /opt/lampp/xampp stop

# Reiniciar todo
sudo /opt/lampp/xampp restart
```

### Gestionar solo Apache

```bash
# Iniciar Apache
sudo /opt/lampp/apache2ctl start

# Detener Apache
sudo /opt/lampp/apache2ctl stop

# Reiniciar Apache
sudo /opt/lampp/apache2ctl restart
```

### Gestionar solo MySQL

```bash
# Iniciar MySQL
cd /opt/lampp && ./support/chmod_openfiles.sh
sudo /opt/lampp/mysql/bin/mysqld_safe &

# O más fácil, detén y reinicia XAMPP completo
sudo /opt/lampp/xampp restart
```

---

## 🌐 URLs Importantes

| Servicio | URL |
|----------|-----|
| Home NewsPro | http://localhost:8080/newspro/public/ |
| Login | http://localhost:8080/newspro/public/login.html |
| Registro | http://localhost:8080/newspro/public/register.html |
| Admin Panel | http://localhost:8080/newspro/public/admin.html |
| API (News) | http://localhost:8080/newspro/api/news/list |
| API (Auth) | http://localhost:8080/newspro/api/auth/login |
| phpMyAdmin | http://localhost:8080/phpmyadmin |
| XAMPP Dashboard | http://localhost:8080/ |

---

## 📁 Rutas Importantes

| Componente | Ruta |
|-----------|------|
| Proyecto principal | `/opt/lampp/htdocs/newspro/` |
| Frontend (HTML/JS) | `/opt/lampp/htdocs/newspro/public/` |
| Backend (API PHP) | `/opt/lampp/htdocs/newspro/api/` |
| Base de datos (schema) | `/opt/lampp/htdocs/newspro/database/schema.sql` |
| Config BD | `/opt/lampp/htdocs/newspro/api/config/database.php` |
| Env local | `/opt/lampp/htdocs/newspro/.env.local` |
| Logs Apache | `/opt/lampp/logs/error_log` |
| Logs MySQL | `/opt/lampp/logs/mysql_error.log` |

---

## 🗄️ Comandos MySQL

```bash
# Conectar a MySQL
mysql -u root -p
# Presionar Enter para contraseña vacía

# Listar bases de datos
SHOW DATABASES;

# Seleccionar BD
USE newspro;

# Ver tablas
SHOW TABLES;

# Ver estructura de tabla
DESCRIBE usuarios;

# Ver usuarios
SELECT * FROM usuarios;

# Ver noticias
SELECT * FROM noticias;

# Contar registros
SELECT COUNT(*) FROM usuarios;
SELECT COUNT(*) FROM noticias;

# Salir
exit;
```

---

## 📊 Consultas SQL Útiles

### Crear BD desde terminal

```bash
mysql -u root -p -e "CREATE DATABASE newspro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Importar schema

```bash
mysql -u root -p newspro < /opt/lampp/htdocs/newspro/database/schema.sql
```

### Backup de BD

```bash
mysqldump -u root -p newspro > /tmp/newspro_backup.sql
# Presiona Enter para contraseña vacía
```

### Restaurar BD desde backup

```bash
mysql -u root -p newspro < /tmp/newspro_backup.sql
```

### Limpiar datos (cuidado!)

```bash
# Borrar todos los usuarios (excepto admin)
mysql -u root -p -e "DELETE FROM newspro.usuarios WHERE rol != 'admin';"

# Borrar todas las noticias
mysql -u root -p -e "TRUNCATE newspro.noticias;"

# Borrar todos los comentarios
mysql -u root -p -e "TRUNCATE newspro.comentarios;"
```

---

## 🔍 Ver Logs

### Apache errors

```bash
# Ver últimas 20 líneas
tail -n 20 /opt/lampp/logs/error_log

# Ver en tiempo real
tail -f /opt/lampp/logs/error_log

# Ver todo el archivo
cat /opt/lampp/logs/error_log

# Buscar errores específicos
grep "error" /opt/lampp/logs/error_log
```

### Apache access

```bash
tail -f /opt/lampp/logs/access_log
```

### MySQL errors

```bash
tail -f /opt/lampp/logs/mysql_error.log
```

---

## 🔧 Cambiar Permisos

```bash
# Dar permisos de lectura/escritura a Apache
sudo chown -R nobody:nogroup /opt/lampp/htdocs/newspro

# Dar permisos básicos
sudo chmod -R 755 /opt/lampp/htdocs/newspro

# Dar permisos a carpetas específicas
sudo chmod -R 777 /opt/lampp/htdocs/newspro/public/uploads
```

---

## 🧪 Probar API con curl

```bash
# Listar noticias
curl http://localhost:8080/newspro/api/news/list

# Login
curl -X POST http://localhost:8080/newspro/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@newspro.com","password":"admin123"}'

# Crear noticia (requiere token)
curl -X POST http://localhost:8080/newspro/api/news/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_JWT" \
  -d '{"titulo":"Nueva noticia","contenido":"..."}'

# Obtener noticias de categoría
curl "http://localhost:8080/newspro/api/news/list?categoria_id=1"

# Con paginación
curl "http://localhost:8080/newspro/api/news/list?page=2&limit=10"
```

---

## 🆘 Problemas Comunes

### Error: "Cannot connect to database"

```bash
# Verificar MySQL corriendo
sudo /opt/lampp/xampp status

# Verificar credenciales en .env.local
cat /opt/lampp/htdocs/newspro/.env.local

# Verificar conectividad
mysql -u root -p -e "SELECT 1;"
```

### Error: "404 Not Found" en la API

```bash
# Verificar archivos existen
ls -la /opt/lampp/htdocs/newspro/api/index.php

# Verificar .htaccess
ls -la /opt/lampp/htdocs/newspro/.htaccess

# Reiniciar Apache
sudo /opt/lampp/apache2ctl restart
```

### Error: "Permission denied"

```bash
# Dar permisos correctos
sudo chown -R $USER:$USER /opt/lampp/htdocs/newspro
```

### Error: "Port 8080 already in use"

```bash
# Ver qué proceso ocupa el puerto
sudo lsof -i :8080

# Matar proceso (si es necesario)
sudo kill -9 PID
```

### PHP no ejecuta (ve el código en lugar del resultado)

```bash
# Verificar mod_php está habilitado
sudo /opt/lampp/bin/apachectl -M | grep php

# Si no está, reinicia Apache
sudo /opt/lampp/apache2ctl restart
```

---

## 💾 Editar Archivos

### Editar .env.local

```bash
# Con nano
nano /opt/lampp/htdocs/newspro/.env.local

# Con vim
vim /opt/lampp/htdocs/newspro/.env.local

# Con VS Code
code /opt/lampp/htdocs/newspro/.env.local
```

### Editar archivo PHP

```bash
# Ver contenido
cat /opt/lampp/htdocs/newspro/api/config/database.php

# Editar
nano /opt/lampp/htdocs/newspro/api/config/database.php
```

---

## 📈 Monitoreo

### Ver uso de CPU y memoria

```bash
# En tiempo real
top

# Filtrar Apache
top -p $(pgrep -f apache2 | tr '\n' ',')

# Salir: presiona 'q'
```

### Contar procesos Apache

```bash
ps aux | grep apache | wc -l
```

### Ver conexiones MySQL

```bash
mysql -u root -p -e "SHOW PROCESSLIST;"
```

---

## 🔑 Credenciales por Defecto

| Servicio | Usuario | Contraseña | Ubicación |
|----------|---------|-----------|-----------|
| MySQL | root | (vacía) | localhost:3306 |
| phpMyAdmin | root | (vacía) | localhost:8080/phpmyadmin |
| BD NewsPro | N/A | N/A | newspro |
| Primer admin | admin@newspro.com | (crear via registro) | localhost:8080/newspro/public/register.html |

---

## 🎯 Tareas Rápidas

### Crear base de datos desde cero

```bash
# 1. Eliminar BD antigua (si existe)
mysql -u root -p -e "DROP DATABASE IF EXISTS newspro;"

# 2. Crear nueva BD
mysql -u root -p -e "CREATE DATABASE newspro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 3. Importar schema
mysql -u root -p newspro < /opt/lampp/htdocs/newspro/database/schema.sql

# 4. Verificar
mysql -u root -p newspro -e "SHOW TABLES;"
```

### Reiniciar todo limpiamente

```bash
# 1. Detener XAMPP
sudo /opt/lampp/xampp stop

# 2. Esperar 2 segundos
sleep 2

# 3. Iniciar XAMPP
sudo /opt/lampp/xampp start

# 4. Verificar estado
sudo /opt/lampp/xampp status
```

### Copiar proyecto a nuevo servidor

```bash
# En la máquina origen:
cd /opt/lampp/htdocs
tar -czf newspro_backup.tar.gz newspro/

# En la máquina destino:
cd /opt/lampp/htdocs
tar -xzf newspro_backup.tar.gz
sudo chown -R nobody:nogroup newspro
```

---

## 📱 Acceder desde otra máquina

Si quieres acceder desde otra PC en la red:

1. **Obtén tu IP local**:
   ```bash
   hostname -I
   ```

2. **Abre URL**:
   ```
   http://TU_IP:8080/newspro/public/
   ```

3. **Ejemplo**:
   ```
   http://192.168.1.100:8080/newspro/public/
   ```

---

## 🛠️ Mantenimiento

### Limpiar logs

```bash
# Limpiar log de Apache
sudo truncate -s 0 /opt/lampp/logs/error_log

# Limpiar log de MySQL
sudo truncate -s 0 /opt/lampp/logs/mysql_error.log
```

### Actualizar permisos

```bash
sudo find /opt/lampp/htdocs/newspro -type d -exec chmod 755 {} \;
sudo find /opt/lampp/htdocs/newspro -type f -exec chmod 644 {} \;
```

### Verificar integridad de archivos

```bash
# Ver estructura del proyecto
tree /opt/lampp/htdocs/newspro/

# Si tree no está instalado:
find /opt/lampp/htdocs/newspro -type f -o -type d | sort
```

---

## 💡 Tips Útiles

- **Abre múltiples terminales** para ver logs en tiempo real mientras pruebas
- **Usa Firefox DevTools** (F12) para debuggear JavaScript
- **Guarda backups** regularmente: `mysqldump`
- **Lee los logs** antes de preguntar, muchas veces la respuesta está ahí
- **Restart Apache** después de cambiar `.htaccess` o `.env`
- **Limpia cache del navegador** si ves cosas antiguas (Ctrl+Shift+Supr)

---

## 📞 Necesitas más ayuda?

Revisa estos archivos:
- `MANUAL_INSTALACION_XAMPP.md` - Guía paso a paso completa
- `VERIFICACION_PASO_A_PASO.md` - Verifica cada componente
- `COMPONENTES_NECESARIOS.md` - Qué necesitas instalar

¡Estoy aquí para ayudarte! 🚀
