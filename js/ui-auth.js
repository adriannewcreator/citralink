import { registerUser, loginUser } from "./auth.js";
import { saveUserProfile } from "./firestore.js";
import { showNotification } from "./utils.js";

/**
 * Logika untuk halaman Login
 */
export function setupLoginPage() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      alert("Please fill in all fields.");
      return;
    }

    const { user, error } = await loginUser(email, password);

    if (error) {
      alert(`Login Failed: ${error}`);
      return;
    }

    showNotification(`Welcome back! 👋`);
    // Redirect will be handled by script.js via onAuthStateChanged
  });
}

/**
 * Logika untuk halaman Registrasi
 */
export function setupRegisterPage() {
  const registerForm = document.getElementById("registerForm");
  if (!registerForm) return;

  const registerBtn = registerForm.querySelector('button[type="submit"]');

  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Status memuat(Loading)
    const originalBtnContent = registerBtn.innerHTML;
    registerBtn.disabled = true;
    registerBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Processing...';

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const selectedCluster = document.getElementById("selectCluster").value;
    const houseNumber = document.getElementById("houseNumber").value.trim();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    // 1. Tandai sebagai sedang registrasi untuk mencegah user bisa mengakses halaman lain
    sessionStorage.setItem("isRegistering", "true");

    // 2. Buat Pengguna Auth
    const { user, error } = await registerUser(email, password);

    if (error) {
      sessionStorage.removeItem("isRegistering"); // Bersihkan
      registerBtn.disabled = false;
      registerBtn.innerHTML = originalBtnContent;
      alert(`Registration Failed: ${error}`);
      return;
    }

    // 3. Simpan Profil ke Firestore
    const profileData = {
      uid: user.uid,
      email: email,
      name: fullName,
      phone: phone,
      cluster: selectedCluster,
      houseNumber: houseNumber,
      house: `${selectedCluster} • No. ${houseNumber}`,
      // registeredAt sekarang ditangani di firestore.js menggunakan serverTimestamp()
    };

    const { success, error: dbError } = await saveUserProfile(
      user.uid,
      profileData,
    );

    if (!success) {
      sessionStorage.removeItem("isRegistering"); // Bersihkan
      registerBtn.disabled = false;
      registerBtn.innerHTML = originalBtnContent;
      alert(
        `Profile Save Error: ${dbError}. Your account was created, but profile data failed to save. Please try logging in again.`,
      );
      return;
    }

    // 4. Berhasil
    sessionStorage.removeItem("isRegistering"); // Bersihkan sebelum beralih halaman
    showNotification("Registration successful! Redirecting...");
    
    // Auth observer di script.js (onAuthStateChanged) butuh waktu singkat untuk 
    // mendeteksi login baru. Paksa alihkan halaman setelah profil tersimpan.
    setTimeout(() => {
      window.location.replace("dashboard.html");
    }, 1500);
  });
}
