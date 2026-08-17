/**
 * login.js
 * ========
 * Handles the login screen: submits credentials, stores the session,
 * and triggers the transition to the main app screen.
 */

function initLoginScreen(onLoginSuccess) {
  const loginScreen = document.getElementById("loginScreen");
  const employeeIdInput = document.getElementById("employeeIdInput");
  const passwordInput = document.getElementById("passwordInput");
  const loginBtn = document.getElementById("loginBtn");
  const errorMsg = document.getElementById("errorMsg");

  async function handleLogin() {
    const employeeId = employeeIdInput.value.trim();
    const password = passwordInput.value;
    errorMsg.textContent = "";

    if (!employeeId || !password) {
      errorMsg.textContent = I18n.t("login_error_empty");
      return;
    }

    const originalText = loginBtn.textContent;
    loginBtn.disabled = true;
    loginBtn.textContent = I18n.t("login_loading");

    try {
      const data = await login(employeeId, password);

      AppState.setSession(data.access_token, {
        employee_id: data.employee_id,
        full_name: data.full_name,
        department: data.department,
        role: data.role,
      });

      employeeIdInput.value = "";
      passwordInput.value = "";
      loginScreen.style.display = "none";

      onLoginSuccess();
    } catch (err) {
      errorMsg.textContent = err.message || I18n.t("login_error_invalid");
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = I18n.t("login_button");
    }
  }

  loginBtn.addEventListener("click", handleLogin);
  passwordInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleLogin();
  });

  return {
    show() {
      loginScreen.style.display = "block";
    },
  };
}