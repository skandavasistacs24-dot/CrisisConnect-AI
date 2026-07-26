import { db } from "../firebase/firebase.js";
import { pushNotification }
from "./notificationService.js";
import {
    collection,
    getDocs,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { calculateDistance } from "../utils/distance.js";

/* ==========================================
   Auto Assign Nearest Volunteer
========================================== */

export async function autoAssignVolunteer(requestId, requestData) {

    try {

        const snapshot = await getDocs(
            collection(db, "users")
        );

        let nearestVolunteer = null;

        let nearestDistance = Number.MAX_VALUE;

        snapshot.forEach((document) => {

            const volunteer = document.data();

            /* Only volunteers */

            if (volunteer.role !== "volunteer") return;

            /* Skip volunteers without GPS */

            if (
                volunteer.latitude == null ||
                volunteer.longitude == null
            ) {
                return;
            }

            /* Optional: Skip offline volunteers */

            if (
                volunteer.isOnline !== undefined &&
                volunteer.isOnline === false
            ) {
                return;
            }

            /* Optional: Skip busy volunteers */

            if (
                volunteer.isAvailable !== undefined &&
                volunteer.isAvailable === false
            ) {
                return;
            }

            const distance = calculateDistance(

                Number(requestData.latitude),
                Number(requestData.longitude),

                Number(volunteer.latitude),
                Number(volunteer.longitude)

            );

            if (distance < nearestDistance) {

                nearestDistance = distance;

                nearestVolunteer = {

                    uid: volunteer.uid,

                    name: volunteer.name,

                    distance

                };

            }

        });

        if (!nearestVolunteer) {

            console.log("No volunteer available.");

            return null;

        }

        await pushNotification({

    userId:nearestVolunteer,

    title:"🚑 New Rescue Assignment",

    message:
    "You have been assigned a new emergency request.",

    type:"volunteer",

    requestId:requestId

});

        console.log(

            "Assigned Volunteer:",

            nearestVolunteer.name,

            "| Distance:",

            nearestVolunteer.distance.toFixed(2),

            "km"

        );

        return nearestVolunteer;

    }

    catch (error) {

        console.error(

            "Auto Assignment Error:",

            error

        );

        throw error;

    }

}