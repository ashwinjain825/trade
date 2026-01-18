<?php
require_once '../login.php'; // your DB config

header('Content-Type: application/json');

// Receive raw POSTed SQL query
$sql = $_POST['query'] ?? '';

if (!$sql) {
    echo json_encode("Fail : No query provided");
    exit;
}

if ($conn->query($sql) === TRUE) {
    echo json_encode("success");
} else {
    echo json_encode("Fail : " . $conn->error);
}

$conn->close();
?>
