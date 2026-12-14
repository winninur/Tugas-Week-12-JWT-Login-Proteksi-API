
const API_URL = "http://localhost:8080/api/products";

// CEK TOKEN LOGIN
const token = localStorage.getItem("jwtToken");

if (!token) {
    window.location.href = "login.html";
}

// REQUEST API DENGAN JWT
async function requestApi(url, options = {}) {
    const jwtToken = localStorage.getItem("jwtToken");

    const headers = {
        ...options.headers,
        "Authorization": `Bearer ${jwtToken}`
    };

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        localStorage.removeItem("username");
        window.location.href = "login.html";
        throw new Error("Sesi login berakhir. Silakan login kembali.");
    }

    if (response.status === 403) {
        throw new Error("Akses ditolak.");
    }

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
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

// MENAMPILKAN SEMUA PRODUK
async function loadProducts() {
    try {
        const products = await requestApi(API_URL);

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

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "btn btn-warning btn-sm me-2";
            editButton.addEventListener("click", () => editProduct(product));
            actionCell.appendChild(editButton);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.addEventListener("click", () => deleteProduct(product.id));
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

        const savedProduct = await requestApi(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(productData)
        });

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
        await requestApi(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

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
        localStorage.removeItem("jwtToken");
        localStorage.removeItem("username");

        window.location.href = "login.html";
    }
});

// JALANKAN APLIKASI
loadProducts();
