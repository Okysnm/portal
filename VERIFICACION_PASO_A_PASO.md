# Guía de Verificación Paso a Paso - NewsPro

## 🚀 Uso

Este documento te ayuda a verificar que cada paso de la instalación funcionó correctamente.

Sigue **en orden** y ejecuta cada comando en tu terminal.

---

## 1️⃣ Verificar XAMPP

### 1.1 ¿Está XAMPP instalado?

```bash
ls -la /opt/lampp
```

**Deberías ver** una carpeta con contenido similar a:
```
apache/
bin/
ctlscript.sh
etc/
...
```

**Si NO lo ves**, XAMPP no está instalado en `/opt/lampp`. Pregúntame dónde lo instalaste.

### 1.2 ¿Está XAMPP corriendo?

```bash
sudo /opt/lampp/xampp status
```

**Deberías ver**:
```
Checking XAMPP components...
Apache    is running.
MySQL     is running.
ProFTPD   is running.
```

**Si NO está corriendo**, inicia XAMPP:
```bash
sudo /opt/lampp/xampp start
```

---

## 2️⃣ Verificar Apache

### 2.1 ¿Apache responde en puerto 8080?

```bash
curl http://localhost:8080/
```

**Deberías ver** HTML con el dashboard de XAMPP.

**Si ves error**:
```
curl: (7) Failed to connect to localhost port 8080: Connection refused
```

Reinicia Apache:
```bash
sudo /opt/lampp/xampp stop
sudo /opt/lampp/xampp start
```

### 2.2 ¿Puedes acceder a XAMPP?

Abre navegador: **http://localhost:8080/**

Deberías ver la página de bienvenida de XAMPP.

---

## 3️⃣ Verificar MySQL

### 3.1 ¿MySQL está corriendo?

```bash
sudo /opt/lampp/xampp status
```

Verifica que veas:
```
MySQL     is running.
```

### 3.2 ¿Puedes conectar a MySQL?

```bash
mysql -u root -p
```

Presiona **Enter** cuando pida contraseña (es vacía).

Deberías ver el prompt:
```
mysql>
```

Escribe:
```sql
SHOW DATABASES;
```

Deberías ver algo como:
```
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
+--------------------+
```

Escribe `exit` para salir.

---

## 4️⃣ Verificar Carpeta del Proyecto

### 4.1 ¿Existe la carpeta?

```bash
ls -la /opt/lampp/htdocs/newspro
```

Deberías ver carpetas como:
```
api/
public/
database/
.htaccess
.env.local
```

**Si NO existe**, copia los archivos ahora (ver manual de instalación).

### 4.2 ¿Los archivos están completos?

```bash
# Verificar carpeta api
ls -la /opt/lampp/htdocs/newspro/api/
# Deberías ver: config/, controllers/, middleware/, utils/, index.php

# Verificar carpeta public
ls -la /opt/lampp/htdocs/newspro/public/
# Deberías ver: .html files, .js files, styles.css

# Verificar database
ls -la /opt/lampp/htdocs/newspro/database/
# Deberías ver: schema.sql
```

---

## 5️⃣ Verificar Base de Datos

### 5.1 ¿Existe la BD newspro?

```bash
mysql -u root -p -e "SHOW DATABASES;" | grep newspro
```

Presiona **Enter** cuando pida contraseña.

**Deberías ver**:
```
newspro
```

**Si NO lo ves**, necesitas crear la BD:
```bash
mysql -u root -p -e "CREATE DATABASE newspro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 5.2 ¿Las tablas están creadas?

```bash
mysql -u root -p newspro -e "SHOW TABLES;"
```

Presiona **Enter** cuando pida contraseña.

**Deberías ver**:
```
+-----------+
| Tables_in_newspro |
+-----------+
| usuarios        |
| noticias        |
| comentarios     |
| categorias      |
| publicidad      |
+-----------+
```

**Si NO existen todas**, importa el schema (ver manual).

### 5.3 ¿Las tablas tienen estructura?

```bash
mysql -u root -p newspro -e "DESCRIBE usuarios;"
```

Deberías ver columnas como: `id`, `nombre`, `email`, `password`, `rol`, etc.

---

## 6️⃣ Verificar .env.local

### 6.1 ¿Existe el archivo .env.local?

```bash
cat /opt/lampp/htdocs/newspro/.env.local
```

**Deberías ver**:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=newspro
API_PORT=8080
API_URL=http://localhost:8080/newspro/api
JWT_SECRET=...
```

**Si NO existe**, créalo:
```bash
cp /opt/lampp/htdocs/newspro/.env.example /opt/lampp/htdocs/newspro/.env.local
```

### 6.2 ¿Las variables son correctas?

```bash
grep "DB_" /opt/lampp/htdocs/newspro/.env.local
```

Deberías ver:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=newspro
```

---

## 7️⃣ Verificar phpMyAdmin

### 7.1 ¿phpMyAdmin funciona?

Abre navegador: **http://localhost:8080/phpmyadmin**

Deberías ver la página de login.

### 7.2 ¿Puedo conectar?

- Usuario: `root`
- Contraseña: (dejar en blanco)
- Presionar "Log in"

Deberías ver el dashboard de phpMyAdmin.

---

## 8️⃣ Verificar Frontend

### 8.1 ¿La página principal carga?

Abre navegador: **http://localhost:8080/newspro/public/**

**Deberías ver**:
- Logo/título de NewsPro
- Grid de noticias (vacío está ok)
- Botones Login/Register

**Si ves error 404**, verifica:
```bash
ls -la /opt/lampp/htdocs/newspro/public/index.html
```

Debe existir.

### 8.2 ¿El CSS se carga?

En la página, abre **Inspector** (F12) → pestaña **Network**.

Recarga la página.

Deberías ver `styles.css` con status **200** (verde).

**Si ves 404**, verifica:
```bash
ls -la /opt/lampp/htdocs/newspro/public/styles.css
```

### 8.3 ¿Los scripts JavaScript cargan?

En el Inspector → Network, verifica que estos tengan status **200**:
- `app.js`
- `auth.js`
- `news.js`

---

## 9️⃣ Verificar API

### 9.1 ¿La API responde?

```bash
curl http://localhost:8080/newspro/api/news/list
```

**Deberías ver** JSON como:
```json
{
  "success": true,
  "data": [],
  "message": "Noticias obtenidas correctamente"
}
```

**Si ves error**, verifica:
```bash
ls -la /opt/lampp/htdocs/newspro/api/index.php
```

Debe existir.

### 9.2 ¿Puedo registrar usuario?

Abre: **http://localhost:8080/newspro/public/login.html**

Haz clic en "¿No tienes cuenta? Regístrate"

Registra un usuario:
- Email: `test@example.com`
- Contraseña: `Test123!`

**Si funciona**, deberías ver mensaje de éxito.

Verifica en MySQL:
```bash
mysql -u root -p newspro -e "SELECT * FROM usuarios;"
```

Deberías ver tu usuario nuevo.

### 9.3 ¿Puedo iniciar sesión?

Vuelve a **http://localhost:8080/newspro/public/login.html**

Inicia sesión con el usuario que creaste.

Deberías ver la página principal con tu nombre.

---

## 🔟 Verificar Permisos

### 10.1 ¿Los permisos son correctos?

```bash
ls -la /opt/lampp/htdocs/newspro/
```

Deberías ver:
```
drwxr-xr-x  ...  api
drwxr-xr-x  ...  public
drwxr-xr-x  ...  database
-rw-r--r--  ...  .htaccess
-rw-r--r--  ...  .env.local
```

**Si ves `drwx------`**, cambia permisos:
```bash
sudo chmod -R 755 /opt/lampp/htdocs/newspro
sudo chown -R nobody:nogroup /opt/lampp/htdocs/newspro
```

---

## 📋 Checklist Final

- [ ] XAMPP corriendo (`sudo /opt/lampp/xampp status`)
- [ ] Apache respondiendo (`curl http://localhost:8080/`)
- [ ] MySQL corriendo y conectable
- [ ] Carpeta `/opt/lampp/htdocs/newspro/` existe
- [ ] Base de datos `newspro` existe
- [ ] Todas las 5 tablas existen
- [ ] `.env.local` configurado
- [ ] phpMyAdmin accesible
- [ ] Frontend carga (`http://localhost:8080/newspro/public/`)
- [ ] CSS y JS cargan correctamente
- [ ] API responde (`http://localhost:8080/newspro/api/news/list`)
- [ ] Puedo registrar usuario
- [ ] Puedo iniciar sesión

---

## ✅ Si TODO está OK

Felicitaciones! Tu NewsPro está completamente instalado y funcionando.

Ahora puedes:
1. **Crear noticias** desde el panel admin
2. **Invitar periodistas**
3. **Configurar publicidad**
4. **Usar el sistema al máximo**

---

## ❌ Si ALGO NO funciona

**Cuéntame**:
1. ¿En qué paso fallaste?
2. ¿Qué error específico ves?
3. ¿Cuál fue el último comando ejecutado?

Te ayudaré a solucionarlo! 🚀
