-- Script SQL para crear la base de datos y las tablas necesarias
-- Ejecuta este script en tu servidor MySQL/phpMyAdmin

-- Crear la base de datos (opcional, si no existe)
CREATE DATABASE IF NOT EXISTS gestion_tareas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_tareas;

-- Tabla de usuarios
-- Almacena la información de los usuarios que pueden iniciar sesión
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL COMMENT 'Nombre de usuario único',
    email VARCHAR(100) UNIQUE NOT NULL COMMENT 'Email del usuario',
    password VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada con password_hash()',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro del usuario',
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de tareas
-- Almacena las tareas de cada usuario con su estado
CREATE TABLE IF NOT EXISTS tareas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL COMMENT 'ID del usuario propietario de la tarea',
    titulo VARCHAR(255) NOT NULL COMMENT 'Título de la tarea',
    descripcion TEXT COMMENT 'Descripción detallada de la tarea',
    estado ENUM('pendiente', 'completada') DEFAULT 'pendiente' COMMENT 'Estado de la tarea',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE COMMENT 'Relación con usuarios: si se elimina usuario, se eliminan sus tareas',
    INDEX idx_usuario (usuario_id),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar usuario de prueba (contraseña: "admin123")
-- Para producción, elimina este usuario o cambia la contraseña
INSERT INTO usuarios (username, email, password) VALUES 
('admin', 'admin@ejemplo.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

