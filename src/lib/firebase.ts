// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCdXb6_S-sRJj4IGojanNog06wB0Ahy9fQ",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "nysa-78aff.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "nysa-78aff",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "nysa-78aff.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "525424347185",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:525424347185:web:5f3d30e456a5cb5d97ed10"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
