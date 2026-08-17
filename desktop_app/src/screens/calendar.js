/**
 * calendar.js
 * ===========
 * Monthly calendar view of the current user's leave requests.
 * Days falling within a request's date range are color-coded by status.
 * No new backend endpoint needed — reuses /leave-requests/my.
 */

function initCalendarScreen() {
  const monthLabel = document.getElementById("calendarMonthLabel");
  const grid = document.getElementById("calendarGrid");
  const prevBtn = document.getElementById("calendarPrevBtn");
  const nextBtn = document.getElementById("calendarNextBtn");
  const dayNamesRow = document.getElementById("calendarDayNames");
  const detailsBox = document.getElementById("calendarDetails");

  let currentDate = new Date();
  let allRequests = [];

  function parseISODate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function getRequestsForDay(date) {
    return allRequests.filter((req) => {
      const start = parseISODate(req.start_date);
      const end = parseISODate(req.end_date);
      const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      return day >= start && day <= end;
    });
  }

  function renderDayNames() {
    const names = I18n.t("calendar_day_names").split(",");
    dayNamesRow.innerHTML = names.map((n) => `<div class="calendar-day-name">${n}</div>`).join("");
  }

  function renderMonth() {
    const monthNames = I18n.t("calendar_month_names").split(",");
    monthLabel.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    grid.innerHTML = "";

    // Empty leading cells
    for (let i = 0; i < startOffset; i++) {
      const cell = document.createElement("div");
      cell.className = "calendar-cell calendar-cell-empty";
      grid.appendChild(cell);
    }

    const today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const requests = getRequestsForDay(cellDate);

      const cell = document.createElement("div");
      cell.className = "calendar-cell";

      const isToday =
        cellDate.getFullYear() === today.getFullYear() &&
        cellDate.getMonth() === today.getMonth() &&
        cellDate.getDate() === today.getDate();

      if (isToday) cell.classList.add("calendar-today");

      let dotsHtml = "";
      if (requests.length > 0) {
        cell.classList.add("calendar-has-leave");
        const statuses = [...new Set(requests.map((r) => r.status))];
        dotsHtml = statuses.map((s) => `<span class="calendar-dot calendar-dot-${s}"></span>`).join("");
        cell.addEventListener("click", () => showDetails(cellDate, requests));
      }

      cell.innerHTML = `<span class="calendar-date-number">${day}</span><div class="calendar-dots">${dotsHtml}</div>`;
      grid.appendChild(cell);
    }
  }

  function showDetails(date, requests) {
    const dateStr = date.toLocaleDateString();
    detailsBox.innerHTML = requests
      .map(
        (req) => `
        <div class="leave-entry">
          <div class="leave-entry-header">
            <span>${req.start_date} → ${req.end_date}</span>
            <span class="leave-status leave-status-${req.status}">${I18n.t(`leave_status_${req.status}`)}</span>
          </div>
          ${req.reason ? `<div class="leave-entry-meta">${req.reason}</div>` : ""}
        </div>
      `
      )
      .join("");
  }

  async function loadRequests() {
    try {
      const data = await getMyLeaveRequests(AppState.token);
      allRequests = data.requests;
      renderMonth();
    } catch (err) {
      grid.innerHTML = `<div class="status-msg error">${err.message}</div>`;
    }
  }

  prevBtn.addEventListener("click", () => {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    detailsBox.innerHTML = "";
    renderMonth();
  });

  nextBtn.addEventListener("click", () => {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    detailsBox.innerHTML = "";
    renderMonth();
  });

  return {
    load() {
      currentDate = new Date();
      detailsBox.innerHTML = "";
      renderDayNames();
      loadRequests();
    },
  };
}