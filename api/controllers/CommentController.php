<?php
/**
 * CommentController - Gestión de comentarios
 * NewsPro Portal - Comment Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class CommentController {

    /**
     * Obtener comentarios aprobados por noticia
     * GET /api/comments/:newsId
     */
    public function getByNewsId($newsId) {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
        $pageSize = isset($_GET['pageSize']) ? min((int)$_GET['pageSize'], MAX_PAGE_SIZE) : 5;
        $offset = ($page - 1) * $pageSize;

        $db = Database::getInstance()->getConnection();

        // Verificar que la noticia existe
        $stmt = $db->prepare('SELECT id FROM noticias WHERE id = ?');
        $stmt->execute([$newsId]);
        if (!$stmt->fetch()) {
            Response::notFound('Noticia no encontrada');
        }

        // Obtener total de comentarios aprobados
        $stmt = $db->prepare(
            'SELECT COUNT(*) as total FROM comentarios WHERE noticia_id = ? AND estado = "aprobado"'
        );
        $stmt->execute([$newsId]);
        $total = $stmt->fetch()['total'];

        // Obtener comentarios
        $stmt = $db->prepare(
            "SELECT c.id, c.texto, c.fecha_creacion, u.nombre as usuario, u.avatar_url
             FROM comentarios c
             JOIN usuarios u ON c.usuario_id = u.id
             WHERE c.noticia_id = ? AND c.estado = 'aprobado'
             ORDER BY c.fecha_creacion DESC
             LIMIT ? OFFSET ?"
        );

        $stmt->bindValue(1, $newsId, PDO::PARAM_INT);
        $stmt->bindValue(2, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(3, $offset, PDO::PARAM_INT);
        $stmt->execute();

        $comentarios = $stmt->fetchAll();

        Response::paginated($comentarios, $total, $page, $pageSize);
    }

    /**
     * Crear comentario
     * POST /api/comments
     */
    public function create($data) {
        $currentUser = AuthMiddleware::getCurrentUser();

        // Validar entrada
        if (empty($data['texto'])) {
            Response::validationError(['texto' => 'Comentario requerido']);
        }

        if (strlen($data['texto']) > 1000) {
            Response::validationError(['texto' => 'Comentario muy largo (máximo 1000 caracteres)']);
        }

        if (empty($data['noticia_id'])) {
            Response::validationError(['noticia_id' => 'ID de noticia requerido']);
        }

        $db = Database::getInstance()->getConnection();

        // Verificar que la noticia existe y está publicada
        $stmt = $db->prepare('SELECT id FROM noticias WHERE id = ? AND estado = "publicado"');
        $stmt->execute([(int)$data['noticia_id']]);

        if (!$stmt->fetch()) {
            Response::notFound('Noticia no encontrada');
        }

        try {
            Database::beginTransaction();

            $stmt = $db->prepare(
                'INSERT INTO comentarios (noticia_id, usuario_id, texto, estado, fecha_creacion)
                 VALUES (?, ?, ?, ?, NOW())'
            );

            $stmt->execute([
                (int)$data['noticia_id'],
                $currentUser['id'],
                htmlspecialchars($data['texto']),
                'pendiente' // Los comentarios requieren aprobación
            ]);

            $comentarioId = Database::lastInsertId();
            Database::commit();

            Response::success(
                ['id' => $comentarioId],
                'Comentario creado. Pendiente de aprobación',
                201
            );

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al crear comentario: ' . $e->getMessage());
        }
    }

    /**
     * Actualizar comentario (solo el propietario)
     * PUT /api/comments/:id
     */
    public function update($id, $data) {
        $currentUser = AuthMiddleware::getCurrentUser();

        $db = Database::getInstance()->getConnection();

        // Verificar propiedad
        $stmt = $db->prepare('SELECT usuario_id FROM comentarios WHERE id = ?');
        $stmt->execute([$id]);
        $comentario = $stmt->fetch();

        if (!$comentario) {
            Response::notFound('Comentario no encontrado');
        }

        if ($currentUser['id'] !== $comentario['usuario_id']) {
            Response::forbidden('No tienes permisos para editar este comentario');
        }

        if (empty($data['texto'])) {
            Response::validationError(['texto' => 'Texto requerido']);
        }

        if (strlen($data['texto']) > 1000) {
            Response::validationError(['texto' => 'Comentario muy largo']);
        }

        try {
            $stmt = $db->prepare(
                'UPDATE comentarios SET texto = ?, estado = "pendiente", fecha_actualizacion = NOW() WHERE id = ?'
            );
            $stmt->execute([htmlspecialchars($data['texto']), $id]);

            Response::success(null, 'Comentario actualizado. Pendiente de aprobación');

        } catch (Exception $e) {
            Response::serverError('Error al actualizar comentario: ' . $e->getMessage());
        }
    }

    /**
     * Eliminar comentario (propietario o admin)
     * DELETE /api/comments/:id
     */
    public function delete($id) {
        $currentUser = AuthMiddleware::getCurrentUser();

        $db = Database::getInstance()->getConnection();

        // Verificar propiedad o admin
        $stmt = $db->prepare('SELECT usuario_id FROM comentarios WHERE id = ?');
        $stmt->execute([$id]);
        $comentario = $stmt->fetch();

        if (!$comentario) {
            Response::notFound('Comentario no encontrado');
        }

        if ($currentUser['id'] !== $comentario['usuario_id'] && $currentUser['rol'] !== ROLE_SUPERADMIN) {
            Response::forbidden('No tienes permisos para eliminar este comentario');
        }

        try {
            $stmt = $db->prepare('DELETE FROM comentarios WHERE id = ?');
            $stmt->execute([$id]);

            Response::success(null, 'Comentario eliminado');

        } catch (Exception $e) {
            Response::serverError('Error al eliminar comentario: ' . $e->getMessage());
        }
    }
}

?>
