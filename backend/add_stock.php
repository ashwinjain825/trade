<?php
require_once '../login.php'; // $conn must be defined

$stock_name = $_POST['stock_name'] ?? '';
$symbol = $_POST['symbol'] ?? '';
$exchange = $_POST['exchange'] ?? '';
$face_value = $_POST['face_value'] ?? '';
$instrument_type = $_POST['instrument_type'] ?? '';

if (!$stock_name || !$symbol || !$exchange || !$face_value || !$instrument_type) {
    echo "Missing required fields";
    exit;
}

$query = "
    INSERT INTO stocks (stock_name, symbol, exchange, face_value, instrument_type, status, last_updated)
    VALUES (?, ?, ?, ?, ?, 'active', NOW())
";

$stmt = $conn->prepare($query);
$stmt->bind_param("sssds", $stock_name, $symbol, $exchange, $face_value, $instrument_type);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "DB Error: " . $stmt->error;
}
?>
