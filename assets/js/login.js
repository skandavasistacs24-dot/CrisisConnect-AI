import { login } from "../firebase/auth.js";
import { getUser } from "../services/userService.js";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    try {

        const userCredential = await login(email, password);

        const firebaseUser = userCredential.user;

        const user = await getUser(firebaseUser.uid);

        if (!user) {

            alert("User profile not found.");

            return;

        }

        if (user.role === "citizen") {

            window.location.href = "dashboard.html";

        }

        else if (user.role === "volunteer") {

            window.location.href = "volunteer.html";

        }

        else if (user.role === "ngo") {

            window.location.href = "ngo.html";

        }

        else if (user.role === "admin") {

            window.location.href = "admin.html";

        }

        else {

            alert("Unknown role.");

        }

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

});