# NewsPro - Portal de Noticias Profesional

Un portal de noticias moderno y completo construido con **PHP Backend + React Frontend + MySQL**.

## Características

- **Autenticación segura** con JWT y Google OAuth
- **Sistema de noticias** completo con categorías y búsqueda
- **Comentarios con moderación** para engagement de usuarios
- **Panel de administración** con estadísticas y gráficos
- **Sistema de publicidad** con múltiples formatos
- **Diseño responsive** y moderno
- **API REST** documentada y segura
- **Base de datos** escalable con relaciones bien definidas

## Stack Tecnológico

### Backend
- **PHP 7.4+** - Lenguaje de servidor
- **MySQL 5.7+** - Base de datos relacional
- **PDO** - Acceso seguro a base de datos
- **JWT** - Autenticación stateless
- **bcrypt** - Hashing de contraseñas

### Frontend
- **React 18+** - Librería de UI
- **Context API** - Gestión de estado global
- **Fetch API** - Comunicación con backend
- **Tailwind CSS** - Estilos (via Next.js defaults)
- **Lucide Icons** - Iconografía

### Herramientas
- **Node.js** - Runtime de JavaScript
- **npm** - Gestor de paquetes
- **Apache** - Servidor web con mod_rewrite

---

## Inicio Rápido

### Requisitos Previos
```bash
- PHP 7.4+
- MySQL 5.7+
- Node.js 14+
- Apache con mod_rewrite
```

### Instalación

1. **Clonar proyecto**
```bash
git clone https://github.com/usuario/newspro.git
cd newspro
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus valores
```

4. **Crear base de datos**
```bash
mysql -u root -p < database/schema.sql
```

5. **Iniciar servidor de desarrollo**
```bash
# Terminal 1: Backend PHP (Apache)
# Asegurarse que Apache corre en http://localhost

# Terminal 2: Frontend React
npm start
```

Abrir `http://localhost:3000` en el navegador.

---

## Documentación

- **[SETUP.md](./SETUP.md)** - Guía completa de configuración
- **[RAZONAMIENTO_ARQUITECTURA.md](./RAZONAMIENTO_ARQUITECTURA.md)** - Decisiones arquitectónicas
- **[cloud.md](./cloud.md)** - Despliegue en producción

---

## Estructura del Proyecto

```
newspro/
├── api/                        # Backend PHP
│   ├── config/                # Configuración
│   ├── controllers/           # Lógica de negocio
│   ├── middleware/            # Autenticación
│   ├── utils/                 # Utilidades
│   └── index.php              # Router
├── src/                        # Frontend React
│   ├── api/                   # Cliente HTTP
│   ├── context/               # Estado global
│   ├── components/            # Componentes React
│   ├── App.tsx                # App principal
│   └── index.tsx              # Punto de entrada
├── database/
│   └── schema.sql             # Schema MySQL
├── .htaccess                  # Configuración Apache
├── .env.example               # Variables de entorno
└── package.json               # Dependencias
```

---

## API Endpoints

### Autenticación
```
POST   /api/auth/register          # Registro
POST   /api/auth/login             # Login
POST   /api/auth/google-login      # Google OAuth
GET    /api/auth/profile           # Perfil usuario
POST   /api/auth/logout            # Logout
```

### Noticias
```
GET    /api/news                   # Listar (paginado)
GET    /api/news/:id               # Detalle
POST   /api/news                   # Crear (Periodista+)
PUT    /api/news/:id               # Editar (Periodista+)
DELETE /api/news/:id               # Eliminar (Periodista+)
GET    /api/news/category/:slug    # Por categoría
GET    /api/news/latest            # Últimas
```

### Comentarios
```
GET    /api/comments/:newsId       # Listar aprobados
POST   /api/comments               # Crear
PUT    /api/comments/:id           # Editar
DELETE /api/comments/:id           # Eliminar
```

### Categorías
```
GET    /api/categories             # Listar
GET    /api/categories/:id         # Detalle
POST   /api/categories             # Crear (SuperAdmin)
PUT    /api/categories/:id         # Editar (SuperAdmin)
DELETE /api/categories/:id         # Eliminar (SuperAdmin)
```

### Administración
```
GET    /api/admin/stats            # Estadísticas
GET    /api/admin/users            # Usuarios
POST   /api/admin/export-users     # Exportar CSV
GET    /api/admin/pending-moderation  # Comentarios pendientes
PUT    /api/admin/approve-comment/:id
DELETE /api/admin/reject-comment/:id
```

---

## Roles de Usuario

| Rol | Permisos |
|-----|----------|
| **Lector** | Ver noticias, comentar (con moderación) |
| **Periodista** | Todo Lector + crear/editar/eliminar noticias propias |
| **SuperAdmin** | Acceso total a admin panel, moderación, estadísticas |

---

## Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ JWT con expiración configurable
- ✅ Prepared statements contra SQL injection
- ✅ Validación y sanitización de inputs
- ✅ CORS configurado
- ✅ Rate limiting en login
- ✅ HTTPS en producción

---

## Despliegue

### En cPanel

1. Subir archivos a `public_html`
2. Crear base de datos en phpMyAdmin
3. Importar schema.sql
4. Configurar .env
5. Ejecutar `npm run build`
6. Habilitar SSL/HTTPS

Ver [cloud.md](./cloud.md) para instrucciones detalladas.

---

## Desarrollo

### Crear nueva noticia (como Periodista)

```typescript
const response = await ApiClient.createNews({
  titulo: "Título de noticia",
  contenido_html: "<p>Contenido...</p>",
  resumen: "Resumen corto",
  categoria_id: 1,
  imagen_url: "https://...",
  estado: "publicado"
});
```

### Moderar comentarios (como SuperAdmin)

```typescript
// Aprobar
await ApiClient.approveComment(commentId);

// Rechazar
await ApiClient.rejectComment(commentId);
```

---

## Próximas Mejoras

- [ ] Refresh tokens para mejor UX
- [ ] Editor WYSIWYG para noticias
- [ ] Notificaciones en tiempo real
- [ ] Analytics integrado
- [ ] Sistema de tags
- [ ] Newsletter subscription
- [ ] Dark mode
- [ ] Infinite scroll

---

## Contribuir

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

---

## Licencia

Este proyecto está bajo licencia MIT. Ver [LICENSE](./LICENSE) para más detalles.

---

## Soporte

Para preguntas o problemas:
- Abrir un Issue
- Contactar a soporte@newspro.com
- Ver documentación en [docs/](./docs/)

---

## Créditos

Desarrollado como solución completa de portal de noticias.

**Última actualización:** 2024-03-24
