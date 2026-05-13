import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // ✅ Tambahan buat Database

// Menggunakan API Key yang ASLI 100%
const firebaseConfig = {
  apiKey: "AIzaSyC0lTjeCaP_6yuyxFloXNDWWsx0NVYNovw", 
  authDomain: "caresio.firebaseapp.com",
  projectId: "caresio",
  storageBucket: "caresio.firebasestorage.app",
  messagingSenderId: "1081042629458",
  appId: "1:1081042629458:web:3626a2d6bbfb644bb5008b",
  measurementId: "G-BYXJFEGFQJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth & Database
export const auth = getAuth(app);
export const db = getFirestore(app);