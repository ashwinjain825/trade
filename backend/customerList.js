let customersList = [];


function refreshCustomersList() {
    fetch('backend/fetchallcustomers.php')
      .then(response => response.json())
      .then(data => {
        customersList = data;
        customersListSorted = [...customersList]; // Create a copy for sorting
        update_customer_list_table(customersListSorted); // Update the table with fetched data
        console.log("✅ Customer list refreshed successfully!", customersList);
      })
      .catch(error => console.error('Error:', error));
}
refreshCustomersList();

function update_customer_list_table(customersListtoShow) {
        const tbody = document.getElementById("customer_list_body");
        tbody.innerHTML = ""; // Clear previous rows

        //add function to convert 11-01-1990 to 01 Nov 1990
        function formatDate(dateString) {
            const [year, month, day] = dateString.split("-");
            const date = new Date(year, month - 1, day);
            const options = { year: 'numeric', month: 'short', day: '2-digit' };
            return date.toLocaleDateString('en-US', options);
        }


        customersListtoShow.forEach(customer => {
            const row = document.createElement("tr");
            row.innerHTML = `
            <td>${customer.id}</td>
            <td>${customer.name}</td>
            <td>${formatDate(customer.dob)}</td>
            <td>${customer.pan}</td>
            <td>${customer.aadhaar}</td>
            <td>${customer.email_mob}</td>
            <td>${customer.email}</td>
            `;
            tbody.appendChild(row);
        });
}