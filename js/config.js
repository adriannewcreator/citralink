import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAiGh0MKrcTZcjQHYNZsjzOMhs3eZ7bbH0",
  authDomain: "citralink.firebaseapp.com",
  databaseURL: "https://citralink-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "citralink",
  storageBucket: "citralink.firebasestorage.app",
  messagingSenderId: "221820445295",
  appId: "1:221820445295:web:eb86df70b25ac05685239a",
  measurementId: "G-PY0802RYB1",
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
