# EVALUACION 4 GESTION DE USUARIOS

Aplicacion de gestion de usuarios con Docker Compose mas el uso de php y mariadb como base de datos

## Requisitos
Asegurarse de tener docker y docker compose para la ejecucion de contenedores.

## Estructura del proyecto
- backend : API REST en php
- frontend : lo visual que solo ve el usuario final
- docker-compose.yml : El archivo principal que lo controla todo

## Despliegue
1. Clonar el repositorio: `git clone https://github.com/u00035255-lab/eval4.git`
2. Levantar los contenedores: `sudo docker compose up -d --build`
3. Verificar los contenedores activos: `sudo docker compose ps`

## Endpoints de la API (`http://localhost:8081/usuarios.php`)

* **GET**: Listar usuarios (`?id=` para uno específico).
* **POST**: Registrar usuario (JSON: `nombre`, `apePaterno`, `apeMaterno`, `user`, `password`, `estado`).
* **PUT**: Actualizar usuario (JSON con `id` y campos a modificar).
* **DELETE**: Eliminar usuario (`?id=`)