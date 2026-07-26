import { db } from "../firebase/firebase.js";

import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    doc,
    updateDoc,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/*
=========================================
Listen to Active Requests
=========================================
*/

export function listenActiveRequests(callback) {

    const q = query(
        collection(db, "helpRequests"),
        where("status", "in", ["Accepted", "On The Way"]),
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

            console.error(
                "NGO Listener Error:",
                error
            );

        }
    );

}

/*
=========================================
Assign NGO Team
=========================================
*/

export async function assignNGOTeam(requestId, teamName) {

    try {

        await updateDoc(

            doc(db, "helpRequests", requestId),

            {

                assignedNGO: teamName,

                ngoAssignedAt: serverTimestamp()

            }

        );

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}

/*
=========================================
Assign Relief Resources
=========================================
*/

export async function assignResources(requestId, resources) {

    try {

        await updateDoc(

            doc(db, "helpRequests", requestId),

            {

                resources,

                resourcesAssignedAt: serverTimestamp()

            }

        );

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}

/*
=========================================
Mark Relief Delivered
=========================================
*/

export async function markReliefDelivered(requestId) {

    try {

        await updateDoc(

            doc(db, "helpRequests", requestId),

            {

                reliefDelivered: true,

                reliefDeliveredAt: serverTimestamp()

            }

        );

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}

/*
=========================================
Publish Announcement
=========================================
*/

export async function publishAnnouncement(title, message) {

    try {

        await addDoc(

            collection(db, "announcements"),

            {

                title,

                message,

                createdAt: serverTimestamp()

            }

        );

    }
    catch (error) {

        console.error(error);

        throw error;

    }

}