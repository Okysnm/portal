<?php
/**
 * AdController - Gestión de publicidad
 * NewsPro Portal - Ad Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class AdController {

    /**
     * Obtener publicidades activas
     * GET /api/ads
     */
    public function getAll() {
        $posicion = isset($_GET['posicion']) ? $_GET['posicion'] : null;

        $db = Database::getInstance()->getConnection();

        $where = ['estado = ?', '(fecha_fin IS NULL OR fecha_fin >= CURDATE())'];
        $params = ['activo'];

        if ($posicion && in_array($posicion, ['top', 'sidebar', 'footer', 'popup'])) {
            $where[] = 'posicion = ?';
            $params[] = $posicion;
        }

        $whereClause = implode(' AND ', $where);

        $stmt = $db->prepare(
            "SELECT id, cliente, titulo, imagen_url, link_destino, posicion, clicks, impresiones
             FROM publicidad
             WHERE $whereClause
             ORDER BY posicion, RAND()"
        );
        $stmt->execute($params);

        $ads = $stmt->fetchAll();

        Response::success($ads);
    }

    /**
     * Crear publicidad (SuperAdmin)
     * POST /api/ads
     */
    public function create($data) {
        // Validar entrada
        $errors = [];

        if (empty($data['cliente'])) {
            $errors['cliente'] = 'Cliente requerido';
        }

        if (empty($data['imagen_url'])) {
            $errors['imagen_url'] = 'URL de imagen requerida';
        }

        if (empty($data['posicion']) || !in_array($data['posicion'], ['top', 'sidebar', 'footer', 'popup'])) {
            $errors['posicion'] = 'Posición inválida';
        }

        if (!empty($errors)) {
            Response::validationError($errors);
        }

        $db = Database::getInstance()->getConnection();

        try {
            Database::beginTransaction();

            $stmt = $db->prepare(
                'INSERT INTO publicidad (cliente, titulo, imagen_url, link_destino, posicion, fecha_inicio, fecha_fin, estado)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );

            $stmt->execute([
                htmlspecialchars($data['cliente']),
                isset($data['titulo']) ? htmlspecialchars($data['titulo']) : null,
                $data['imagen_url'],
                isset($data['link_destino']) ? $data['link_destino'] : null,
                $data['posicion'],
                isset($data['fecha_inicio']) ? $data['fecha_inicio'] : null,
                isset($data['fecha_fin']) ? $data['fecha_fin'] : null,
                'activo'
            ]);

            $adId = Database::lastInsertId();
            Database::commit();

            Response::success(['id' => $adId], 'Publicidad creada exitosamente', 201);

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al crear publicidad: ' . $e->getMessage());
        }
    }

    /**
     * Actualizar publicidad (SuperAdmin)
     * PUT /api/ads/:id
     */
    public function update($id, $data) {
        $db = Database::getInstance()->getConnection();

        // Verificar que existe
        $stmt = $db->prepare('SELECT id FROM publicidad WHERE id = ?');
        $stmt->execute([$id]);
        
        if (!$stmt->fetch()) {
            Response::notFound('Publicidad no encontrada');
        }

        try {
            Database::beginTransaction();

            $updates = [];
            $params = [];

            if (isset($data['cliente'])) {
                $updates[] = 'cliente = ?';
                $params[] = htmlspecialchars($data['cliente']);
            }

            if (isset($data['titulo'])) {
                $updates[] = 'titulo = ?';
                $params[] = htmlspecialchars($data['titulo']);
            }

            if (isset($data['imagen_url'])) {
                $updates[] = 'imagen_url = ?';
                $params[] = $data['imagen_url'];
            }

            if (isset($data['link_destino'])) {
                $updates[] = 'link_destino = ?';
                $params[] = $data['link_destino'];
            }

            if (isset($data['posicion'])) {
                $updates[] = 'posicion = ?';
                $params[] = $data['posicion'];
            }

            if (isset($data['estado']) && in_array($data['estado'], ['activo', 'inactivo'])) {
                $updates[] = 'estado = ?';
                $params[] = $data['estado'];
            }

            if (isset($data['fecha_inicio'])) {
                $updates[] = 'fecha_inicio = ?';
                $params[] = $data['fecha_inicio'];
            }

            if (isset($data['fecha_fin'])) {
                $updates[] = 'fecha_fin = ?';
                $params[] = $data['fecha_fin'];
            }

            if (empty($updates)) {
                Response::success(null, 'No hay cambios que guardar');
            }

            $params[] = $id;
            $stmt = $db->prepare('UPDATE publicidad SET ' . implode(', ', $updates) . ' WHERE id = ?');
            $stmt->execute($params);

            Database::commit();
            Response::success(null, 'Publicidad actualizada exitosamente');

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al actualizar publicidad: ' . $e->getMessage());
        }
    }

    /**
     * Eliminar publicidad (SuperAdmin)
     * DELETE /api/ads/:id
     */
    public function delete($id) {
        $db = Database::getInstance()->getConnection();

        try {
            $stmt = $db->prepare('DELETE FROM publicidad WHERE id = ?');
            $stmt->execute([$id]);

            Response::success(null, 'Publicidad eliminada exitosamente');

        } catch (Exception $e) {
            Response::serverError('Error al eliminar publicidad: ' . $e->getMessage());
        }
    }

    /**
     * Registrar click en publicidad
     * POST /api/ads/:id/click
     */
    public function recordClick($id) {
        $db = Database::getInstance()->getConnection();

        try {
            $stmt = $db->prepare('UPDATE publicidad SET clicks = clicks + 1 WHERE id = ?');
            $stmt->execute([$id]);

            Response::success(null, 'Click registrado');

        } catch (Exception $e) {
            Response::serverError('Error al registrar click: ' . $e->getMessage());
        }
    }
}

?>
