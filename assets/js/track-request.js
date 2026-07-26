import { listenToRequestTracking, getStatusTimeline } from "../services/trackingService.js";

const requestIdInput = document.getElementById("requestIdInput");
const trackButton = document.getElementById("trackButton");
const trackingStatus = document.getElementById("trackingStatus");
const timeline = document.getElementById("timeline");
const trackingDetails = document.getElementById("trackingDetails");

let unsubscribe = null;

function renderTimeline(request) {
  const steps = getStatusTimeline(request?.status || "Pending");
  timeline.innerHTML = steps.map((step) => `
    <div class="timeline-item ${step.completed ? "completed" : ""}">
      <span>${step.label}</span>
      <span>${step.completed ? "✓" : "●"}</span>
    </div>
  `).join("");
}

function renderTracking(request) {
  if (!request) {
    trackingStatus.textContent = "Request not found.";
    timeline.innerHTML = "";
    trackingDetails.innerHTML = "";
    return;
  }

  trackingStatus.textContent = `Current status: ${request.status || "Pending"}`;
  trackingDetails.innerHTML = `
    <p><strong>Title:</strong> ${request.title || "-"}</p>
    <p><strong>Category:</strong> ${request.category || "-"}</p>
    <p><strong>Priority:</strong> ${request.priority || "-"}</p>
    <p><strong>Volunteer:</strong> ${request.volunteerName || request.assignedVolunteer || "Pending"}</p>
    <p><strong>Location:</strong> ${request.location || "-"}</p>
  `;

  renderTimeline(request);
}

trackButton.addEventListener("click", () => {
  const requestId = requestIdInput.value.trim();
  if (unsubscribe) unsubscribe();

  if (!requestId) {
    trackingStatus.textContent = "Please enter a request ID.";
    return;
  }

  unsubscribe = listenToRequestTracking(requestId, (request) => {
    renderTracking(request);
  });
});
