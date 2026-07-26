import { listenAnalytics, buildAnalyticsData } from "../services/analyticsService.js";

const totals = {
  total: document.getElementById("totalRequestsVal"),
  completed: document.getElementById("completedRequestsVal"),
  pending: document.getElementById("pendingRequestsVal"),
  activeVolunteers: document.getElementById("activeVolunteersVal"),
  ngos: document.getElementById("ngosVal")
};

const ctxCategory = document.getElementById("categoryChart");
const ctxPriority = document.getElementById("priorityChart");
const ctxDaily = document.getElementById("dailyChart");

function renderCards(data) {
  if (totals.total) totals.total.textContent = data.totals.total;
  if (totals.completed) totals.completed.textContent = data.totals.completed;
  if (totals.pending) totals.pending.textContent = data.totals.pending;
  if (totals.activeVolunteers) totals.activeVolunteers.textContent = data.totals.activeVolunteers;
  if (totals.ngos) totals.ngos.textContent = data.totals.ngos;
}

function renderChart(element, labels, values, color) {
  if (!element) return;
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 180;
  element.innerHTML = "";
  element.appendChild(canvas);

  new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: "Count", data: values, backgroundColor: color }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });
}

listenAnalytics((requests) => {
  const data = buildAnalyticsData(requests);
  renderCards(data);
  renderChart(ctxCategory, Object.keys(data.categoryCounts), Object.values(data.categoryCounts), "#5bd1ff");
  renderChart(ctxPriority, Object.keys(data.priorityCounts), Object.values(data.priorityCounts), "#7a7cff");
  renderChart(ctxDaily, Object.keys(data.dailyCounts), Object.values(data.dailyCounts), "#31d0aa");
});
