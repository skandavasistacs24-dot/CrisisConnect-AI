import { db } from "../firebase/firebase.js";

import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/*
==========================================
Listen to Logged-in User Requests
==========================================
*/

export function listenToUserRequests(uid, callback) {

    const q = query(
        collection(db, "helpRequests"),
        where("uid", "==", uid),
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

            console.error("Dashboard Listener Error:", error);

        }
    );

}

/*
==========================================
Dashboard Statistics
==========================================
*/

export function calculateDashboardStats(requests) {

    let total = 0;
    let pending = 0;
    let active = 0;
    let completed = 0;

    requests.forEach((request) => {

        total++;

        const status = (request.status || "").toLowerCase();

        if (status === "pending") {

            pending++;

        }

        else if (
            status === "assigned" ||
            status === "accepted" ||
            status === "active"
        ) {

            active++;

        }

        else if (
            status === "completed" ||
            status === "resolved"
        ) {

            completed++;

        }

    });

    return {

        total,

        pending,

        active,

        completed

    };

}

/*
==========================================
Recent Requests
==========================================
*/

export function getRecentRequests(requests, limit = 5) {

    return requests.slice(0, limit);

}