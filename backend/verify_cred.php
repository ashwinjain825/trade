<?php
require_once '../login.php'; // $conn is defined

$data = json_decode(file_get_contents("php://input"), true);

$usernameInput = $data['usernameInput'];
$mpin = $data['mpinInput'];

$stmt = $conn->prepare("SELECT * FROM cred WHERE username = ? AND mpin = ?");
$stmt->bind_param("ss", $usernameInput, $mpin);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false]);
}

$conn->close();
?>
