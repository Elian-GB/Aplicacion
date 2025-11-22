# Aplicación de Gestión de Tareas Diarias

Aplicación web completa para gestionar tareas diarias con sistema de autenticación. Cada usuario puede ver y gestionar solo sus propias tareas.

## Características

- ✅ **Sistema de autenticación**: Login y registro de usuarios
- ✅ **Gestión de tareas**: Crear, leer, actualizar y eliminar tareas
- ✅ **Estados de tareas**: Marcar tareas como pendientes o completadas
- ✅ **Filtros**: Filtrar tareas por estado (todas, pendientes, completadas)
- ✅ **Estadísticas**: Contador de tareas totales, pendientes y completadas
- ✅ **Diseño responsive**: Adaptado para móviles y escritorio
- ✅ **Seguridad**: Cada usuario solo ve sus propias tareas

## Requisitos Previos

- Servidor web con PHP (XAMPP, WAMP, MAMP, o servidor en producción)
- MySQL/MariaDB
- Navegador web moderno

## Instalación

### 1. Configurar la Base de Datos

1. Abre phpMyAdmin o tu cliente de MySQL
2. Crea una nueva base de datos llamada `gestion_tareas` (o el nombre que prefieras)
3. Ejecuta el script SQL del archivo `database.sql` para crear las tablas necesarias:
   - Tabla `usuarios`: Almacena los usuarios del sistema
   - Tabla `tareas`: Almacena las tareas de cada usuario

### 2. Configurar la Conexión

1. Copia el archivo `php/db.php.example` y renómbralo a `php/db.php`
2. Edita el archivo `php/db.php` y ajusta las credenciales de tu base de datos:

```php
define('DB_HOST', 'localhost');      // Dirección del servidor MySQL
define('DB_NAME', 'gestion_tareas'); // Nombre de la base de datos
define('DB_USER', 'root');           // Usuario de MySQL
define('DB_PASS', '');               // Contraseña de MySQL
```

**⚠️ IMPORTANTE**: El archivo `db.php` está en `.gitignore` para proteger tus credenciales. No lo subas a GitHub.

### 3. Subir Archivos

Coloca todos los archivos en la carpeta de tu servidor web:
- `index.html`
- `style.css`
- `script.js`
- `db.php`
- `auth.php`
- `tasks.php`

### 4. Acceder a la Aplicación

Abre tu navegador y navega a:
```
http://localhost/nombre-de-tu-carpeta/
```

## Usuario de Prueba

El script SQL incluye un usuario de prueba:
- **Usuario**: `admin`
- **Contraseña**: `admin123`

**⚠️ IMPORTANTE**: Cambia esta contraseña en producción o elimina este usuario.

## Estructura del Proyecto

```
GestionTareasDiarias/
├── html/
│   └── index.html          # Página principal HTML
├── css/
│   └── style.css           # Estilos CSS
├── JS/
│   └── script.js           # Lógica JavaScript del frontend
├── php/
│   ├── db.php              # Conexión a la base de datos (crear desde db.php.example)
│   ├── db.php.example      # Plantilla de configuración de BD
│   ├── auth.php            # Endpoints de autenticación (login, registro, logout)
│   ├── tasks.php           # Endpoints CRUD de tareas
│   └── email.php           # Configuración de envío de emails
├── database.sql            # Script SQL para crear la base de datos
├── update_database.sql     # Script SQL para actualizar la base de datos
└── README.md               # Este archivo
```

## Funcionalidades Explicadas

### Autenticación (`auth.php`)

- **Login**: Verifica credenciales y crea sesión PHP
- **Registro**: Crea nuevos usuarios con contraseñas hasheadas
- **Logout**: Cierra la sesión del usuario
- **Verificación**: Comprueba si hay sesión activa

### Gestión de Tareas (`tasks.php`)

- **GET**: Obtiene todas las tareas del usuario logueado
- **POST**: Crea una nueva tarea
- **PUT**: Actualiza una tarea existente (título, descripción, estado)
- **DELETE**: Elimina una tarea

### Seguridad

- Las contraseñas se almacenan con `password_hash()` (bcrypt)
- Cada usuario solo puede ver y modificar sus propias tareas
- Protección contra SQL Injection usando Prepared Statements
- Validación de datos en el servidor
- Escape de HTML para prevenir XSS en el frontend

## Uso

1. **Registrarse**: Crea una nueva cuenta con usuario, email y contraseña
2. **Iniciar Sesión**: Ingresa con tus credenciales
3. **Agregar Tarea**: Completa el formulario con título y descripción (opcional)
4. **Gestionar Tareas**:
   - Marcar como completada/pendiente
   - Eliminar tareas
   - Filtrar por estado
5. **Ver Estadísticas**: Observa el contador de tareas en tiempo real

## Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: PHP 7.4+
- **Base de Datos**: MySQL/MariaDB
- **API**: RESTful API con JSON

## Notas de Desarrollo

- Los comentarios en el código explican cada función y sección
- El código está organizado de forma modular y fácil de mantener
- La interfaz es responsive y se adapta a diferentes tamaños de pantalla

## Solución de Problemas

- **Error de conexión**: Verifica las credenciales en `db.php`
- **No se cargan las tareas**: Asegúrate de que las tablas estén creadas correctamente
- **Sesión no persiste**: Verifica que PHP tenga habilitado el manejo de sesiones

## Subir a GitHub

Si quieres subir este proyecto a GitHub, sigue estos pasos:

1. **Inicializar Git** (si no lo has hecho):
   ```bash
   git init
   ```

2. **Agregar todos los archivos**:
   ```bash
   git add .
   ```

3. **Hacer el primer commit**:
   ```bash
   git commit -m "Initial commit: Aplicación de gestión de tareas"
   ```

4. **Crear un repositorio en GitHub**:
   - Ve a [GitHub](https://github.com) y crea un nuevo repositorio
   - No inicialices con README, .gitignore o licencia (ya los tenemos)

5. **Conectar tu repositorio local con GitHub**:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git branch -M main
   git push -u origin main
   ```

**Nota**: El archivo `php/db.php` está excluido del repositorio por seguridad. Asegúrate de crear `db.php` desde `db.php.example` en cada instalación.

## Licencia

Este proyecto es de código abierto y puede ser modificado libremente.

