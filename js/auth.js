import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./config.js";

/**
 * Menangani registrasi pengguna
 */
export async function registerUser(email, password) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return { user: userCredential.user, error: null };
    } catch (error) {
        console.error("Registration error:", error);
        return { user: null, error: error.message };
    }
}

/**
 * Menangani login pengguna
 */
export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { user: userCredential.user, error: null };
    } catch (error) {
        console.error("Login error:", error);
        return { user: null, error: error.message };
    }
}

/**
 * Menangani logout pengguna
 */
export async function logoutUser() {
    try {
        await signOut(auth);
        return { success: true, error: null };
    } catch (error) {
        console.error("Logout error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Memantau perubahan status autentikasi
 */
export function onAuthChange(callback) {
    return onAuthStateChanged(auth, callback);
}

/**
 * Mendapatkan pengguna saat ini
 */
export function getCurrentUser() {
    return auth.currentUser;
}
