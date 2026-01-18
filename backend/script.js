let accountList = [];
let accounts_data = [];  // Raw data from PHP


fetch("backend/fetchallaccounts.php")
  .then(res => res.json())
  .then(data => {

    accounts_data = data; // Store raw data globally
    console.log("✅ Accounts data loaded: <br> " + accounts_data);
    
    // Optional: Format for autocomplete list
    accountList = accounts_data.map(acc => 
      `${acc.name} | ${acc.demate}`
    );
  })
  .catch(err => console.error("Error fetching account data:", err));

function filterAccounts() {
  const input = document.getElementById("trade_account");
  const suggestionsBox = document.getElementById("accountSuggestions");
  const value = input.value.toLowerCase();

  suggestionsBox.innerHTML = "";
  if (!value) return;

  const filtered = accountList.filter(acc => acc.toLowerCase().includes(value));

  filtered.forEach(acc => {
    const option = document.createElement("div");
    option.textContent = acc;
    option.classList.add("suggestion-item");
    option.onclick = () => {
      input.value = acc;
      suggestionsBox.innerHTML = "";

      // Match back to raw object
      const selected = accounts_data.find(obj =>
        acc.startsWith(obj.name + " | " + obj.demate)
      );

      if (selected) {
        document.getElementById("trade_no").value = selected.trade_no;
        // You can also auto-fill other fields here like:
        // document.getElementById("ben_id").value = selected.ben_id;
      }
    };
    suggestionsBox.appendChild(option);
  });
}

function filterStocks() {
  const input = document.getElementById("stockSymbol");
  const suggestionsBox = document.getElementById("stocksSuggestions");
  const value = input.value.toLowerCase();

  suggestionsBox.innerHTML = "";
  if (!value) return;

  const filtered = stocksList.filter(stock =>
    stock.stock_name.toLowerCase().includes(value) ||
    stock.symbol.toLowerCase().includes(value) ||
    (stock.stock_id && stock.stock_id.toLowerCase().includes(value))
  );

  filtered.forEach(stock => {
    const option = document.createElement("div");
    option.textContent = `${stock.stock_name} | ${stock.symbol} | ${stock.stock_id}`;
    option.classList.add("suggestion-item");
    option.onclick = () => {
      input.value = `${stock.stock_name} | ${stock.symbol}`;
      suggestionsBox.innerHTML = "";

      // Optional: Autofill stock_id field
      const stock_idField = document.getElementById("stock_id");
      if (stock_idField) {
        stock_idField.value = stock.stock_id;
        stock_idField.blur(); // Remove focus
      }
    };
    suggestionsBox.appendChild(option);
  });
}




function calculateNetAmount() {
  const quantity = parseFloat(document.getElementById("quantity_new_trade").value) || 0;
  const rate = parseFloat(document.getElementById("rate_new_trade").value) || 0;
  const brokerage = parseFloat(document.getElementById("brokerage").value) || 0;

  const amount = quantity * rate;
  document.getElementById("amount_new_trade").value = amount.toFixed(2);

  const netAmount = (quantity * rate) + brokerage;
  document.getElementById("net_amount_new_trade").value = netAmount.toFixed(2);
}


function convertToIndiaNumberFormat(value) {
  return value.toLocaleString('en-IN');
}













async function downloadPDF(divId, fileName) {
    const element = document.getElementById(divId);

    // 🚫 Hide all buttons with class 'default_btn' inside the div
    const buttons = element.querySelectorAll('.default_btn');
    buttons.forEach(btn => btn.style.display = 'none');

    // ✅ Capture the element
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true
    });

    // 📸 Convert to image
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('l', 'mm', 'a4');

    // 🔢 Dimensions
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // 🖼️ Add image
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, imgHeight);

    // 🧾 Add Footer (at bottom)
    const footerY = Math.min(imgHeight + 10, pdfHeight - 10); // avoid overflow

    const now = new Date();
    const dateTime = now.toLocaleString(); // e.g., "24/07/2025, 7:58:34 PM"

    pdf.setFontSize(10);
    pdf.text(`File: ${fileName}.pdf`, 10, footerY);
    pdf.text(`CodeMaster`, pdfWidth / 2, footerY, { align: 'center' });
    pdf.text(`${dateTime}`, pdfWidth - 10, footerY, { align: 'right' });

    // 💾 Save PDF
    pdf.save(fileName + '_' + Date.now() + '.pdf');

    // 🔁 Restore buttons
    buttons.forEach(btn => btn.style.display = '');
    notifyUser(`✅ ${fileName} exported successfully!`, "success");
}

function toggleSubmenu(id) {
  const menu = document.getElementById(id);
  menu.classList.toggle('hidden');
}


async function tableToPDF(table_id, title) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape" });

  // 🔹 Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, 15, 20);

  const table = document.getElementById(table_id);
  if (!table) {
    notifyUser?.("⚠️ Table not found!", "error");
    alert("⚠️ Table not found!");
    return;
  }

  const pageWidth = doc.internal.pageSize.getWidth();

  // 🔹 Footer Function
  const footerText = (page) => {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const y = doc.internal.pageSize.getHeight() - 10;

    doc.text("CodeMaster", 15, y);
    doc.text("TraSys", pageWidth / 2, y, { align: "center" });
    doc.text(`Page ${page}`, pageWidth - 15, y, { align: "right" });
  };

  // 🔹 Create table without row colors
  doc.autoTable({
    html: `#${table_id}`,
    startY: 30,
    styles: {
      fontSize: 10,
      textColor: [0, 0, 0],      // Black text
      fillColor: [255, 255, 255] // White background
    },
    headStyles: {
      fillColor: [0, 0, 0],      // Black header background
      textColor: [255, 255, 255] // White header text
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255] // White rows (no striping)
    },
    didDrawPage: function (data) {
      footerText(doc.internal.getNumberOfPages());
    }
  });

  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, "");
  doc.save(`${title.replace(/\s+/g, "_")}_${timeStr}.pdf`);
}
