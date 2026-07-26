import { auth } from "../firebase/firebase.js";

import { updateVolunteerLocation } from "../services/locationService.js";

let watchId = null;

/*
=========================================
Start Tracking
=========================================
*/

export function startLocationTracking() {

    if (!navigator.geolocation) {

        alert("Geolocation is not supported.");

        return;

    }

    auth.onAuthStateChanged((user) => {

        if (!user) return;

        watchId = navigator.geolocation.watchPosition(

            async (position) => {

                const latitude = position.coords.latitude;

                const longitude = position.coords.longitude;

                await updateVolunteerLocation(

                    user.uid,

                    latitude,

                    longitude

                );

                console.log(

                    "Location Updated",

                    latitude,

                    longitude

                );

            },

            (error) => {

                console.error(error);

            },

            {

                enableHighAccuracy: true,

                maximumAge: 5000,

                timeout: 10000

            }

        );

    });

}

/*
=========================================
Stop Tracking
=========================================
*/

export function stopLocationTracking() {

    if (watchId !== null) {

        navigator.geolocation.clearWatch(watchId);

    }

}