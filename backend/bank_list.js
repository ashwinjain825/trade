let bankList = [];
let bankListSorted = [];

function fetch_allbanks() {
    fetch('backend/fetchallbanks.php')
      .then(response => response.json())
      .then(data => {
        bankList = data;
        bankListSorted = [...bankList]; // Create a copy for sorting
        update_bank_list_table(bankListSorted); // Update the table with fetched data
        console.log("✅ Bank list refreshed successfully!", bankListSorted);
      })
      .catch(error => console.error('Error:', error));
}

fetch_allbanks();




let bankDetails = {};



function searchBankNewBankForm() {
    const ifsc_new_bank = document.getElementById('Bank_ifsc_for_search_new_bank_form').value;
    const url = `https://ifsc.razorpay.com/${ifsc_new_bank}`;

    fetch(url)
    .then(response => {
        if (!response.ok) throw new Error("Invalid IFSC Code");
        return response.json();
    })
    .then(data => {
        bankDetails = {
            ifsc: ifsc_new_bank,
            bank_name: data.BANK,
            branch_name: data.BRANCH,
            bank_symbol: data.BANKCODE,
            city: data.CITY,
            bank_state: data.STATE,
            centre: data.CENTRE,
            district: data.DISTRICT,
            bank_address: data.ADDRESS,
            branch_mob: data.CONTACT || "N/A",

        };

        document.getElementById('bank_name_new_bank_form').value = bankDetails.bank_name;
        document.getElementById('branch_name_new_bank_form').value = bankDetails.branch_name;
        document.getElementById('bank_symbol_new_bank_form').value = bankDetails.bank_symbol;
        document.getElementById('city_new_bank_form').value = bankDetails.city;
        document.getElementById('state_new_bank_form').value = bankDetails.bank_state;
        document.getElementById('center_code_new_bank_form').value = bankDetails.centre;
        document.getElementById('district_new_bank_form').value = bankDetails.district;
        document.getElementById('bank_address_new_bank_form').value = bankDetails.bank_address;
        document.getElementById('branch_mob_new_bank_form').value = bankDetails.branch_mob;
        console.log("🏦 Bank Details:", bankDetails);
        notifyUser("Bank details fetched successfully!", "success");
    })
    .catch(error => notifyUser("Error : " + error.message, 'error'));
    
}

function submitNewBank() {
    if (
    !bankDetails.ifsc ||
    !bankDetails.bank_name ||
    !bankDetails.bank_symbol ||
    !bankDetails.branch_name ||
    !bankDetails.city ||
    !bankDetails.district ||
    !bankDetails.centre ||
    !bankDetails.bank_state ||
    !bankDetails.bank_address ||
    !bankDetails.branch_mob
  ) {
    alert("Please fill all required bank fields 🚫");
    return;
  }

  // 📦 Prepare FormData
  const formData = new FormData();
  formData.append("ifsc", bankDetails.ifsc);
  formData.append("bank_name", bankDetails.bank_name);
  formData.append("bank_symbol", bankDetails.bank_symbol);
  formData.append("branch_name", bankDetails.branch_name);
  formData.append("city", bankDetails.city);
  formData.append("district", bankDetails.district);
  formData.append("centre", bankDetails.centre);
  formData.append("bank_state", bankDetails.bank_state);
  formData.append("bank_address", bankDetails.bank_address);
  formData.append("branch_mob", bankDetails.branch_mob);

  // 🚀 Send to backend
  fetch("backend/add_bank.php", {
    method: "POST",
    body: formData
  })
    .then(res => res.text())
    .then(data => {
      if (data === "success") {
        notifyUser("✅ Bank added successfully!", "success");
        fetch_allbanks();
       
      } else {
        notifyUser(data, "error");
      }
    })
    .catch(err => {
      console.error("❌ JS Fetch Error:", err);
      notifyUser("❌ JS Error: " + err.message, "error");
    });
}


function update_bank_list_table(data){
    document.getElementById('bank_list_widget').innerHTML = '<h2>Banks to Deal With</h2>';
    
    data.forEach(bank=>{
        let combined = (
        `${bank.bid}${bank.bank_name}${bank.bank_symbol}${bank.ifsc.toUpperCase()}${bank.branch_name}${bank.city}${bank.district}${bank.centre}${bank.bank_state}${bank.bank_address}${bank.branch_mob}`
        ).replace(/\s+/g, '');
        let bank_form_in_table = `
            <table id="bank_single_data_table" class="default_table" data-bank_search="${combined}">
                <tbody id="bank_list_body">
                    <tr>
                       
                        <td colspan="2">BID : ${bank.bid}</td>
                        <td colspan="3">${bank.bank_name}</td>
                        <td colspan="1">${bank.bank_symbol}</td>
                    </tr>
                    <tr>
                        <td colspan="2">${bank.ifsc.toUpperCase()}</td>
                        <td colspan="3">${bank.branch_name}</td>
                        <td colspan="1">City : ${bank.city}</td>
                    </tr>
                    <tr>
                        <td colspan="2">District : ${bank.district}</td>
                        <td colspan="3">Centre : ${bank.centre}</td>
                        <td colspan="1">State : ${bank.bank_state}</td>
                    </tr>
                    <tr>
                        <td colspan="5">${bank.bank_address}</td>
                        <td colspan="2">Mob : ${bank.branch_mob}</td>
                    </tr>
                    
                </tbody>
            </table>
        `;

        document.getElementById('bank_list_widget').innerHTML += bank_form_in_table;

    })
}

function fetchbankForDelDetails(event) {
    event.preventDefault(); // always do this first

    let bid_to_del = document.getElementById('bank_id_for_del').value;
    let tableAreaForBankDel = document.getElementById('delete_bank_subdiv_table');

    let bank = bankList.find(b => b.bid === bid_to_del);

    if (!bank) {
        tableAreaForBankDel.innerHTML = `<p>❌ No bank found with BID: ${bid_to_del}</p>`;
        notifyUser('No Bank found with BID : ' + bid_to_del, 'error');
        return;
    }

    let combined = `${bank.bid}${bank.bank_name}${bank.bank_symbol}${bank.ifsc.toUpperCase()}${bank.branch_name}${bank.city}${bank.district}${bank.centre}${bank.bank_state}${bank.bank_address}${bank.branch_mob}`.replace(/\s+/g, '');

    let table = `
    <table id="bank_single_data_table_forDel" class="default_table" data-bank_search="${combined}">
        <tbody id="bank_list_body_forDel">
            <tr>
                <td colspan="2">BID : ${bank.bid}</td>
                <td colspan="3">${bank.bank_name}</td>
                <td colspan="1">${bank.bank_symbol}</td>
            </tr>
            <tr>
                <td colspan="2">${bank.ifsc.toUpperCase()}</td>
                <td colspan="3">${bank.branch_name}</td>
                <td colspan="1">City : ${bank.city}</td>
            </tr>
            <tr>
                <td colspan="2">District : ${bank.district}</td>
                <td colspan="3">Centre : ${bank.centre}</td>
                <td colspan="1">State : ${bank.bank_state}</td>
            </tr>
            <tr>
                <td colspan="5">${bank.bank_address}</td>
                <td colspan="2">Mob : ${bank.branch_mob}</td>
            </tr>
        </tbody>
    </table>
    <br>
    <button name="Submit_bank_for_del_btn" class="default_btn" id="submit_bank_for_del_btn" onclick="submitbankForDelDetails(${bid_to_del})">Delete Bank Details</button>
    `;

    tableAreaForBankDel.innerHTML = table; // ✅ correct way
    notifyUser('Bank found with BID : ' + bid_to_del, 'success');
}


function submitbankForDelDetails(bid_to_del){
    let query = 'DELETE FROM bank_list WHERE bid=' + bid_to_del;

    const formData = new FormData();
    formData.append("query", query);

    fetch("backend/sql_runner.php", {
      method: "POST",
      body: formData
    })
    .then(res => res.json())
    .then(result => {
      if (result === "success") {
        fetch_allbanks();
        // Notify user and refresh stock list
        notifyUser("Bank deleted successfully", "success");
        let tableAreaForBankDel = document.getElementById('delete_bank_subdiv_table')
        tableAreaForBankDel.innerHTML = '';
      } else {
        notifyUser(result, "error");
      }
    })
    .catch(err => {
      notifyUser("Unexpected error!", "error");
      console.error(err);
    });
}