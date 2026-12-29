<?php

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "db.php";

$method = $_SERVER["REQUEST_METHOD"];
$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    $input = [];
}

try {
    switch ($method) {
        case "GET":
            if (isset($_GET["id"])) {
                $stmt = $pdo->prepare("SELECT id, nombre, apePaterno, apeMaterno, user, estado FROM usuarios WHERE id = ?");
                $stmt->execute([$_GET["id"]]);
                $usuario = $stmt->fetch();

                if ($usuario) {
                    echo json_encode($usuario);
                } else {
                    http_response_code(404);
                    echo json_encode(["error" => "Usuario no encontrado"]);
                }
            } else {
                $stmt = $pdo->query("SELECT id, nombre, apePaterno, apeMaterno, user, estado FROM usuarios ORDER BY id DESC");
                echo json_encode($stmt->fetchAll());
            }
            break;

        case "POST":
            $requeridos = ["nombre", "apePaterno", "apeMaterno", "user", "password"];

            foreach ($requeridos as $campo) {
                if (empty(trim($input[$campo] ?? ""))) {
                    http_response_code(400);
                    echo json_encode(["error" => "El campo '$campo' es obligatorio"]);
                    exit;
                }
            }

            $estado = isset($input["estado"]) ? (int)$input["estado"] : 1;
            $hash = password_hash($input["password"], PASSWORD_BCRYPT);

            $stmt = $pdo->prepare(
                "INSERT INTO usuarios (nombre, apePaterno, apeMaterno, user, password, estado) VALUES (?, ?, ?, ?, ?, ?)"
            );
            $stmt->execute([
                trim($input["nombre"]),
                trim($input["apePaterno"]),
                trim($input["apeMaterno"]),
                trim($input["user"]),
                $hash,
                $estado
            ]);

            http_response_code(201);
            echo json_encode([
                "mensaje" => "Usuario registrado correctamente",
                "id" => (int)$pdo->lastInsertId()
            ]);
            break;

        case "PUT":
            $id = $input["id"] ?? $_GET["id"] ?? null;

            if (!$id) {
                http_response_code(400);
                echo json_encode(["error" => "El campo 'id' es obligatorio para actualizar"]);
                exit;
            }

            $requeridos = ["nombre", "apePaterno", "apeMaterno", "user"];

            foreach ($requeridos as $campo) {
                if (empty(trim($input[$campo] ?? ""))) {
                    http_response_code(400);
                    echo json_encode(["error" => "El campo '$campo' es obligatorio"]);
                    exit;
                }
            }

            $estado = isset($input["estado"]) ? (int)$input["estado"] : 1;

            if (!empty(trim($input["password"] ?? ""))) {
                $hash = password_hash($input["password"], PASSWORD_BCRYPT);

                $stmt = $pdo->prepare(
                    "UPDATE usuarios SET nombre = ?, apePaterno = ?, apeMaterno = ?, user = ?, password = ?, estado = ? WHERE id = ?"
                );
                $stmt->execute([
                    trim($input["nombre"]),
                    trim($input["apePaterno"]),
                    trim($input["apeMaterno"]),
                    trim($input["user"]),
                    $hash,
                    $estado,
                    $id
                ]);
            } else {
                $stmt = $pdo->prepare(
                    "UPDATE usuarios SET nombre = ?, apePaterno = ?, apeMaterno = ?, user = ?, estado = ? WHERE id = ?"
                );
                $stmt->execute([
                    trim($input["nombre"]),
                    trim($input["apePaterno"]),
                    trim($input["apeMaterno"]),
                    trim($input["user"]),
                    $estado,
                    $id
                ]);
            }

            if ($stmt->rowCount() > 0) {
                echo json_encode(["mensaje" => "Usuario actualizado correctamente"]);
            } else {
                $check = $pdo->prepare("SELECT id FROM usuarios WHERE id = ?");
                $check->execute([$id]);

                if ($check->fetch()) {
                    echo json_encode(["mensaje" => "Sin cambios realizados"]);
                } else {
                    http_response_code(404);
                    echo json_encode(["error" => "Usuario no encontrado"]);
                }
            }
            break;

        case "DELETE":
            $id = $_GET["id"] ?? $input["id"] ?? null;

            if (!$id) {
                http_response_code(400);
                echo json_encode(["error" => "El campo 'id' es obligatorio para eliminar"]);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM usuarios WHERE id = ?");
            $stmt->execute([$id]);

            if ($stmt->rowCount() > 0) {
                echo json_encode(["mensaje" => "Usuario eliminado correctamente"]);
            } else {
                http_response_code(404);
                echo json_encode(["error" => "Usuario no encontrado"]);
            }
            break;

        default:
            http_response_code(405);
            echo json_encode(["error" => "Método no permitido"]);
            break;
    }
} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode(["error" => "El nombre de usuario ya existe"]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Error en la base de datos: " . $e->getMessage()]);
    }
}