<?php
/**
 * Clase para manejar respuestas JSON estandarizadas
 * NewsPro Portal - Response Handler
 */

class Response {
    
    /**
     * Enviar respuesta exitosa
     * @param mixed $data - Datos a devolver
     * @param string $message - Mensaje de respuesta
     * @param int $code - Código HTTP
     */
    public static function success($data = null, $message = 'Éxito', $code = 200) {
        http_response_code($code);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'timestamp' => date('Y-m-d H:i:s')
        ]);
        exit;
    }

    /**
     * Enviar respuesta de error
     * @param string $message - Mensaje de error
     * @param int $code - Código HTTP
     * @param mixed $errors - Errores adicionales
     */
    public static function error($message = 'Error', $code = 400, $errors = null) {
        http_response_code($code);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'message' => $message,
            'errors' => $errors,
            'timestamp' => date('Y-m-d H:i:s')
        ]);
        exit;
    }

    /**
     * Respuesta de validación fallida
     * @param array $errors - Array de errores
     */
    public static function validationError($errors) {
        self::error('Validación fallida', 422, $errors);
    }

    /**
     * Respuesta no autorizado
     * @param string $message
     */
    public static function unauthorized($message = 'No autorizado') {
        self::error($message, 401);
    }

    /**
     * Respuesta no encontrado
     * @param string $message
     */
    public static function notFound($message = 'Recurso no encontrado') {
        self::error($message, 404);
    }

    /**
     * Respuesta servidor error
     * @param string $message
     */
    public static function serverError($message = 'Error interno del servidor') {
        self::error($message, 500);
    }

    /**
     * Respuesta prohibido
     * @param string $message
     */
    public static function forbidden($message = 'Acceso prohibido') {
        self::error($message, 403);
    }

    /**
     * Respuesta con paginación
     * @param array $data
     * @param int $total
     * @param int $page
     * @param int $pageSize
     */
    public static function paginated($data, $total, $page = 1, $pageSize = 10) {
        http_response_code(200);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => true,
            'message' => 'Éxito',
            'data' => $data,
            'pagination' => [
                'total' => (int)$total,
                'page' => (int)$page,
                'pageSize' => (int)$pageSize,
                'totalPages' => ceil($total / $pageSize)
            ],
            'timestamp' => date('Y-m-d H:i:s')
        ]);
        exit;
    }
}

?>
