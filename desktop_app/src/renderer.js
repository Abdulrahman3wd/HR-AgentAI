/**
 * renderer.js
 * ===========
 * Entry point for the UI. Wires together all screens, handles tab
 * switching, logout, theme toggling, and language toggling.
 */

// ---------- i18n ----------
I18n.init();

const langToggleBtn = document.getElementById("langToggleBtn");
langToggleBtn.addEventListener("click", () => {
  const newLang = I18n.currentLang === "ar" ? "en" : "ar";
  I18n.setLanguage(newLang);
  applyTheme(document.body.classList.contains("dark") ? "dark" : "light");
  if (AppState.isLoggedIn()) {
    updateWelcomeMessage();
  }
});

// ---------- Theme ----------
const themeToggleBtn = document.getElementById("themeToggleBtn");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
    themeToggleBtn.textContent = I18n.t("theme_light");
  } else {
    document.body.classList.remove("dark");
    themeToggleBtn.textContent = I18n.t("theme_dark");
  }
  localStorage.setItem("theme", theme);
}

themeToggleBtn.addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark");
  applyTheme(isDark ? "light" : "dark");
});

applyTheme(localStorage.getItem("theme") || "light");

// ---------- App shell elements ----------
const appScreen = document.getElementById("appScreen");
const welcomeMsg = document.getElementById("welcomeMsg");
const welcomeRole = document.getElementById("welcomeRole");
const logoutBtn = document.getElementById("logoutBtn");

const chatTabBtn = document.getElementById("chatTabBtn");
const leaveTabBtn = document.getElementById("leaveTabBtn");
const calendarTabBtn = document.getElementById("calendarTabBtn");
const historyTabBtn = document.getElementById("historyTabBtn");
const accountTabBtn = document.getElementById("accountTabBtn");
const dashboardTabBtn = document.getElementById("dashboardTabBtn");
const adminTabBtn = document.getElementById("adminTabBtn");

const chatTabContent = document.getElementById("chatTabContent");
const leaveTabContent = document.getElementById("leaveTabContent");
const calendarTabContent = document.getElementById("calendarTabContent");
const historyTabContent = document.getElementById("historyTabContent");
const accountTabContent = document.getElementById("accountTabContent");
const dashboardTabContent = document.getElementById("dashboardTabContent");
const adminTabContent = document.getElementById("adminTabContent");

function updateWelcomeMessage() {
  welcomeMsg.textContent = AppState.currentUser.full_name;
  welcomeRole.textContent = AppState.isAdmin() ? I18n.t("role_admin") : I18n.t("role_employee");
}

// ---------- Initialize screens ----------
const chatScreen = initChatScreen();
const leaveScreen = initLeaveScreen();
const calendarScreen = initCalendarScreen();
const historyScreen = initHistoryScreen();
const accountScreen = initAccountScreen();
const dashboardScreen = initDashboardScreen();
const adminScreen = initAdminScreen();
const notificationsScreen = initNotificationsScreen();

const loginScreen = initLoginScreen(() => {
  appScreen.style.display = "flex";
  updateWelcomeMessage();

  const isAdmin = AppState.isAdmin();
  dashboardTabBtn.style.display = isAdmin ? "flex" : "none";
  adminTabBtn.style.display = isAdmin ? "flex" : "none";

  notificationsScreen.start();

  switchTab(isAdmin ? "dashboard" : "chat");
});

// ---------- Tab switching ----------
const tabs = {
  dashboard: { btn: dashboardTabBtn, content: dashboardTabContent },
  chat: { btn: chatTabBtn, content: chatTabContent },
  leave: { btn: leaveTabBtn, content: leaveTabContent },
  calendar: { btn: calendarTabBtn, content: calendarTabContent },
  history: { btn: historyTabBtn, content: historyTabContent },
  account: { btn: accountTabBtn, content: accountTabContent },
  admin: { btn: adminTabBtn, content: adminTabContent },
};

function switchTab(tabName) {
  for (const [name, { btn, content }] of Object.entries(tabs)) {
    const isActive = name === tabName;
    content.classList.toggle("visible", isActive);
    btn.classList.toggle("active", isActive);
  }

  if (tabName === "dashboard") {
    dashboardScreen.load();
  } else if (tabName === "leave") {
    leaveScreen.load();
  } else if (tabName === "calendar") {
    calendarScreen.load();
  } else if (tabName === "history") {
    historyScreen.load();
  } else if (tabName === "account") {
    accountScreen.load();
  } else if (tabName === "admin") {
    adminScreen.load();
  }
}

dashboardTabBtn.addEventListener("click", () => switchTab("dashboard"));
chatTabBtn.addEventListener("click", () => switchTab("chat"));
leaveTabBtn.addEventListener("click", () => switchTab("leave"));
calendarTabBtn.addEventListener("click", () => switchTab("calendar"));
historyTabBtn.addEventListener("click", () => switchTab("history"));
accountTabBtn.addEventListener("click", () => switchTab("account"));
adminTabBtn.addEventListener("click", () => switchTab("admin"));

// ---------- Logout ----------
logoutBtn.addEventListener("click", () => {
  notificationsScreen.stop();
  AppState.clearSession();
  chatScreen.reset();
  appScreen.style.display = "none";
  loginScreen.show();
});