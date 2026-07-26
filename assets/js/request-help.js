import { auth } from "../firebase/firebase.js";
import { protectPage } from "./session.js";
import { createHelpRequest } from "../services/requestService.js";
import { getUser } from "../services/userService.js";
import { autoAssignVolunteer } from "../services/assignmentService.js";
import { analyzeEmergency } from "../services/aiService.js";
import { analyzeImageWithGemini } from "../services/geminiVisionService.js";
import { pushNotification } from "../services/notificationService.js";

protectPage(["citizen"]);

const form = document.getElementById("requestForm");
const statusMessage = document.getElementById("statusMessage");
const gpsBtn = document.getElementById("gpsBtn");

let latitude = "";
let longitude = "";

async function readImageAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result;
            if (typeof result === "string") {
                const base64 = result.split(",")[1] || "";
                resolve(base64);
            } else {
                reject(new Error("Unable to read image."));
            }
        };
        reader.onerror = () => reject(new Error("Unable to read image."));
        reader.readAsDataURL(file);
    });
}

/* ==========================================
   Get GPS Location
========================================== */

gpsBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        alert("Geolocation is not supported.");
        return;
    }

    gpsBtn.innerText = "Getting Location...";

    navigator.geolocation.getCurrentPosition(

        (position) => {

            latitude = position.coords.latitude;
            longitude = position.coords.longitude;

            document.getElementById("location").value =
                `${latitude}, ${longitude}`;

            gpsBtn.innerText = "✓ Location Captured";

        },

        (error) => {

            console.error(error);

            gpsBtn.innerText = "📍 Use My Current Location";

            alert("Unable to fetch your location.");

        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }

    );

});

/* ==========================================
   Submit Help Request
========================================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    statusMessage.style.color = "white";
    statusMessage.innerText = "🤖 AI is analyzing your emergency...";

    // Show loading while AI works
    document.getElementById("aiCategory").innerText = "Analyzing...";
    document.getElementById("aiPriority").innerText = "Analyzing...";
    document.getElementById("aiResources").innerText = "Analyzing...";
    document.getElementById("aiAdvice").innerText = "Analyzing...";

    try {

        const firebaseUser = auth.currentUser;

        if (!firebaseUser) {
            alert("Please login first.");
            return;
        }

        const user = await getUser(firebaseUser.uid);

        const title =
            document.getElementById("title").value.trim();

        const description =
            document.getElementById("description").value.trim();

        const location =
            document.getElementById("location").value.trim();

        const contact =
            document.getElementById("contact").value.trim();

        const peopleAffected =
            Number(document.getElementById("peopleAffected").value);

        const imageFile =
            document.getElementById("image").files[0];

        /* ==========================================
           AI Emergency Analysis
        ========================================== */

        const ai = await analyzeEmergency(title, description);
        let imageInsight = null;

        if (imageFile) {
            try {
                const base64 = await readImageAsBase64(imageFile);
                imageInsight = await analyzeImageWithGemini(base64, imageFile.type);
            } catch (imageError) {
                console.warn("Image analysis unavailable:", imageError);
            }
        }

        document.getElementById("aiCategory").innerText =
            ai.category;

        document.getElementById("aiPriority").innerText =
            ai.priority;

        const resourceText = Array.isArray(ai.resources)
            ? ai.resources.join(", ")
            : ai.resources;

        const insightText = imageInsight
            ? `Image insight: ${imageInsight.detectedDisaster || "detected hazard"} (${imageInsight.confidence || "n/a"})`
            : "";

        document.getElementById("aiResources").innerText =
            insightText ? `${resourceText} | ${insightText}` : resourceText;

        document.getElementById("aiAdvice").innerText =
            ai.advice;

        statusMessage.innerText = "💾 Saving emergency request...";

        /* ==========================================
           Build Request Object
        ========================================== */

        const requestData = {

            uid: firebaseUser.uid,

            userName: user.name,

            title,

            category: ai.category,

            priority: ai.priority,

            description,

            location,

            latitude: Number(latitude),

            longitude: Number(longitude),

            contact,

            peopleAffected,

            aiSuggestion: {

                resources: ai.resources,

                advice: ai.advice

            },

            imageAnalysis: imageInsight || null

        };

        /* ==========================================
           Save Request
        ========================================== */

        const requestId =
            await createHelpRequest(
                requestData,
                imageFile
            );

        await pushNotification({
            title: "New emergency request",
            message: `${title} was submitted with priority ${ai.priority}.`,
            type: "new-request",
            requestId
        });

        /* ==========================================
           Auto Assign Volunteer
        ========================================== */

        await autoAssignVolunteer(
            requestId,
            requestData
        );

        statusMessage.style.color = "lime";
        statusMessage.innerText =
            "✅ Emergency request submitted successfully!";

        /* ==========================================
           Reset Form Only
        ========================================== */

        form.reset();

        latitude = "";
        longitude = "";

        gpsBtn.innerText =
            "📍 Use My Current Location";

        document.getElementById("location").value = "";

        // IMPORTANT:
        // We DO NOT reset the AI results here.
        // The user can still see the AI analysis after submission.

    }

    catch (error) {

        console.error(error);

        statusMessage.style.color = "red";
        statusMessage.innerText =
            "❌ Failed to submit emergency request.";

    }

});