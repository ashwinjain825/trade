<?php
require_once '../login.php'; // Ensure $conn is set

header('Content-Type: application/json');
$data = json_decode(file_get_contents("php://input"), true);

// Check if all required fields are present
if (!$data || !isset($data['date'], $data['id'], $data['trade_no'], $data['type'], $data['stock_id'], $data['isin'], $data['qty'], $data['rate'], $data['charges'], $data['comment'])) {
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO trades 
    (date, id, trade_no, type, stock_id, isin, qty, rate, charges, comment)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    "ssssissiis",
    $data['date'],
    $data['id'],
    $data['trade_no'],
    $data['type'],
    $data['stock_id'],
    $data['isin'],
    $data['qty'],
    $data['rate'],
    $data['charges'],
    $data['comment']
);

$success = $stmt->execute();
echo json_encode(['success' => $success]);

$stmt->close();
$conn->close();
?>
