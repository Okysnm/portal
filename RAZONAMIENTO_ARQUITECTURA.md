# 📋 Razonamiento de Arquitectura - Portal de Noticias NewsPro

## Propósito General
Crear un portal de noticias profesional, responsivo y seguro que permita gestionar contenido noticioso con tres niveles de acceso y funcionalidades de marketing integradas.

## 🏗️ Decisiones Arquitectónicas Principales

### 1. **Stack Tecnológico**
- **Backend**: PHP 8 puro con PDO (sin frameworks)
  - **Razonamiento**: Máxima compatibilidad con hosting convencional Apache/cPanel
  - **Ventaja**: Desplegable por FTP sin dependencias complejas
  
- **Frontend**: React con build process
  - **Razonamiento**: Interfaz moderna, reactiva y responsiva
  - **Entrega**: Carpeta `/build` de producción que se sirve desde Apache
  
- **Base de Datos**: MySQL
  - **Razonamiento**: Estándar empresarial, ampliamente soportado

### 2. **Modelo de Seguridad - 3 Roles**
```
SuperAdmin
  ├─ Gestión total de usuarios
  ├─ Moderación de contenido
  ├─ Gestión de publicidad
  └─ Exportación de datos para marketing

Periodista
  ├─ Crear/editar noticias
  ├─ Opcionalmente publicar directo (según permisos)
  └─ Ver estadísticas propias

Lector (Usuario Registrado)
  ├─ Comentar en noticias
  ├─ Hacer login social (Google)
  └─ Acceso a perfil personal
```

### 3. **Flujo de Autenticación**
- **Login Social (Google OAuth 2.0)**
  - Al primer login: solicitar teléfono (captura de datos para marketing)
  - Guardar `google_id` para asociar cuentas futuras
  
- **Login Tradicional**
  - Email + contraseña con hash bcrypt
  - Protección contra fuerza bruta

### 4. **Captura de Datos - Estrategia Marketing**
```
Objetivo: Recopilar emails y teléfonos de usuarios para campañas

Métodos:
1. Registro obligatorio para comentar (nombre, email, teléfono)
2. Login social con captura de teléfono en primer acceso
3. Panel Admin con exportación CSV/Excel de usuarios
```

## 📊 Estructura de Base de Datos

### Tabla: `usuarios`
- Campos principales: ID, nombre, email, teléfono, password_hash, google_id, rol
- **Propósito**: Gestionar usuarios y sus permisos
- **Índices**: email (UNIQUE), google_id (UNIQUE)

### Tabla: `noticias`
- Campos: ID, título, contenido_html, autor_id, categoría_id, visitas, estado
- **Propósito**: Almacenar contenido noticioso
- **Estados**: Publicado, Pendiente de aprobación
- **Índice**: (categoria_id, estado) para búsquedas rápidas

### Tabla: `comentarios`
- Campos: ID, noticia_id, usuario_id, texto, estado
- **Propósito**: Gestionar comentarios con moderación
- **Estados**: Pendiente, Aprobado, Rechazado

### Tabla: `publicidad`
- Campos: ID, cliente, imagen_url, link, posición, clics
- **Propósito**: Gestionar banners, carrusel y pop-ups
- **Posiciones**: Header, Sidebar, Modal aleatorio, Carrusel

## 🔄 Flujos Principales

### Flujo 1: Lector Lee Noticias
```
GET Home
  ├─ Ticker "Último momento" (últimas 5 noticias)
  ├─ Banners publicitarios (header/sidebar)
  ├─ Categorías (dinámicas desde Admin)
  └─ Buscador por título/contenido

GET /noticia/:id
  ├─ Incrementar contador de visitas
  ├─ Mostrar contenido + multimedia (YouTube Live)
  ├─ Botones: Me gusta (conteo por IP/usuario)
  ├─ Botón Compartir (genera Open Graph)
  └─ Sección de comentarios (moderados)
```

### Flujo 2: Periodista Publica Noticia
```
POST /api/noticias
  ├─ Validar autor (debe ser Periodista)
  ├─ Guardar en DB con estado = Pendiente/Publicado (según permisos)
  ├─ Si requiere aprobación → notificar a SuperAdmin
  └─ Responder con ID de noticia creada
```

### Flujo 3: SuperAdmin Gestiona Sistema
```
GET /admin/dashboard
  ├─ Estadísticas con Chart.js
  │  ├─ Torta: noticias por categoría
  │  └─ Barras: notas por periodista vs visitas
  ├─ Panel de moderación (comentarios/noticias pendientes)
  ├─ Gestión de publicidad (CRUD)
  └─ Exportar usuarios (CSV/Excel con emails y teléfonos)
```

## 🛡️ Medidas de Seguridad

1. **SQL Injection**: Usar PDO con prepared statements
2. **XSS**: Sanitizar inputs con `htmlspecialchars()` o similar
3. **Fuerza Bruta**: Limitar intentos de login fallidos
4. **CSRF**: Tokens en formularios
5. **Contraseñas**: Hash bcrypt, nunca almacenar en texto plano
6. **OAuth**: Usar Google OAuth 2.0 oficial

## 📱 Experiencia de Usuario

### Responsive Design
- Mobile-first approach
- Menú hamburguesa en mobile
- Botones accesibles
- Imágenes optimizadas

### Funcionalidades Frontend React
- SPA (Single Page Application)
- Router para navegar entre secciones
- Estados globales (Context API o Redux si es necesario)
- Consumir API REST desde PHP

## 🚀 Estrategia de Despliegue

```
Fase 1: Desarrollo local
  ├─ PHP local (XAMPP/WAMP)
  ├─ React en npm dev
  └─ MySQL local

Fase 2: Build Production
  ├─ npm run build → carpeta /build
  ├─ Archivos estáticos compilados listos

Fase 3: FTP/cPanel
  ├─ Subir carpeta /build al servidor
  ├─ Subir carpeta /api (PHP) al servidor
  ├─ Configurar base de datos MySQL en hosting
  └─ Ejecutar script SQL inicial
```

## 📈 Casos de Uso Importantes

### Exportación para Marketing
- SuperAdmin descarga CSV con: nombre, email, teléfono
- Datos validados y completos
- Botón de exportación en panel

### Pop-ups Aleatorios
- Sistema de publicidad modal para visitantes
- Mostrar aleatoriamente según posición configurada
- Contar clics para ROI

### Multimedia
- Galerías de imágenes por noticia
- YouTube Live embebido oficial
- Optimización de carga

## 🔧 Consideraciones de Mantenimiento

1. **Versionado de API**: `/api/v1/...`
2. **Logs**: Registrar errores y accesos
3. **Backups**: Automatizar backups de MySQL
4. **Caché**: Considerar caché de noticias populares
5. **Monitoreo**: Alertas para errores críticos

---

**Nota**: Esta arquitectura prioriza facilidad de despliegue en hosting convencional, seguridad y experiencia de usuario. Toda decisión técnica se alinea con el objetivo de ser un portal profesional y escalable.
