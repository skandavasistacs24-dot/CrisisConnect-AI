import { getRoute } from "../services/routeService.js";

const params = new URLSearchParams(window.location.search);

const destinationLat = parseFloat(params.get("lat"));
const destinationLng = parseFloat(params.get("lng"));

if (isNaN(destinationLat) || isNaN(destinationLng)) {

    alert("Invalid destination.");

    window.history.back();

}

const map = L.map("map").setView([destinationLat, destinationLng], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {

    attribution: "&copy; OpenStreetMap contributors"

}).addTo(map);

/* ==========================================
   Custom Icons
========================================== */

const volunteerIcon = L.icon({

    iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

    iconSize: [25, 41],

    iconAnchor: [12, 41]

});

const emergencyIcon = L.icon({

    iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

    iconSize: [25, 41],

    iconAnchor: [12, 41]

});

/* ==========================================
   Variables
========================================== */

let volunteerMarker = null;
let emergencyMarker = null;
let routeLine = null;

let currentVolunteerLat = null;
let currentVolunteerLng = null;

/* ==========================================
   Emergency Marker
========================================== */

emergencyMarker = L.marker(

    [destinationLat, destinationLng],

    {

        icon: emergencyIcon

    }

)

.addTo(map)

.bindPopup("🚨 Emergency Location");

/* ==========================================
   Live Location Tracking
========================================== */

navigator.geolocation.watchPosition(

    async (position) => {

        currentVolunteerLat = position.coords.latitude;
        currentVolunteerLng = position.coords.longitude;

        if (!volunteerMarker) {

            volunteerMarker = L.marker(

                [

                    currentVolunteerLat,

                    currentVolunteerLng

                ],

                {

                    icon: volunteerIcon

                }

            )

            .addTo(map)

            .bindPopup("🟢 Your Location")

            .openPopup();

        }

        else {

            volunteerMarker.setLatLng(

                [

                    currentVolunteerLat,

                    currentVolunteerLng

                ]

            );

        }

        const route = await getRoute(

            currentVolunteerLat,

            currentVolunteerLng,

            destinationLat,

            destinationLng

        );

        if (!route) return;

        document.getElementById("roadDistance").textContent =
            route.distance + " km";

        document.getElementById("eta").textContent =
            route.duration + " min";

        if (routeLine) {

            map.removeLayer(routeLine);

        }

        const coordinates = route.coordinates.map(

            point => [

                point[1],

                point[0]

            ]

        );

        routeLine = L.polyline(

            coordinates,

            {

                color: "#007bff",

                weight: 6,

                opacity: 0.9

            }

        ).addTo(map);

        map.fitBounds(routeLine.getBounds(), {

            padding: [40, 40]

        });

    },

    (error) => {

        console.error(error);

        alert("Please enable GPS.");

    },

    {

        enableHighAccuracy: true,

        timeout: 10000,

        maximumAge: 0

    }

);

/* ==========================================
   Google Maps Button
========================================== */

document.getElementById("googleBtn")

.addEventListener(

    "click",

    () => {

        if (

            currentVolunteerLat === null ||

            currentVolunteerLng === null

        ) {

            alert("Current location unavailable.");

            return;

        }

        window.open(

`https://www.google.com/maps/dir/?api=1&origin=${currentVolunteerLat},${currentVolunteerLng}&destination=${destinationLat},${destinationLng}&travelmode=driving`,

"_blank"

        );

    }

);