import { db } from "../firebase/firebase.js";

import {
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/*
=========================================
Update Volunteer Location
=========================================
*/

export async function updateVolunteerLocation(
    uid,
    latitude,
    longitude
) {

    await updateDoc(

        doc(db, "users", uid),

        {

            latitude,

            longitude,

            lastUpdated: serverTimestamp(),
            lastLocationUpdate: serverTimestamp()

        }

    );

}