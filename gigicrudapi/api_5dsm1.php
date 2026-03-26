<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

header('Content-Type: application/json; charset=utf-8');

$servidor = "localhost";
$usuario = "u457205913_5dsm1_api_grup";
$password = "5dsm1_grupoAr";
$bd = "u457205913_5dsm1_api";

$conexion = new mysqli($servidor, $usuario, $password, $bd);

if ($conexion->connect_error) {
    die(json_encode(["error" => "Fallo en la conexion"]));
}

// si viene un id por GET, trae solo ese registro, sino trae todos
if (isset($_GET['id']) && $_GET['id'] != "") {

    $id = intval($_GET['id']); // seguridad básica

    $consulta = "SELECT * FROM `5dsm1_grupo` WHERE id = $id";
    $resultado = $conexion->query($consulta);

    if ($resultado && $resultado->num_rows > 0) {
        echo json_encode($resultado->fetch_assoc(), JSON_UNESCAPED_SLASHES);
    } else {
        echo json_encode(["mensaje" => "No encontrado"]);
    }

} else {
    // traer todos los registros
    $consulta = "SELECT * FROM `5dsm1_grupo`";
    $resultado = $conexion->query($consulta);

    $arreglo = [];

    if ($resultado->num_rows > 0) {
        while($fila = $resultado->fetch_assoc()) {
            $arreglo[] = $fila;
        }
    }

    echo json_encode($arreglo, JSON_UNESCAPED_SLASHES);
}

$conexion->close();
?>