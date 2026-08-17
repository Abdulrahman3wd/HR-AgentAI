/**
 * dashboard.js
 * ============
 * Handles the admin dashboard tab: displays summary stats as cards
 * and a simple ranked list of the most active users.
 */

function initDashboardScreen() {
  const statsGrid = document.getElementById("statsGrid");
  const topUsersList = document.getElementById("topUsersList");

  function renderStats(stats) {
    statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-card-value">${stats.total_users}</div>
        <div class="stat-card-label">${I18n.t("dashboard_total_users")}</div>
        <div class="stat-card-sub">${stats.employee_count} ${I18n.t("dashboard_employees")} · ${stats.admin_count} ${I18n.t("dashboard_admins")}</div>
      </div>

      <div class="stat-card">
        <div class="stat-card-value">${stats.total_leave_requests}</div>
        <div class="stat-card-label">${I18n.t("dashboard_total_leave_requests")}</div>
        <div class="stat-card-sub">
          <span class="dot dot-pending"></span> ${stats.pending_leaves} ${I18n.t("dashboard_pending")}
          &nbsp;·&nbsp;
          <span class="dot dot-approved"></span> ${stats.approved_leaves} ${I18n.t("dashboard_approved")}
          &nbsp;·&nbsp;
          <span class="dot dot-rejected"></span> ${stats.rejected_leaves} ${I18n.t("dashboard_rejected")}
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-card-value">${stats.total_questions}</div>
        <div class="stat-card-label">${I18n.t("dashboard_total_questions")}</div>
        <div class="stat-card-sub">
          ${stats.policy_questions} ${I18n.t("dashboard_policy_questions")} · ${stats.personal_questions} ${I18n.t("dashboard_personal_questions")}
        </div>
      </div>
    `;
  }

  function renderTopUsers(topUsers) {
    topUsersList.innerHTML = "";

    if (topUsers.length === 0) {
      topUsersList.innerHTML = `<li>${I18n.t("dashboard_no_activity")}</li>`;
      return;
    }

    const maxCount = Math.max(...topUsers.map((u) => u.question_count));

    for (const user of topUsers) {
      const percentage = maxCount > 0 ? (user.question_count / maxCount) * 100 : 0;
      const li = document.createElement("li");
      li.className = "top-user-row";
      li.innerHTML = `
        <div class="top-user-info">
          <span class="top-user-id">${user.employee_id}</span>
          <span class="top-user-count">${user.question_count} ${I18n.t("dashboard_questions_count")}</span>
        </div>
        <div class="top-user-bar-track">
          <div class="top-user-bar-fill" style="width: ${percentage}%;"></div>
        </div>
      `;
      topUsersList.appendChild(li);
    }
  }

  async function loadStats() {
    try {
      const stats = await adminGetStats(AppState.token);
      renderStats(stats);
      renderTopUsers(stats.top_users);
    } catch (err) {
      statsGrid.innerHTML = `<div class="status-msg error">${err.message}</div>`;
    }
  }

  return {
    load() {
      loadStats();
    },
  };
}