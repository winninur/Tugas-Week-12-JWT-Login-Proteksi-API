
const API_URL = "http://localhost:8080/api/auth/login";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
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

        // Membaca response dengan aman
        const responseText = await response.text();
        let result = {};

        if (responseText) {
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { message: responseText };
            }
        }

        // CEK LOGIN
        if (!response.ok) {
            throw new Error(
                result.message || "Username atau password salah."
            );
        }

        // MENGAMBIL TOKEN JWT
        const token = result.token || result.accessToken;

        if (!token) {
            throw new Error("Token tidak ditemukan dari backend.");
        }

        // MENYIMPAN TOKEN LOGIN
        localStorage.setItem("token", token);
        localStorage.setItem("username", username);

        message.className = "text-success text-center mt-3";
        message.textContent = "Login berhasil!";

        // PINDAH KE HALAMAN KATALOG
        window.location.href = "index.html";

    } catch (error) {
        console.error("Login error:", error);

        message.className = "text-danger text-center mt-3";

        if (error instanceof TypeError) {
            message.textContent =
                "Backend tidak dapat dihubungi. Pastikan Spring Boot berjalan.";
        } else {
            message.textContent = error.message;
        }

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
