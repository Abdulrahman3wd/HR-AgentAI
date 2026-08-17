/**
 * history.js
 * ==========
 * Handles the chat history tab.
 * - Regular employees see only their own history.
 * - Admins see everyone's history, with an optional employee_id filter.
 */

function initHistoryScreen() {
  const historyList = document.getElementById("historyList");
  const historyFilterInput = document.getElementById("historyFilterInput");
  const historyFilterBtn = document.getElementById("historyFilterBtn");
  const historyClearFilterBtn = document.getElementById("historyClearFilterBtn");

  function renderLogs(logs) {
    historyList.innerHTML = "";

    if (logs.length === 0) {
      historyList.innerHTML = `<li>${I18n.t("history_empty")}</li>`;
      return;
    }

    for (const log of logs) {
      const li = document.createElement("li");
      li.className = "history-entry";

      const sourcesHtml = log.sources && log.sources.length > 0
        ? `<div class="sources">${I18n.t("source_label")}: ${log.sources.join(", ")}</div>`
        : "";

      const employeeLabel = AppState.isAdmin()
        ? `<div class="history-employee">${log.employee_id}</div>`
        : "";

      li.innerHTML = `
        ${employeeLabel}
        <div class="history-question"><strong>${I18n.t("history_you_asked")}:</strong> ${log.question}</div>
        <div class="history-answer"><strong>${I18n.t("history_agent_answered")}:</strong> ${log.answer}</div>
        ${sourcesHtml}
        <div class="history-date">${log.created_at}</div>
      `;

      historyList.appendChild(li);
    }
  }

  async function loadHistory(employeeIdFilter = null) {
    try {
      const data = AppState.isAdmin()
        ? await adminGetAllChatLogs(AppState.token, employeeIdFilter)
        : await getMyHistory(AppState.token);

      renderLogs(data.logs);
    } catch (err) {
      historyList.innerHTML = `<li class="status-msg error">${err.message}</li>`;
    }
  }

  if (historyFilterBtn) {
    historyFilterBtn.addEventListener("click", () => {
      const filterValue = historyFilterInput.value.trim();
      loadHistory(filterValue || null);
    });

    historyClearFilterBtn.addEventListener("click", () => {
      historyFilterInput.value = "";
      loadHistory(null);
    });
  }

  return {
    load() {
      // Only admins get the filter box; show/hide based on role
      const filterRow = document.getElementById("historyFilterRow");
      if (filterRow) {
        filterRow.style.display = AppState.isAdmin() ? "flex" : "none";
      }
      loadHistory();
    },
  };
}