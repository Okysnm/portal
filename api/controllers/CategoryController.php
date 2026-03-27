<?php
/**
 * CategoryController - Gestión de categorías
 * NewsPro Portal - Category Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class CategoryController {

    /**
     * Obtener todas las categorías activas
     * GET /api/categories
     */
    public function getAll() {
        $db = Database::getInstance()->getConnection();

        $stmt = $db->prepare(
            "SELECT id, nombre, slug, descripcion, orden
             FROM categorias
             WHERE estado = 'activo'
             ORDER BY orden ASC, nombre ASC"
        );
        $stmt->execute();

        $categorias = $stmt->fetchAll();

        Response::success($categorias);
    }

    /**
     * Obtener categoría por ID
     * GET /api/categories/:id
     */
    public function getById($id) {
        $db = Database::getInstance()->getConnection();

        $stmt = $db->prepare(
            "SELECT id, nombre, slug, descripcion, orden, estado
             FROM categorias
             WHERE id = ?"
        );
        $stmt->execute([$id]);

        $categoria = $stmt->fetch();

        if (!$categoria) {
            Response::notFound('Categoría no encontrada');
        }

        Response::success($categoria);
    }

    /**
     * Crear nueva categoría (SuperAdmin)
     * POST /api/categories
     */
    public function create($data) {
        // Validar entrada
        if (empty($data['nombre'])) {
            Response::validationError(['nombre' => 'Nombre requerido']);
        }

        $slug = $this->generateSlug($data['nombre']);

        $db = Database::getInstance()->getConnection();

        // Verificar si slug ya existe
        $stmt = $db->prepare('SELECT id FROM categorias WHERE slug = ?');
        $stmt->execute([$slug]);
        
        if ($stmt->fetch()) {
            Response::validationError(['slug' => 'Slug ya existe']);
        }

        try {
            Database::beginTransaction();

            $stmt = $db->prepare(
                'INSERT INTO categorias (nombre, slug, descripcion, orden, estado)
                 VALUES (?, ?, ?, ?, ?)'
            );

            $stmt->execute([
                htmlspecialchars($data['nombre']),
                $slug,
                isset($data['descripcion']) ? htmlspecialchars($data['descripcion']) : null,
                isset($data['orden']) ? (int)$data['orden'] : 0,
                'activo'
            ]);

            $categoriaId = Database::lastInsertId();
            Database::commit();

            Response::success(
                ['id' => $categoriaId, 'slug' => $slug],
                'Categoría creada exitosamente',
                201
            );

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al crear categoría: ' . $e->getMessage());
        }
    }

    /**
     * Actualizar categoría (SuperAdmin)
     * PUT /api/categories/:id
     */
    public function update($id, $data) {
        $db = Database::getInstance()->getConnection();

        // Verificar que existe
        $stmt = $db->prepare('SELECT id FROM categorias WHERE id = ?');
        $stmt->execute([$id]);
        
        if (!$stmt->fetch()) {
            Response::notFound('Categoría no encontrada');
        }

        try {
            Database::beginTransaction();

            $updates = [];
            $params = [];

            if (isset($data['nombre'])) {
                $updates[] = 'nombre = ?';
                $params[] = htmlspecialchars($data['nombre']);
            }

            if (isset($data['descripcion'])) {
                $updates[] = 'descripcion = ?';
                $params[] = htmlspecialchars($data['descripcion']);
            }

            if (isset($data['orden'])) {
                $updates[] = 'orden = ?';
                $params[] = (int)$data['orden'];
            }

            if (isset($data['estado']) && in_array($data['estado'], ['activo', 'inactivo'])) {
                $updates[] = 'estado = ?';
                $params[] = $data['estado'];
            }

            if (empty($updates)) {
                Response::success(null, 'No hay cambios que guardar');
            }

            $params[] = $id;
            $stmt = $db->prepare('UPDATE categorias SET ' . implode(', ', $updates) . ' WHERE id = ?');
            $stmt->execute($params);

            Database::commit();
            Response::success(null, 'Categoría actualizada exitosamente');

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al actualizar categoría: ' . $e->getMessage());
        }
    }

    /**
     * Eliminar categoría (SuperAdmin)
     * DELETE /api/categories/:id
     */
    public function delete($id) {
        $db = Database::getInstance()->getConnection();

        // Verificar que existe y no tiene noticias asociadas
        $stmt = $db->prepare('SELECT COUNT(*) as count FROM noticias WHERE categoria_id = ?');
        $stmt->execute([$id]);
        $result = $stmt->fetch();

        if ($result['count'] > 0) {
            Response::error('No se puede eliminar una categoría con noticias asociadas', 409);
        }

        try {
            $stmt = $db->prepare('DELETE FROM categorias WHERE id = ?');
            $stmt->execute([$id]);

            Response::success(null, 'Categoría eliminada exitosamente');

        } catch (Exception $e) {
            Response::serverError('Error al eliminar categoría: ' . $e->getMessage());
        }
    }

    /**
     * Generar slug
     */
    private function generateSlug($title) {
        $slug = strtolower($title);
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
        $slug = trim($slug, '-');
        return $slug;
    }
}

?>
