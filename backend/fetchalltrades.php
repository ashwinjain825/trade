<?php
// DB connection
require_once '../login.php';

// Query (JOIN 3 tables)
$sql = "
    SELECT 
        t.trade_id,
        t.date,
        t.id,
        c.name AS customer_name,
        t.type,
        t.trade_no,
        t.stock_id,
        s.stock_name,
        s.symbol,
        t.qty,
        t.rate,
        t.charges,
        t.comment
    FROM trades t
    JOIN customers c ON t.id = c.id
    JOIN stocks s ON t.stock_id = s.stock_id
    ORDER BY t.date DESC, t.trade_id DESC
";

$result = $conn->query($sql);

// Output
if ($result->num_rows > 0) {
    $data = [];

    while ($row = $result->fetch_assoc()) {
        $amount = $row['qty'] * $row['rate'];
        $net_amount = ($row['type'] == "buy") 
                        ? $amount + $row['charges'] 
                        : $amount - $row['charges'];

        $data[] = [
            "trade_id" => $row['trade_id'],
            "date" => $row['date'],
            "id" => $row['id'],
            "name" => $row['customer_name'],
            "type" => $row['type'],
            "trade_no" => $row['trade_no'],
            "stock_id" => $row['stock_id'],
            "symbol" => $row['symbol'],
            "stock_name" => $row['stock_name'],
            "qty" => $row['qty'],
            "rate" => $row['rate'],
            "amount" => $amount,
            "charges" => $row['charges'],
            "net_amount" => $net_amount,
            "comment" => $row['comment']
        ];
    }

    echo json_encode($data);
} else {
    echo json_encode([]);
}

$conn->close();
?>
