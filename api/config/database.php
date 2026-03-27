<?php
/**
 * Configuración de conexión a Base de Datos MySQL
 * NewsPro Portal - Database Configuration
 */

// Configuración de base de datos
define('DB_HOST', $_ENV['DB_HOST'] ?? 'localhost');
define('DB_USER', $_ENV['DB_USER'] ?? 'newspro_user');
define('DB_PASS', $_ENV['DB_PASS'] ?? 'newspro_password');
define('DB_NAME', $_ENV['DB_NAME'] ?? 'newspro_db');
define('DB_PORT', $_ENV['DB_PORT'] ?? 3306);

// Inicializar PDO de forma centralizada
class Database {
    private static $instance = null;
    private $pdo;

    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            
            $this->pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            die(json_encode([
                'error' => 'Conexión a base de datos fallida',
                'message' => $e->getMessage()
            ]));
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->pdo;
    }

    public static function prepare($sql) {
        return self::getInstance()->pdo->prepare($sql);
    }

    public static function query($sql) {
        return self::getInstance()->pdo->query($sql);
    }

    public static function lastInsertId() {
        return self::getInstance()->pdo->lastInsertId();
    }

    public static function beginTransaction() {
        return self::getInstance()->pdo->beginTransaction();
    }

    public static function commit() {
        return self::getInstance()->pdo->commit();
    }

    public static function rollBack() {
        return self::getInstance()->pdo->rollBack();
    }
}

?>
