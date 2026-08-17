/**
 * account.js
 * ==========
 * Handles the "My Account" tab.
 * - Displays the current user's own data (read-only).
 * - Allows changing the password only — no other field is editable here.
 */

function initAccountScreen() {
  const infoBox = document.getElementById("accountInfoBox");
  const passwordForm = document.getElementById("passwordForm");
  const currentPasswordInput = document.getElementById("currentPasswordInput");
  const newPasswordInput = document.getElementById("newPasswordInput");
  const confirmPasswordInput = document.getElementById("confirmPasswordInput");
  const passwordStatusMsg = document.getElementById("passwordStatusMsg");

  function renderInfo(profile) {
    const roleLabel = profile.role === "admin" ? I18n.t("role_admin") : I18n.t("role_employee");
    infoBox.innerHTML = `
      <div class="account-row"><span>${I18n.t("account_field_id")}</span><strong>${profile.employee_id}</strong></div>
      <div class="account-row"><span>${I18n.t("account_field_name")}</span><strong>${profile.full_name}</strong></div>
      <div class="account-row"><span>${I18n.t("account_field_department")}</span><strong>${profile.department}</strong></div>
      <div class="account-row"><span>${I18n.t("account_field_role")}</span><strong>${roleLabel}</strong></div>
      <div class="account-row"><span>${I18n.t("account_field_annual")}</span><strong>${profile.annual_leave_balance}</strong></div>
      <div class="account-row"><span>${I18n.t("account_field_sick")}</span><strong>${profile.sick_leave_balance}</strong></div>
    `;
  }

  async function loadProfile() {
    try {
      const profile = await getMyProfile(AppState.token);
      renderInfo(profile);
    } catch (err) {
      infoBox.innerHTML = `<div class="status-msg error">${err.message}</div>`;
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    passwordStatusMsg.textContent = "";

    const currentPassword = currentPasswordInput.value;
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword !== confirmPassword) {
      passwordStatusMsg.textContent = I18n.t("account_password_mismatch");
      passwordStatusMsg.className = "status-msg error";
      return;
    }

    if (newPassword.length < 6) {
      passwordStatusMsg.textContent = I18n.t("account_password_too_short");
      passwordStatusMsg.className = "status-msg error";
      return;
    }

    try {
      await changeMyPassword(AppState.token, currentPassword, newPassword);
      passwordStatusMsg.textContent = I18n.t("account_password_changed");
      passwordStatusMsg.className = "status-msg success";
      passwordForm.reset();
    } catch (err) {
      passwordStatusMsg.textContent = err.message;
      passwordStatusMsg.className = "status-msg error";
    }
  }

  passwordForm.addEventListener("submit", handlePasswordChange);

  return {
    load() {
      passwordStatusMsg.textContent = "";
      passwordForm.reset();
      loadProfile();
    },
  };
}