import { auth, db, storage } from "../firebase/firebase.js";

console.log("✅ Firebase initialized successfully!");
console.log("Auth:", auth);
console.log("Firestore:", db);
console.log("Storage:", storage);