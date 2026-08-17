/**
 * leave.js
 * ========
 * Handles the leave request tab.
 * - Employees: submit a new request + view their own request history.
 * - Admins: view all requests (filterable by status) + approve/reject.
 */

function initLeaveScreen() {
  const leaveForm = document.getElementById("leaveForm");
  const startDateInput = document.getElementById("leaveStartDate");
  const endDateInput = document.getElementById("leaveEndDate");
  const reasonInput = document.getElementById("leaveReason");
  const leaveStatusMsg = document.getElementById("leaveStatusMsg");

  const employeeSection = document.getElementById("leaveEmployeeSection");
  const adminSection = document.getElementById("leaveAdminSection");
  const myRequestsList = document.getElementById("myRequestsList");
  const allRequestsList = document.getElementById("allRequestsList");
  const leaveStatusFilter = document.getElementById("leaveStatusFilter");

  function statusLabel(status) {
    return I18n.t(`leave_status_${status}`);
  }

  function statusClass(status) {
    return `leave-status leave-status-${status}`;
  }

  // ---------- Employee: submit + view own requests ----------
  async function handleSubmit(e) {
    e.preventDefault();
    leaveStatusMsg.textContent = "";

    try {
      await submitLeaveRequest(
        AppState.token,
        startDateInput.value,
        endDateInput.value,
        reasonInput.value.trim() || null
      );
      leaveStatusMsg.textContent = I18n.t("leave_submitted_success");
      leaveStatusMsg.className = "status-msg success";
      leaveForm.reset();
      loadMyRequests();
    } catch (err) {
      leaveStatusMsg.textContent = err.message;
      leaveStatusMsg.className = "status-msg error";
    }
  }

  async function loadMyRequests() {
    try {
      const data = await getMyLeaveRequests(AppState.token);
      renderMyRequests(data.requests);
    } catch (err) {
      myRequestsList.innerHTML = `<li class="status-msg error">${err.message}</li>`;
    }
  }

  function renderMyRequests(requests) {
    myRequestsList.innerHTML = "";
    if (requests.length === 0) {
      myRequestsList.innerHTML = `<li>${I18n.t("leave_no_requests")}</li>`;
      return;
    }
    for (const req of requests) {
      const li = document.createElement("li");
      li.className = "leave-entry";
      li.innerHTML = `
        <div class="leave-entry-header">
          <span>${req.start_date} → ${req.end_date}</span>
          <span class="${statusClass(req.status)}">${statusLabel(req.status)}</span>
        </div>
        <div class="leave-entry-meta">${I18n.t("leave_days_label")}: ${req.days_count}</div>
        ${req.reason ? `<div class="leave-entry-meta">${req.reason}</div>` : ""}
      `;
      myRequestsList.appendChild(li);
    }
  }

  leaveForm.addEventListener("submit", handleSubmit);

  // ---------- Admin: view all + approve/reject ----------
  async function loadAllRequests(statusFilter = null) {
    try {
      const data = await adminGetAllLeaveRequests(AppState.token, statusFilter);
      renderAllRequests(data.requests);
    } catch (err) {
      allRequestsList.innerHTML = `<li class="status-msg error">${err.message}</li>`;
    }
  }

  function renderAllRequests(requests) {
    allRequestsList.innerHTML = "";
    if (requests.length === 0) {
      allRequestsList.innerHTML = `<li>${I18n.t("leave_no_requests")}</li>`;
      return;
    }
    for (const req of requests) {
      const li = document.createElement("li");
      li.className = "leave-entry";

      const actionsHtml = req.status === "pending"
        ? `
          <div class="leave-entry-actions">
            <button class="btn-approve" data-id="${req.id}">${I18n.t("leave_approve")}</button>
            <button class="btn-delete" data-id="${req.id}">${I18n.t("leave_reject")}</button>
          </div>
        `
        : req.reviewed_by
          ? `<div class="leave-entry-meta">${I18n.t("leave_reviewed_by")}: ${req.reviewed_by}</div>`
          : "";

      li.innerHTML = `
        <div class="leave-entry-header">
          <span><strong>${req.employee_id}</strong> — ${req.start_date} → ${req.end_date}</span>
          <span class="${statusClass(req.status)}">${statusLabel(req.status)}</span>
        </div>
        <div class="leave-entry-meta">${I18n.t("leave_days_label")}: ${req.days_count}</div>
        ${req.reason ? `<div class="leave-entry-meta">${req.reason}</div>` : ""}
        ${actionsHtml}
      `;
      allRequestsList.appendChild(li);
    }

    allRequestsList.querySelectorAll(".btn-approve").forEach((btn) => {
      btn.addEventListener("click", () => handleReview(btn.dataset.id, "approve"));
    });
    allRequestsList.querySelectorAll(".btn-delete").forEach((btn) => {
      btn.addEventListener("click", () => handleReview(btn.dataset.id, "reject"));
    });
  }

  async function handleReview(requestId, action) {
    try {
      if (action === "approve") {
        await adminApproveLeaveRequest(AppState.token, requestId);
      } else {
        await adminRejectLeaveRequest(AppState.token, requestId);
      }
      loadAllRequests(leaveStatusFilter.value || null);
    } catch (err) {
      alert(err.message);
    }
  }

  if (leaveStatusFilter) {
    leaveStatusFilter.addEventListener("change", () => {
      loadAllRequests(leaveStatusFilter.value || null);
    });
  }

  return {
    load() {
      leaveStatusMsg.textContent = "";

      if (AppState.isAdmin()) {
        employeeSection.style.display = "none";
        adminSection.style.display = "block";
        loadAllRequests();
      } else {
        employeeSection.style.display = "block";
        adminSection.style.display = "none";
        loadMyRequests();
      }
    },
  };
}