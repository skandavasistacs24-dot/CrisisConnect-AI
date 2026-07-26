import { auth } from "../firebase/firebase.js";

import { protectPage, logout } from "./session.js";

import { getUser } from "../services/userService.js";

import {

    listenActiveRequests,

    assignNGOTeam,

    assignResources,

    markReliefDelivered,

    publishAnnouncement

} from "../services/ngoService.js";

/* ==========================================
   Protect NGO Page
========================================== */

protectPage(["ngo"]);

/* ==========================================
   Global Variables
========================================== */

let activeRequests = [];

let currentUser = null;

/* ==========================================
   Authentication
========================================== */

auth.onAuthStateChanged(async (firebaseUser) => {

    if (!firebaseUser) return;

    try {

        currentUser = await getUser(firebaseUser.uid);

        if (!currentUser) return;

        loadNGODetails(currentUser);

        loadDashboardStats();

        listenActiveRequests((requests) => {

            activeRequests = requests;

            renderRequests();

            updateRequestCount();

        });

    } catch (err) {

        console.error(err);

    }

});

/* ==========================================
   Logout Button
========================================== */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", logout);

}

/* ==========================================
   Load NGO Details
========================================== */

function loadNGODetails(user) {

    const ngoName = document.getElementById("ngoName");

    const ngoDisplayName =
        document.getElementById("ngoDisplayName");

    if (ngoName) {

        ngoName.textContent = user.name || "NGO";

    }

    if (ngoDisplayName) {

        ngoDisplayName.textContent = user.name || "NGO";

    }

}

/* ==========================================
   Dashboard Numbers
========================================== */

function loadDashboardStats() {

    document.getElementById("foodStock").textContent = "250";

    document.getElementById("medicalStock").textContent = "120";

    document.getElementById("shelterCapacity").textContent = "80";

    document.getElementById("vehicleCount").textContent = "15";

    document.getElementById("foodInventory").textContent =
        "250 Available";

    document.getElementById("medicineInventory").textContent =
        "120 Available";

    document.getElementById("waterInventory").textContent =
        "500 Available";

    document.getElementById("shelterInventory").textContent =
        "80 People";

    document.getElementById("vehicleInventory").textContent =
        "15 Ready";

}

/* ==========================================
   Update Request Count
========================================== */

function updateRequestCount() {

    const pending =
        document.getElementById("pendingRequests");

    const total =
        document.getElementById("totalRequests");

    if (pending)
        pending.textContent = activeRequests.length;

    if (total)
        total.textContent = activeRequests.length;

}

/* ==========================================
   Render Requests
========================================== */

function renderRequests() {
        const container = document.getElementById("incomingRequests");

    if (!container) return;

    container.innerHTML = "";

    if (activeRequests.length === 0) {

        container.innerHTML = `
            <div class="alert-item">
                <h3>No Active Emergency Requests</h3>
                <p>There are currently no requests assigned to NGOs.</p>
            </div>
        `;

        return;
    }

    activeRequests.forEach((request) => {

        const card = document.createElement("div");

        card.className = "alert-item";

        card.innerHTML = `

            <h3>${request.title || "Emergency Request"}</h3>

            <p><strong>Citizen:</strong> ${request.userName || "Unknown"}</p>

            <p><strong>Category:</strong> ${request.category || "-"}</p>

            <p><strong>Priority:</strong> ${request.priority || "-"}</p>

            <p><strong>Status:</strong> ${request.status || "-"}</p>

            <p><strong>Location:</strong> ${request.location || "-"}</p>

            <p><strong>Volunteer:</strong> ${request.assignedVolunteer || "Not Assigned"}</p>

            <br>

            <select class="teamSelect">

                <option value="">Assign NGO Team</option>

                <option value="Medical Team">Medical Team</option>

                <option value="Food Distribution">Food Distribution</option>

                <option value="Rescue Team">Rescue Team</option>

                <option value="Shelter Team">Shelter Team</option>

            </select>

            <br><br>

            <select class="resourceSelect">

                <option value="">Assign Resources</option>

                <option value="Food Kit">Food Kit</option>

                <option value="Medical Kit">Medical Kit</option>

                <option value="Ambulance">Ambulance</option>

                <option value="Water Supply">Water Supply</option>

                <option value="Blankets">Blankets</option>

                <option value="Shelter">Shelter</option>

            </select>

            <div
                style="
                    display:flex;
                    gap:10px;
                    margin-top:18px;
                    flex-wrap:wrap;
                ">

                <button class="assignTeam btn btn-primary">

                    Save Team

                </button>

                <button class="assignResource btn btn-primary">

                    Save Resources

                </button>

                <button class="deliver btn btn-danger">

                    Mark Delivered

                </button>

            </div>

        `;

        const teamSelect = card.querySelector(".teamSelect");

        const resourceSelect = card.querySelector(".resourceSelect");

        card.querySelector(".assignTeam")
            .addEventListener("click", async () => {

                if (!teamSelect.value) {

                    alert("Please select an NGO team.");

                    return;

                }

                try {

                    await assignNGOTeam(
                        request.id,
                        teamSelect.value
                    );

                    alert("NGO Team Assigned Successfully");

                }

                catch (err) {

                    console.error(err);

                    alert("Unable to assign NGO team.");

                }

            });

        card.querySelector(".assignResource")
            .addEventListener("click", async () => {

                if (!resourceSelect.value) {

                    alert("Please select resources.");

                    return;

                }

                try {

                    await assignResources(
                        request.id,
                        resourceSelect.value
                    );

                    alert("Resources Assigned Successfully");

                }

                catch (err) {

                    console.error(err);

                    alert("Unable to assign resources.");

                }

            });

        card.querySelector(".deliver")
            .addEventListener("click", async () => {

                try {

                    await markReliefDelivered(request.id);

                    alert("Relief Marked as Delivered");

                }

                catch (err) {

                    console.error(err);

                    alert("Unable to update request.");

                }

            });

        container.appendChild(card);

    });

}
/* ==========================================
   Publish Announcement
========================================== */

const announcementForm =
    document.getElementById("announcementForm");

if (announcementForm) {

    announcementForm.addEventListener(
        "submit",
        async (e) => {

            e.preventDefault();

            const title =
                document.getElementById("announcementTitle")?.value.trim();

            const message =
                document.getElementById("announcementMessage")?.value.trim();

            if (!title || !message) {

                alert("Please enter both title and message.");

                return;

            }

            try {

                await publishAnnouncement(title, message);

                alert("Announcement Published Successfully");

                announcementForm.reset();

            }

            catch (err) {

                console.error(err);

                alert("Failed to publish announcement.");

            }

        }

    );

}

/* ==========================================
   Dashboard Action Buttons
========================================== */

const actionButtons = document.querySelectorAll(".btn");

actionButtons.forEach((button) => {

    button.addEventListener("mouseenter", () => {

        button.style.transform = "translateY(-2px)";

    });

    button.addEventListener("mouseleave", () => {

        button.style.transform = "translateY(0px)";

    });

});

/* ==========================================
   Future AI Integration
========================================== */

function initializeAI() {

    console.log("NGO AI Assistant Ready");

    /*
        Future Features:

        ✓ Inventory Prediction
        ✓ Medicine Forecast
        ✓ Shelter Recommendation
        ✓ Disaster Severity Analysis
        ✓ AI Chatbot
        ✓ Voice Assistant
        ✓ Nearby NGO Recommendation
        ✓ Smart Resource Allocation
    */

}

initializeAI();

/* ==========================================
   Auto Refresh Dashboard
========================================== */

setInterval(() => {

    updateRequestCount();

}, 10000);

/* ==========================================
   NGO Dashboard Loaded
========================================== */

console.log("====================================");
console.log("CrisisConnect AI - NGO Dashboard");
console.log("Dashboard Loaded Successfully");
console.log("====================================");