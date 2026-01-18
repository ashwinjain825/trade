let stocksList = [];  // Assuming this is defined globally

function refreshStocksList() {
    fetch("backend/fetchallstocks.php")
    .then(res => res.json())
    .then(data => {
        stocksList = data;
        stocksList = stocksList.map(obj => ({
          ...obj,
          cprice: 0,
          today_high: 0,
          today_low: 0,
          prev_close: 0,
          prev_open: 0
        }));
        renderStockTable(); // Render stock table after fetching data
        add_currentPriceToStocksList();
        console.log("✅ Stocks data loaded:", stocksList
        );
    })
    .catch(err => {
        console.error("❌ Error fetching stock data:", err);
    });
}

refreshStocksList();







function submitNewStock() {
  const stock_name = document.getElementById("stock_name").value.trim();
  const symbol = document.getElementById("symbol").value.trim();
  const face_value = document.getElementById("face_value").value.trim();
  const exchange = document.querySelector("input[name='exchange']:checked")?.value;
  const instrument_type = document.querySelector("input[name='instrument_type']:checked")?.value;

  if (!stock_name || !symbol || !face_value || !exchange || !instrument_type) {
    alert("Please fill all required fields 🚫");
    return;
  }

  const formData = new FormData();
  formData.append("stock_name", stock_name);
  formData.append("symbol", symbol);
  formData.append("exchange", exchange);
  formData.append("face_value", face_value);
  formData.append("instrument_type", instrument_type);

  fetch("backend/add_stock.php", {
    method: "POST",
    body: formData,
  })
    .then(res => res.text())
    .then(data => {
      if (data === "success") {
        notifyUser("✅ Stock added successfully!", "success");
        clearNewStockForm();
      } else {
        notifyUser("❌ Failed to add stock:\n" + data, "error");
      }
    })
    .catch(err => {
      console.error("❌ JS Fetch Error:", err);
    });
}

function clearNewStockForm() {
  document.getElementById("stock_name").value = "";
  document.getElementById("symbol").value = "";
  document.getElementById("face_value").value = "";
  document.querySelectorAll("input[name='exchange']").forEach(r => r.checked = false);
  document.querySelectorAll("input[name='instrument_type']").forEach(r => r.checked = false);
}

function renderStockTable() {
  const tbody = document.getElementById("stock_list_body");
  tbody.innerHTML = ""; // Clear previous rows

  stocksList.forEach(stock => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${stock.stock_id}</td>  
      <td>${stock.stock_name}</td>
      <td>${stock.symbol}</td>
      <td>${stock.exchange}</td>
      <td>${stock.face_value}</td>
      <td>${stock.instrument_type}</td>
      <td>${stock.last_updated}</td>
    `;
    tbody.appendChild(row);
  });
}


function fetchstockForAltDetails(event){
    event.preventDefault();
    stockId = document.getElementById("stock_id_for_alt").value;
    foundStock = stocksList.filter(stock => stock.stock_id == stockId);

    if (foundStock.length > 0) {
        notifyUser("Stock found with ID: " + stockId, "success");
        console.log("Stock found:", foundStock[0]);
        alterstockFormCreation(foundStock[0]);
    } else {
        notifyUser("No stock found with ID: " + stockId, "error");
        console.log("No stock found with ID:", stockId);
    }
}


function alterstockFormCreation(stock) {
    const formHTML = `
    <form>
        <div class="form-group w50">
            <label for="stock_id_for_alt">Stock ID:</label>
            <input type="text" id="stock_id_alt" name="stock_id_for_alt" required value="${stock.stock_id}" readonly>
        </div>

        <div class="form-group w50">
            <label for="stock_name">Stock Name:</label>
            <input type="text" id="stock_name_alt" name="stock_name" required value="${stock.stock_name}">
        </div>

        <div class="form-group w25">
            <label for="symbol">Symbol:</label>
            <input type="text" id="symbol_alt" name="symbol" required value="${stock.symbol}">
        </div>

        <div class="form-group w25">
            <label for="face_value">Face Value:</label>
            <input type="number" id="face_value_alt" name="face_value" step="0.01" required value="${stock.face_value}">
        </div>

    </form>
    <br>
    <button type="button" id="alt_stock_submit_btn" onclick="submitAltStock()" class="default_btn">Alter Stock</button>
    `;

    // Show and inject the form
    const formContainer = document.getElementById('alter_stock_details_form');
    formContainer.style.display = 'block';
    formContainer.innerHTML = formHTML;
}

function submitAltStock() {
    let updatedStock = {
        stock_id: document.getElementById("stock_id_alt").value,
        stock_name: document.getElementById("stock_name_alt").value.trim(),
        symbol: document.getElementById("symbol_alt").value.trim(),
        face_value: parseFloat(document.getElementById("face_value_alt").value.trim()),
    };


    const query = `
        UPDATE stocks SET 
            stock_name='${updatedStock.stock_name}',
            symbol='${updatedStock.symbol}',
            face_value=${updatedStock.face_value},
            last_updated=NOW()
        WHERE stock_id='${updatedStock.stock_id}';
    `;

    const formData = new FormData();
  formData.append("query", query);

  fetch("backend/sql_runner.php", {
    method: "POST",
    body: formData
  })
  .then(res => res.json())
  .then(result => {
    if (result === "success") {
      document.getElementById('alter_stock_details_form').style.display = 'none'; // Hide form after submission
      document.getElementById('alter_stock_details_form').innerHTML = ""; // Clear form content
      
      // Notify user and refresh stock list
      notifyUser("Stock updated successfully", "success");
      refreshStocksList();
    } else {
      notifyUser(result, "error");
    }
  })
  .catch(err => {
    notifyUser("Unexpected error!", "error");
    console.error(err);
  });

}
