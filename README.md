# Proyecto REST API CRUD (Docker + MySQL + PHP)

Este proyecto es una demostración completa de una **API REST** que consume datos de una base de datos MySQL con 4 tablas relacionales, orquestado con **Docker**. Incluye un frontend interactivo para realizar operaciones CRUD (Crear, Leer, Actualizar, Eliminar).

## 🚀 Requisitos previos

Para ejecutar este proyecto, solo necesitas tener instalados:
*   [Docker](https://docs.docker.com/get-docker/)
*   [Docker Compose](https://docs.docker.com/compose/install/)

## 🛠️ Cómo ejecutar el proyecto

Sigue estos pasos para levantar todo el entorno:

1.  **Clona el repositorio** (o asegúrate de estar en la carpeta del proyecto).
2.  **Levanta los contenedores**:
    ```bash
    docker-compose up -d
    ```
3.  **Verifica que la base de datos esté lista**:
    Espera unos 30 segundos a que MySQL termine de inicializarse. Puedes ver el progreso con:
    ```bash
    docker-compose logs -f db
    ```
    Cuando veas el mensaje `ready for connections`, el sistema estará listo.

## 🌐 Accesos del Proyecto

Una vez levantado, puedes acceder a los siguientes servicios:

*   **Frontend (SPA)**: [http://localhost](http://localhost)
    *   Interfaz para gestionar las 4 tablas (Usuarios, Categorías, Prioridades y Tareas).
*   **phpMyAdmin**: [http://localhost:8080](http://localhost:8080)
    *   **Usuario**: `root`
    *   **Contraseña**: `root`
*   **API REST**: [http://localhost/api/index.php/{tabla}](http://localhost/api/index.php/users)
    *   Ejemplo: `http://localhost/api/index.php/users`

## 📊 Estructura de la Base de Datos

El proyecto inicializa automáticamente 4 tablas:
1.  **`users`**: Gestión de usuarios.
2.  **`categories`**: Categorías de tareas (Trabajo, Personal, etc.).
3.  **`priorities`**: Niveles de prioridad (Baja, Media, Alta).
4.  **`tasks`**: La tabla principal que relaciona las tres anteriores.

## ⚙️ Tecnologías utilizadas

*   **Backend**: PHP 8.2 (PDO para conexiones seguras).
*   **Frontend**: HTML5, JavaScript (Fetch API) y [Pico.css](https://picocss.com/) para el diseño.
*   **Base de Datos**: MySQL 8.0.
*   **Orquestación**: Docker & Docker Compose.

---
*Nota: Si necesitas reiniciar el proyecto desde cero borrando todos los datos, usa:*
`docker-compose down -v && docker-compose up -d`
# API
