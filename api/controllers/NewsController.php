<?php
/**
 * NewsController - Gestión de noticias
 * NewsPro Portal - News Controller
 */

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../middleware/auth.php';

class NewsController {

    /**
     * Obtener todas las noticias con paginación
     * GET /api/news
     */
    public function getAll() {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
        $pageSize = isset($_GET['pageSize']) ? min((int)$_GET['pageSize'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;
        $offset = ($page - 1) * $pageSize;
        $order = isset($_GET['order']) && in_array($_GET['order'], ['date', 'visits', 'likes']) ? $_GET['order'] : 'date';
        $category = isset($_GET['category']) ? (int)$_GET['category'] : null;

        $db = Database::getInstance()->getConnection();

        // Construir query
        $where = ['estado = ?'];
        $params = ['publicado'];

        if ($category) {
            $where[] = 'categoria_id = ?';
            $params[] = $category;
        }

        $whereClause = implode(' AND ', $where);

        // Order by
        $orderBy = 'fecha_publicacion DESC';
        if ($order === 'visits') {
            $orderBy = 'visitas DESC';
        } elseif ($order === 'likes') {
            $orderBy = 'likes DESC';
        }

        // Obtener total
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM noticias WHERE $whereClause");
        $stmt->execute($params);
        $total = $stmt->fetch()['total'];

        // Obtener noticias
        $stmt = $db->prepare(
            "SELECT n.id, n.titulo, n.slug, n.resumen, n.imagen_url, n.visitas, n.likes,
                    n.fecha_publicacion, u.nombre as autor
             FROM noticias n
             JOIN usuarios u ON n.autor_id = u.id
             WHERE $whereClause
             ORDER BY $orderBy
             LIMIT ? OFFSET ?"
        );

        $stmt->bindValue(1, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(2, $offset, PDO::PARAM_INT);
        $stmt->execute($params);

        $noticias = $stmt->fetchAll();

        Response::paginated($noticias, $total, $page, $pageSize);
    }

    /**
     * Obtener noticia por ID
     * GET /api/news/:id
     */
    public function getById($id) {
        $db = Database::getInstance()->getConnection();

        // Obtener noticia
        $stmt = $db->prepare(
            "SELECT n.*, u.nombre as autor, c.nombre as categoria
             FROM noticias n
             JOIN usuarios u ON n.autor_id = u.id
             JOIN categorias c ON n.categoria_id = c.id
             WHERE n.id = ? AND n.estado = 'publicado'"
        );
        $stmt->execute([$id]);
        $noticia = $stmt->fetch();

        if (!$noticia) {
            Response::notFound('Noticia no encontrada');
        }

        // Incrementar visitas
        try {
            $stmtUpdate = $db->prepare('UPDATE noticias SET visitas = visitas + 1 WHERE id = ?');
            $stmtUpdate->execute([$id]);
        } catch (Exception $e) {
            // Continuar incluso si hay error en actualización de visitas
        }

        Response::success($noticia);
    }

    /**
     * Obtener noticias por categoría
     * GET /api/news/category/:slug
     */
    public function getByCategory($slug) {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
        $pageSize = isset($_GET['pageSize']) ? min((int)$_GET['pageSize'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;
        $offset = ($page - 1) * $pageSize;

        $db = Database::getInstance()->getConnection();

        // Obtener categoría
        $stmt = $db->prepare('SELECT id FROM categorias WHERE slug = ? AND estado = "activo"');
        $stmt->execute([$slug]);
        $categoria = $stmt->fetch();

        if (!$categoria) {
            Response::notFound('Categoría no encontrada');
        }

        // Obtener total
        $stmt = $db->prepare(
            "SELECT COUNT(*) as total FROM noticias 
             WHERE categoria_id = ? AND estado = 'publicado'"
        );
        $stmt->execute([$categoria['id']]);
        $total = $stmt->fetch()['total'];

        // Obtener noticias
        $stmt = $db->prepare(
            "SELECT n.id, n.titulo, n.slug, n.resumen, n.imagen_url, n.visitas, n.likes,
                    n.fecha_publicacion, u.nombre as autor
             FROM noticias n
             JOIN usuarios u ON n.autor_id = u.id
             WHERE n.categoria_id = ? AND n.estado = 'publicado'
             ORDER BY n.fecha_publicacion DESC
             LIMIT ? OFFSET ?"
        );

        $stmt->bindValue(1, $categoria['id'], PDO::PARAM_INT);
        $stmt->bindValue(2, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(3, $offset, PDO::PARAM_INT);
        $stmt->execute();

        $noticias = $stmt->fetchAll();

        Response::paginated($noticias, $total, $page, $pageSize);
    }

    /**
     * Obtener últimas noticias (para ticker)
     * GET /api/news/latest
     */
    public function getLatest() {
        $limit = isset($_GET['limit']) ? min((int)$_GET['limit'], 10) : 5;

        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare(
            "SELECT n.id, n.titulo, n.slug, n.fecha_publicacion, u.nombre as autor
             FROM noticias n
             JOIN usuarios u ON n.autor_id = u.id
             WHERE n.estado = 'publicado'
             ORDER BY n.fecha_publicacion DESC
             LIMIT ?"
        );

        $stmt->bindValue(1, $limit, PDO::PARAM_INT);
        $stmt->execute();

        $noticias = $stmt->fetchAll();

        Response::success($noticias);
    }

    /**
     * Crear nueva noticia
     * POST /api/news
     */
    public function create($data) {
        $currentUser = AuthMiddleware::getCurrentUser();

        // Validar entrada
        $errors = $this->validateNewsInput($data);
        if (!empty($errors)) {
            Response::validationError($errors);
        }

        // Generar slug
        $slug = $this->generateSlug($data['titulo']);

        // Verificar si slug ya existe
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare('SELECT id FROM noticias WHERE slug = ?');
        $stmt->execute([$slug]);
        
        if ($stmt->fetch()) {
            $slug = $slug . '-' . time();
        }

        try {
            Database::beginTransaction();

            $stmt = $db->prepare(
                'INSERT INTO noticias (titulo, slug, contenido_html, resumen, imagen_url, video_url, 
                                      autor_id, categoria_id, estado, fecha_creacion, fecha_publicacion)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)'
            );

            $fechaPublicacion = ($data['estado'] === 'publicado') ? date('Y-m-d H:i:s') : null;

            $stmt->execute([
                htmlspecialchars($data['titulo']),
                $slug,
                $data['contenido_html'], // En producción, sanitizar con HTML purifier
                isset($data['resumen']) ? htmlspecialchars($data['resumen']) : null,
                $data['imagen_url'] ?? null,
                $data['video_url'] ?? null,
                $currentUser['id'],
                (int)$data['categoria_id'],
                $data['estado'] ?? 'borrador',
                $fechaPublicacion
            ]);

            $noticiaId = Database::lastInsertId();
            Database::commit();

            Response::success(
                ['id' => $noticiaId, 'slug' => $slug],
                'Noticia creada exitosamente',
                201
            );

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al crear noticia: ' . $e->getMessage());
        }
    }

    /**
     * Actualizar noticia
     * PUT /api/news/:id
     */
    public function update($id, $data) {
        $currentUser = AuthMiddleware::getCurrentUser();

        $db = Database::getInstance()->getConnection();

        // Verificar propiedad o ser admin
        $stmt = $db->prepare('SELECT autor_id FROM noticias WHERE id = ?');
        $stmt->execute([$id]);
        $noticia = $stmt->fetch();

        if (!$noticia) {
            Response::notFound('Noticia no encontrada');
        }

        if ($currentUser['id'] !== $noticia['autor_id'] && $currentUser['rol'] !== ROLE_SUPERADMIN) {
            Response::forbidden('No tienes permisos para editar esta noticia');
        }

        $errors = $this->validateNewsInput($data, false);
        if (!empty($errors)) {
            Response::validationError($errors);
        }

        try {
            Database::beginTransaction();

            $updates = [];
            $params = [];

            if (isset($data['titulo'])) {
                $updates[] = 'titulo = ?';
                $params[] = htmlspecialchars($data['titulo']);
            }

            if (isset($data['contenido_html'])) {
                $updates[] = 'contenido_html = ?';
                $params[] = $data['contenido_html'];
            }

            if (isset($data['resumen'])) {
                $updates[] = 'resumen = ?';
                $params[] = htmlspecialchars($data['resumen']);
            }

            if (isset($data['imagen_url'])) {
                $updates[] = 'imagen_url = ?';
                $params[] = $data['imagen_url'];
            }

            if (isset($data['video_url'])) {
                $updates[] = 'video_url = ?';
                $params[] = $data['video_url'];
            }

            if (isset($data['estado']) && in_array($data['estado'], NEWS_STATES)) {
                $updates[] = 'estado = ?';
                $params[] = $data['estado'];

                if ($data['estado'] === 'publicado') {
                    $updates[] = 'fecha_publicacion = NOW()';
                }
            }

            if (empty($updates)) {
                Response::success(null, 'No hay cambios que guardar');
            }

            $params[] = $id;
            $stmt = $db->prepare('UPDATE noticias SET ' . implode(', ', $updates) . ', fecha_actualizacion = NOW() WHERE id = ?');
            $stmt->execute($params);

            Database::commit();
            Response::success(null, 'Noticia actualizada exitosamente');

        } catch (Exception $e) {
            Database::rollBack();
            Response::serverError('Error al actualizar noticia: ' . $e->getMessage());
        }
    }

    /**
     * Eliminar noticia
     * DELETE /api/news/:id
     */
    public function delete($id) {
        $currentUser = AuthMiddleware::getCurrentUser();

        $db = Database::getInstance()->getConnection();

        // Verificar propiedad o ser admin
        $stmt = $db->prepare('SELECT autor_id FROM noticias WHERE id = ?');
        $stmt->execute([$id]);
        $noticia = $stmt->fetch();

        if (!$noticia) {
            Response::notFound('Noticia no encontrada');
        }

        if ($currentUser['id'] !== $noticia['autor_id'] && $currentUser['rol'] !== ROLE_SUPERADMIN) {
            Response::forbidden('No tienes permisos para eliminar esta noticia');
        }

        try {
            $stmt = $db->prepare('DELETE FROM noticias WHERE id = ?');
            $stmt->execute([$id]);
            Response::success(null, 'Noticia eliminada exitosamente');
        } catch (Exception $e) {
            Response::serverError('Error al eliminar noticia: ' . $e->getMessage());
        }
    }

    /**
     * Validar datos de noticia
     */
    private function validateNewsInput($data, $isNew = true) {
        $errors = [];

        if ($isNew) {
            if (empty($data['titulo'])) {
                $errors['titulo'] = 'Título requerido';
            } elseif (strlen($data['titulo']) > MAX_TITLE_LENGTH) {
                $errors['titulo'] = 'Título muy largo';
            }

            if (empty($data['contenido_html'])) {
                $errors['contenido_html'] = 'Contenido requerido';
            }

            if (empty($data['categoria_id'])) {
                $errors['categoria_id'] = 'Categoría requerida';
            }
        } else {
            if (isset($data['titulo']) && strlen($data['titulo']) > MAX_TITLE_LENGTH) {
                $errors['titulo'] = 'Título muy largo';
            }
        }

        return $errors;
    }

    /**
     * Generar slug a partir de un título
     */
    private function generateSlug($title) {
        $slug = strtolower($title);
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
        $slug = trim($slug, '-');
        return $slug;
    }
}

?>
