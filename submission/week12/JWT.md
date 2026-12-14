# Jawaban Pertanyaan JWT

### Question 1: Mengapa JWT lebih baik daripada session-based authentication?

JWT lebih praktis karena tidak perlu menyimpan session di server. Informasi autentikasi disimpan dalam token yang dikirim oleh client setiap melakukan request. JWT juga cocok digunakan untuk REST API dan aplikasi yang membutuhkan komunikasi stateless.

### Question 2: Mengapa secret key harus disimpan di environment variable, bukan di application.properties?

Karena secret key merupakan informasi rahasia yang digunakan untuk membuat dan memverifikasi token JWT. Jika disimpan langsung di application.properties, key berisiko ikut terunggah ke GitHub. Environment variable membuat secret key lebih aman dan terpisah dari kode program.

### Question 3: Mengapa JwtAuthenticationFilter harus berjalan sebelum UsernamePasswordAuthenticationFilter?

Agar token JWT dapat diperiksa terlebih dahulu sebelum proses autentikasi Spring Security. Jika token valid, sistem dapat mengenali pengguna dan memberikan akses ke endpoint yang dilindungi.

### Question 4: Mengapa endpoint `/api/auth/**` harus public, sedangkan `/api/products/**` harus authenticated?

Endpoint `/api/auth/**` harus public agar pengguna dapat melakukan login dan mendapatkan token tanpa harus memiliki token terlebih dahulu. Sedangkan `/api/products/**` harus authenticated agar hanya pengguna yang memiliki token JWT valid yang dapat mengakses data produk.

### Question 5: Mengapa token yang sudah dikirim dari browser masih valid setelah logout di frontend?

Karena logout di frontend hanya menghapus token dari penyimpanan browser seperti localStorage. Token tersebut masih berlaku di sisi server sampai masa berlakunya habis karena JWT bersifat stateless dan tidak otomatis dicabut ketika pengguna logout.
