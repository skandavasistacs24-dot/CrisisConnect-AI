import { db } from "../firebase/firebase.js";
import {
  collection,
  query,
  onSnapshot,
  where,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

export function listenAnalytics(callback) {
  const requestsRef = collection(db, "helpRequests");
  const q = query(requestsRef, orderBy("createdAt", "desc"));

  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(requests);
  });
}

export function buildAnalyticsData(requests) {
  const totals = {
    total: requests.length,
    completed: requests.filter((r) => (r.status || "").toLowerCase() === "completed").length,
    pending: requests.filter((r) => (r.status || "").toLowerCase() === "pending").length,
    activeVolunteers: 0,
    ngos: 0
  };

  const categoryCounts = requests.reduce((acc, request) => {
    const key = request.category || "General";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const priorityCounts = requests.reduce((acc, request) => {
    const key = request.priority || "Medium";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const dailyCounts = requests.reduce((acc, request) => {
    const created = request.createdAt?.toDate ? request.createdAt.toDate() : new Date();
    const key = created.toISOString().slice(0, 10);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return { totals, categoryCounts, priorityCounts, dailyCounts };
}
