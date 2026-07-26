import { db } from "../firebase/firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/*
=========================================
Listen to all help requests
=========================================
*/

export function listenToMapRequests(callback) {

    const q = query(
        collection(db, "helpRequests"),
        orderBy("createdAt", "desc")
    );

    return onSnapshot(

        q,

        (snapshot) => {

            const requests = [];

            snapshot.forEach((doc) => {

                requests.push({

                    id: doc.id,

                    ...doc.data()

                });

            });

            callback(requests);

        },

        (error) => {

            console.error("Map Error:", error);

        }

    );

}