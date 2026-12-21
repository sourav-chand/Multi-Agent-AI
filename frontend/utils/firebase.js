// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  // Production values are baked in from deploy/.env at build time. The fallbacks
  // keep local development working when the variables are not supplied.
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "multi-agent-ai-bac7c.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "multi-agent-ai-bac7c",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "multi-agent-ai-bac7c.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "567642295889",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:567642295889:web:bd8e0c57ac1235ea41b270",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7R7YPNQT46"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()