<?php
require_once '../login.php'; // $conn must be defined

$ifsc = $_POST['ifsc'] ?? '';
$bank_name = $_POST['bank_name'] ?? '';
$bank_symbol = $_POST['bank_symbol'] ?? '';
$branch_name = $_POST['branch_name'] ?? '';
$city = $_POST['city'] ?? '';
$district = $_POST['district'] ?? '';
$centre = $_POST['centre'] ?? '';
$bank_state = $_POST['bank_state'] ?? '';
$bank_address = $_POST['bank_address'] ?? '';
$branch_mob = $_POST['branch_mob'] ?? '';

// Check if IFSC already exists
$check = $conn->prepare("SELECT bid FROM bank_list WHERE ifsc = ?");
$check->bind_param("s", $ifsc);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo "Bank with same IFSC already present";
    $check->close();
    exit;
}
$check->close();

// Proceed with insert
$sql = "INSERT INTO bank_list (
    ifsc, bank_name, bank_symbol, branch_name,
    city, district, centre, bank_state,
    bank_address, branch_mob
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "ssssssssss",
    $ifsc,
    $bank_name,
    $bank_symbol,
    $branch_name,
    $city,
    $district,
    $centre,
    $bank_state,
    $bank_address,
    $branch_mob
);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "Fail: " . $stmt->error;
}

$stmt->close();
?>
