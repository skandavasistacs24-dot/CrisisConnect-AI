import { db } from "../firebase/firebase.js";

import {
    doc,
    onSnapshot,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

export function listenToRequestTracking(requestId, callback) {
    if (!requestId) return null;

    const ref = doc(db, "helpRequests", requestId);

    return onSnapshot(
        ref,
        (snapshot) => {
            callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
        },
        (error) => {
            console.error("Tracking listener error:", error);
        }
    );
}

export async function updateTrackingStatus(requestId, status, extra = {}) {
    if (!requestId) return;

    const updatePayload = {
        status,
        updatedAt: serverTimestamp(),
        ...extra
    };

    if (status === "Accepted") {
        updatePayload.acceptedAt = serverTimestamp();
    }

    if (status === "On The Way") {
        updatePayload.startedAt = serverTimestamp();
    }

    if (status === "Reached") {
        updatePayload.reachedAt = serverTimestamp();
    }

    if (status === "Completed") {
        updatePayload.completedAt = serverTimestamp();
    }

    await updateDoc(doc(db, "helpRequests", requestId), updatePayload);
}

export function getStatusTimeline(status) {
    const steps = [
        { key: "Pending", label: "Request Submitted" },
        { key: "Assigned", label: "AI Analysis Completed" },
        { key: "Accepted", label: "Volunteer Accepted" },
        { key: "On The Way", label: "Volunteer On The Way" },
        { key: "Reached", label: "Volunteer Reached" },
        { key: "Completed", label: "Completed" }
    ];

    const currentIndex = steps.findIndex((step) => step.key === status);

    return steps.map((step, index) => ({
        ...step,
        completed: index <= (currentIndex >= 0 ? currentIndex : 0)
    }));
}
