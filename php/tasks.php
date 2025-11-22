<?php
/**
 * Endpoint para gestionar las tareas (CRUD)
 * Permite crear, leer, actualizar y eliminar tareas
 */

require_once 'db.php';

// Configurar headers
header('Content-Type: application/json');
// No enviar errores como HTML al cliente; registrar en logs
if (function_exists('ini_set')) {
    ini_set('display_errors', '0');
}

// Verificar que el usuario esté autenticado
requerirAutenticacion();

// Obtener datos de la sesión
$usuarioId = $_SESSION['usuario_id'];

// Conectar a la base de datos
$pdo = obtenerConexion();

if (!$pdo) {
    echo json_encode(['success' => false, 'message' => 'Error de conexión a la base de datos']);
    exit;
}

// Obtener método HTTP
$metodo = $_SERVER['REQUEST_METHOD'];

// Manejar diferentes métodos HTTP con captura de errores
try {
    switch ($metodo) {
        case 'GET':
            // OBTENER TAREAS DEL USUARIO
            // Puede filtrar por estado si se proporciona el parámetro 'estado'
            $estado = $_GET['estado'] ?? null;
            
            if ($estado && in_array($estado, ['pendiente', 'completada'])) {
                // Obtener tareas filtradas por estado
                $stmt = $pdo->prepare("SELECT * FROM tareas WHERE usuario_id = ? AND estado = ? ORDER BY fecha_creacion DESC");
                $stmt->execute([$usuarioId, $estado]);
            } else {
                // Obtener todas las tareas del usuario
                $stmt = $pdo->prepare("SELECT * FROM tareas WHERE usuario_id = ? ORDER BY fecha_creacion DESC");
                $stmt->execute([$usuarioId]);
            }
            
            $tareas = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'tareas' => $tareas
            ]);
            break;
            
        case 'POST':
            // CREAR NUEVA TAREA
            $datos = json_decode(file_get_contents('php://input'), true);
            $titulo = trim($datos['titulo'] ?? '');
            $descripcion = trim($datos['descripcion'] ?? '');
            
            if (empty($titulo)) {
                echo json_encode(['success' => false, 'message' => 'El título es requerido']);
                exit;
            }
            
            // Insertar nueva tarea (por defecto estado: pendiente)
            $stmt = $pdo->prepare("INSERT INTO tareas (usuario_id, titulo, descripcion, estado) VALUES (?, ?, ?, 'pendiente')");
            
            if ($stmt->execute([$usuarioId, $titulo, $descripcion])) {
                // Obtener el ID de la tarea recién creada
                $tareaId = $pdo->lastInsertId();
                
                // Obtener la tarea completa para retornarla
                $stmt = $pdo->prepare("SELECT * FROM tareas WHERE id = ?");
                $stmt->execute([$tareaId]);
                $tarea = $stmt->fetch();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Tarea creada exitosamente',
                    'tarea' => $tarea
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error al crear la tarea']);
            }
            break;
            
        case 'PUT':
            // ACTUALIZAR TAREA EXISTENTE
            $datos = json_decode(file_get_contents('php://input'), true);
            $tareaId = $datos['id'] ?? null;
            
            if (!$tareaId) {
                echo json_encode(['success' => false, 'message' => 'ID de tarea requerido']);
                exit;
            }
            
            // Verificar que la tarea pertenece al usuario (seguridad)
            $stmt = $pdo->prepare("SELECT id FROM tareas WHERE id = ? AND usuario_id = ?");
            $stmt->execute([$tareaId, $usuarioId]);
            
            if (!$stmt->fetch()) {
                echo json_encode(['success' => false, 'message' => 'Tarea no encontrada o no autorizada']);
                exit;
            }
            
            // Construir la consulta de actualización dinámicamente
            $campos = [];
            $valores = [];
            
            if (isset($datos['titulo'])) {
                $campos[] = "titulo = ?";
                $valores[] = trim($datos['titulo']);
            }
            
            if (isset($datos['descripcion'])) {
                $campos[] = "descripcion = ?";
                $valores[] = trim($datos['descripcion']);
            }
            
            if (isset($datos['estado']) && in_array($datos['estado'], ['pendiente', 'completada'])) {
                $campos[] = "estado = ?";
                $valores[] = $datos['estado'];
            }
            
            if (empty($campos)) {
                echo json_encode(['success' => false, 'message' => 'No hay campos para actualizar']);
                exit;
            }
            
            // Agregar el ID al final de los valores
            $valores[] = $tareaId;
            $valores[] = $usuarioId;
            
            // Ejecutar actualización
            $sql = "UPDATE tareas SET " . implode(', ', $campos) . " WHERE id = ? AND usuario_id = ?";
            $stmt = $pdo->prepare($sql);
            
            if ($stmt->execute($valores)) {
                // Obtener la tarea actualizada
                $stmt = $pdo->prepare("SELECT * FROM tareas WHERE id = ?");
                $stmt->execute([$tareaId]);
                $tarea = $stmt->fetch();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Tarea actualizada exitosamente',
                    'tarea' => $tarea
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error al actualizar la tarea']);
            }
            break;
            
        case 'DELETE':
            // ELIMINAR TAREA
            $tareaId = $_GET['id'] ?? null;
            
            if (!$tareaId) {
                echo json_encode(['success' => false, 'message' => 'ID de tarea requerido']);
                exit;
            }
            
            // Verificar que la tarea pertenece al usuario (seguridad)
            $stmt = $pdo->prepare("SELECT id FROM tareas WHERE id = ? AND usuario_id = ?");
            $stmt->execute([$tareaId, $usuarioId]);
            
            if (!$stmt->fetch()) {
                echo json_encode(['success' => false, 'message' => 'Tarea no encontrada o no autorizada']);
                exit;
            }
            
            // Eliminar la tarea
            $stmt = $pdo->prepare("DELETE FROM tareas WHERE id = ? AND usuario_id = ?");
            
            if ($stmt->execute([$tareaId, $usuarioId])) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Tarea eliminada exitosamente'
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error al eliminar la tarea']);
            }
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Método no soportado']);
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    error_log('tasks.php error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Error interno del servidor', 'error' => $e->getMessage()]);
}

?>
