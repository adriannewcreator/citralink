import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { db } from "./config.js";

/**
 * Menyimpan data profil pengguna
 */
export async function saveUserProfile(uid, profileData) {
  try {
    const userRef = doc(db, "users", uid);
    
    // Pastikan kita selalu memiliki metadata
    const finalData = {
      ...profileData,
      updatedAt: serverTimestamp(),
    };

    // Jika ini registrasi pertama kali, pastikan registeredAt ditangkap
    if (!profileData.registeredAt) {
      finalData.registeredAt = serverTimestamp();
    }

    await setDoc(userRef, finalData, { merge: true });
    return { success: true, error: null };
  } catch (error) {
    console.error("Save user profile error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Mengambil data profil pengguna
 */
export async function getUserProfile(uid) {
  try {
    const userRef = doc(db, "users", uid);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return { data: docSnap.data(), error: null };
    } else {
      return { data: null, error: "User profile not found." };
    }
  } catch (error) {
    console.error("Get user profile error:", error);
    return { data: null, error: error.message };
  }
}

/**
 * Menyimpan keluhan baru
 */
export async function saveComplaint(complaintData) {
  try {
    const complaintsRef = collection(db, "complaints");
    const docRef = await addDoc(complaintsRef, {
      ...complaintData,
      createdAt: serverTimestamp(),
      status: "Pending",
    });
    return { success: true, id: docRef.id, error: null };
  } catch (error) {
    console.error("Save complaint error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Mengambil semua keluhan diurutkan berdasarkan tanggal
 */
export async function getComplaints() {
  try {
    const complaintsRef = collection(db, "complaints");
    const q = query(complaintsRef, orderBy("createdAt", "desc"), limit(50));
    const querySnapshot = await getDocs(q);
    const complaints = [];
    querySnapshot.forEach((doc) => {
      complaints.push({ id: doc.id, ...doc.data() });
    });
    return { data: complaints, error: null };
  } catch (error) {
    console.error("Get complaints error:", error);
    return { data: [], error: error.message };
  }
}

/**
 * Pendengar keluhan secara real-time
 */
export function listenToComplaints(callback) {
  const complaintsRef = collection(db, "complaints");
  const q = query(complaintsRef, orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(q, (querySnapshot) => {
    const complaints = [];
    querySnapshot.forEach((doc) => {
      complaints.push({ id: doc.id, ...doc.data() });
    });
    callback(complaints);
  });
}
