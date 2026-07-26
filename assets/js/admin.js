import { auth } from "../firebase/firebase.js";

import { protectPage } from "./session.js";

import { getUser } from "../services/userService.js";

import {

    listenUsers,

    listenRequests,

    verifyRequest,

    updateStatus,

    deleteRequest,

    disableUser,

    enableUser

} from "../services/adminService.js";

protectPage(["admin"]);

let users = [];
let requests = [];

auth.onAuthStateChanged(async (firebaseUser) => {

    if (!firebaseUser) return;

    const admin = await getUser(firebaseUser.uid);

    loadAdmin(admin);

    listenUsers((data) => {

        users = data;

        renderUsers();

        updateStats();

    });

    listenRequests((data) => {

        requests = data;

        renderRequests();

        updateStats();

    });

});

/*
=========================================
Load Admin
=========================================
*/

function loadAdmin(admin) {

    const name =
        document.getElementById("loggedUserName");

    const role =
        document.getElementById("loggedUserRole");

    if (name)
        name.innerText = admin.name;

    if (role)
        role.innerText = "ADMIN";

}

/*
=========================================
Dashboard Stats
=========================================
*/

function updateStats() {

    const totalUsers =
        document.getElementById("totalUsers");

    const totalRequests =
        document.getElementById("totalRequests");

    const pendingRequests =
        document.getElementById("pendingRequests");

    const completedRequests =
        document.getElementById("completedRequests");

    if (totalUsers)
        totalUsers.innerText = users.length;

    if (totalRequests)
        totalRequests.innerText = requests.length;

    if (pendingRequests)
        pendingRequests.innerText =
            requests.filter(
                r => r.status === "Pending"
            ).length;

    if (completedRequests)
        completedRequests.innerText =
            requests.filter(
                r => r.status === "Completed"
            ).length;

}

/*
=========================================
Render Users
=========================================
*/

function renderUsers() {

    const container =
        document.getElementById("usersContainer");

    if (!container) return;

    container.innerHTML = "";

    users.forEach((user) => {

        const card =
            document.createElement("div");

        card.className = "panel glass";

        card.innerHTML = `

            <h3>${user.name}</h3>

            <p>Email : ${user.email}</p>

            <p>Role : ${user.role}</p>

            <p>Status : ${user.active === false ? "Disabled" : "Active"}</p>

            <button class="toggleUser button">

                ${user.active === false ? "Enable" : "Disable"}

            </button>

        `;

        card.querySelector(".toggleUser")
            .addEventListener("click", async () => {

                if (user.active === false) {

                    await enableUser(user.uid);

                } else {

                    await disableUser(user.uid);

                }

            });

        container.appendChild(card);

    });

}

/*
=========================================
Render Requests
=========================================
*/

function renderRequests() {

    const container =
        document.getElementById("requestsContainer");

    if (!container) return;

    container.innerHTML = "";

    requests.forEach((request) => {

        const card =
            document.createElement("div");

        card.className = "panel glass";

        card.innerHTML = `

            <h3>${request.title}</h3>

            <p>Citizen : ${request.userName}</p>

            <p>Category : ${request.category}</p>

            <p>Priority : ${request.priority}</p>

            <p>Status : ${request.status}</p>

            <p>Verified : ${request.verified ? "Yes" : "No"}</p>

            <div
                style="
                    display:flex;
                    gap:10px;
                    flex-wrap:wrap;
                    margin-top:15px;
                "
            >

                <button class="verify button">

                    Verify

                </button>

                <button class="complete button">

                    Complete

                </button>

                <button class="delete button button-primary">

                    Delete

                </button>

            </div>

        `;

        card.querySelector(".verify")
            .addEventListener("click", async () => {

                await verifyRequest(request.id);

            });

        card.querySelector(".complete")
            .addEventListener("click", async () => {

                await updateStatus(
                    request.id,
                    "Completed"
                );

            });

        card.querySelector(".delete")
            .addEventListener("click", async () => {

                if (
                    confirm("Delete this request?")
                ) {

                    await deleteRequest(request.id);

                }

            });

        container.appendChild(card);

    });

}