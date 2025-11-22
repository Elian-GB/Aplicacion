<?php
/**
 * Endpoint para manejar el login y registro de usuarios
 * Este archivo procesa las peticiones de autenticación
 */

require_once 'db.php';
// require_once 'email.php'; // Descomentar cuando se reactive la verificación por email.

// Configurar headers para JSON y CORS (si es necesario)
header('Content-Type: application/json');
// No mostrar errores como HTML
if (function_exists('ini_set')) {
    ini_set('display_errors', '0');
}

// Obtener el método HTTP y los datos
$metodo = $_SERVER['REQUEST_METHOD'];
$accion = $_GET['accion'] ?? '';

// Conectar a la base de datos
$pdo = obtenerConexion();

if (!$pdo) {
    echo json_encode(['success' => false, 'message' => 'Error de conexión a la base de datos']);
    exit;
}

// Manejar diferentes acciones
try {
    switch ($accion) {
        case 'login':
            // PROCESAR LOGIN
            if ($metodo !== 'POST') {
                echo json_encode(['success' => false, 'message' => 'Método no permitido']);
                exit;
            }
            
            // Obtener datos JSON del cuerpo de la petición
            $datos = json_decode(file_get_contents('php://input'), true);
            $username = $datos['username'] ?? '';
            $password = $datos['password'] ?? '';
            
            if (empty($username) || empty($password)) {
                echo json_encode(['success' => false, 'message' => 'Usuario y contraseña requeridos']);
                exit;
            }
            
            // Buscar usuario en la base de datos
            $stmt = $pdo->prepare("SELECT id, username, email, password FROM usuarios WHERE username = ?");
            $stmt->execute([$username]);
            $usuario = $stmt->fetch();
            
            // Verificar si el usuario existe y la contraseña es correcta
            if ($usuario && password_verify($password, $usuario['password'])) {
                // Crear sesión de usuario
                $_SESSION['usuario_id'] = $usuario['id'];
                $_SESSION['username'] = $usuario['username'];
                $_SESSION['email'] = $usuario['email'];
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Login exitoso',
                    'usuario' => [
                        'id' => $usuario['id'],
                        'username' => $usuario['username'],
                        'email' => $usuario['email']
                    ]
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Usuario o contraseña incorrectos']);
            }
            break;
            
        case 'registro':
            // PROCESAR REGISTRO DE NUEVO USUARIO
            if ($metodo !== 'POST') {
                echo json_encode(['success' => false, 'message' => 'Método no permitido']);
                exit;
            }
            
            // Obtener datos JSON
            $datos = json_decode(file_get_contents('php://input'), true);
            $username = trim($datos['username'] ?? '');
            $email = trim($datos['email'] ?? '');
            $password = $datos['password'] ?? '';
            
            // Validar datos
            if (empty($username) || empty($email) || empty($password)) {
                echo json_encode(['success' => false, 'message' => 'Todos los campos son requeridos']);
                exit;
            }
            
            if (strlen($password) < 8) {
                echo json_encode(['success' => false, 'message' => 'La contraseña debe tener al menos 8 caracteres']);
                exit;
            }

            if (!preg_match('/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,}$/', $password)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'La contraseña debe incluir mayúsculas, minúsculas, números y caracteres especiales'
                ]);
                exit;
            }
            
            // Verificar si el usuario ya existe
            $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE username = ? OR email = ?");
            $stmt->execute([$username, $email]);
            if ($stmt->fetch()) {
                echo json_encode(['success' => false, 'message' => 'El usuario o email ya existe']);
                exit;
            }
            
            // Hash de la contraseña usando password_hash (algoritmo bcrypt)
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            
            // Insertar nuevo usuario
            $stmt = $pdo->prepare("INSERT INTO usuarios (username, email, password) VALUES (?, ?, ?)");
            if ($stmt->execute([$username, $email, $passwordHash])) {
                echo json_encode(['success' => true, 'message' => 'Usuario registrado exitosamente']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error al registrar usuario']);
            }
            break;
            
        case 'logout':
            // CERRAR SESIÓN
            session_destroy();
            echo json_encode(['success' => true, 'message' => 'Sesión cerrada']);
            break;
            
        case 'usuario':
            // OBTENER INFORMACIÓN DEL USUARIO ACTUAL
            if (!estaAutenticado()) {
                echo json_encode(['success' => false, 'message' => 'No autenticado']);
                exit;
            }
            
            echo json_encode([
                'success' => true,
                'usuario' => [
                    'id' => $_SESSION['usuario_id'],
                    'username' => $_SESSION['username'],
                    'email' => $_SESSION['email']
                ]
            ]);
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Acción no válida']);
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    error_log('auth.php error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Error interno del servidor', 'error' => $e->getMessage()]);
}

?>
