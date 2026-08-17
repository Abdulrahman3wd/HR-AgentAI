/**
 * notifications.js
 * =================
 * Handles the notification bell: unread count badge, dropdown panel
 * listing notifications, and marking them as read.
 */

function initNotificationsScreen() {
  const bellBtn = document.getElementById("notificationsBellBtn");
  const badge = document.getElementById("notificationsBadge");
  const dropdown = document.getElementById("notificationsDropdown");
  const listEl = document.getElementById("notificationsList");
  const markAllBtn = document.getElementById("markAllReadBtn");

  let isOpen = false;
  let pollInterval = null;

  function renderList(notifications) {
    listEl.innerHTML = "";

    if (notifications.length === 0) {
      listEl.innerHTML = `<li class="notif-empty">${I18n.t("notifications_empty")}</li>`;
      return;
    }

    for (const notif of notifications) {
      const li = document.createElement("li");
      li.className = `notif-item ${notif.is_read ? "" : "notif-unread"}`;
      li.innerHTML = `
        <div class="notif-message">${notif.message}</div>
        <div class="notif-date">${notif.created_at}</div>
      `;
      li.addEventListener("click", () => handleNotificationClick(notif));
      listEl.appendChild(li);
    }
  }

  async function handleNotificationClick(notif) {
    if (!notif.is_read) {
      try {
        await markNotificationAsRead(AppState.token, notif.id);
        refreshUnreadCount();
        loadNotifications();
      } catch {
        // silently ignore, not critical
      }
    }
  }

  async function loadNotifications() {
    try {
      const data = await getMyNotifications(AppState.token);
      renderList(data.notifications);
    } catch {
      listEl.innerHTML = `<li class="notif-empty">${I18n.t("notifications_empty")}</li>`;
    }
  }

  async function refreshUnreadCount() {
    try {
      const data = await getUnreadNotificationCount(AppState.token);
      if (data.unread_count > 0) {
        badge.textContent = data.unread_count > 9 ? "9+" : data.unread_count;
        badge.style.display = "flex";
      } else {
        badge.style.display = "none";
      }
    } catch {
      // silently ignore
    }
  }

  function toggleDropdown() {
    isOpen = !isOpen;
    dropdown.classList.toggle("open", isOpen);
    if (isOpen) {
      loadNotifications();
    }
  }

  function closeDropdown() {
    isOpen = false;
    dropdown.classList.remove("open");
  }

  bellBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  document.addEventListener("click", (e) => {
    if (isOpen && !dropdown.contains(e.target) && e.target !== bellBtn) {
      closeDropdown();
    }
  });

  markAllBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try {
      await markAllNotificationsAsRead(AppState.token);
      refreshUnreadCount();
      loadNotifications();
    } catch {
      // silently ignore
    }
  });

  return {
    start() {
      refreshUnreadCount();
      // Poll every 30 seconds for new notifications
      pollInterval = setInterval(refreshUnreadCount, 30000);
    },
    stop() {
      if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
      }
      closeDropdown();
      badge.style.display = "none";
    },
  };
}