<?php
/**
 * Router principal de la API
 * NewsPro Portal - Main API Router
 */

// Cargar configuración
require_once __DIR__ . '/config/constants.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/middleware/auth.php';

// CORS Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Parsear ruta
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$basePath = '/api';
$route = str_replace($basePath, '', $requestUri);
$route = trim($route, '/');

// Separar ruta en segmentos
$segments = explode('/', $route);
$method = strtoupper($_SERVER['REQUEST_METHOD']);

// Variables globales para request
$requestData = [];
if (in_array($method, ['POST', 'PUT', 'PATCH'])) {
    $inputJSON = file_get_contents('php://input');
    $requestData = json_decode($inputJSON, true) ?? [];
}

// Función helper para incluir controllers
function loadController($controllerName) {
    $controllerFile = __DIR__ . '/controllers/' . $controllerName . 'Controller.php';
    if (file_exists($controllerFile)) {
        require_once $controllerFile;
        return true;
    }
    return false;
}

// Rutas de la API
try {
    // === RUTAS DE AUTENTICACIÓN ===
    if ($segments[0] === 'auth') {
        if (!loadController('Auth')) {
            Response::notFound('Controlador no encontrado');
        }

        $controller = new AuthController();
        
        if ($segments[1] === 'register' && $method === 'POST') {
            $controller->register($requestData);
        } 
        elseif ($segments[1] === 'login' && $method === 'POST') {
            $controller->login($requestData);
        } 
        elseif ($segments[1] === 'google-login' && $method === 'POST') {
            $controller->googleLogin($requestData);
        } 
        elseif ($segments[1] === 'logout' && $method === 'POST') {
            AuthMiddleware::requireAuth();
            $controller->logout();
        } 
        elseif ($segments[1] === 'profile' && $method === 'GET') {
            AuthMiddleware::requireAuth();
            $controller->profile();
        } 
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }
    
    // === RUTAS DE NOTICIAS ===
    elseif ($segments[0] === 'news') {
        if (!loadController('News')) {
            Response::notFound('Controlador no encontrado');
        }

        $controller = new NewsController();
        
        if ($method === 'GET') {
            if (isset($segments[1]) && is_numeric($segments[1])) {
                // GET /api/news/:id
                $controller->getById((int)$segments[1]);
            } 
            elseif (isset($segments[1]) && $segments[1] === 'category' && isset($segments[2])) {
                // GET /api/news/category/:slug
                $controller->getByCategory($segments[2]);
            }
            elseif (isset($segments[1]) && $segments[1] === 'latest') {
                // GET /api/news/latest
                $controller->getLatest();
            }
            else {
                // GET /api/news (con paginación)
                $controller->getAll();
            }
        } 
        elseif ($method === 'POST') {
            AuthMiddleware::requireAuth([ROLE_PERIODISTA, ROLE_SUPERADMIN]);
            $controller->create($requestData);
        } 
        elseif ($method === 'PUT' && isset($segments[1])) {
            AuthMiddleware::requireAuth([ROLE_PERIODISTA, ROLE_SUPERADMIN]);
            $controller->update((int)$segments[1], $requestData);
        } 
        elseif ($method === 'DELETE' && isset($segments[1])) {
            AuthMiddleware::requireAuth([ROLE_PERIODISTA, ROLE_SUPERADMIN]);
            $controller->delete((int)$segments[1]);
        }
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }

    // === RUTAS DE COMENTARIOS ===
    elseif ($segments[0] === 'comments') {
        if (!loadController('Comment')) {
            Response::notFound('Controlador no encontrado');
        }

        $controller = new CommentController();
        
        if ($method === 'GET' && isset($segments[1]) && is_numeric($segments[1])) {
            // GET /api/comments/:newsId
            $controller->getByNewsId((int)$segments[1]);
        } 
        elseif ($method === 'POST') {
            AuthMiddleware::requireAuth();
            $controller->create($requestData);
        } 
        elseif ($method === 'PUT' && isset($segments[1])) {
            AuthMiddleware::requireAuth();
            $controller->update((int)$segments[1], $requestData);
        } 
        elseif ($method === 'DELETE' && isset($segments[1])) {
            AuthMiddleware::requireAuth();
            $controller->delete((int)$segments[1]);
        }
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }

    // === RUTAS DE CATEGORÍAS ===
    elseif ($segments[0] === 'categories') {
        if (!loadController('Category')) {
            Response::notFound('Controlador no encontrado');
        }

        $controller = new CategoryController();
        
        if ($method === 'GET') {
            if (isset($segments[1]) && is_numeric($segments[1])) {
                $controller->getById((int)$segments[1]);
            } else {
                $controller->getAll();
            }
        } 
        elseif ($method === 'POST') {
            AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
            $controller->create($requestData);
        } 
        elseif ($method === 'PUT' && isset($segments[1])) {
            AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
            $controller->update((int)$segments[1], $requestData);
        } 
        elseif ($method === 'DELETE' && isset($segments[1])) {
            AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
            $controller->delete((int)$segments[1]);
        }
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }

    // === RUTAS DE PUBLICIDAD ===
    elseif ($segments[0] === 'ads') {
        if (!loadController('Ad')) {
            Response::notFound('Controlador no encontrado');
        }

        $controller = new AdController();
        
        if ($method === 'GET') {
            if (isset($segments[1]) && is_numeric($segments[1]) && $segments[2] === 'click') {
                // POST /api/ads/:id/click
                $controller->recordClick((int)$segments[1]);
            } else {
                $controller->getAll();
            }
        } 
        elseif ($method === 'POST') {
            if (isset($segments[1]) && is_numeric($segments[1]) && $segments[2] === 'click') {
                // POST /api/ads/:id/click
                $controller->recordClick((int)$segments[1]);
            } else {
                AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
                $controller->create($requestData);
            }
        } 
        elseif ($method === 'PUT' && isset($segments[1])) {
            AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
            $controller->update((int)$segments[1], $requestData);
        } 
        elseif ($method === 'DELETE' && isset($segments[1])) {
            AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
            $controller->delete((int)$segments[1]);
        }
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }

    // === RUTAS DE ADMIN ===
    elseif ($segments[0] === 'admin') {
        if (!loadController('Admin')) {
            Response::notFound('Controlador no encontrado');
        }

        AuthMiddleware::requireAuth(ROLE_SUPERADMIN);
        $controller = new AdminController();
        
        if ($segments[1] === 'stats' && $method === 'GET') {
            $controller->getStats();
        } 
        elseif ($segments[1] === 'users' && $method === 'GET') {
            $controller->getUsers();
        } 
        elseif ($segments[1] === 'export-users' && $method === 'POST') {
            $controller->exportUsers($requestData);
        } 
        elseif ($segments[1] === 'pending-moderation' && $method === 'GET') {
            $controller->getPendingModeration();
        } 
        elseif ($segments[1] === 'approve-comment' && isset($segments[2]) && $method === 'PUT') {
            $controller->approveComment((int)$segments[2]);
        } 
        elseif ($segments[1] === 'reject-comment' && isset($segments[2]) && $method === 'DELETE') {
            $controller->rejectComment((int)$segments[2]);
        }
        else {
            Response::notFound('Endpoint no encontrado');
        }
    }

    // === RUTA NO ENCONTRADA ===
    else {
        Response::notFound('Endpoint no encontrado: ' . $route);
    }

} catch (Exception $e) {
    if (APP_DEBUG) {
        Response::serverError($e->getMessage());
    } else {
        Response::serverError('Ha ocurrido un error en el servidor');
    }
}

?>
