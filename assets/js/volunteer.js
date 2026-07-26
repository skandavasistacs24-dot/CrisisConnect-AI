import { auth } from "../firebase/firebase.js";
import { protectPage } from "./session.js";
import { calculateDistance } from "../utils/distance.js";
import { getUser } from "../services/userService.js";
import { startLocationTracking } from "./locationTracker.js";
import { getRoute } from "../services/routeService.js";
import { analyzeEmergency } from "../services/aiService.js";

import {
    listenPendingRequests,
    listenVolunteerRequests,
    acceptRequest,
    updateRequestStatus,
    completeRequest
} from "../services/volunteerService.js";

protectPage(["volunteer"]);
if ("Notification" in window) {

    Notification.requestPermission();

}
/* ==========================================
   Global Variables
========================================== */

let pendingRequests = [];
let myRequests = [];

let volunteerLatitude = null;
let volunteerLongitude = null;

let nextMissionData = null;
let performanceChartInstance = null;

/* ==========================================
   Get Current Location
========================================== */

navigator.geolocation.getCurrentPosition(

    (position) => {

        volunteerLatitude = position.coords.latitude;
        volunteerLongitude = position.coords.longitude;

        console.log(
            "Volunteer Location:",
            volunteerLatitude,
            volunteerLongitude
        );

        renderNearbyEmergencies();
        updateLiveStats();

    },

    (error) => {

        console.error(error);

        alert("Please enable GPS to use Nearby Emergencies.");

    },

    {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    }

);

/* ==========================================
   Continuously track speed / live stats
========================================== */

if (navigator.geolocation) {

    navigator.geolocation.watchPosition(

        (position) => {

            volunteerLatitude = position.coords.latitude;
            volunteerLongitude = position.coords.longitude;

            const speedKmh = position.coords.speed
                ? Math.max(0, position.coords.speed * 3.6)
                : 0;

            const speedElement = document.getElementById("currentSpeed");

            if (speedElement) {
                speedElement.textContent = speedKmh.toFixed(1);
            }

            updateLiveStats();

        },

        (error) => {
            console.error("Speed tracking error:", error);
        },

        {
            enableHighAccuracy: true,
            maximumAge: 5000,
            timeout: 10000
        }

    );

}

/* ==========================================
   Authentication
========================================== */

auth.onAuthStateChanged(async (firebaseUser) => {

    if (!firebaseUser) return;

    await refreshVolunteerProfile(firebaseUser.uid);

    startLocationTracking();

    listenPendingRequests((requests) => {

        pendingRequests = requests;

        renderPendingRequests(firebaseUser.uid);

        renderNearbyEmergencies();

        updateStatistics();

    });

    listenVolunteerRequests(firebaseUser.uid, (requests) => {

        myRequests = requests;
        if (

    Notification.permission === "granted" &&

    requests.length > myRequests.length

) {

    const latest = requests[requests.length - 1];

    new Notification(

        "🚨 New Emergency Assigned",

        {

            body:
                latest.title +

                " (" +

                latest.priority +

                ")"

        }

    );

}
        renderMyRequests();

        updateStatistics();

        updateNextMissionPanel();

        renderPerformanceChart();

        renderHistory();

        updateLiveStats();

    });

});

/* ==========================================
   Volunteer Info + Performance Stats
========================================== */

function loadVolunteer(user) {

    const name = document.getElementById("loggedUserName");
    const role = document.getElementById("loggedUserRole");
    const volunteerName = document.getElementById("volunteerName");

    if (name) {

        name.textContent = user.name || "Volunteer";

    }

    if (role) {

        role.textContent = "VOLUNTEER";

    }

    if (volunteerName) {

        volunteerName.textContent = user.name || "Volunteer";

    }

}

function updatePerformanceStats(user) {

    const totalRescues = document.getElementById("totalRescues");
    const citizensHelped = document.getElementById("citizensHelped");
    const hoursWorked = document.getElementById("hoursWorked");
    const ratingElement = document.querySelector(".rating");

    if (totalRescues) {
        totalRescues.textContent = user.completedRescues || 0;
    }

    if (citizensHelped) {
        citizensHelped.textContent = user.citizensHelped || 0;
    }

    if (hoursWorked) {
        hoursWorked.textContent = user.rescueHours || 0;
    }

    if (ratingElement) {

        const rating = Math.round(user.rating || 5);
        ratingElement.textContent = "★".repeat(rating) + "☆".repeat(Math.max(0, 5 - rating));

    }

}

async function refreshVolunteerProfile(uid) {

    const volunteer = await getUser(uid);

    if (!volunteer) return;

    loadVolunteer(volunteer);
    updatePerformanceStats(volunteer);

}

/* ==========================================
   Dashboard Statistics
========================================== */

function updateStatistics() {

    const accepted =
        document.getElementById("acceptedCount");

    const completed =
        document.getElementById("completedCount");

    if (accepted) {

        accepted.textContent = myRequests.length;

    }

    if (completed) {

        const count = myRequests.filter(

            request => request.status === "Completed"

        ).length;

        completed.textContent = count;

    }

}
/* ==========================================
   Nearby Emergencies
========================================== */

async function renderNearbyEmergencies() {

    const container =
        document.getElementById("nearbyEmergencies");

    if (!container) return;

    if (
        volunteerLatitude === null ||
        volunteerLongitude === null
    ) {

        container.innerHTML = `
            <div class="panel glass">
                <h3>Waiting for GPS...</h3>
            </div>
        `;

        return;
    }

    container.innerHTML = "";

    const sortedRequests = pendingRequests

        .filter(request =>
            request.latitude != null &&
            request.longitude != null
        )

        .map(request => ({

            ...request,

            airDistance: Number(

                calculateDistance(

                    volunteerLatitude,

                    volunteerLongitude,

                    request.latitude,

                    request.longitude

                )

            )

        }))

        .sort((a, b) => a.airDistance - b.airDistance);

    if (sortedRequests.length === 0) {

        container.innerHTML = `
            <div class="panel glass">
                <h3>No Nearby Emergencies</h3>
            </div>
        `;

        return;

    }

    for (const request of sortedRequests) {

        const card = document.createElement("div");

        card.className = "panel glass";

        card.innerHTML = `

            <h2>${request.title}</h2>

            <p><strong>Category:</strong> ${request.category}</p>

            <p><strong>Priority:</strong> ${request.priority}</p>

            <p><strong>Description:</strong></p>

            <p>${request.description}</p>

            <p><strong>Location:</strong> ${request.location}</p>

            <p><strong>People Affected:</strong> ${request.peopleAffected}</p>

            <p><strong>Contact:</strong> ${request.contact}</p>

            ${
                request.imageURL
                ?
                `
                <img
                    src="${request.imageURL}"
                    style="
                        width:100%;
                        max-height:220px;
                        object-fit:cover;
                        border-radius:12px;
                        margin-top:12px;
                    "
                >
                `
                :
                ""
            }

            <hr>

            <p>

                📍 Air Distance :

                <strong>${request.airDistance} km</strong>

            </p>

        `;

        const routeInfo = document.createElement("div");

        routeInfo.innerHTML = `
            <p>Loading road distance...</p>
        `;

        card.appendChild(routeInfo);

        try {

            const route = await getRoute(

                volunteerLatitude,

                volunteerLongitude,

                request.latitude,

                request.longitude

            );

            if (route) {

                routeInfo.innerHTML = `

                    <p>

                        🛣 Road Distance :

                        <strong>

                            ${route.distance} km

                        </strong>

                    </p>

                    <p>

                        ⏱ ETA :

                        <strong>

                            ${route.duration} mins

                        </strong>

                    </p>

                `;

            }
            else {

                routeInfo.innerHTML = `
                    <p>Unable to calculate route.</p>
                `;

            }

        }
        catch {

            routeInfo.innerHTML = `
                <p>Route service unavailable.</p>
            `;

        }

        const buttonRow = document.createElement("div");

        buttonRow.style.display = "flex";
        buttonRow.style.gap = "12px";
        buttonRow.style.marginTop = "20px";
        buttonRow.style.flexWrap = "wrap";

        const acceptBtn = document.createElement("button");

        acceptBtn.className = "button";

        acceptBtn.textContent = "Accept";

        acceptBtn.onclick = async () => {

            try {
                acceptBtn.disabled = true;
                await acceptRequest(

                    request.id,

                    auth.currentUser.uid

                );
            }
            catch (error) {
                console.error(error);
                alert("Could not accept the request. Please try again.");
                acceptBtn.disabled = false;
            }

        };

        const navigateBtn = document.createElement("button");

        navigateBtn.className =
            "button button-primary";

        navigateBtn.textContent =
            "Navigate";

        navigateBtn.onclick = () => {

            const url =

`https://www.google.com/maps/dir/?api=1&origin=${volunteerLatitude},${volunteerLongitude}&destination=${request.latitude},${request.longitude}&travelmode=driving`;

            window.open(url, "_blank");

        };

        buttonRow.appendChild(acceptBtn);

        buttonRow.appendChild(navigateBtn);

        card.appendChild(buttonRow);

        container.appendChild(card);

    }

}
/* ==========================================
   Pending Requests
========================================== */

function renderPendingRequests(volunteerId) {

    const container = document.getElementById("pendingRequests");

    if (!container) return;

    container.innerHTML = "";

    if (pendingRequests.length === 0) {

        container.innerHTML = `
            <div class="panel glass">
                <h3>No Pending Requests</h3>
            </div>
        `;

        return;
    }

    pendingRequests.forEach((request) => {

        const card = document.createElement("div");

        card.className = "panel glass";

        card.innerHTML = `

            <h3>${request.title}</h3>

            <p><strong>Category:</strong> ${request.category}</p>

            <p><strong>Priority:</strong> ${request.priority}</p>

            <p><strong>Description:</strong> ${request.description}</p>

            <p><strong>Location:</strong> ${request.location}</p>

            <p><strong>People:</strong> ${request.peopleAffected}</p>

            <p><strong>Contact:</strong> ${request.contact}</p>

            <button class="button button-primary">

                Accept Request

            </button>

        `;

        const acceptButton = card.querySelector("button");

        acceptButton.addEventListener(

            "click",

            async () => {

                try {

                    acceptButton.disabled = true;
                    acceptButton.textContent = "Accepting...";

                    await acceptRequest(

                        request.id,

                        volunteerId

                    );

                    alert("Request Accepted!");

                }

                catch(error){

                    console.error(error);
                    alert("Could not accept the request. Please try again.");
                    acceptButton.disabled = false;
                    acceptButton.textContent = "Accept Request";

                }

            }

        );

        container.appendChild(card);

    });

}

/* ==========================================
   My Accepted Requests
========================================== */

function renderMyRequests() {

    const container = document.getElementById("myRequests");

    if (!container) return;

    container.innerHTML = "";

    if (myRequests.length === 0) {

        container.innerHTML = `

            <div class="panel glass">

                <h3>No Accepted Requests</h3>

            </div>

        `;

        return;

    }

    myRequests.forEach((request) => {

        const card = document.createElement("div");

        card.className = "panel glass";

        card.innerHTML = `

            <h2>${request.title}</h2>

            <p><strong>Status:</strong> ${request.status}</p>

            <p><strong>Priority:</strong> ${request.priority}</p>

            <p><strong>Citizen:</strong> ${request.userName}</p>

            <p><strong>Location:</strong> ${request.location}</p>

            <p><strong>Contact:</strong> ${request.contact}</p>

        `;

        const buttonRow = document.createElement("div");

        buttonRow.style.display = "flex";
        buttonRow.style.gap = "10px";
        buttonRow.style.marginTop = "15px";
        buttonRow.style.flexWrap = "wrap";

        const isCompleted = request.status === "Completed";

        const startBtn = document.createElement("button");
        startBtn.className = "button button-primary";
        startBtn.textContent = "Start Journey";
        startBtn.disabled = isCompleted;
        startBtn.onclick = async () => {
            try {
                await updateRequestStatus(request.id, "On The Way");
            }
            catch (error) {
                console.error(error);
                alert("Could not update status. Please try again.");
            }
        };

        const reachedBtn = document.createElement("button");
        reachedBtn.className = "button";
        reachedBtn.textContent = "Reached Location";
        reachedBtn.disabled = isCompleted;
        reachedBtn.onclick = async () => {
            try {
                await updateRequestStatus(request.id, "Reached");
            }
            catch (error) {
                console.error(error);
                alert("Could not update status. Please try again.");
            }
        };

        const completeBtn = document.createElement("button");
        completeBtn.className = "button button-primary";
        completeBtn.textContent = "Complete Rescue";
        completeBtn.disabled = isCompleted;
        completeBtn.onclick = async () => {
            const ok = confirm("Mark this request as completed?");
            if (!ok) return;

            try {

                completeBtn.disabled = true;
                completeBtn.textContent = "Completing...";

                await completeRequest(request.id, auth.currentUser.uid, request);

                await refreshVolunteerProfile(auth.currentUser.uid);
                renderPerformanceChart();
                renderHistory();

            }
            catch (error) {

                console.error(error);
                alert("Could not complete the rescue. Please try again.");
                completeBtn.disabled = false;
                completeBtn.textContent = "Complete Rescue";

            }
        };

        const navigateBtn = document.createElement("button");
        navigateBtn.className = "button";
        navigateBtn.textContent = "Navigate";
        navigateBtn.disabled = isCompleted;
        navigateBtn.onclick = () => {
            if (volunteerLatitude == null || volunteerLongitude == null) {
                alert("GPS unavailable");
                return;
            }
            window.location.href = `navigation.html?lat=${request.latitude}&lng=${request.longitude}`;
        };

        buttonRow.appendChild(startBtn);
        buttonRow.appendChild(reachedBtn);
        buttonRow.appendChild(completeBtn);
        buttonRow.appendChild(navigateBtn);

        card.appendChild(buttonRow);

        container.appendChild(card);

    });

}

/* ==========================================
   Next Mission / Live Navigation Panel
========================================== */

function updateNextMissionPanel() {

    const nextMissionElement = document.getElementById("nextMission");
    const priorityElement = document.getElementById("priorityLevel");

    const active = myRequests.find(request => request.status !== "Completed");

    nextMissionData = active || null;

    if (nextMissionElement) {
        nextMissionElement.textContent = active
            ? `${active.title} (${active.status})`
            : "No mission assigned";
    }

    if (priorityElement) {
        priorityElement.textContent = active ? (active.priority || "Normal") : "--";
    }

    updateLiveStats();

}

async function updateLiveStats() {

    const distanceElement = document.getElementById("distanceRemaining");
    const etaElement = document.getElementById("estimatedTime");

    if (
        !nextMissionData ||
        nextMissionData.latitude == null ||
        nextMissionData.longitude == null ||
        volunteerLatitude == null ||
        volunteerLongitude == null
    ) {

        if (distanceElement) distanceElement.textContent = "--";
        if (etaElement) etaElement.textContent = "--";

        return;

    }

    const distance = calculateDistance(
        volunteerLatitude,
        volunteerLongitude,
        nextMissionData.latitude,
        nextMissionData.longitude
    );

    if (distanceElement) {
        distanceElement.textContent = `${distance} km`;
    }

    try {

        const route = await getRoute(
            volunteerLatitude,
            volunteerLongitude,
            nextMissionData.latitude,
            nextMissionData.longitude
        );

        if (etaElement) {
            etaElement.textContent = route ? `${route.duration} min` : "--";
        }

        const eta = document.getElementById("eta");
        if (eta) {
            eta.textContent = route ? `${route.duration} mins` : "--";
        }

    }
    catch (error) {
        console.error("Live stats route error:", error);
    }

}

/* ==========================================
   Performance Chart
========================================== */

function renderPerformanceChart() {

    const canvas = document.getElementById("performanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    const statuses = ["Accepted", "On The Way", "Reached", "Completed"];

    const counts = statuses.map(
        status => myRequests.filter(request => request.status === status).length
    );

    if (performanceChartInstance) {
        performanceChartInstance.destroy();
    }

    performanceChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: statuses,
            datasets: [{
                label: "Missions",
                data: counts,
                backgroundColor: ["#5bd1ff", "#f5a623", "#7a7cff", "#31d0aa"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });

}

/* ==========================================
   Mission History
========================================== */

function formatTimestamp(timestamp) {

    if (!timestamp) return "";

    if (timestamp.toDate) {
        return timestamp.toDate().toLocaleString();
    }

    if (timestamp.seconds) {
        return new Date(timestamp.seconds * 1000).toLocaleString();
    }

    return "";

}

function renderHistory() {

    const container = document.getElementById("historyList");

    if (!container) return;

    const completed = myRequests

        .filter(request => request.status === "Completed")

        .sort((a, b) => {
            const aTime = a.completedAt?.seconds || 0;
            const bTime = b.completedAt?.seconds || 0;
            return bTime - aTime;
        });

    if (completed.length === 0) {

        container.innerHTML = `<li>No completed missions yet.</li>`;

        return;

    }

    container.innerHTML = completed.map(request => `
        <li>
            <strong>${request.title}</strong>
            <p>${request.location || ""}</p>
            <p style="color:#94a3b8;">${formatTimestamp(request.completedAt)}</p>
        </li>
    `).join("");

}

/* ==========================================
   AI Rescue Assistant
========================================== */

const getAiAdviceBtn = document.getElementById("getAiAdviceBtn");
const aiRecommendations = document.getElementById("aiRecommendations");

if (getAiAdviceBtn && aiRecommendations) {

    getAiAdviceBtn.addEventListener("click", async () => {

        const focusRequest = nextMissionData
            || pendingRequests[0]
            || null;

        if (!focusRequest) {

            aiRecommendations.innerHTML = `
                <div class="ai-item">
                    <p>No active or pending emergencies to analyze right now.</p>
                </div>
            `;

            return;

        }

        getAiAdviceBtn.disabled = true;
        getAiAdviceBtn.textContent = "Analyzing...";

        aiRecommendations.innerHTML = `
            <div class="ai-item">
                <p>Analyzing the current mission...</p>
            </div>
        `;

        try {

            const result = await analyzeEmergency(
                focusRequest.title || "Emergency",
                focusRequest.description || "No description provided."
            );

            aiRecommendations.innerHTML = `
                <div class="ai-item">
                    <strong>Category</strong>
                    <p>${result.category || "General"}</p>
                </div>
                <div class="ai-item">
                    <strong>Priority</strong>
                    <p>${result.priority || "Medium"}</p>
                </div>
                <div class="ai-item">
                    <strong>Recommended Resources</strong>
                    <p>${(result.resources && result.resources.length) ? result.resources.join(", ") : "Nearest Volunteer"}</p>
                </div>
                <div class="ai-item">
                    <strong>Advice</strong>
                    <p>${result.advice || "Proceed with standard safety protocol."}</p>
                </div>
            `;

        }
        catch (error) {

            console.error("AI recommendation error:", error);

            aiRecommendations.innerHTML = `
                <div class="ai-item">
                    <p>Unable to reach the AI service right now. Please try again shortly.</p>
                </div>
            `;

        }
        finally {

            getAiAdviceBtn.disabled = false;
            getAiAdviceBtn.textContent = "Get AI Recommendation";

        }

    });

}

/* ==========================================
   SOS Support
========================================== */

const sosBtn = document.getElementById("sosBtn");

if (sosBtn) {

    sosBtn.addEventListener("click", () => {

        const confirmed = confirm(
            "This will call Ambulance Emergency Services (108). Continue?"
        );

        if (confirmed) {
            window.location.href = "tel:108";
        }

    });

}

/* ==========================================
   Open Google Maps (Next Mission)
========================================== */

const openMapsBtn = document.getElementById("openMapsBtn");

if (openMapsBtn) {

    openMapsBtn.addEventListener("click", () => {

        if (
            !nextMissionData ||
            nextMissionData.latitude == null ||
            nextMissionData.longitude == null
        ) {

            alert("No active mission to navigate to yet.");
            return;

        }

        if (volunteerLatitude == null || volunteerLongitude == null) {

            alert("Waiting for your GPS location.");
            return;

        }

        const url = `https://www.google.com/maps/dir/?api=1&origin=${volunteerLatitude},${volunteerLongitude}&destination=${nextMissionData.latitude},${nextMissionData.longitude}&travelmode=driving`;

        window.open(url, "_blank");

    });

}

/* ==========================================
   Logout
========================================== */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener(

        "click",

        async () => {

            try {

                logoutBtn.disabled = true;
                await auth.signOut();
                window.location.href = "../pages/login.html";

            }
            catch (error) {

                console.error("Logout error:", error);
                alert("Could not log out. Please try again.");
                logoutBtn.disabled = false;

            }

        }

    );

}
