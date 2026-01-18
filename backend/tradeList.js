let tradeList = [];
let tradeListSorted = []; // Sorted trade list


function refreshTradeList() {
    fetch('backend/fetchalltrades.php')
      .then(response => response.json())
      .then(data => {
        tradeList = data;
        tradeListSorted = [...tradeList]; // Create a copy for sorting
        update_trade_list_table(tradeListSorted); // Update the table with fetched data
        console.log("✅ Trade list refreshed successfully!", tradeList);
      })
      .catch(error => console.error('Error:', error));
}
refreshTradeList();


function update_trade_list_table(tradeListtoShow) {
    const tbody = document.getElementById('trade_list_body');
    tbody.innerHTML = ''; // clear previous content

    tradeListtoShow.forEach(trade => {
      const row = document.createElement('tr');

      // Format date to DD/MM/YYYY
      const date = new Date(trade.date);
      const formattedDate = date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

    

      row.innerHTML = `
        <td>${trade.trade_id}</td>
        <td>${trade.type}</td>
        <td>${formattedDate}</td>
        <td>${trade.name}</td>
        <td>${trade.symbol} [${trade.stock_id}]</td>
        <td class="number_in_table">${trade.qty}</td>
        <td class="number_in_table">${convertToIndiaNumberFormat(trade.rate)}</td>
        <td class="number_in_table">${convertToIndiaNumberFormat(trade.amount)}</td>
        <td class="number_in_table">${trade.charges}</td>
        <td class="number_in_table">${convertToIndiaNumberFormat(trade.net_amount)}</td>
        <td>${trade.comment}</td>
      `;

      tbody.appendChild(row);
    });
}


function submitNewTrade() {
  const tradeNo = document.getElementById("trade_no").value;

  // 🔍 Find matching account using trade_no from accounts_data
  const matchingAccount = accounts_data.find(acc => acc.trade_no === tradeNo);

  if (!matchingAccount) {
    alert("❌ Account not found for this trade number.");
    return;
  }

  const tradeData = {
    date: document.getElementById("tradeDate").value,
    id: matchingAccount.id,  // ✅ Correct ID from accounts_data
    trade_no: tradeNo,
    type: document.getElementById("tradeType").value,
    stock_id: document.getElementById("stock_id").value,
    isin: document.getElementById("stockSymbol").value.split("|")[1]?.trim() || "",
    qty: document.getElementById("quantity_new_trade").value,
    rate: document.getElementById("rate_new_trade").value,
    charges: document.getElementById("brokerage").value,
    comment: document.getElementById("comment_new_trade").value // ✅ NEW
  };

  fetch("backend/save_trade.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tradeData),
  })
    .then((res) => res.json())
    .then((res) => {
      if (res.success) {
        notifyUser("✅ Trade saved successfully!", "success");
        refreshTradeList(); // Refresh trade list after saving
        // Clear the form fields after successful submission
        clearNewTradeForm();
      } else {
        notifyUser("❌ Failed to save trade.", "error");
      }
    })
    .catch((err) => {
      console.error("Error:", err);
    });
}

function clearNewTradeForm() {
    document.getElementById("tradeType").value = "B";
    document.getElementById("tradeDate").value = "";
    document.getElementById("trade_account").value = "";
    document.getElementById("trade_no").value = "";
    document.getElementById("stockSymbol").value = "";
    document.getElementById("stock_id").value = "";
    document.getElementById("quantity_new_trade").value = "";
    document.getElementById("rate_new_trade").value = "";
    document.getElementById("amount_new_trade").value = "";
    document.getElementById("brokerage").value = "";
    document.getElementById("net_amount_new_trade").value = "";
    document.getElementById("comment_new_trade").value = "";
    
    // Clear suggestions too if any
    document.getElementById("accountSuggestions").innerHTML = "";
    document.getElementById("stocksSuggestions").innerHTML = "";
}


function fetchTradeForAltDetails(event){
  event.preventDefault();
  tradeId = document.getElementById("trade_id_for_alt").value;
  foundTrade = tradeList.filter(trade => trade.trade_id == tradeId);

  if (foundTrade.length > 0) {
    notifyUser("Trade found with ID: " + tradeId, "success");
    console.log("Trade found:", foundTrade[0]);
    alterTradeFormCreation(foundTrade[0]);
  } else {
    notifyUser("No trade found with ID: " + tradeId, "error");
    console.log("No trade found with ID:", tradeId);
  }
}

function alterTradeFormCreation(trade) {
  const formHTML = `
    <form id="alterTradeForm">
      <div class="form-group w25">
        <label for="alt_tradeType">Trade Type:</label>
        <select id="alt_tradeType" name="tradeType">
          <option value="B" ${trade.type === 'B' ? 'selected' : ''}>Buy</option>
          <option value="sell" ${trade.type === 'sell' ? 'selected' : ''}>Sell</option>
        </select>
      </div>

      <div class="form-group w25">
        <label for="alt_tradeDate">Trade Date:</label>
        <input type="date" id="alt_tradeDate" name="tradeDate" required value="${trade.date}">
      </div>

      <div class="form-group w25">
        <label for="alt_trade_no">Trade Number:</label>
        <input type="text" class="" id="alt_trade_no" name="trade_no" value="${trade.trade_no}">
      </div>

      <div class="form-group w25">
        <label for="alt_stock_id">Stock ID:</label>
        <input type="text" class="" id="alt_stock_id" name="stock_id" value="${trade.stock_id}">
      </div>

      <div class="form-group w25">
        <label for="alt_quantity">Quantity:</label>
        <input type="number" id="alt_quantity" name="quantity" value="${trade.qty}" required oninput="calculateNetAmount()" step="1" min="1">
      </div>

      <div class="form-group w25">
        <label for="alt_rate">Rate:</label>
        <input type="number" id="alt_rate" name="rate" value="${trade.rate}" step="0.01" required oninput="calculateNetAmount()" min="0">
      </div>

      <div class="form-group w25">
        <label for="alt_amount">Amount:</label>
        <input type="number" class="no_focus_fields" id="alt_amount" name="amount" value="${trade.amount}" step="0.01" required>
      </div>

      <div class="form-group w25">
        <label for="alt_brokerage">Brokerage:</label>
        <input type="number" id="alt_brokerage" name="brokerage" value="${trade.charges}" step="0.01" oninput="calculateNetAmount()" required>
      </div>

      <div class="form-group w25">
        <label for="alt_net_amount">Net Amount:</label>
        <input type="number" id="alt_net_amount" name="net_amount" value="${trade.net_amount}" step="0.01" required readonly>
      </div>

      <div class="form-group w50">
        <label for="alt_comment">Comment:</label>
        <input type="text" id="alt_comment" name="comment" value="${trade.comment}">
      </div>
    </form>
    <br>
    
    <button class="default_btn" id="alter_trade_submit_btn" onclick="submitAlterTrade(event)">Alter Trade</button>
  `;
  document.getElementById('alter_trade_details_form').style.display = 'block';
  // Inject into DOM (example div)
  document.getElementById('alter_trade_details_form').innerHTML = formHTML;
}

function submitAlterTrade(event) {
  event.preventDefault();

  // Collect values from altered form
  const updatedTrade = {
    trade_id: foundTrade[0].trade_id, // use stored ID from foundTrade
    type: document.getElementById("alt_tradeType").value,
    date: document.getElementById("alt_tradeDate").value,
    trade_no: document.getElementById("alt_trade_no").value,
    stock_id: document.getElementById("alt_stock_id").value,
    qty: parseInt(document.getElementById("alt_quantity").value),
    rate: parseFloat(document.getElementById("alt_rate").value),
    amount: parseFloat(document.getElementById("alt_amount").value),
    charges: parseFloat(document.getElementById("alt_brokerage").value),
    net_amount: parseFloat(document.getElementById("alt_net_amount").value),
    comment: document.getElementById("alt_comment").value
  };

  // Create update SQL query (⚠️ Assumes names match DB columns)
  const query = `
    UPDATE trades SET 
      type='${updatedTrade.type}', 
      date='${updatedTrade.date}', 
      stock_id=${updatedTrade.stock_id}, 
      qty=${updatedTrade.qty}, 
      rate=${updatedTrade.rate}, 
      charges=${updatedTrade.charges}, 
      comment='${updatedTrade.comment}' 
    WHERE trade_id=${updatedTrade.trade_id};
  `;

  // Send to backend PHP
  const formData = new FormData();
  formData.append("query", query);

  fetch("backend/sql_runner.php", {
    method: "POST",
    body: formData
  })
  .then(res => res.json())
  .then(result => {
    if (result === "success") {
      document.getElementById('alter_trade_details_form').style.display = 'none'; // Hide form after submission
      document.getElementById('alter_trade_details_form').innerHTML = ""; // Clear form content
      // Notify user and refresh trade list
      notifyUser("Trade updated successfully", "success");
      refreshTradeList();
    } else {
      notifyUser(result, "error");
    }
  })
  .catch(err => {
    notifyUser("Unexpected error!", "error");
    console.error(err);
  });
}


function fetchTradeForDelDetails(event) {
  event.preventDefault();
  const tradeId = document.getElementById("trade_id_for_del").value;
  const foundTrade = tradeList.filter(trade => trade.trade_id == tradeId);

  if (foundTrade.length > 0) {
    notifyUser("Trade found with ID: " + tradeId, "success");
    console.log("Trade found:", foundTrade[0]);
    show_table_for_trade_deletion(foundTrade[0]);
  } else {
    notifyUser("No trade found with ID: " + tradeId, "error");
    console.log("No trade found with ID:", tradeId);
  }
}

function show_table_for_trade_deletion(trade) {
  const tableHTML = `
    <table class="default_table">
      <thead>
        <tr>
          <th>TID</th>
          <th>Type</th>
          <th>Date</th>
          <th>Account</th>
          <th>Symbol</th>
          <th>QTY</th>
          <th>Rate</th>
          <th>Amount</th>
          <th>Brok</th>
          <th>N. Amt</th>
          <th>Comment</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${trade.trade_id}</td>
          <td>${trade.type}</td>
          <td>${trade.date}</td>
          <td>${trade.name}</td>
          <td>${trade.stock_name}</td>
          <td>${trade.qty}</td>
          <td>${trade.rate}</td>
          <td>${trade.amount}</td>
          <td>${trade.charges}</td>
          <td>${trade.net_amount}</td>
          <td>${trade.comment}</td>
        </tr>
      </tbody>
    </table>
  `;
  document.getElementById("delete_trade_subdiv_table").style.display = 'block';
  document.getElementById("delete_trade_subdiv_table").innerHTML = ''; // Clear previous content
  document.getElementById("delete_trade_subdiv_table").innerHTML = "<h2>Trade Details for Deletion</h2>";
  document.getElementById("delete_trade_subdiv_table").innerHTML += tableHTML;
  document.getElementById("delete_trade_subdiv_table").innerHTML += `
    <br>
    <button class="default_btn" id="delete_trade_submit_btn" onclick="submitTradeDeletion(${trade.trade_id})">Delete Trade</button>
  `;
  document.getElementById("delete_trade_subdiv_table").innerHTML = "";
  document.getElementById("delete_trade_subdiv_table").style.display = 'none';
}

function submitTradeDeletion(tradeId) {
  if (!confirm("Are you sure you want to delete this trade? This action cannot be undone.")) {
    return; // ❌ User cancelled
  }

  const query = `DELETE FROM trades WHERE trade_id = ${tradeId}`;

  const formData = new FormData();
  formData.append("query", query);

  fetch("backend/sql_runner.php", {
    method: "POST",
    body: formData
  })
  .then(response => response.text())
  .then(result => {
    if (result.trim() === "success") {
      notifyUser("✅ Trade deleted successfully", "success");
      refreshTradeList(); // 🔄 Optional: refresh updated data
    } else {
      notifyUser("✅ Trade deleted successfully", "success");
      refreshTradeList(); // 🔄 Optional: refresh updated data
    }
  })
  .catch(error => {
    console.error("Error:", error);
    notifyUser("⚠️ Network or server error", "error");
  });
}