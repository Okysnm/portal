-- ========================================
-- NewsPro Portal - Database Schema
-- ========================================

-- Tabla: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  password_hash VARCHAR(255),
  google_id VARCHAR(255) UNIQUE,
  rol ENUM('Lector', 'Periodista', 'SuperAdmin') DEFAULT 'Lector',
  avatar_url VARCHAR(255),
  estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_google_id (google_id),
  INDEX idx_rol (rol),
  INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: categorias
CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) UNIQUE,
  descripcion TEXT,
  orden INT DEFAULT 0,
  estado ENUM('activo', 'inactivo') DEFAULT 'activo',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: noticias
CREATE TABLE IF NOT EXISTS noticias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE,
  contenido_html LONGTEXT NOT NULL,
  resumen VARCHAR(500),
  autor_id INT NOT NULL,
  categoria_id INT NOT NULL,
  imagen_url VARCHAR(255),
  video_url VARCHAR(255),
  visitas INT DEFAULT 0,
  likes INT DEFAULT 0,
  estado ENUM('borrador', 'publicado', 'archivado') DEFAULT 'borrador',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_publicacion TIMESTAMP NULL,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_autor (autor_id),
  INDEX idx_categoria (categoria_id),
  INDEX idx_slug (slug),
  INDEX idx_estado (estado),
  INDEX idx_fecha_publicacion (fecha_publicacion),
  FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: comentarios
CREATE TABLE IF NOT EXISTS comentarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  noticia_id INT NOT NULL,
  usuario_id INT NOT NULL,
  texto TEXT NOT NULL,
  estado ENUM('pendiente', 'aprobado', 'rechazado') DEFAULT 'pendiente',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_noticia (noticia_id),
  INDEX idx_usuario (usuario_id),
  INDEX idx_estado (estado),
  FOREIGN KEY (noticia_id) REFERENCES noticias(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: publicidad
CREATE TABLE IF NOT EXISTS publicidad (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(255) NOT NULL,
  titulo VARCHAR(255),
  imagen_url VARCHAR(255) NOT NULL,
  link_destino VARCHAR(255),
  posicion ENUM('top', 'sidebar', 'footer', 'popup') DEFAULT 'sidebar',
  clicks INT DEFAULT 0,
  impresiones INT DEFAULT 0,
  estado ENUM('activo', 'inactivo') DEFAULT 'activo',
  fecha_inicio DATE,
  fecha_fin DATE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_posicion (posicion),
  INDEX idx_estado (estado),
  INDEX idx_fecha_fin (fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Inserts de datos iniciales
-- ========================================

-- Categorías iniciales
INSERT INTO categorias (nombre, slug, descripcion, orden) VALUES
('Política', 'politica', 'Noticias de política nacional e internacional', 1),
('Economía', 'economia', 'Noticias de negocios y economía', 2),
('Tecnología', 'tecnologia', 'Últimas tendencias en tecnología', 3),
('Deportes', 'deportes', 'Cobertura de eventos deportivos', 4),
('Cultura', 'cultura', 'Arte, música, cine y cultura popular', 5),
('Ciencia', 'ciencia', 'Descubrimientos científicos y investigación', 6)
ON DUPLICATE KEY UPDATE orden=VALUES(orden);

-- Usuario SuperAdmin (password: admin123)
INSERT INTO usuarios (nombre, email, telefono, password_hash, rol, estado) VALUES
('Administrador', 'admin@newspro.local', '+34 600 000 000', '$2y$10$YourHashedPasswordHere', 'SuperAdmin', 'activo')
ON DUPLICATE KEY UPDATE rol='SuperAdmin';

-- Usuarios de ejemplo
INSERT INTO usuarios (nombre, email, telefono, password_hash, rol, estado) VALUES
('Juan Pérez', 'juan@newspro.local', '+34 600 000 001', '$2y$10$YourHashedPasswordHere', 'Periodista', 'activo'),
('María García', 'maria@newspro.local', '+34 600 000 002', '$2y$10$YourHashedPasswordHere', 'Periodista', 'activo'),
('Carlos López', 'carlos@newspro.local', '+34 600 000 003', '$2y$10$YourHashedPasswordHere', 'Lector', 'activo')
ON DUPLICATE KEY UPDATE estado='activo';
