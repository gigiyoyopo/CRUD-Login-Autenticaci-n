<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$mysqli = new mysqli("localhost", "root", "", "bdpractica");

if ($mysqli->connect_errno) {
    echo json_encode(["status" => "error", "message" => "Fallo de conexión"]);
    exit();
}

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$accion = $data['typerequest'] ?? '';

switch ($accion) {

    case "createusuario":
        $stmt = $mysqli->prepare("INSERT INTO usuarios (nombre, email, telefono) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $data['nombre'], $data['email'], $data['telefono']);
        $stmt->execute();

        echo json_encode([
            "status" => $stmt->affected_rows > 0 ? "success" : "error"
        ]);
        $stmt->close();
        break;

    case "getusuario_by_id":
        $stmt = $mysqli->prepare("SELECT * FROM usuarios WHERE id = ?");
        $stmt->bind_param("i", $data['id']);
        $stmt->execute();
        $res = $stmt->get_result();

        echo json_encode($res->fetch_assoc() ?? ["status" => "error"]);
        $stmt->close();
        break;

    case "updateusuario":
        $stmt = $mysqli->prepare("UPDATE usuarios SET nombre=?, email=?, telefono=? WHERE id=?");
        $stmt->bind_param("sssi", $data['nombre'], $data['email'], $data['telefono'], $data['id']);
        $stmt->execute();

        echo json_encode([
            "status" => $stmt->errno === 0 ? "success" : "error"
        ]);
        $stmt->close();
        break;

    case "deleteusuario":
        $stmt = $mysqli->prepare("DELETE FROM usuarios WHERE id = ?");
        $stmt->bind_param("i", $data['id']);
        $stmt->execute();

        echo json_encode([
            "status" => $stmt->affected_rows > 0 ? "success" : "error"
        ]);
        $stmt->close();
        break;

    case "getusuarios":
        $res = $mysqli->query("SELECT * FROM usuarios ORDER BY id DESC");
        $list = [];

        while ($row = $res->fetch_assoc()) {
            $list[] = $row;
        }

        echo json_encode($list);
        break;

    default:
        echo json_encode(["status" => "error", "message" => "Acción no reconocida"]);
}

$mysqli->close();