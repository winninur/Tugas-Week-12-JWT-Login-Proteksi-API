
const API_URL = "http://localhost:8080/api/auth/login";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

// PROSES LOGIN
loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Memproses...";

    message.textContent = "";

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result === "string"
                    ? result
                    : result.message || "Username atau password salah."
            );
        }

        // MENGAMBIL TOKEN JWT
        const token = result.token;

        if (!token) {
            throw new Error("Token tidak ditemukan dari backend.");
        }

        // MENYIMPAN TOKEN JWT
        localStorage.setItem("jwtToken", token);
        localStorage.setItem("username", username);

        message.className = "text-success text-center mt-3";
        message.textContent = "Login berhasil!";

        // PINDAH KE HALAMAN KATALOG
        window.location.href = "index.html";

    } catch (error) {

        message.className = "text-danger text-center mt-3";
        message.textContent = error.message;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});
