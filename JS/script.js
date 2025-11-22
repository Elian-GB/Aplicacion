/**
 * JavaScript principal de la aplicación de gestión de tareas
 * Maneja autenticación, CRUD de tareas y la interfaz de usuario
 */

// Variables globales para almacenar el estado de la aplicación
let usuarioActual = null;      // Información del usuario autenticado
let todasLasTareas = [];        // Lista completa de tareas
let filtroActual = 'todas';     // Filtro activo: 'todas', 'pendiente', 'completada'
let preloaderStartTime = 0;     // Momento en el que se mostró el preloader
let preloaderTimeoutId = null;  // Identificador del timeout para ocultar el preloader
const PRELOADER_MIN_DURATION = 1000; // Duración mínima del preloader en ms

// URL base de los endpoints PHP
const API_BASE = '../php/';

/**
 * Mostrar el preloader global
 */
function mostrarPreloader(mensaje = 'Procesando...') {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    if (preloaderTimeoutId) {
        clearTimeout(preloaderTimeoutId);
        preloaderTimeoutId = null;
    }
    document.body.classList.add('preloader-active');
    const texto = preloader.querySelector('p');
    if (texto) {
        texto.textContent = mensaje;
    }
    preloaderStartTime = Date.now();
    preloader.style.display = 'flex';
}

/**
 * Ocultar el preloader global
 */
function ocultarPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    const elapsed = Date.now() - preloaderStartTime;
    const delay = Math.max(0, PRELOADER_MIN_DURATION - elapsed);
    if (preloaderTimeoutId) {
        clearTimeout(preloaderTimeoutId);
    }
    preloaderTimeoutId = setTimeout(() => {
        preloader.style.display = 'none';
        document.body.classList.remove('preloader-active');
        preloaderTimeoutId = null;
    }, delay);
}

/**
 * FUNCIONES DE AUTENTICACIÓN
 */

/**
 * Verificar si el usuario tiene una sesión activa al cargar la página
 * Esto permite mantener la sesión tras recargar la página
 */
async function verificarSesion() {
    try {
        // Hacer petición al servidor para verificar la sesión
        const response = await fetch(`${API_BASE}auth.php?accion=usuario`);
        const data = await response.json();
        
        if (data.success) {
            // Si hay sesión activa, guardar datos del usuario y mostrar interfaz de tareas
            usuarioActual = data.usuario;
            mostrarInterfazTareas();
            cargarTareas();
        } else {
            // Si no hay sesión, mostrar formulario de login
            mostrarInterfazLogin();
        }
    } catch (error) {
        console.error('Error al verificar sesión:', error);
        mostrarInterfazLogin();
    }
}

/**
 * Manejar el envío del formulario de login
 */
async function iniciarSesion(event) {
    event.preventDefault(); // Prevenir recarga de página
    
    // Obtener valores del formulario
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    // Limpiar mensajes anteriores
    errorDiv.textContent = '';
    errorDiv.className = 'error-message';
    mostrarPreloader('Iniciando sesión...');
    
    try {
        // Enviar petición de login al servidor
        const response = await fetch(`${API_BASE}auth.php?accion=login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Login exitoso: guardar usuario y mostrar interfaz de tareas
            usuarioActual = data.usuario;
            document.getElementById('loginForm').reset();
            mostrarInterfazTareas();
            cargarTareas();
        } else {
            // Mostrar error al usuario
            errorDiv.textContent = data.message || 'Error al iniciar sesión';
        }
    } catch (error) {
        console.error('Error en login:', error);
        errorDiv.textContent = 'Error de conexión con el servidor';
    }
    finally {
        ocultarPreloader();
    }
}

/**
 * Validar formato de email
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Validar complejidad de contraseña
 */
function validarPassword(password) {
    const regex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return regex.test(password);
}

/**
 * Alternar visibilidad de una contraseña
 */
function togglePasswordVisibility(inputId, boton, visible) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const buttonEl = boton instanceof Event ? boton.currentTarget : boton;
    if (visible) {
        input.type = 'text';
        if (buttonEl) {
            buttonEl.textContent = 'Ocultar';
            buttonEl.setAttribute('aria-label', 'Ocultar contraseña');
        }
    } else {
        input.type = 'password';
        if (buttonEl) {
            buttonEl.textContent = 'Mostrar';
            buttonEl.setAttribute('aria-label', 'Mostrar contraseña');
        }
    }
}

/**
 * Manejar el registro de nuevo usuario
 */
async function registrarUsuario(event) {
    event.preventDefault();
    
    // Obtener valores del formulario
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('registerError');
    
    errorDiv.textContent = '';
    errorDiv.className = 'error-message';
    
    // Validar email (opcional: dejar para más adelante)
    if (!email) {
        errorDiv.textContent = 'El email es requerido';
        return;
    }
    if (!validarEmail(email)) {
        errorDiv.textContent = 'Por favor, ingresa un email válido';
        return;
    }
    
    if (!validarPassword(password)) {
        errorDiv.textContent = 'La contraseña debe tener al menos 8 caracteres, incluir Numeros, Mayusculas y caracteres especiales';
        return;
    }
    
    try {
        // Enviar petición de registro
        const response = await fetch(`${API_BASE}auth.php?accion=registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Registro exitoso: mostrar mensaje y cambiar a pestaña de login
            errorDiv.textContent = 'Usuario registrado exitosamente. Inicia sesión.';
            errorDiv.className = 'success-message';
            document.getElementById('registerForm').reset();
            
            // Cambiar a pestaña de login después de 2 segundos
            setTimeout(() => {
                mostrarLogin();
                errorDiv.className = 'error-message';
            }, 2000);
        } else {
            errorDiv.textContent = data.message || 'Error al registrar usuario';
            errorDiv.className = 'error-message';
        }
    } catch (error) {
        console.error('Error en registro:', error);
        errorDiv.textContent = 'Error de conexión con el servidor';
        errorDiv.className = 'error-message';
    }
}

// TODO: Habilitar mensaje de verificación cuando se reactive el envío de emails.
// function mostrarMensajeVerificacion(email) {
//     ...
// }

/**
 * Cerrar sesión del usuario
 */
async function cerrarSesion() {
    try {
        // Enviar petición de logout al servidor
        await fetch(`${API_BASE}auth.php?accion=logout`, {
            method: 'POST'
        });
        
        // Limpiar estado local
        usuarioActual = null;
        todasLasTareas = [];
        
        // Mostrar interfaz de login
        mostrarInterfazLogin();
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        // Aún así mostrar login aunque haya error
        usuarioActual = null;
        mostrarInterfazLogin();
    }
}

/**
 * FUNCIONES DE INTERFAZ - LOGIN/REGISTRO
 */

/**
 * Mostrar formulario de login (ocultar registro)
 */
function mostrarLogin() {
    const loginSection = document.getElementById('loginSection');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    // Si los elementos no existen (porque se reemplazó el HTML), recargar la página
    if (!loginForm || !registerForm) {
        window.location.reload();
        return;
    }
    
    loginForm.style.display = 'flex';
    registerForm.style.display = 'none';
    
    // Actualizar pestañas activas
    const tabButtons = document.querySelectorAll('.tab-btn');
    if (tabButtons.length > 0) {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabButtons[0].classList.add('active');
    }
}

/**
 * Mostrar formulario de registro (ocultar login)
 */
function mostrarRegistro() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'flex';
    
    // Actualizar pestañas activas
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

/**
 * Mostrar sección de login (ocultar tareas)
 */
function mostrarInterfazLogin() {
    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('tasksSection').style.display = 'none';
}

/**
 * Mostrar sección de tareas (ocultar login)
 */
function mostrarInterfazTareas() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('tasksSection').style.display = 'block';
    
    // Mostrar nombre de usuario en el header
    if (usuarioActual) {
        document.getElementById('usernameDisplay').textContent = usuarioActual.username;
    }
}

/**
 * FUNCIONES DE GESTIÓN DE TAREAS
 */

/**
 * Cargar todas las tareas del usuario desde el servidor
 */
async function cargarTareas() {
    const tasksList = document.getElementById('tasksList');
    tasksList.innerHTML = '<div class="loading">Cargando tareas...</div>';
    
    try {
        // Obtener todas las tareas del usuario
        const response = await fetch(`${API_BASE}../php/tasks.php`);
        const data = await response.json();
        
        if (data.success) {
            // Guardar tareas y actualizar la interfaz
            todasLasTareas = data.tareas || [];
            mostrarTareas();
            actualizarEstadisticas();
        } else {
            tasksList.innerHTML = '<div class="error-message">Error al cargar las tareas</div>';
        }
    } catch (error) {
        console.error('Error al cargar tareas:', error);
        tasksList.innerHTML = '<div class="error-message">Error de conexión</div>';
    }
}

/**
 * Mostrar las tareas en la interfaz según el filtro activo
 */
function mostrarTareas() {
    const tasksList = document.getElementById('tasksList');
    
    // Filtrar tareas según el filtro activo
    let tareasFiltradas = todasLasTareas;
    
    if (filtroActual === 'pendiente') {
        tareasFiltradas = todasLasTareas.filter(t => t.estado === 'pendiente');
    } else if (filtroActual === 'completada') {
        tareasFiltradas = todasLasTareas.filter(t => t.estado === 'completada');
    }
    
    // Si no hay tareas, mostrar mensaje
    if (tareasFiltradas.length === 0) {
        const mensaje = filtroActual === 'todas' 
            ? 'No tienes tareas. ¡Agrega una nueva!'
            : `No tienes tareas ${filtroActual === 'pendiente' ? 'pendientes' : 'completadas'}.`;
            
        tasksList.innerHTML = `
            <div class="empty-state">
                <h3>Sin tareas</h3>
                <p>${mensaje}</p>
            </div>
        `;
        return;
    }
    
    // Generar HTML para cada tarea
    tasksList.innerHTML = tareasFiltradas.map(tarea => crearHTMLTarea(tarea)).join('');
    
    // Agregar event listeners a los botones de cada tarea
    tareasFiltradas.forEach(tarea => {
        // Botón para marcar como completada/pendiente
        const toggleBtn = document.querySelector(`[data-action="toggle"][data-id="${tarea.id}"]`);
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => toggleTarea(tarea.id));
        }
        
        // Botón para eliminar
        const deleteBtn = document.querySelector(`[data-action="delete"][data-id="${tarea.id}"]`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => eliminarTarea(tarea.id));
        }
    });
    
    // Actualizar estadísticas
    actualizarEstadisticas();
}

/**
 * Crear el HTML de una tarjeta de tarea individual
 */
function crearHTMLTarea(tarea) {
    // Formatear fecha de creación
    const fecha = new Date(tarea.fecha_creacion);
    const fechaFormateada = fecha.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Clase CSS según el estado
    const claseEstado = tarea.estado === 'completada' ? 'completada' : '';
    
    // Texto del botón según el estado
    const textoBoton = tarea.estado === 'completada' ? 'Marcar Pendiente' : 'Marcar Completada';
    const claseBoton = tarea.estado === 'completada' ? 'btn-secondary' : 'btn-success';
    
    return `
        <div class="task-card ${claseEstado}" data-id="${tarea.id}">
            <div class="task-header">
                <h3 class="task-title">${escaparHTML(tarea.titulo)}</h3>
                <div class="task-actions">
                    <button class="btn ${claseBoton} btn-small" data-action="toggle" data-id="${tarea.id}">
                        ${textoBoton}
                    </button>
                    <button class="btn btn-danger btn-small" data-action="delete" data-id="${tarea.id}">
                        Eliminar
                    </button>
                </div>
            </div>
            ${tarea.descripcion ? `<p class="task-description">${escaparHTML(tarea.descripcion)}</p>` : ''}
            <div class="task-footer">
                <span class="task-date">Creada: ${fechaFormateada}</span>
                <span class="task-status ${tarea.estado}">${tarea.estado === 'completada' ? 'Completada' : 'Pendiente'}</span>
            </div>
        </div>
    `;
}

/**
 * Función auxiliar para escapar HTML y prevenir XSS
 */
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

/**
 * Agregar una nueva tarea
 */
async function agregarTarea(event) {
    event.preventDefault();
    
    // Obtener valores del formulario
    const titulo = document.getElementById('taskTitulo').value.trim();
    const descripcion = document.getElementById('taskDescripcion').value.trim();
    
    if (!titulo) {
        alert('El título es requerido');
        return;
    }
    
    try {
        // Enviar petición para crear la tarea
        const response = await fetch(`${API_BASE}tasks.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ titulo, descripcion })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Agregar la nueva tarea a la lista y actualizar interfaz
            todasLasTareas.unshift(data.tarea);
            document.getElementById('addTaskForm').reset();
            mostrarTareas();
        } else {
            alert(data.message || 'Error al crear la tarea');
        }
    } catch (error) {
        console.error('Error al agregar tarea:', error);
        alert('Error de conexión');
    }
}

/**
 * Cambiar el estado de una tarea (pendiente ↔ completada)
 */
async function toggleTarea(tareaId) {
    // Encontrar la tarea actual
    const tarea = todasLasTareas.find(t => t.id == tareaId);
    if (!tarea) return;
    
    // Determinar el nuevo estado (alternar)
    const nuevoEstado = tarea.estado === 'completada' ? 'pendiente' : 'completada';
    
    try {
        // Enviar petición para actualizar el estado
        const response = await fetch(`${API_BASE}tasks.php`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: tareaId, estado: nuevoEstado })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Actualizar la tarea en la lista local
            const index = todasLasTareas.findIndex(t => t.id == tareaId);
            if (index !== -1) {
                todasLasTareas[index] = data.tarea;
            }
            mostrarTareas();
        } else {
            alert(data.message || 'Error al actualizar la tarea');
        }
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        alert('Error de conexión');
    }
}

/**
 * Eliminar una tarea
 */
async function eliminarTarea(tareaId) {
    // Confirmar eliminación
    if (!confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
        return;
    }
    
    try {
        // Enviar petición para eliminar
        const response = await fetch(`${API_BASE}tasks.php?id=${tareaId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Remover la tarea de la lista local
            todasLasTareas = todasLasTareas.filter(t => t.id != tareaId);
            mostrarTareas();
        } else {
            alert(data.message || 'Error al eliminar la tarea');
        }
    } catch (error) {
        console.error('Error al eliminar tarea:', error);
        alert('Error de conexión');
    }
}

/**
 * Filtrar tareas según el estado seleccionado
 */
function filtrarTareas(filtro) {
    filtroActual = filtro;
    
    // Actualizar botones de filtro activos
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Mostrar tareas filtradas
    mostrarTareas();
}

/**
 * Actualizar las estadísticas de tareas (contadores)
 */
function actualizarEstadisticas() {
    const total = todasLasTareas.length;
    const pendientes = todasLasTareas.filter(t => t.estado === 'pendiente').length;
    const completadas = todasLasTareas.filter(t => t.estado === 'completada').length;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('pendingCount').textContent = pendientes;
    document.getElementById('completedCount').textContent = completadas;
}

/**
 * INICIALIZACIÓN DE LA APLICACIÓN
 * Se ejecuta cuando la página carga completamente
 */
document.addEventListener('DOMContentLoaded', function() {
    // Asignar event listeners a los formularios
    document.getElementById('loginForm').addEventListener('submit', iniciarSesion);
    document.getElementById('registerForm').addEventListener('submit', registrarUsuario);
    document.getElementById('addTaskForm').addEventListener('submit', agregarTarea);

    document.querySelectorAll('.toggle-password').forEach(btn => {
        const targetId = btn.getAttribute('data-target');
        if (!targetId) return;

        const show = () => togglePasswordVisibility(targetId, btn, true);
        const hide = () => togglePasswordVisibility(targetId, btn, false);

        btn.addEventListener('mousedown', show);
        btn.addEventListener('touchstart', show);
        btn.addEventListener('mouseup', hide);
        btn.addEventListener('mouseleave', hide);
        btn.addEventListener('touchend', hide);
        btn.addEventListener('touchcancel', hide);
        btn.addEventListener('blur', hide);
    });
    
    // Verificar si hay una sesión activa al cargar
    verificarSesion();
});

