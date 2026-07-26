import { listenToMapRequests } from "../services/mapService.js";

let map;
let markers = [];

// Current filter values
let currentCategory = "All";
let currentPriority = "All";

/*
=========================================
Initialize Map
=========================================
*/

function initMap() {

    // Default location: Bengaluru
    map = L.map("map").setView([12.9716, 77.5946], 11);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

}

/*
=========================================
Choose Marker Color
=========================================
*/

function markerColor(priority) {

    switch ((priority || "").toLowerCase()) {

        case "high":
            return "red";

        case "medium":
            return "orange";

        case "low":
            return "green";

        default:
            return "blue";
    }

}

/*
=========================================
Create Colored Icon
=========================================
*/

function createIcon(color) {

    return new L.Icon({

        iconUrl:
            `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,

        shadowUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

        iconSize: [25, 41],

        iconAnchor: [12, 41],

        popupAnchor: [1, -34],

        shadowSize: [41, 41]

    });

}

/*
=========================================
Remove Existing Markers
=========================================
*/

function clearMarkers() {

    markers.forEach(marker => map.removeLayer(marker));

    markers = [];

}

/*
=========================================
Render Markers
=========================================
*/

function renderMarkers(requests) {

    clearMarkers();

    requests.forEach(request => {

        // Ignore invalid coordinates
        if (
            request.latitude == null ||
            request.longitude == null
        ) {
            return;
        }

        // Category filter
        if (
            currentCategory !== "All" &&
            request.category !== currentCategory
        ) {
            return;
        }

        // Priority filter
        if (
            currentPriority !== "All" &&
            request.priority !== currentPriority
        ) {
            return;
        }

        const marker = L.marker(

            [
                request.latitude,
                request.longitude
            ],

            {
                icon: createIcon(
                    markerColor(request.priority)
                )
            }

        ).addTo(map);

        marker.bindPopup(`

            <div style="min-width:220px">

                <h3>${request.title}</h3>

                <hr>

                <p><strong>Category:</strong> ${request.category}</p>

                <p><strong>Priority:</strong> ${request.priority}</p>

                <p><strong>Status:</strong> ${request.status}</p>

                <p><strong>Location:</strong> ${request.location}</p>

                <p><strong>People Affected:</strong> ${request.peopleAffected}</p>

                <p>${request.description}</p>

            </div>

        `);

        markers.push(marker);

    });

}

/*
=========================================
Listen to Firestore
=========================================
*/

function loadRequests() {

    listenToMapRequests((requests) => {

        renderMarkers(requests);

    });

}

/*
=========================================
Filters
=========================================
*/

const categoryFilter =
    document.getElementById("categoryFilter");

const priorityFilter =
    document.getElementById("priorityFilter");

if (categoryFilter) {

    categoryFilter.addEventListener(

        "change",

        () => {

            currentCategory =
                categoryFilter.value;

            loadRequests();

        }

    );

}

if (priorityFilter) {

    priorityFilter.addEventListener(

        "change",

        () => {

            currentPriority =
                priorityFilter.value;

            loadRequests();

        }

    );

}

/*
=========================================
Start
=========================================
*/

initMap();

loadRequests();