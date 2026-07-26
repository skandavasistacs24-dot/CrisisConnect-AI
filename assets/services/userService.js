import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { db } from "../firebase/firebase.js";

export async function saveUser(user) {

    await setDoc(doc(db, "users", user.uid), {

        uid: user.uid,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: serverTimestamp()

    });

}

export async function getUser(uid) {

    const ref = doc(db, "users", uid);

    const snap = await getDoc(ref);

    if (snap.exists()) {

        return snap.data();

    }

    return null;

}