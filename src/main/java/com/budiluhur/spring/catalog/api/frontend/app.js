
const API_URL = "http://localhost:8080/api/products";

// CEK TOKEN LOGIN
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

// HEADER AUTENTIKASI
function getHeaders(json = false) {
    // Ambil token terbaru setiap request
    const currentToken = localStorage.getItem("token");

    const headers = {
        "Authorization": `Bearer ${currentToken}`
    };

    if (json) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

// ELEMENT HTML
const tableBody = document.getElementById("productTableBody");
const productForm = document.getElementById("productForm");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const refreshButton = document.getElementById("refreshButton");
const logoutButton = document.getElementById("logoutButton");

let isEditing = false;
let editingId = null;

// MENANGANI TOKEN KEDALUWARSA
function checkUnauthorized(response) {
    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        window.location.href = "login.html";
        return true;
    }

    return false;
}

// MENAMPILKAN SEMUA PRODUK
async function loadProducts() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: getHeaders()
        });

        if (checkUnauthorized(response)) return;

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const products = await response.json();

        tableBody.replaceChildren();

        if (products.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();

            cell.colSpan = 4;
            cell.className = "text-center text-muted";
            cell.textContent = "Belum ada produk.";

            return;
        }

        products.forEach((product) => {
            const row = tableBody.insertRow();

            row.insertCell().textContent = product.id;
            row.insertCell().textContent = product.name;
            row.insertCell().textContent =
                `Rp ${Number(product.price).toLocaleString("id-ID")}`;

            const actionCell = row.insertCell();
            actionCell.className = "text-nowrap";

            // TOMBOL EDIT
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "btn btn-warning btn-sm me-2";

            editButton.addEventListener("click", () => {
                editProduct(product);
            });

            actionCell.appendChild(editButton);

            // TOMBOL DELETE
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "btn btn-danger btn-sm";

            deleteButton.addEventListener("click", () => {
                deleteProduct(product.id);
            });

            actionCell.appendChild(deleteButton);
        });

    } catch (error) {
        alert(`Gagal memuat produk: ${error.message}`);
    }
}

// TAMBAH ATAU UPDATE PRODUK
productForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const productData = {
        id: productId.value.trim(),
        name: productName.value.trim(),
        price: Number(productPrice.value)
    };

    try {
        const url = isEditing
            ? `${API_URL}/${encodeURIComponent(editingId)}`
            : API_URL;

        const method = isEditing ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: getHeaders(true),
            body: JSON.stringify(productData)
        });

        if (checkUnauthorized(response)) return;

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}. Periksa data.`);
        }

        const savedProduct = await response.json();

        alert(
            isEditing
                ? `Produk ${savedProduct.name} berhasil diperbarui.`
                : `Produk ${savedProduct.name} berhasil disimpan.`
        );

        resetForm();
        await loadProducts();

    } catch (error) {
        alert(`Gagal menyimpan produk: ${error.message}`);
    }
});

// EDIT PRODUK
function editProduct(product) {
    isEditing = true;
    editingId = product.id;

    productId.value = product.id;
    productName.value = product.name;
    productPrice.value = product.price;

    productId.readOnly = true;

    formTitle.textContent = "Edit Produk";
    submitButton.textContent = "Update Produk";
    submitButton.className = "btn btn-success";

    cancelButton.hidden = false;

    productForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// DELETE PRODUK
async function deleteProduct(id) {
    const confirmation = confirm(
        `Apakah kamu yakin ingin menghapus produk dengan ID ${id}?`
    );

    if (!confirmation) return;

    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        if (checkUnauthorized(response)) return;

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        alert(`Produk dengan ID ${id} berhasil dihapus.`);

        if (isEditing && editingId === id) {
            resetForm();
        }

        await loadProducts();

    } catch (error) {
        alert(`Gagal menghapus produk: ${error.message}`);
    }
}

// RESET FORM
function resetForm() {
    productForm.reset();

    isEditing = false;
    editingId = null;

    productId.readOnly = false;

    formTitle.textContent = "Tambah Produk";
    submitButton.textContent = "Simpan Produk";
    submitButton.className = "btn btn-primary";

    cancelButton.hidden = true;
}

// BATAL EDIT
cancelButton.addEventListener("click", resetForm);

// REFRESH PRODUK
refreshButton.addEventListener("click", loadProducts);

// LOGOUT
logoutButton.addEventListener("click", function () {
    if (confirm("Apakah kamu yakin ingin logout?")) {
        localStorage.removeItem("token");
        localStorage.removeItem("username");

        window.location.href = "login.html";
    }
});

// JALANKAN APLIKASI
loadProducts();
