import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDt2wclhqFUWXRTMTIcFhsZOOQW0oOAjFw",
  authDomain: "crisisconnectai.firebaseapp.com",
  projectId: "crisisconnectai",
  storageBucket: "crisisconnectai.firebasestorage.app",
  messagingSenderId: "149711063540",
  appId: "1:149711063540:web:8dd9df284f79e2c62311a1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);