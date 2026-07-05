/* ------------------------------------------------------------------
   Thin API client. Every request attaches the JWT (if present) and
   throws a normal Error with the server's message on failure, so
   callers can just try/catch and show err.message.
   ------------------------------------------------------------------ */

const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
  if (token) localStorage.setItem("sm_token", token);
  else localStorage.removeItem("sm_token");
}

export function loadStoredToken() {
  authToken = localStorage.getItem("sm_token");
  return authToken;
}

async function request(path, { method = "GET", body, headers = {} } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => ({})) : null;

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // auth
  login: (username, password) => request("/auth/login", { method: "POST", body: { username, password } }),
  me: () => request("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),

  // rooms
  getRooms: () => request("/rooms"),
  updateRoom: (id, patch) => request(`/rooms/${id}`, { method: "PATCH", body: patch }),

  // bookings
  getBookings: () => request("/bookings"),
  createBooking: (body) => request("/bookings", { method: "POST", body }),
  setBookingStatus: (id, status) => request(`/bookings/${id}/status`, { method: "POST", body: { status } }),
  collectPayment: (id, amount, method) => request(`/bookings/${id}/payment`, { method: "POST", body: { amount, method } }),

  // guests
  getGuests: () => request("/guests"),
  createGuest: (body) => request("/guests", { method: "POST", body }),
  updateGuest: (id, patch) => request(`/guests/${id}`, { method: "PATCH", body: patch }),

  // billing
  getBillingSummary: () => request("/billing/summary"),

  // staff
  getStaff: () => request("/staff"),
  createStaff: (body) => request("/staff", { method: "POST", body }),
  updateStaff: (id, patch) => request(`/staff/${id}`, { method: "PATCH", body: patch }),

  // housekeeping
  getTasks: () => request("/housekeeping/tasks"),
  createTask: (body) => request("/housekeeping/tasks", { method: "POST", body }),
  updateTask: (id, status) => request(`/housekeeping/tasks/${id}`, { method: "PATCH", body: { status } }),
  deleteTask: (id) => request(`/housekeeping/tasks/${id}`, { method: "DELETE" }),
  getLostFound: () => request("/housekeeping/lost-found"),
  createLostFound: (body) => request("/housekeeping/lost-found", { method: "POST", body }),
  updateLostFound: (id, status) => request(`/housekeeping/lost-found/${id}`, { method: "PATCH", body: { status } }),
  getLaundry: () => request("/housekeeping/laundry"),
  createLaundry: (body) => request("/housekeeping/laundry", { method: "POST", body }),
  updateLaundry: (id, status) => request(`/housekeeping/laundry/${id}`, { method: "PATCH", body: { status } }),
  resolveRoom: (id) => request(`/housekeeping/rooms/${id}/resolve`, { method: "POST" }),

  // pos
  getOrders: () => request("/pos/orders"),
  createOrder: (body) => request("/pos/orders", { method: "POST", body }),
  updateOrderStatus: (id, status) => request(`/pos/orders/${id}`, { method: "PATCH", body: { status } }),

  // crm
  getComplaints: () => request("/crm/complaints"),
  createComplaint: (body) => request("/crm/complaints", { method: "POST", body }),
  updateComplaint: (id, status) => request(`/crm/complaints/${id}`, { method: "PATCH", body: { status } }),
  getFeedback: () => request("/crm/feedback"),
  createFeedback: (body) => request("/crm/feedback", { method: "POST", body }),

  // admin
  getUsers: () => request("/admin/users"),
  createUser: (body) => request("/admin/users", { method: "POST", body }),
  updateUser: (id, patch) => request(`/admin/users/${id}`, { method: "PATCH", body: patch }),
  getLogs: () => request("/admin/logs"),

  // reports
  getDashboard: () => request("/reports/dashboard"),
  getFullReport: () => request("/reports/full"),

  // ai
  askConcierge: (messages) => request("/ai/concierge", { method: "POST", body: { messages } }),
};
