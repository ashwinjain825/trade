
let currentUser= '';
let menu_to_open = 11;
let time_of_expiry = 600000; // 10min
async function verify_credentials(usernameInput, mpinInput) {
    const loginData = {
        usernameInput: usernameInput,
        mpinInput: mpinInput
    };

    try {
        const res = await fetch("backend/verify_cred.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData),
        });

        const data = await res.json();

        if (data.success) {
            localStorage.setItem("usernameInput", usernameInput);
            localStorage.setItem("time", Date.now());
            loginSuccess(usernameInput);
            return true;
        } else {
            notifyUser("Invalid credentials", "error");
            document.getElementById('login_mpin').value = '';
            return false;
        }

    } catch (err) {
        console.error("Error:", err);
        return false;
    }
}

async function loginAttempt() {
    const usernameInput = document.getElementById('login_username').value;
    const mpinInput = document.getElementById('login_mpin').value;
    await verify_credentials(usernameInput, mpinInput);
}

function loginSuccess(username) {
    notifyUser(`Welcome ${username} to TraSys`, "success");
    document.getElementById('sidebar_hider').style.display = 'none';
    document.getElementById('username').innerHTML = '@' + username;   
    currentUser = username;
    openMenu(menu_to_open);  
}

function check_auto_login() {
    const usernameFromLocal = localStorage.getItem("usernameInput");
    const timeFromLocal = Number(localStorage.getItem("time"));
    const now = Date.now();

    if (usernameFromLocal && (now - timeFromLocal < time_of_expiry)) {
        loginSuccess(usernameFromLocal);
        localStorage.setItem('time', Date.now());
    } else {
        console.log("Local login data expired !!!");
    }
}

function logout() {
    localStorage.removeItem("usernameInput");
    localStorage.removeItem("time");
    location.reload(); // or redirect to login page
}




