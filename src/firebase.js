import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// --- BURAYI KENDİ KODLARINLA DOLDUR ---
const firebaseConfig = {
  apiKey: "AIzaSyB6pENEutAMh1Q2mAQYe8s7RRjUtwUm-28",
  authDomain: "engin-liva.firebaseapp.com",
  projectId: "engin-liva",
  storageBucket: "engin-liva.firebasestorage.app",
  messagingSenderId: "623591215612",
  appId: "1:623591215612:web:0694603ae6873302dee279"
};

// --------------------------------------

// Uygulamayı başlat (Sadece 1 kere!)
const app = initializeApp(firebaseConfig);

// Servisleri dışarı aktar
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;