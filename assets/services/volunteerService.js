import { db } from "../firebase/firebase.js";
import { pushNotification as pushAlert } from "./notificationService.js";

import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    doc,
    updateDoc,
    serverTimestamp,
    getDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

function buildStatusUpdate(status, volunteerId = null) {
    const base = {
        status,
        updatedAt: serverTimestamp()
    };

    if (status === "Accepted") {
        base.acceptedAt = serverTimestamp();
        base.assignedVolunteer = volunteerId;
    }

    if (status === "On The Way") {
        base.startedAt = serverTimestamp();
    }

    if (status === "Reached") {
        base.reachedAt = serverTimestamp();
    }

    if (status === "Completed") {
        base.completedAt = serverTimestamp();
        base.completedBy = volunteerId;
    }

    return base;
}

function getDurationMinutes(requestData = {}) {
    const acceptedAt = requestData.acceptedAt || requestData.createdAt;

    let startTime = Date.now() - 20 * 60 * 1000;

    if (acceptedAt?.toDate) {
        startTime = acceptedAt.toDate().getTime();
    }
    else if (acceptedAt?.seconds) {
        startTime = acceptedAt.seconds * 1000;
    }

    return Math.max(10, Math.round((Date.now() - startTime) / 60000));
}

/*
=========================================
Listen to Pending Requests
=========================================
*/

export function listenPendingRequests(callback) {

    const q = query(
        collection(db, "helpRequests"),
        where("status", "==", "Pending"),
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
                "Pending Request Listener Error:",
                error
            );

        }
    );

}

/*
=========================================
Listen to Accepted Requests
=========================================
*/

export function listenVolunteerRequests(uid, callback) {

    const q = query(
        collection(db, "helpRequests"),
        where("assignedVolunteer", "==", uid),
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
                "Volunteer Request Listener Error:",
                error
            );

        }
    );

}

/*
=========================================
Accept Request
=========================================
*/

export async function acceptRequest(requestId, volunteerId) {

    try {

        await updateDoc(

            doc(db, "helpRequests", requestId),

            {

                status: "Accepted",
                assignedVolunteer: volunteerId,
                ...buildStatusUpdate("Accepted", volunteerId)

            }

        );

        await pushAlert({
            title: "Mission accepted",
            message: "The emergency request is now assigned to you.",
            type: "request-accepted",
            requestId
        });

    }

    catch (error) {

        console.error(
            "Accept Request Error:",
            error
        );

        throw error;

    }

}

/*
=========================================
Update Request Status
=========================================
*/

export async function updateRequestStatus(requestId, status, volunteerId = null) {

    try {

        await updateDoc(

            doc(db, "helpRequests", requestId),

            buildStatusUpdate(status, volunteerId)

        );

        await pushAlert({
            title: "Mission updated",
            message: `The emergency mission moved to ${status}.`,
            type: "request-updated",
            requestId
        });

    }

    catch (error) {

        console.error(
            "Update Status Error:",
            error
        );

        throw error;

    }

}

/*
=========================================
Complete Request
=========================================
*/

export async function completeRequest(requestId, volunteerId, requestData = {}) {

    try {

        const durationMinutes = getDurationMinutes(requestData);
        const durationHours = Number((durationMinutes / 60).toFixed(1));
        const userRef = doc(db, "users", volunteerId);
        const userSnap = await getDoc(userRef);
        const userData = userSnap.exists() ? userSnap.data() : {};
        const completedRescues = (userData.completedRescues || 0) + 1;
        const citizensHelped = (userData.citizensHelped || 0) + Number(requestData.peopleAffected || 1);
        const rescueHours = Number(((userData.rescueHours || 0) + durationHours).toFixed(1));
        const rating = Math.min(5, Number((4.2 + completedRescues * 0.08).toFixed(1)));

        await updateDoc(

            doc(db, "helpRequests", requestId),

            {
                ...buildStatusUpdate("Completed", volunteerId),
                durationMinutes
            }

        );

        await updateDoc(userRef, {
            completedRescues: increment(1),
            citizensHelped: increment(Number(requestData.peopleAffected || 1)),
            rescueHours: increment(durationHours),
            rating,
            lastCompletedAt: serverTimestamp(),
            lastUpdated: serverTimestamp()
        });

        await pushAlert({
            title: "Mission completed",
            message: "The rescue operation has been completed successfully.",
            type: "request-completed",
            requestId
        });

    }

    catch (error) {

        console.error(
            "Complete Request Error:",
            error
        );

        throw error;

    }

}