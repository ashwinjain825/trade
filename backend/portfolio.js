let portfolio = []; // Global portfolio array

function fetchPortfolio() {
  const portfolioMap = {};

  tradeList.forEach(trade => {
    const stockId = trade.stock_id;
    const stockName = trade.stock_name;
    const account = trade.name;
    const qty = parseFloat(trade.qty);
    const isBuy = trade.type === "B";

    if (!portfolioMap[stockId]) {
      portfolioMap[stockId] = {
        stock_id: stockId,
        stock_name: stockName,
        total_qty: 0,
        accounts: {}
      };
    }

    const actualQty = isBuy ? qty : -qty;

    portfolioMap[stockId].total_qty += actualQty;

    if (!portfolioMap[stockId].accounts[account]) {
      portfolioMap[stockId].accounts[account] = 0;
    }
    portfolioMap[stockId].accounts[account] += actualQty;
  });

  // 🔥 Filter out stocks with zero total_qty
  portfolio = Object.values(portfolioMap).filter(stock => stock.total_qty !== 0);

  renderPortfolioTable();
  return portfolio;
}

function get_buy_valuation() {
  let totalBuyValue = 0;

  portfolio.forEach(stock => {
    const accountNames = Object.keys(stock.accounts);

    accountNames.forEach(account => {
      const qty = stock.accounts[account];
      const rate = getAverageRate(stock.stock_id, account);
      totalBuyValue += qty * rate;
    });
  });

  return totalBuyValue;
}

function get_current_valuation(){
  return 0;
}

function renderPortfolioTable() {
  update_porfolio_data();
  const tbody = document.getElementById("portfolio_body");
  tbody.innerHTML = ""; // Clear previous rows
  

  portfolio.forEach(stock => {
    const tradingStock = stocksList.find(item => item.stock_id == stock.stock_id);
    const accountNames = Object.keys(stock.accounts);
    const rowSpan = accountNames.length;

    accountNames.forEach((account, index) => {
      let qty = stock.accounts[account];
      let rate = getAverageRate(stock.stock_id, account); // You may define this if needed
      let bValue = qty * rate;

      rate = convertToIndiaNumberFormat(rate);
      bValue = convertToIndiaNumberFormat(bValue);
      const cRate = tradingStock.cprice || 0; 
      const cValue = qty * cRate;

      const tr = document.createElement("tr");

      if (index === 0) {
        tr.innerHTML = `
          <td rowspan="${rowSpan}">${stock.stock_id}</td>
          <td rowspan="${rowSpan}">${stock.stock_name}</td>
          <td>${account}</td>
          <td class='td_having_number'>${qty}</td>
          <td class='td_having_number'>${rate}</td>
          <td class='td_having_number'>${bValue}</td>
          <td class='td_having_number'>${cRate}</td>
        `;
      } else {
        tr.innerHTML = `
          <td>${account}</td>
          <td class='td_having_number'>${qty}</td>
          <td class='td_having_number'>${rate}</td>
          <td class='td_having_number'>${bValue}</td>
          <td class='td_having_number'>${cRate}</td>
        `;
      }

      tbody.appendChild(tr);
    });
  });
}


function getAverageRate(stock_id, account) {
  let totalQty = 0;
  let totalAmount = 0;

  tradeList.forEach(trade => {
    if (
      trade.stock_id === stock_id &&
      trade.name === account &&
      trade.type === "B"
    ) {
      const qty = parseFloat(trade.qty);
      const rate = parseFloat(trade.rate);

      totalQty += qty;
      totalAmount += qty * rate;
    }
  });

  return totalQty > 0 ? (totalAmount / totalQty) : 0;
}


function getCurrentStockData(symbol){
    fetch("backend/stock_current_data.php", {
    method: "POST",
    headers: {
        "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "symbol=" + encodeURIComponent(symbol)
    })
    .then(res => res.json())
    .then(data => {
        console.log("📈 Current Price:", data.current_price);
        console.log("🔺 Day High:", data.day_high);
        console.log("🔻 Day Low:", data.day_low);
    })
    .catch(err => console.error("❌ Error:", err));

}



function update_porfolio_data(){
  document.getElementById('total_inv').value = convertToIndiaNumberFormat(get_buy_valuation());
  document.getElementById('valuation').value = convertToIndiaNumberFormat(get_current_valuation());
  document.getElementById('unrealised_gain_loss').value = convertToIndiaNumberFormat(get_current_valuation() - get_buy_valuation());
}