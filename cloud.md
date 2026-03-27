# ☁️ Guía de Despliegue en Cloud - NewsPro Portal

## Opciones de Despliegue Recomendadas

### Opción 1: Hosting Tradicional (Recomendado para PHP)
**Proveedores**: Bluehost, SiteGround, HostGator, Namecheap

#### Ventajas
- FTP/cPanel acceso simple
- MySQL incluido
- PHP 8 disponible
- Costo bajo

#### Pasos de Despliegue
1. Comprar hosting con PHP 8 y MySQL
2. Crear base de datos y usuario
3. Ejecutar script SQL inicial (`database.sql`)
4. Buildear React: `npm run build`
5. Subir por FTP:
   - Carpeta `/build` → `/public_html/app/`
   - Carpeta `/api` → `/public_html/api/`
6. Configurar archivos `.env` con credenciales MySQL

---

### Opción 2: AWS (Escalable)
**Servicios necesarios**:
- EC2 (servidor Linux con Apache + PHP 8)
- RDS (MySQL gestionado)
- S3 (almacenamiento de imágenes)
- CloudFront (CDN para assets)

#### Pasos
1. Lanzar instancia EC2 con AMI de Amazon Linux + Apache + PHP 8
2. Crear base de datos RDS MySQL
3. Configurar grupos de seguridad (puerto 80, 443, 3306)
4. SSH al servidor e instalar dependencias
5. Clonar repositorio o subir archivos
6. Buildear React
7. Configurar Apache VirtualHost
8. Configurar SSL con Let's Encrypt (certbot)

---

### Opción 3: DigitalOcean App Platform (Intermedio)
**Características**:
- Despliegue automático desde GitHub
- MySQL incluido
- SSL automático
- Escalable fácilmente

#### Pasos
1. Crear cuenta DigitalOcean
2. Conectar repositorio GitHub
3. Crear App con componentes:
   - Web Service (Node para servir React build + PHP)
   - MySQL Database
4. Configurar variables de entorno
5. Deploy automático en cada push

---

### Opción 4: Vercel + Backend Separado
**Frontend**: Vercel (React build estático)
**Backend**: Heroku, Railway, o render.com

#### Pasos
1. Buildear y deployer React en Vercel
2. Deployar API PHP en plataforma serverless
3. Configurar CORS entre frontend y backend
4. Base de datos MySQL en servicio como PlanetScale o Clever Cloud

---

## Variables de Entorno Necesarias

```env
# Base de Datos
DB_HOST=localhost
DB_USER=newspro_user
DB_PASSWORD=contraseña_segura
DB_NAME=newspro_db

# Google OAuth
GOOGLE_CLIENT_ID=tu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu_secret

# JWT/Sesiones
SESSION_SECRET=clave_aleatoria_fuerte

# URLs
APP_URL=https://tudominio.com
API_URL=https://api.tudominio.com

# Archivos
UPLOADS_DIR=/var/www/uploads
MAX_UPLOAD_SIZE=10485760

# Email (para notificaciones)
SMTP_HOST=smtp.tuproveedor.com
SMTP_USER=tu_email@tudominio.com
SMTP_PASSWORD=contraseña_email
```

---

## Configuración de Base de Datos en Producción

### Conexión MySQL Segura
```php
// api/config/database.php
try {
    $pdo = new PDO(
        "mysql:host=" . $_ENV['DB_HOST'] . ";dbname=" . $_ENV['DB_NAME'],
        $_ENV['DB_USER'],
        $_ENV['DB_PASSWORD'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
        ]
    );
} catch(PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}
```

### Recomendaciones
- Usar conexión SSL entre aplicación y base de datos
- Crear usuario MySQL con permisos mínimos necesarios
- Backups automáticos diarios
- Monitoreo de performance

---

## Configuración de SSL/HTTPS

### Opción 1: Let's Encrypt (Gratis)
```bash
sudo certbot certonly --apache -d tudominio.com -d www.tudominio.com
sudo certbot renew --dry-run  # Validar renovación automática
```

### Opción 2: Certificado comprado
- Generar CSR desde cPanel
- Comprar certificado SSL
- Instalar en cPanel

### Configuración Apache
```apache
<VirtualHost *:443>
    ServerName tudominio.com
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/tudominio.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/tudominio.com/privkey.pem
    
    DocumentRoot /var/www/public_html
    
    # Redirigir HTTP a HTTPS
    <IfModule mod_rewrite.c>
        RewriteEngine On
        RewriteCond %{HTTPS} off
        RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
    </IfModule>
</VirtualHost>
```

---

## Optimización en Producción

### Caché
```php
// API con headers de caché
header("Cache-Control: public, max-age=3600"); // 1 hora
header("Expires: " . date("r", time() + 3600));
```

### Compresión
```apache
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript
</IfModule>
```

### CDN para Assets
- Usar CloudFront, Cloudflare o Bunny CDN
- Servir imágenes optimizadas
- Minificar CSS/JS

---

## Monitoreo y Mantenimiento

### Logs
```bash
# Apache
tail -f /var/log/apache2/access.log
tail -f /var/log/apache2/error.log

# PHP-FPM (si aplica)
tail -f /var/log/php-fpm/error.log
```

### Alertas Recomendadas
- Error rate > 1%
- Response time > 2s
- Disco lleno > 80%
- Memoria > 90%
- Fallos de base de datos

### Herramientas de Monitoreo
- **Uptime Robot**: Monitoreo de disponibilidad
- **New Relic**: APM y performance
- **Cloudflare**: DDoS protection y analítica
- **DataDog**: Logs y monitoreo integral

---

## Checklist de Despliegue

- [ ] Base de datos creada y script SQL ejecutado
- [ ] Variables de entorno configuradas
- [ ] React build generado y optimizado
- [ ] SSL/HTTPS configurado
- [ ] Archivos `.env` protegidos (no en git)
- [ ] Permisos de archivos configurados correctamente
- [ ] Backups automáticos habilitados
- [ ] Monitoreo de errores en lugar
- [ ] Google OAuth configurado
- [ ] Límites de rate limiting configurados
- [ ] CORS configurado correctamente
- [ ] Logs de acceso habilitados
- [ ] Cache de CDN configurado

---

## Rollback y Recuperación

```bash
# Backup antes de deployar
mysqldump -u usuario -p basedatos > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurar de backup
mysql -u usuario -p basedatos < backup.sql

# Git para revertar cambios
git revert HEAD
git push origin main
```

---

**Última actualización**: 2026
**Versión**: 1.0
