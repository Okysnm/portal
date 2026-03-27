<?php
/**
 * Middleware de autenticación
 * NewsPro Portal - Auth Middleware
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/constants.php';

class AuthMiddleware {
    
    private static $user = null;

    /**
     * Verificar token JWT en header Authorization
     * @return array Usuario autenticado
     */
    public static function validateToken() {
        $headers = getallheaders();
        
        if (!isset($headers['Authorization'])) {
            Response::unauthorized('Token no proporcionado');
        }

        $authHeader = $headers['Authorization'];
        $token = str_replace('Bearer ', '', $authHeader);

        try {
            $decoded = self::decodeJWT($token);
            self::$user = $decoded;
            return $decoded;
        } catch (Exception $e) {
            Response::unauthorized('Token inválido: ' . $e->getMessage());
        }
    }

    /**
     * Verificar si el usuario está autenticado
     * @return bool
     */
    public static function isAuthenticated() {
        $headers = getallheaders();
        return isset($headers['Authorization']);
    }

    /**
     * Obtener usuario actual (después de validateToken)
     * @return array|null
     */
    public static function getCurrentUser() {
        return self::$user;
    }

    /**
     * Verificar si el usuario tiene un rol específico
     * @param string|array $roles
     * @return bool
     */
    public static function hasRole($roles) {
        if (!self::$user) {
            return false;
        }

        $roles = is_array($roles) ? $roles : [$roles];
        return in_array(self::$user['rol'], $roles);
    }

    /**
     * Codificar JWT
     * @param array $payload
     * @return string Token
     */
    public static function encodeJWT($payload) {
        $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => JWT_ALGORITHM]));
        
        // Agregar timestamp de expiración
        $payload['iat'] = time();
        $payload['exp'] = time() + JWT_EXPIRATION;
        
        $payload = base64_encode(json_encode($payload));
        
        $signature = hash_hmac(
            'sha256',
            $header . '.' . $payload,
            JWT_SECRET,
            true
        );
        $signature = base64_encode($signature);
        
        return $header . '.' . $payload . '.' . $signature;
    }

    /**
     * Decodificar y validar JWT
     * @param string $token
     * @return array Payload decodificado
     * @throws Exception
     */
    public static function decodeJWT($token) {
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            throw new Exception('Formato de token inválido');
        }

        list($header, $payload, $signature) = $parts;

        // Verificar firma
        $expectedSignature = hash_hmac(
            'sha256',
            $header . '.' . $payload,
            JWT_SECRET,
            true
        );
        $expectedSignature = base64_encode($expectedSignature);

        if ($signature !== $expectedSignature) {
            throw new Exception('Firma de token inválida');
        }

        // Decodificar payload
        $decoded = json_decode(base64_decode($payload), true);

        // Verificar expiración
        if (isset($decoded['exp']) && $decoded['exp'] < time()) {
            throw new Exception('Token expirado');
        }

        return $decoded;
    }

    /**
     * Requiere autenticación (middleware)
     * @param string|array $requiredRoles Roles requeridos (opcional)
     */
    public static function requireAuth($requiredRoles = null) {
        if (!self::isAuthenticated()) {
            Response::unauthorized('Autenticación requerida');
        }

        self::validateToken();

        if ($requiredRoles !== null) {
            if (!self::hasRole($requiredRoles)) {
                Response::forbidden('Rol insuficiente para esta acción');
            }
        }
    }

    /**
     * Rate limiting para login
     * @param string $identifier - Email o IP
     * @return bool
     */
    public static function checkLoginRateLimit($identifier) {
        $cacheKey = 'login_attempt_' . md5($identifier);
        $cacheFile = sys_get_temp_dir() . '/' . $cacheKey;

        if (file_exists($cacheFile)) {
            $data = json_decode(file_get_contents($cacheFile), true);
            
            if (time() - $data['timestamp'] < RATE_LIMIT_LOGIN_WINDOW) {
                if ($data['attempts'] >= RATE_LIMIT_LOGIN_ATTEMPTS) {
                    return false;
                }
                $data['attempts']++;
            } else {
                $data['attempts'] = 1;
                $data['timestamp'] = time();
            }
        } else {
            $data = ['attempts' => 1, 'timestamp' => time()];
        }

        file_put_contents($cacheFile, json_encode($data));
        return true;
    }

    /**
     * Limpiar rate limit después de login exitoso
     * @param string $identifier
     */
    public static function clearLoginRateLimit($identifier) {
        $cacheKey = 'login_attempt_' . md5($identifier);
        $cacheFile = sys_get_temp_dir() . '/' . $cacheKey;
        
        if (file_exists($cacheFile)) {
            unlink($cacheFile);
        }
    }
}

?>
