<?php
// Primary DB credentials
$servername1 = "localhost";
$username1   = "root";
$password1   = "";
$dbname1     = "trade";

// Optional secondary DB (if needed)
$servername2 = "localhost";
$username2   = "root";
$password2   = "";
$dbname2     = "backup_customer";  // You can rename/remove if not needed

$conn = null;

function connectToDatabase($servername, $username, $password, $dbname) {
    $conn = new mysqli($servername, $username, $password, $dbname);
    return $conn->connect_error ? false : $conn;
}

// Try first DB
$conn = connectToDatabase($servername1, $username1, $password1, $dbname1);

// If fails, try second (optional)
if (!$conn) {
    $conn = connectToDatabase($servername2, $username2, $password2, $dbname2);
    if (!$conn) {
        die("❌ Both DB connections failed: " . mysqli_connect_error());
    }
}


?>
