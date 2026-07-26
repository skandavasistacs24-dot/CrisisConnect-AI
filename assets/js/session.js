import { auth } from "../firebase/firebase.js";
import { getUser } from "../services/userService.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

export function protectPage(allowedRoles = []) {

    onAuthStateChanged(auth, async (firebaseUser) => {

        if (!firebaseUser) {

            window.location.href = "login.html";
            return;

        }

        try {

            const user = await getUser(firebaseUser.uid);

            if (!user) {

                await signOut(auth);

                window.location.href = "login.html";

                return;

            }

            if (
                allowedRoles.length > 0 &&
                !allowedRoles.includes(user.role)
            ) {

                switch (user.role) {

                    case "citizen":
                        window.location.href = "dashboard.html";
                        break;

                    case "volunteer":
                        window.location.href = "volunteer.html";
                        break;

                    case "ngo":
                        window.location.href = "ngo.html";
                        break;

                    case "admin":
                        window.location.href = "admin.html";
                        break;

                    default:
                        window.location.href = "login.html";

                }

                return;

            }

            const name = document.getElementById("loggedUserName");
            const role = document.getElementById("loggedUserRole");

            if (name)
                name.innerText = user.name;

            if (role)
                role.innerText = user.role.toUpperCase();

        }

        catch (err) {

            console.error(err);

        }

    });

}

export async function logout() {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    }

    catch (err) {

        console.error(err);

    }

}