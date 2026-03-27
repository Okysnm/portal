<?php
/**
 * AuthController - Gestión de autenticación
 * NewsPro Portal - Authentication Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class AuthController {

    /**
     * Registro de nuevo usuario
     * POST /api/auth/register
     */
    public function register($data) {
        // Validar entrada
        $errors = $this->validateRegisterInput($data);
        if (!empty($errors)) {
            Response::validationError($errors);
        }

        // Verificar si email ya existe
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare('SELECT id FROM usuarios WHERE email = ?');
        $stmt->execute([$data['email']]);
        
        if ($stmt->fetch()) {
            Response::validationError(['email' => 'El email ya está registrado']);
        }

        // Hash de contraseña
        $passwordHash = password_hash($data['password'], PASSWORD_BCRYPT, HASH_OPTIONS);

        // Crear usuario
        try {
            Database::beginTransaction();

            $stmt = $db->prepare(
                'INSERT INTO usuarios (nombre, email, telefono, password_hash, rol, estado) 
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            
            $stmt->execute([
                $data['nombre'],
                $data['email'],
                $data['telefono'] ?? null,
                $passwordHash,
                ROLE_LECTOR,
                'activo'
            ]);

            $userId = Database::lastInsertId();
            Database::commit();

            // Generar token
            $token = AuthMiddleware::encodeJWT([
                'id' => $userId,
                'email' => $data['email'],
                'nombre' => $data['nombre'],
                'rol' => ROLE_LECTOR
            ]);

            Response::success(
                [
                    'id' => $userId,
                    'nombre' => $data['nombre'],
                    'email' => $data['email'],
                    'rol' => ROLE_LECTOR,
                    'token' => $token
                ],
                'Usuario registrado exitosamente',
                201
            );

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al registrar usuario: ' . $e->getMessage());
        }
    }

    /**
     * Login con email y contraseña
     * POST /api/auth/login
     */
    public function login($data) {
        // Validar entrada
        if (empty($data['email']) || empty($data['password'])) {
            Response::validationError([
                'email' => 'Email requerido',
                'password' => 'Contraseña requerida'
            ]);
        }

        // Rate limiting
        if (!AuthMiddleware::checkLoginRateLimit($data['email'])) {
            Response::error('Demasiados intentos de login. Intente más tarde.', 429);
        }

        // Buscar usuario
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare(
            'SELECT id, nombre, email, telefono, password_hash, rol, estado, google_id 
             FROM usuarios WHERE email = ?'
        );
        $stmt->execute([$data['email']]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            Response::unauthorized('Email o contraseña incorrectos');
        }

        if ($user['estado'] !== 'activo') {
            Response::forbidden('Usuario inactivo o suspendido');
        }

        // Limpiar rate limit
        AuthMiddleware::clearLoginRateLimit($data['email']);

        // Generar token
        $token = AuthMiddleware::encodeJWT([
            'id' => $user['id'],
            'email' => $user['email'],
            'nombre' => $user['nombre'],
            'rol' => $user['rol']
        ]);

        Response::success([
            'id' => $user['id'],
            'nombre' => $user['nombre'],
            'email' => $user['email'],
            'telefono' => $user['telefono'],
            'rol' => $user['rol'],
            'token' => $token
        ]);
    }

    /**
     * Login con Google OAuth
     * POST /api/auth/google-login
     */
    public function googleLogin($data) {
        if (empty($data['googleToken'])) {
            Response::validationError(['googleToken' => 'Token de Google requerido']);
        }

        // Verificar token con Google (en producción usar Google API)
        // Por ahora, decodificar JWT de Google
        $googleToken = $data['googleToken'];
        $parts = explode('.', $googleToken);

        if (count($parts) !== 3) {
            Response::unauthorized('Token de Google inválido');
        }

        // Decodificar payload
        $payload = json_decode(base64_decode($parts[1]), true);

        if (!$payload || !isset($payload['email']) || !isset($payload['sub'])) {
            Response::unauthorized('Token de Google inválido');
        }

        $googleId = $payload['sub'];
        $email = $payload['email'];
        $nombre = $payload['name'] ?? 'Usuario Google';

        $db = Database::getInstance()->getConnection();

        // Buscar usuario por google_id
        $stmt = $db->prepare(
            'SELECT id, nombre, email, rol, estado 
             FROM usuarios WHERE google_id = ?'
        );
        $stmt->execute([$googleId]);
        $user = $stmt->fetch();

        if (!$user) {
            // Crear nuevo usuario con Google
            try {
                Database::beginTransaction();

                $stmt = $db->prepare(
                    'INSERT INTO usuarios (nombre, email, google_id, rol, estado, avatar_url) 
                     VALUES (?, ?, ?, ?, ?, ?)'
                );

                $stmt->execute([
                    $nombre,
                    $email,
                    $googleId,
                    ROLE_LECTOR,
                    'activo',
                    $payload['picture'] ?? null
                ]);

                $userId = Database::lastInsertId();
                Database::commit();

                $user = [
                    'id' => $userId,
                    'nombre' => $nombre,
                    'email' => $email,
                    'rol' => ROLE_LECTOR,
                    'estado' => 'activo'
                ];

            } catch (Exception $e) {
                Database::rollBack();
                Response::serverError('Error al crear usuario: ' . $e->getMessage());
            }
        }

        if ($user['estado'] !== 'activo') {
            Response::forbidden('Usuario inactivo o suspendido');
        }

        // Generar token
        $token = AuthMiddleware::encodeJWT([
            'id' => $user['id'],
            'email' => $user['email'],
            'nombre' => $user['nombre'],
            'rol' => $user['rol']
        ]);

        Response::success([
            'id' => $user['id'],
            'nombre' => $user['nombre'],
            'email' => $user['email'],
            'rol' => $user['rol'],
            'token' => $token
        ], 'Login con Google exitoso');
    }

    /**
     * Logout
     * POST /api/auth/logout
     */
    public function logout() {
        // El logout se maneja en cliente (eliminar token)
        Response::success(null, 'Sesión cerrada exitosamente');
    }

    /**
     * Obtener perfil del usuario autenticado
     * GET /api/auth/profile
     */
    public function profile() {
        $currentUser = AuthMiddleware::getCurrentUser();

        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare(
            'SELECT id, nombre, email, telefono, rol, avatar_url, estado, fecha_creacion 
             FROM usuarios WHERE id = ?'
        );
        $stmt->execute([$currentUser['id']]);
        $user = $stmt->fetch();

        if (!$user) {
            Response::notFound('Usuario no encontrado');
        }

        Response::success($user);
    }

    /**
     * Validar datos de registro
     * @param array $data
     * @return array Errores
     */
    private function validateRegisterInput($data) {
        $errors = [];

        if (empty($data['nombre'])) {
            $errors['nombre'] = 'Nombre requerido';
        } elseif (strlen($data['nombre']) > 255) {
            $errors['nombre'] = 'Nombre muy largo';
        }

        if (empty($data['email'])) {
            $errors['email'] = 'Email requerido';
        } elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Email inválido';
        }

        if (empty($data['password'])) {
            $errors['password'] = 'Contraseña requerida';
        } elseif (strlen($data['password']) < MIN_PASSWORD_LENGTH) {
            $errors['password'] = 'Contraseña muy corta (mínimo ' . MIN_PASSWORD_LENGTH . ' caracteres)';
        }

        if (isset($data['telefono']) && !empty($data['telefono'])) {
            if (!preg_match('/^[0-9+\-\s()]+$/', $data['telefono'])) {
                $errors['telefono'] = 'Teléfono inválido';
            }
        }

        return $errors;
    }
}

?>
