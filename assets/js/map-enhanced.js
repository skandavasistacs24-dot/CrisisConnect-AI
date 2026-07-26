import { listenToMapRequests } from "../services/mapService.js";

let map;
let markers = [];
let currentCategory = "All";
let currentPriority = "All";
let currentDistrict = "All";
let currentStatus = "All";

function initMap() {
  map = L.map("map").setView([12.9716, 77.5946], 11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
}

function markerColor(priority) {
  const value = (priority || "").toLowerCase();
  if (value === "critical" || value === "high") return "red";
  if (value === "medium") return "orange";
  return "green";
}

function createIcon(color) {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}

function clearMarkers() {
  markers.forEach((marker) => map.removeLayer(marker));
  markers = [];
}

function renderMarkers(requests) {
  clearMarkers();

  requests.forEach((request) => {
    if (request.latitude == null || request.longitude == null) return;
    if (currentCategory !== "All" && request.category !== currentCategory) return;
    if (currentPriority !== "All" && request.priority !== currentPriority) return;
    if (currentDistrict !== "All" && (request.district || "Unknown") !== currentDistrict) return;
    if (currentStatus !== "All" && (request.status || "Pending") !== currentStatus) return;

    const marker = L.marker([request.latitude, request.longitude], { icon: createIcon(markerColor(request.priority)) }).addTo(map);
    marker.bindPopup(`<div style="min-width:220px"><h3>${request.title || "Emergency"}</h3><p><strong>Category:</strong> ${request.category || "-"}</p><p><strong>Priority:</strong> ${request.priority || "-"}</p><p><strong>Status:</strong> ${request.status || "Pending"}</p><p><strong>District:</strong> ${request.district || "Unknown"}</p><p>${request.description || ""}</p></div>`);
    markers.push(marker);
  });
}

function handleFilterChange() {
  currentCategory = document.getElementById("categoryFilter")?.value || "All";
  currentPriority = document.getElementById("priorityFilter")?.value || "All";
  currentDistrict = document.getElementById("districtFilter")?.value || "All";
  currentStatus = document.getElementById("statusFilter")?.value || "All";
  loadRequests();
}

function loadRequests() {
  listenToMapRequests((requests) => renderMarkers(requests));
}

["categoryFilter", "priorityFilter", "districtFilter", "statusFilter"].forEach((id) => {
  const element = document.getElementById(id);
  if (element) element.addEventListener("change", handleFilterChange);
});

initMap();
loadRequests();
