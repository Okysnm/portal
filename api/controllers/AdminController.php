<?php
/**
 * AdminController - Panel de administración
 * NewsPro Portal - Admin Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class AdminController {

    /**
     * Obtener estadísticas del portal
     * GET /api/admin/stats
     */
    public function getStats() {
        $db = Database::getInstance()->getConnection();

        // Total de noticias publicadas
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM noticias WHERE estado = 'publicado'");
        $stmt->execute();
        $totalNoticias = $stmt->fetch()['total'];

        // Total de usuarios
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM usuarios WHERE estado = 'activo'");
        $stmt->execute();
        $totalUsuarios = $stmt->fetch()['total'];

        // Total de comentarios pendientes
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM comentarios WHERE estado = 'pendiente'");
        $stmt->execute();
        $totalComentariosPendientes = $stmt->fetch()['total'];

        // Noticias por categoría
        $stmt = $db->prepare(
            "SELECT c.nombre, COUNT(n.id) as cantidad
             FROM categorias c
             LEFT JOIN noticias n ON c.id = n.categoria_id AND n.estado = 'publicado'
             GROUP BY c.id, c.nombre
             ORDER BY cantidad DESC"
        );
        $stmt->execute();
        $noticiasPorCategoria = $stmt->fetchAll();

        // Top 5 noticias más visitadas
        $stmt = $db->prepare(
            "SELECT id, titulo, slug, visitas, likes, fecha_publicacion
             FROM noticias
             WHERE estado = 'publicado'
             ORDER BY visitas DESC
             LIMIT 5"
        );
        $stmt->execute();
        $topNoticias = $stmt->fetchAll();

        // Periodistas más activos
        $stmt = $db->prepare(
            "SELECT u.id, u.nombre, COUNT(n.id) as cantidad_noticias, SUM(n.visitas) as total_visitas
             FROM usuarios u
             LEFT JOIN noticias n ON u.id = n.autor_id AND n.estado = 'publicado'
             WHERE u.rol = 'Periodista'
             GROUP BY u.id, u.nombre
             ORDER BY cantidad_noticias DESC
             LIMIT 10"
        );
        $stmt->execute();
        $periodistasActivos = $stmt->fetchAll();

        // Últimas 10 noticias creadas
        $stmt = $db->prepare(
            "SELECT id, titulo, slug, estado, fecha_creacion, u.nombre as autor
             FROM noticias n
             JOIN usuarios u ON n.autor_id = u.id
             ORDER BY n.fecha_creacion DESC
             LIMIT 10"
        );
        $stmt->execute();
        $ultimasNoticias = $stmt->fetchAll();

        $stats = [
            'totalNoticias' => (int)$totalNoticias,
            'totalUsuarios' => (int)$totalUsuarios,
            'totalComentariosPendientes' => (int)$totalComentariosPendientes,
            'noticiasPorCategoria' => $noticiasPorCategoria,
            'topNoticias' => $topNoticias,
            'periodistasActivos' => $periodistasActivos,
            'ultimasNoticias' => $ultimasNoticias
        ];

        Response::success($stats);
    }

    /**
     * Listar todos los usuarios (SuperAdmin)
     * GET /api/admin/users
     */
    public function getUsers() {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
        $pageSize = isset($_GET['pageSize']) ? min((int)$_GET['pageSize'], MAX_PAGE_SIZE) : 20;
        $offset = ($page - 1) * $pageSize;
        $rol = isset($_GET['rol']) ? $_GET['rol'] : null;

        $db = Database::getInstance()->getConnection();

        $where = [];
        $params = [];

        if ($rol && in_array($rol, ['Lector', 'Periodista', 'SuperAdmin'])) {
            $where[] = 'rol = ?';
            $params[] = $rol;
        }

        $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        // Obtener total
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM usuarios $whereClause");
        $stmt->execute($params);
        $total = $stmt->fetch()['total'];

        // Obtener usuarios
        $stmt = $db->prepare(
            "SELECT id, nombre, email, telefono, rol, estado, fecha_creacion
             FROM usuarios
             $whereClause
             ORDER BY fecha_creacion DESC
             LIMIT ? OFFSET ?"
        );

        $params[] = $pageSize;
        $params[] = $offset;
        $stmt->bindValue(count($params) - 1, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(count($params), $offset, PDO::PARAM_INT);
        $stmt->execute($params);

        $usuarios = $stmt->fetchAll();

        Response::paginated($usuarios, $total, $page, $pageSize);
    }

    /**
     * Exportar usuarios a CSV
     * POST /api/admin/export-users
     */
    public function exportUsers($data) {
        $rol = isset($data['rol']) ? $data['rol'] : null;

        $db = Database::getInstance()->getConnection();

        $where = [];
        $params = [];

        if ($rol && in_array($rol, ['Lector', 'Periodista', 'SuperAdmin'])) {
            $where[] = 'rol = ?';
            $params[] = $rol;
        }

        $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $stmt = $db->prepare(
            "SELECT id, nombre, email, telefono, rol, estado, fecha_creacion
             FROM usuarios
             $whereClause
             ORDER BY fecha_creacion DESC"
        );
        $stmt->execute($params);
        $usuarios = $stmt->fetchAll();

        // Generar CSV
        $csv = "ID,Nombre,Email,Teléfono,Rol,Estado,Fecha Creación\n";

        foreach ($usuarios as $user) {
            $csv .= implode(',', [
                $user['id'],
                '"' . str_replace('"', '""', $user['nombre']) . '"',
                $user['email'],
                $user['telefono'] ?? '',
                $user['rol'],
                $user['estado'],
                $user['fecha_creacion']
            ]) . "\n";
        }

        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="usuarios_export_' . date('Y-m-d_H-i-s') . '.csv"');
        echo $csv;
        exit;
    }

    /**
     * Obtener comentarios pendientes de aprobación
     * GET /api/admin/pending-moderation
     */
    public function getPendingModeration() {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
        $pageSize = isset($_GET['pageSize']) ? min((int)$_GET['pageSize'], MAX_PAGE_SIZE) : 20;
        $offset = ($page - 1) * $pageSize;

        $db = Database::getInstance()->getConnection();

        // Obtener total
        $stmt = $db->prepare(
            "SELECT COUNT(*) as total FROM comentarios WHERE estado = 'pendiente'"
        );
        $stmt->execute();
        $total = $stmt->fetch()['total'];

        // Obtener comentarios pendientes
        $stmt = $db->prepare(
            "SELECT c.id, c.texto, c.fecha_creacion, u.nombre as usuario, n.titulo as noticia, n.id as noticia_id
             FROM comentarios c
             JOIN usuarios u ON c.usuario_id = u.id
             JOIN noticias n ON c.noticia_id = n.id
             WHERE c.estado = 'pendiente'
             ORDER BY c.fecha_creacion DESC
             LIMIT ? OFFSET ?"
        );

        $stmt->bindValue(1, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(2, $offset, PDO::PARAM_INT);
        $stmt->execute();

        $comentarios = $stmt->fetchAll();

        Response::paginated($comentarios, $total, $page, $pageSize);
    }

    /**
     * Aprobar comentario
     * PUT /api/admin/approve-comment/:id
     */
    public function approveComment($id) {
        $db = Database::getInstance()->getConnection();

        try {
            $stmt = $db->prepare('UPDATE comentarios SET estado = "aprobado" WHERE id = ?');
            $stmt->execute([$id]);

            if ($stmt->rowCount() === 0) {
                Response::notFound('Comentario no encontrado');
            }

            Response::success(null, 'Comentario aprobado');

        } catch (Exception $e) {
            Response::serverError('Error al aprobar comentario: ' . $e->getMessage());
        }
    }

    /**
     * Rechazar comentario
     * DELETE /api/admin/reject-comment/:id
     */
    public function rejectComment($id) {
        $db = Database::getInstance()->getConnection();

        try {
            $stmt = $db->prepare('DELETE FROM comentarios WHERE id = ?');
            $stmt->execute([$id]);

            if ($stmt->rowCount() === 0) {
                Response::notFound('Comentario no encontrado');
            }

            Response::success(null, 'Comentario rechazado y eliminado');

        } catch (Exception $e) {
            Response::serverError('Error al rechazar comentario: ' . $e->getMessage());
        }
    }
}

?>
