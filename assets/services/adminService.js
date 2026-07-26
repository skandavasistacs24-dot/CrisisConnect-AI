import { db } from "../firebase/firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/*
=========================================
Listen All Users
=========================================
*/

export function listenUsers(callback) {

    const q = query(
        collection(db, "users"),
        orderBy("createdAt", "desc")
    );

    return onSnapshot(

        q,

        (snapshot) => {

            const users = [];

            snapshot.forEach((document) => {

                users.push({

                    id: document.id,

                    ...document.data()

                });

            });

            callback(users);

        },

        (error) => {

            console.error(error);

        }

    );

}

/*
=========================================
Listen All Requests
=========================================
*/

export function listenRequests(callback) {

    const q = query(
        collection(db, "helpRequests"),
        orderBy("createdAt", "desc")
    );

    return onSnapshot(

        q,

        (snapshot) => {

            const requests = [];

            snapshot.forEach((document) => {

                requests.push({

                    id: document.id,

                    ...document.data()

                });

            });

            callback(requests);

        },

        (error) => {

            console.error(error);

        }

    );

}

/*
=========================================
Update Request Status
=========================================
*/

export async function updateStatus(

    requestId,

    status

) {

    await updateDoc(

        doc(
            db,
            "helpRequests",
            requestId
        ),

        {

            status,

            updatedAt: serverTimestamp()

        }

    );

}

/*
=========================================
Verify Request
=========================================
*/

export async function verifyRequest(requestId) {

    await updateDoc(

        doc(
            db,
            "helpRequests",
            requestId
        ),

        {

            verified: true,

            verifiedAt: serverTimestamp()

        }

    );

}

/*
=========================================
Delete Request
=========================================
*/

export async function deleteRequest(requestId) {

    await deleteDoc(

        doc(
            db,
            "helpRequests",
            requestId
        )

    );

}

/*
=========================================
Disable User
=========================================
*/

export async function disableUser(userId) {

    await updateDoc(

        doc(
            db,
            "users",
            userId
        ),

        {

            active: false,

            disabledAt: serverTimestamp()

        }

    );

}

/*
=========================================
Enable User
=========================================
*/

export async function enableUser(userId) {

    await updateDoc(

        doc(
            db,
            "users",
            userId
        ),

        {

            active: true

        }

    );

}