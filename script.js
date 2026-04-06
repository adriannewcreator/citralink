import { onAuthChange } from "./js/auth.js";
import { getUserProfile } from "./js/firestore.js";
import { setupNotificationAnimations } from "./js/utils.js";
import { setupLoginPage, setupRegisterPage } from "./js/ui-auth.js";
import { setupDashboard } from "./js/ui-dashboard.js";

/**
 * CITRALINK - Titik Masuk Utama
 */

const appState = {
  isLoggedIn: false,
  currentUser: null,
  complaints: [],
};

document.addEventListener("DOMContentLoaded", function () {
  const isLoginPage = document.getElementById("loginForm") !== null;
  const isRegisterPage = document.getElementById("registerForm") !== null;
  const isDashboardPage = document.getElementById("complaintsForm") !== null;

  setupNotificationAnimations();

  // Pantau Status Autentikasi
  onAuthChange(async (user) => {
    const loader = document.getElementById("authLoadingOverlay");
    
    if (user) {
      appState.isLoggedIn = true;
      const { data } = await getUserProfile(user.uid);
      appState.currentUser = {
        uid: user.uid,
        email: user.email,
        ...(data || {}),
      };

      // Logika perutean
      // PERINGATAN: Jika kita sedang dalam proses registrasi, JANGAN alihkan dulu.
      // ui-auth.js akan menangani pengalihan setelah menyimpan profil.
      if (sessionStorage.getItem("isRegistering") === "true") {
        console.log("Registrasi sedang berlangsung, mengabaikan pengalihan otomatis.");
        if (loader) loader.style.opacity = '0';
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 500);
        return;
      }

      if (isLoginPage) {
        window.location.replace("dashboard.html");
      } else if (isDashboardPage) {
        setupDashboard(appState);
        if (loader) loader.style.opacity = '0';
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 500);
      } else if (isRegisterPage) {
        // Biasanya ui-auth.js menangani pengalihan setelah registrasi
        // Tetapi jika mereka mendarat di sini dalam keadaan login, alihkan mereka
        if (data) {
          window.location.replace("dashboard.html");
        } else {
          setupRegisterPage();
          if (loader) loader.style.opacity = '0';
          setTimeout(() => { if (loader) loader.style.display = 'none'; }, 500);
        }
      }
    } else {
      appState.isLoggedIn = false;
      appState.currentUser = null;

      // Logika perutean
      if (isDashboardPage) {
        window.location.replace("index.html");
      } else if (isLoginPage) {
        setupLoginPage();
        if (loader) loader.style.opacity = '0';
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 500);
      } else if (isRegisterPage) {
        setupRegisterPage();
        if (loader) loader.style.opacity = '0';
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 500);
      }
    }
  });
});
