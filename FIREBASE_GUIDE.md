# Panduan Penggunaan Firebase untuk Pemula (Firebase Guide)

Web ini menggunakan **Firebase Authentication** untuk mengelola akun user dan **Firestore** untuk menyimpan data secara real-time.

---

## 0. Struktur File Projek (Project Structure)

Website ini sudah dipisahkan menjadi beberapa file agar lebih rapi dan mudah dikelola:

1.  **[script.js](CitraLink/script.js)**: File utama yang mengatur alur masuk/keluar user dan mengarahkan ke halaman yang benar.
2.  **[js/config.js](CitraLink/js/config.js)**: Berisi kunci API (Credentials) dan inisialisasi awal Firebase.
3.  **[js/auth.js](CitraLink/js/auth.js)**: Berisi fungsi inti untuk Login, Daftar (Register), dan Keluar (Logout).
4.  **[js/firestore.js](CitraLink/js/firestore.js)**: Berisi fungsi inti untuk berkomunikasi dengan Database (Simpan Profil, Ambil Keluhan).
5.  **[js/ui-auth.js](CitraLink/js/ui-auth.js)**: Mengatur interaksi tombol dan form pada halaman Login dan Register.
6.  **[js/ui-dashboard.js](CitraLink/js/ui-dashboard.js)**: Mengatur semua tampilan di dalam Dashboard (Navigasi, Form Keluhan).
7.  **[js/utils.js](CitraLink/js/utils.js)**: Berisi fungsi pembantu seperti format tanggal dan munculnya notifikasi popup.

## 0.2 Struktur Data (Firestore Collections)

Untuk menjalankan website ini, perlu menyiapkan dua **Koleksi (Collections)** utama di Firebase Console:

### 1. Koleksi `users`

Digunakan untuk menyimpan profil lengkap penghuni.

- **Dokumen ID**: Menggunakan `UID` (ID Unik) dari Firebase Authentication.
- **Field (Data)**:
  - `name`: Nama lengkap (String)
  - `email`: Alamat email (String)
  - `phone`: Nomor telepon (String)
  - `cluster`: Nama cluster (String)
  - `houseNumber`: Nomor rumah (String)
  - `house`: Gabungan Cluster + No Rumah (String)
  - `registeredAt`: Tanggal daftar (Timestamp/String)

### 2. Koleksi `complaints`

Digunakan untuk menyimpan laporan atau keluhan dari penghuni.

- **Dokumen ID**: Biarkan Firebase membuat ID otomatis (Auto-ID).
- **Field (Data)**:
  - `userId`: UID pengirim (String) - _Menghubungkan ke koleksi users_
  - `name`: Nama pengirim (String)
  - `type`: Jenis keluhan (Maintenance/Cleaning/dll) (String)
  - `description`: Isi keluhan (String)
  - `status`: Status laporan (Pending/Done) (String)
  - `date`: Tanggal yang terbaca manusia (String)
  - `createdAt`: Waktu server saat data masuk (Server Timestamp)

---

---

## 1. Menyiapkan Koneksi (Setup)

Pastikan sudah melakukan import `db` dari file konfigurasi yang telah kita buat sebelumnya.

```javascript
import { db } from "./js/config.js";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
```

---

## 2. Mengambil Satu Data Saja (Single Document)

Gunakan ini jika tahu ID dokumen spesifik (misal: ID User).

Gunakan `getDoc` untuk mengambil satu data berdasarkan ID yang unik.

```javascript
async function ambilSatuUser(uid) {
  const docRef = doc(db, "users", uid); // Menunjuk ke koleksi "users" dan ID unik
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    console.log("Data ditemukan:", docSnap.data());
    return docSnap.data();
  } else {
    console.log("Data tidak ada!");
    return null;
  }
}
```

---

## 3. Mengambil Seluruh Data dalam Koleksi (All Documents)

Gunakan ini untuk list data tanpa filter.

Gunakan `getDocs` untuk menarik semua data yang ada di dalam sebuah kotak (koleksi).

```javascript
async function ambilSemuaKeluhan() {
  const querySnapshot = await getDocs(collection(db, "complaints"));
  querySnapshot.forEach((doc) => {
    console.log(doc.id, " => ", doc.data());
  });
}
```

---

## 4. Mengambil Data dengan Kondisi (Queries & Filtering)

Kita bisa memfilter data, misalnya hanya keluhan yang "Pending".

Gunakan `query` dan `where` untuk mencari data spesifik (seperti fitur filter).

```javascript
async function cariKeluhanPending() {
  const complaintsRef = collection(db, "complaints");

  // Mencari di mana status sama dengan "Pending"
  const q = query(complaintsRef, where("status", "==", "Pending"));

  const querySnapshot = await getDocs(q);
  querySnapshot.forEach((doc) => {
    console.log(doc.data());
  });
}
```

### Contoh Lain: Filter & Urutan (Ordering)

```javascript
// Mengambil keluhan tipe "Maintenance" dan diurutkan dari yang terbaru
const q = query(
  collection(db, "complaints"),
  where("type", "==", "Maintenance"),
  orderBy("createdAt", "desc"),
);
```

---

## 5. Perubahan Secara Real-time (Real-time Discovery)

Data di halaman web akan update otomatis jika ada perubahan di Database tanpa perlu refresh

Gunakan `onSnapshot` agar webnya selalu kasih data terbaru

```javascript
function pantauKeluhanRealtime() {
  const q = query(collection(db, "complaints"), orderBy("createdAt", "desc"));

  // Fungsi ini akan jalan otomatis setiap ada data baru masuk
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const listData = [];
    querySnapshot.forEach((doc) => {
      listData.push(doc.data());
    });
    console.log("Data terbaru:", listData);
    // Di sini kita bisa memanggil fungsi untuk update tampilan UI
  });

  // Panggil unsubscribe() jika ingin berhenti mendengarkan
}
```

---

## 6. Firebase Authentication (Mengelola Akun)

Authentication digunakan untuk mendaftarkan user baru dan memverifikasi identitas mereka saat login.

### A. Mendaftarkan User Baru (Register)

Gunakan `createUserWithEmailAndPassword` untuk membuat akun baru dengan email dan password.

```javascript
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./js/config.js";

async function daftarUser(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    console.log("User berhasil terdaftar:", userCredential.user.uid);
  } catch (error) {
    console.error("Gagal daftar:", error.message);
  }
}
```

### B. Masuk (Login)

Gunakan `signInWithEmailAndPassword` untuk memverifikasi user yang sudah terdaftar.

```javascript
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

async function loginUser(email, password) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("Login Berhasil!");
  } catch (error) {
    alert("Email atau Password salah!");
  }
}
```

### C. Memantau Status Login (Auth Observer)

Ini adalah fungsi paling penting. Fungsi ini akan memberitahukan website apakah ada user yang sedang login atau tidak secara otomatis.

```javascript
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
  if (user) {
    // User sedang login
    console.log("User sedang login dengan UID:", user.uid);
  } else {
    // User sudah logout atau belum login
    console.log("Tidak ada user yang aktif.");
  }
});
```

---

## 7. Keamanan Data (Security Rules)

Sangat penting untuk mengatur **Rules** di Firebase Console agar data tidak bisa diintip atau diubah oleh orang asing.

### Firestore Rules

Copy dan paste aturan ini di tab **Firestore Database > Rules**:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Aturan untuk koleksi "users"
    match /users/{userId} {
      // User hanya bisa baca dan tulis profil mereka sendiri
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Aturan untuk koleksi "complaints"
    match /complaints/{complaintId} {
      // User harus login untuk mengirim laporan
      allow create: if request.auth != null;
      // User hanya bisa melihat laporan miliknya sendiri
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      // Admin (nanti) bisa melihat semua (opsional)
    }
  }
}
```

### Authentication Rules

Pastikan di tab **Authentication > Settings > User actions**, centang "Enable create (sign-up)" agar user baru bisa mendaftar.

---

## 8. Troubleshooting (Solusi Masalah)

### A. Error: "Permission Denied"

- **Penyebab**: Rules di Firebase Console memblokir akses.
- **Solusi**: Pastikan Anda sudah login. Jika sudah login tapi masih error, cek apakah tab Rules sudah di-**Publish**.

### B. Error: "Email already in use"

- **Penyebab**: Email tersebut sudah terdaftar di Firebase Auth.
- **Solusi**: Gunakan email lain atau hapus user lama di Firebase Console -> Authentication.

### C. "Daftar Berhasil tapi Profil Tidak Muncul"

- **Penyebab**: Auth berhasil tapi koneksi internet mati saat simpan ke Firestore.
- **Solusi**: Kita sudah menambahkan fitur `isRegistering` untuk mencegah perpindahan halaman sebelum data tersimpan. Jika masih gagal, cek apakah nama koleksi `users` sudah benar (huruf kecil semua).

### D. Form Ter-refresh Sendiri Saat Klik Tombol

- **Penyebab**: Lupa memanggil `e.preventDefault()`.
- **Solusi**: Pastikan di `js/ui-auth.js` pada bagian `submit` event selalu ada `e.preventDefault()`.

---

> [!TIP]
> **Saran:** Selalu pantau tab **Console** di Browser (Klik Kanan -> Inspect -> Console) untuk melihat pesan error yang lebih detail jika terjadi kendala.
