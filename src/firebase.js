// src/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAC8FM4brIppE6_Fz7zWVwK7ZmwGMg9d-E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "portfolio-b1509.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "portfolio-b1509",
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    "https://portfolio-b1509-default-rtdb.firebaseio.com",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "portfolio-b1509.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "810882699073",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:810882699073:web:9fa7159208654f07145bc0",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-4X9B0K910J",
};

// Évite les initialisations multiples (HMR en développement)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export default app;
