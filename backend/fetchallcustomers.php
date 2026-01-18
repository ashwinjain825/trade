<?php
    require_once '../login.php'; // Make sure $conn is defined here

    header('Content-Type: application/json');
    error_reporting(0); // Clean JSON output

    $query = "SELECT * FROM customers";
    $result = $conn->query($query);

    $data = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }

    echo json_encode($data);
?>
