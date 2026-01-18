let accountsList = [];


function refreshAccountsList() {
    fetch('backend/fetchallaccounts.php')
      .then(response => response.json())
      .then(data => {
        accountsList = data;    
        sortAccountsListByID();
        update_account_list_table(accountsList); // Update the table with fetched data display
        console.log("✅ Account list refreshed successfully!", accountsList);
      })
      .catch(error => console.error('Error:', error));
}


function sortAccountsListByID() {
    accountsList.sort((a, b) => { {
        const idA = a.id ?? "";
        const idB = b.id ?? "";
        return idA.localeCompare(idB, undefined, {numeric: true});
    }});
}
function update_account_list_table(accountsListtoShow) {
    const twidget = document.getElementById("accounts_list_widget");
    if (!twidget) return; // guard

    twidget.innerHTML = "";

    function getBankDetails(bid, dataType) {
        if (!Array.isArray(bankList)) return "N/A";
        // normalize types to avoid === mismatches
        const bank = bankList.find(b => String(b.bid) === String(bid));
        if (!bank) return "N/A";

        switch (dataType) {
            case 'name':    return bank.bank_name ?? "N/A";
            case 'branch':  return bank.branch_name ?? bank.branch ?? "N/A";
            case 'address': return bank.bank_address ?? "N/A";
            case 'city':    return bank.city ?? "N/A";
            case 'center':  return bank.center ?? "N/A";
            case 'district':return bank.district ?? "N/A";
            case 'state':   return bank.bank_state ?? "N/A";
            case 'mobile':  return bank.branch_mobile ?? bank.bank_mob ?? "N/A";
            case 'ifsc':    return bank.ifsc ?? "N/A";
            default:        return "N/A";
        }
    }

    function getCustomerDetails(id, dataType) {
        if (!Array.isArray(customersList)) return "N/A";
        // normalize types to avoid === mismatches
        const customer = customersList.find(c => String(c.id) === String(id));
        if (!customer) return "N/A";
        switch (dataType) {
            case 'name':    return customer.name ?? "N/A";
            default:        return "N/A";
        }
    }

    //function to capitalize each letter of a alpha numeric string
    function toCaps(str) {
        return (str ?? "").toUpperCase();
    }

    //Data Shortner eg. converting abcdefghijklmnop to abcd...
    function shortName(name, maxLength = 20) {
        if ((name ?? "").length <= maxLength) return name;
        return name.substring(0, maxLength) + "...";
    }
    twidget.innerHTML += `<h2>Accounts List (Total: ${accountsListtoShow.length})</h2>`;

    accountsListtoShow.forEach(account => {
        const cust = account.cust_id ?? "N/A";
        const bid  = account.bid ?? "";
        const accNo = account.account_number ?? "N/A";
        const contact = account.email_mob ?? account.email ?? account.bank_mob ?? "N/A";
        twidget.innerHTML += `
            <table id="accounts_table${cust}" class="default_table accounts_table">
                <tbody>
                    <tr>
                        <td colspan="1">${cust}</td>
                        <td colspan="1">${getCustomerDetails(account.id, 'name') ?? "N/A"}</td>
                        <td colspan="1">Mob : ${contact}</td>
                        <td colspan="1"><button class="default_btn" onclick="convertBankToJPG('${getCustomerDetails(account.id, 'name') ?? "N/A"}','${accNo}', '${getBankDetails(bid, 'name')}', '${toCaps(getBankDetails(bid, 'ifsc'))}', '${shortName(getBankDetails(bid, 'branch'))}', '${shortName(toCaps(getBankDetails(bid, 'address')))}')">Export</button></td>
                    </tr>
                    <tr>
                        <td colspan="1">${getBankDetails(bid, 'name')}</td>
                        <td colspan="1">${toCaps(getBankDetails(bid, 'ifsc'))}</td>
                        <td colspan="2">A/c : ${accNo}</td>
                    </tr>
                    <tr>
                        <td colspan="1">${getBankDetails(bid, 'city')} ${getBankDetails(bid, 'state')}</td>
                        <td colspan="3">${toCaps(getBankDetails(bid, 'address'))}</td>
                    </tr>
                    
                </tbody>
            </table>
            <br>
        `;
    });
}
