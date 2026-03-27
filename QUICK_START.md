# NewsPro - Guía Rápida de Inicio

## Resumen Ejecutivo

Has creado un **portal de noticias profesional** completo, listo para desarrollo e implementación. El sistema está dividido en:

- **Backend PHP**: API REST con 11 controllers
- **Frontend React**: 15+ componentes reutilizables
- **Base de Datos MySQL**: 5 tablas con relaciones
- **Autenticación**: JWT + Google OAuth
- **Administración**: Panel completo con moderación

---

## Ubicación de Archivos Clave

### Backend API
| Archivo | Propósito |
|---------|-----------|
| `/api/index.php` | Router principal de 30+ endpoints |
| `/api/controllers/AuthController.php` | Registro, login, OAuth |
| `/api/controllers/NewsController.php` | CRUD de noticias |
| `/api/middleware/auth.php` | JWT y validación |
| `/api/config/database.php` | Conexión PDO centralizada |

### Frontend React
| Archivo | Propósito |
|---------|-----------|
| `/src/App.tsx` | Aplicación principal |
| `/src/context/AuthContext.tsx` | Estado global de usuario |
| `/src/api/client.ts` | Cliente HTTP centralizado |
| `/src/components/Auth/LoginForm.tsx` | Formulario de login |
| `/src/components/News/NewsList.tsx` | Listado paginado |

### Base de Datos
| Tabla | Registros | Propósito |
|-------|-----------|-----------|
| `usuarios` | ID, email, rol, hash | Cuentas de usuarios |
| `noticias` | ID, contenido, autor | Artículos publicados |
| `comentarios` | ID, noticia_id, estado | Feedback de lectores |
| `categorias` | ID, slug, nombre | Clasificación de noticias |
| `publicidad` | ID, imagen, clicks | Sistema de anuncios |

---

## Primeros Pasos

### 1. Configuración Inicial (5 minutos)
```bash
# Clonar proyecto
git clone <repo-url>
cd newspro

# Variables de entorno
cp .env.example .env
# Editar .env con credenciales MySQL

# Dependencias
npm install
```

### 2. Base de Datos (5 minutos)
```bash
# Crear BD
mysql -u root -p < database/schema.sql

# Verificar
mysql -u root -p newspro_db -e "SHOW TABLES;"
```

### 3. Desarrollo Local (2 minutos)
```bash
# Terminal 1: React dev server
npm start
# Abre http://localhost:3000

# Terminal 2: PHP (Apache debe estar corriendo)
# El API debe ser accesible en http://localhost/api
```

---

## Funcionalidades por Rol

### Lector (Usuario normal)
- ✅ Ver todas las noticias
- ✅ Comentar (requiere moderación)
- ✅ Hacer login/registro
- ✅ Ver perfil

### Periodista
- ✅ Todo lo de Lector +
- ✅ Crear noticias
- ✅ Editar noticias propias
- ✅ Eliminar noticias propias

### SuperAdmin
- ✅ Todo lo de Periodista +
- ✅ Panel de administración completo
- ✅ Moderar comentarios
- ✅ Gestionar usuarios
- ✅ Ver estadísticas
- ✅ Exportar datos

---

## Flujos Principales

### Flujo de Lectura
```
Home → Ver Noticias → Hacer Click → Detalle + Comentarios → Escribir Comentario
```

### Flujo de Creación (Periodista)
```
Login → Nueva Noticia → Título + Contenido → Categoría → Publicar → Noticia Visible
```

### Flujo de Moderación (Admin)
```
Login Admin → Panel → Comentarios Pendientes → Aprobar/Rechazar → Lista Actualizada
```

---

## Acceso a API Endpoints

### Autenticación
```bash
# Registro
curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan",
    "email": "juan@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "password123"
  }'
# Retorna: {"token": "eyJ..."}
```

### Noticias (sin autenticación)
```bash
# Listar (paginado)
curl http://localhost/api/news?page=1&pageSize=10

# Detalle
curl http://localhost/api/news/1

# Por categoría
curl http://localhost/api/news/category/politica

# Últimas
curl http://localhost/api/news/latest?limit=5
```

### Crear Noticia (requiere token)
```bash
curl -X POST http://localhost/api/news \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJ..." \
  -d '{
    "titulo": "Mi noticia",
    "contenido_html": "<p>Contenido...</p>",
    "categoria_id": 1,
    "estado": "publicado"
  }'
```

---

## Componentes React Principales

### Importar y usar componentes
```typescript
import LoginForm from './components/Auth/LoginForm';
import NewsList from './components/News/NewsList';
import NewsDetail from './components/News/NewsDetail';
import AdminStats from './components/Admin/AdminStats';

// Dentro de un componente
<NewsList onSelectNews={(id) => handleSelect(id)} />
```

### AuthContext para acceder al usuario
```typescript
import { useAuth } from './context/AuthContext';

function MiComponente() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <>
      {isAuthenticated ? (
        <p>Hola {user?.nombre}</p>
      ) : (
        <p>Por favor, inicia sesión</p>
      )}
    </>
  );
}
```

### Cliente HTTP para llamadas API
```typescript
import ApiClient from './api/client';

// Obtener noticias
const response = await ApiClient.getNews(1, 10);

// Crear comentario
await ApiClient.createComment({
  noticia_id: 1,
  texto: "Gran artículo"
});
```

---

## Desarrollo de Nueva Funcionalidad

### Agregar endpoint en PHP

**Paso 1**: Crear controlador
```php
// api/controllers/MyController.php
class MyController {
  public function myAction($id) {
    // Lógica...
    Response::success($data, "Éxito");
  }
}
```

**Paso 2**: Agregar ruta en router
```php
// api/index.php
elseif ($segments[0] === 'myfeature') {
  $controller = new MyController();
  if ($method === 'GET') {
    $controller->myAction($id);
  }
}
```

### Agregar componente en React

**Paso 1**: Crear componente
```tsx
// src/components/MyFeature/MyComponent.tsx
export const MyComponent = () => {
  return <div>Mi componente</div>;
};
```

**Paso 2**: Importar en App.tsx
```tsx
import MyComponent from './components/MyFeature/MyComponent';

// En renderPage():
case 'my-feature':
  return <MyComponent />;
```

---

## Seguridad - Cambios Importantes

Antes de ir a producción:

1. **Cambiar JWT_SECRET**
   ```bash
   # Generar nuevo valor seguro
   openssl rand -base64 32
   # Actualizar en .env
   ```

2. **Cambiar contraseña admin**
   ```bash
   php -r "echo password_hash('nueva_contraseña', PASSWORD_BCRYPT);"
   # Actualizar en database/schema.sql
   ```

3. **Habilitar HTTPS**
   ```apache
   # En .htaccess
   RewriteCond %{HTTPS} off
   RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```

4. **Cambiar APP_DEBUG a false**
   ```bash
   APP_DEBUG=false
   ```

---

## Archivos de Documentación

| Archivo | Contenido |
|---------|-----------|
| `README.md` | Visión general del proyecto |
| `SETUP.md` | Guía de configuración completa |
| `QUICK_START.md` | Este archivo (referencia rápida) |
| `RAZONAMIENTO_ARQUITECTURA.md` | Decisiones técnicas |
| `cloud.md` | Despliegue en producción |

---

## Troubleshooting Común

### Error: "No database connection"
- Verificar credenciales en `.env`
- Verificar MySQL está corriendo
- Verificar usuario tiene permisos

### Error: "Token inválido"
- Verificar token no expiró (JWT_EXPIRATION)
- Verificar token se envía correctamente en header

### Error 404 en rutas React
- Verificar `.htaccess` está en `public_html`
- Verificar mod_rewrite está habilitado
- Ejecutar `npm run build` después de cambios

### React no encuentra API
- Verificar REACT_APP_API_URL en `.env.local`
- Verificar CORS en `api/index.php`
- Verificar PHP está corriendo

---

## Próximos Pasos Sugeridos

1. **Completar CRUD de noticias** (crear/editar/eliminar UI)
2. **Mejorar UI** con diseño más atractivo
3. **Agregar búsqueda** en noticias
4. **Implementar notificaciones** por email
5. **Agregar analytics** de visitantes
6. **Sistema de tags** para noticias
7. **Dark mode** para mejor UX
8. **Mobile app** con React Native

---

## Contacto & Soporte

- Ver `SETUP.md` para configuración detallada
- Ver `cloud.md` para deploy en producción
- Ver `RAZONAMIENTO_ARQUITECTURA.md` para decisiones técnicas

---

**Proyecto listo para desarrollo. ¡Adelante!**

Última actualización: 2024-03-24
