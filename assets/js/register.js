import { register } from "../firebase/auth.js";
import { saveUser } from "../services/userService.js";

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const role = document.getElementById("role").value;
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {

        // Create Firebase Authentication account
        const userCredential = await register(email, password);

        const user = userCredential.user;

        // Save additional details to Firestore
        await saveUser({
            uid: user.uid,
            name,
            email,
            phone: "",
            role
        });

        alert("🎉 Registration Successful!");

        window.location.href = "login.html";

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});