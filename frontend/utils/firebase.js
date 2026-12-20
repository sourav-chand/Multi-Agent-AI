// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "multi-agent-ai-bac7c.firebaseapp.com",
  projectId: "multi-agent-ai-bac7c",
  storageBucket: "multi-agent-ai-bac7c.firebasestorage.app",
  messagingSenderId: "567642295889",
  appId: "1:567642295889:web:bd8e0c57ac1235ea41b270",
  measurementId: "G-7R7YPNQT46"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()