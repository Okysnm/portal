<?php
/**
 * Constantes globales de la aplicación
 * NewsPro Portal - Global Constants
 */

// Configuración de aplicación
define('APP_NAME', 'NewsPro');
define('APP_VERSION', '1.0.0');
define('APP_ENV', $_ENV['APP_ENV'] ?? 'development');
define('APP_DEBUG', $_ENV['APP_DEBUG'] ?? true);

// URLs
define('APP_URL', $_ENV['APP_URL'] ?? 'http://localhost');
define('API_URL', APP_URL . '/api');
define('FRONTEND_URL', $_ENV['FRONTEND_URL'] ?? 'http://localhost:3000');

// JWT Configuración
define('JWT_SECRET', $_ENV['JWT_SECRET'] ?? 'your-secret-key-change-in-production');
define('JWT_ALGORITHM', 'HS256');
define('JWT_EXPIRATION', 86400 * 7); // 7 días

// Google OAuth
define('GOOGLE_CLIENT_ID', $_ENV['GOOGLE_CLIENT_ID'] ?? '');
define('GOOGLE_CLIENT_SECRET', $_ENV['GOOGLE_CLIENT_SECRET'] ?? '');
define('GOOGLE_REDIRECT_URI', API_URL . '/auth/google-callback');

// Rate limiting
define('RATE_LIMIT_LOGIN_ATTEMPTS', 5);
define('RATE_LIMIT_LOGIN_WINDOW', 900); // 15 minutos
define('RATE_LIMIT_API_CALLS', 100);
define('RATE_LIMIT_API_WINDOW', 3600); // 1 hora

// Paginación
define('DEFAULT_PAGE_SIZE', 10);
define('MAX_PAGE_SIZE', 100);

// Roles de usuario
define('ROLES', [
    'Lector' => 1,
    'Periodista' => 2,
    'SuperAdmin' => 3
]);

define('ROLE_LECTOR', 'Lector');
define('ROLE_PERIODISTA', 'Periodista');
define('ROLE_SUPERADMIN', 'SuperAdmin');

// Estados
define('NEWS_STATES', ['borrador', 'publicado', 'archivado']);
define('COMMENT_STATES', ['pendiente', 'aprobado', 'rechazado']);
define('USER_STATES', ['activo', 'inactivo', 'suspendido']);

// Validaciones
define('MAX_TITLE_LENGTH', 255);
define('MAX_SUMMARY_LENGTH', 500);
define('MIN_PASSWORD_LENGTH', 8);
define('MAX_PASSWORD_LENGTH', 128);

// Archivos y uploads
define('UPLOAD_DIR', $_SERVER['DOCUMENT_ROOT'] . '/uploads/');
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/webp']);
define('MAX_UPLOAD_SIZE', 5 * 1024 * 1024); // 5MB

// Seguridad
define('HASH_ALGORITHM', 'bcrypt');
define('HASH_OPTIONS', ['cost' => 10]);

// Logs
define('LOG_DIR', $_SERVER['DOCUMENT_ROOT'] . '/../logs/');
define('LOG_ERROR_FILE', LOG_DIR . 'errors.log');
define('LOG_ACCESS_FILE', LOG_DIR . 'access.log');

?>
