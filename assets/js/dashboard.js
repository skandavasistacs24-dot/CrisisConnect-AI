import { auth } from "../firebase/firebase.js";

import { protectPage } from "./session.js";

import { getUser } from "../services/userService.js";

import {
    listenToUserRequests,
    calculateDashboardStats,
    getRecentRequests
} from "../services/dashboardService.js";

protectPage(["citizen"]);

let unsubscribe = null;

auth.onAuthStateChanged(async (firebaseUser) => {

    if (!firebaseUser) return;

    const user = await getUser(firebaseUser.uid);

    loadUser(user);

    if (unsubscribe) {

        unsubscribe();

    }

    unsubscribe = listenToUserRequests(

        firebaseUser.uid,

        (requests) => {

            updateDashboard(requests);

        }

    );

});

function loadUser(user) {

    const nameElement =
        document.getElementById("loggedUserName");

    const roleElement =
        document.getElementById("loggedUserRole");

    if (nameElement)
        nameElement.innerText = user.name;

    if (roleElement)
        roleElement.innerText = user.role.toUpperCase();

}

function updateDashboard(requests) {

    const stats =
        calculateDashboardStats(requests);

    updateStatistics(stats);

    updateIncidentFeed(
        getRecentRequests(requests)
    );

}

function updateStatistics(stats) {

    const cards =
        document.querySelectorAll(".stat-card strong");

    if (cards.length >= 4) {

        cards[0].innerText = stats.active;

        cards[1].innerText = stats.pending;

        cards[2].innerText = stats.completed;

        cards[3].innerText = stats.total;

    }

}

function updateIncidentFeed(requests) {

    const container =
        document.querySelector(".incident-list");

    if (!container) return;

    container.innerHTML = "";

    if (requests.length === 0) {

        container.innerHTML = `

            <article class="incident-card">

                <div>

                    <h4>No Requests Yet</h4>

                    <p>Create your first emergency request.</p>

                </div>

            </article>

        `;

        return;

    }

    requests.forEach((request) => {

        const card =
            document.createElement("article");

        card.className = "incident-card";

        card.innerHTML = `

            <div>

                <h4>${request.title}</h4>

                <p>

                    ${request.category}
                    •
                    ${request.priority}

                </p>

            </div>

            <span class="status-badge">

                ${request.status}

            </span>

        `;

        container.appendChild(card);

    });

}