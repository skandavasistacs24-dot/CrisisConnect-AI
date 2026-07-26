import { listenNotifications } from "../services/notificationService.js";

const container = document.getElementById("notificationList");

listenNotifications((items) => {
  if (!container) return;
  container.innerHTML = "";

  if (!items.length) {
    container.innerHTML = '<div class="panel glass">No notifications yet.</div>';
    return;
  }

  items.slice(0, 6).forEach((item) => {
    const card = document.createElement("div");
    card.className = "panel glass";
    card.innerHTML = `<h4>${item.title || "Notification"}</h4><p>${item.message || ""}</p>`;
    container.appendChild(card);
  });
});
