/**
 * api.js
 * ======
 * Centralized functions for all communication with the FastAPI backend.
 * No UI logic here — just fetch calls and response handling.
 */

const API_BASE = "http://127.0.0.1:8000";

async function apiRequest(path, { method = "GET", token = null, body = null } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // no JSON body (e.g. some error responses)
  }

  if (!response.ok) {
    const message = data?.detail || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// ---------- Auth ----------
async function login(employeeId, password) {
  return apiRequest("/login", {
    method: "POST",
    body: { employee_id: employeeId, password },
  });
}

async function getMyProfile(token) {
  return apiRequest("/me", { token });
}

// ---------- Chat ----------
async function askQuestion(token, question) {
  return apiRequest("/ask", {
    method: "POST",
    token,
    body: { question },
  });
}

// ---------- Admin: Users ----------
async function adminListUsers(token) {
  return apiRequest("/admin/users", { token });
}

async function adminCreateUser(token, userData) {
  return apiRequest("/admin/users", {
    method: "POST",
    token,
    body: userData,
  });
}

async function adminUpdateUser(token, employeeId, updates) {
  return apiRequest(`/admin/users/${employeeId}`, {
    method: "PUT",
    token,
    body: updates,
  });
}

async function adminDeleteUser(token, employeeId) {
  return apiRequest(`/admin/users/${employeeId}`, {
    method: "DELETE",
    token,
  });
}

// ---------- Admin: Documents ----------
async function adminUploadDocument(token, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/admin/docs/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail || "Upload failed");
  }
  return data;
}

async function adminListDocuments(token) {
  return apiRequest("/admin/docs/list", { token });
}

async function adminDeleteDocument(token, filename) {
  return apiRequest(`/admin/docs/${filename}`, {
    method: "DELETE",
    token,
  });
}

// ---------- Chat History ----------
async function getMyHistory(token) {
  return apiRequest("/my-history", { token });
}

async function adminGetAllChatLogs(token, employeeId = null) {
  const query = employeeId ? `?employee_id=${encodeURIComponent(employeeId)}` : "";
  return apiRequest(`/admin/chat-logs${query}`, { token });
}

// ---------- Leave Requests ----------
async function submitLeaveRequest(token, startDate, endDate, reason) {
  return apiRequest("/leave-requests", {
    method: "POST",
    token,
    body: { start_date: startDate, end_date: endDate, reason },
  });
}

async function getMyLeaveRequests(token) {
  return apiRequest("/leave-requests/my", { token });
}

async function adminGetAllLeaveRequests(token, status = null) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/admin/leave-requests${query}`, { token });
}

async function adminApproveLeaveRequest(token, requestId) {
  return apiRequest(`/admin/leave-requests/${requestId}/approve`, {
    method: "PUT",
    token,
  });
}

async function adminRejectLeaveRequest(token, requestId) {
  return apiRequest(`/admin/leave-requests/${requestId}/reject`, {
    method: "PUT",
    token,
  });
}

// ---------- Account (self-service) ----------
async function changeMyPassword(token, currentPassword, newPassword) {
  return apiRequest("/me/password", {
    method: "PUT",
    token,
    body: { current_password: currentPassword, new_password: newPassword },
  });
}

// ---------- Admin: Dashboard Stats ----------
async function adminGetStats(token) {
  return apiRequest("/admin/stats", { token });
}

// ---------- Notifications ----------
async function getMyNotifications(token) {
  return apiRequest("/notifications", { token });
}

async function getUnreadNotificationCount(token) {
  return apiRequest("/notifications/unread-count", { token });
}

async function markNotificationAsRead(token, notificationId) {
  return apiRequest(`/notifications/${notificationId}/read`, {
    method: "PUT",
    token,
  });
}

async function markAllNotificationsAsRead(token) {
  return apiRequest("/notifications/read-all", {
    method: "PUT",
    token,
  });
}