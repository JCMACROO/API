<?php
header("Content-Type: application/json");
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = isset($_SERVER['PATH_INFO']) ? $_SERVER['PATH_INFO'] : '/';
$request = explode('/', trim($path,'/'));
$table = $request[0];
$id = (isset($request[1]) && is_numeric($request[1])) ? (int)$request[1] : null;

$allowed_tables = ['users', 'categories', 'priorities', 'tasks'];

if (empty($table) || !in_array($table, $allowed_tables)) {
    echo json_encode(['error' => 'Valid table name required: ' . implode(', ', $allowed_tables)]);
    exit;
}

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM $table WHERE id = ?");
            $stmt->execute([$id]);
            $result = $stmt->fetch();
            echo json_encode($result ? $result : ['error' => 'Record not found']);
        } else {
            $stmt = $pdo->query("SELECT * FROM $table");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            echo json_encode(['error' => 'Invalid JSON input']);
            break;
        }
        $keys = array_keys($data);
        $cols = implode(',', $keys);
        $placeholders = implode(',', array_fill(0, count($keys), '?'));
        $stmt = $pdo->prepare("INSERT INTO $table ($cols) VALUES ($placeholders)");
        $stmt->execute(array_values($data));
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Created successfully']);
        break;

    case 'PUT':
        if (!$id) {
            echo json_encode(['error' => 'ID required for update']);
            break;
        }
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            echo json_encode(['error' => 'Invalid JSON input']);
            break;
        }
        $fields = "";
        foreach ($data as $key => $value) {
            $fields .= "$key = ?, ";
        }
        $fields = rtrim($fields, ", ");
        $values = array_values($data);
        $values[] = $id;
        $stmt = $pdo->prepare("UPDATE $table SET $fields WHERE id = ?");
        $stmt->execute($values);
        echo json_encode(['message' => 'Updated successfully']);
        break;

    case 'DELETE':
        if (!$id) {
            echo json_encode(['error' => 'ID required for deletion']);
            break;
        }
        $stmt = $pdo->prepare("DELETE FROM $table WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted successfully']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}
?>
