/**
 * admin.js
 * ========
 * Handles the admin tab: listing/creating/updating/deleting users,
 * and uploading/listing/deleting policy documents.
 */

function initAdminScreen() {
  const usersTableBody = document.getElementById("usersTableBody");
  const userForm = document.getElementById("userForm");
  const userFormTitle = document.getElementById("userFormTitle");
  const userStatusMsg = document.getElementById("userStatusMsg");

  const formEmployeeId = document.getElementById("formEmployeeId");
  const formFullName = document.getElementById("formFullName");
  const formDepartment = document.getElementById("formDepartment");
  const formPassword = document.getElementById("formPassword");
  const formRole = document.getElementById("formRole");
  const formAnnualLeave = document.getElementById("formAnnualLeave");
  const formSickLeave = document.getElementById("formSickLeave");
  const formSubmitBtn = document.getElementById("formSubmitBtn");
  const formCancelBtn = document.getElementById("formCancelBtn");

  const fileInput = document.getElementById("docFileInput");
  const uploadBtn = document.getElementById("uploadDocBtn");
  const docStatusMsg = document.getElementById("docStatusMsg");
  const docListEl = document.getElementById("docList");

  let editingEmployeeId = null;

  // ---------- Users ----------
  async function loadUsers() {
    try {
      const data = await adminListUsers(AppState.token);
      renderUsersTable(data.users);
    } catch (err) {
      userStatusMsg.textContent = err.message;
      userStatusMsg.className = "status-msg error";
    }
  }

  function renderUsersTable(users) {
    usersTableBody.innerHTML = "";
    for (const user of users) {
      const roleLabel = user.role === "admin" ? I18n.t("role_admin_option") : I18n.t("role_employee_option");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${user.employee_id}</td>
        <td>${user.full_name}</td>
        <td>${user.department}</td>
        <td>${roleLabel}</td>
        <td>${user.annual_leave_balance}</td>
        <td>${user.sick_leave_balance}</td>
        <td>
          <button class="btn-edit" data-id="${user.employee_id}">${I18n.t("edit_button")}</button>
          <button class="btn-delete" data-id="${user.employee_id}">${I18n.t("delete_button")}</button>
        </td>
      `;
      usersTableBody.appendChild(tr);
    }

    usersTableBody.querySelectorAll(".btn-edit").forEach((btn) => {
      btn.addEventListener("click", () => startEditUser(btn.dataset.id, users));
    });
    usersTableBody.querySelectorAll(".btn-delete").forEach((btn) => {
      btn.addEventListener("click", () => handleDeleteUser(btn.dataset.id));
    });
  }

  function startEditUser(employeeId, users) {
    const user = users.find((u) => u.employee_id === employeeId);
    if (!user) return;

    editingEmployeeId = employeeId;
    userFormTitle.textContent = I18n.t("edit_user_title", { id: employeeId });

    formEmployeeId.value = user.employee_id;
    formEmployeeId.disabled = true;
    formFullName.value = user.full_name;
    formDepartment.value = user.department;
    formPassword.value = "";
    formPassword.placeholder = I18n.t("password_hint_edit");
    formRole.value = user.role;
    formAnnualLeave.value = user.annual_leave_balance;
    formSickLeave.value = user.sick_leave_balance;

    formSubmitBtn.textContent = I18n.t("save_changes_button");
    formCancelBtn.style.display = "inline-block";
  }

  function resetForm() {
    editingEmployeeId = null;
    userFormTitle.textContent = I18n.t("add_user_title");
    userForm.reset();
    formEmployeeId.disabled = false;
    formPassword.placeholder = I18n.t("password_placeholder");
    formSubmitBtn.textContent = I18n.t("add_user_button");
    formCancelBtn.style.display = "none";
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    userStatusMsg.textContent = "";

    try {
      if (editingEmployeeId) {
        const updates = {
          full_name: formFullName.value.trim(),
          department: formDepartment.value.trim(),
          role: formRole.value,
          annual_leave_balance: Number(formAnnualLeave.value),
          sick_leave_balance: Number(formSickLeave.value),
        };
        if (formPassword.value) {
          updates.password = formPassword.value;
        }
        await adminUpdateUser(AppState.token, editingEmployeeId, updates);
        userStatusMsg.textContent = I18n.t("user_updated_success");
      } else {
        await adminCreateUser(AppState.token, {
          employee_id: formEmployeeId.value.trim(),
          full_name: formFullName.value.trim(),
          department: formDepartment.value.trim(),
          password: formPassword.value,
          role: formRole.value,
          annual_leave_balance: Number(formAnnualLeave.value),
          sick_leave_balance: Number(formSickLeave.value),
        });
        userStatusMsg.textContent = I18n.t("user_added_success");
      }

      userStatusMsg.className = "status-msg success";
      resetForm();
      loadUsers();
    } catch (err) {
      userStatusMsg.textContent = err.message;
      userStatusMsg.className = "status-msg error";
    }
  }

  async function handleDeleteUser(employeeId) {
    if (!confirm(I18n.t("confirm_delete_user", { id: employeeId }))) return;

    try {
      await adminDeleteUser(AppState.token, employeeId);
      userStatusMsg.textContent = I18n.t("user_deleted_success");
      userStatusMsg.className = "status-msg success";
      loadUsers();
    } catch (err) {
      userStatusMsg.textContent = err.message;
      userStatusMsg.className = "status-msg error";
    }
  }

  userForm.addEventListener("submit", handleFormSubmit);
  formCancelBtn.addEventListener("click", resetForm);

  // ---------- Documents ----------
  async function loadDocuments() {
    try {
      const data = await adminListDocuments(AppState.token);
      renderDocList(data.files);
    } catch (err) {
      docStatusMsg.textContent = err.message;
      docStatusMsg.className = "status-msg error";
    }
  }

  function renderDocList(files) {
    docListEl.innerHTML = "";
    if (files.length === 0) {
      docListEl.innerHTML = `<li>${I18n.t("no_documents")}</li>`;
      return;
    }
    for (const filename of files) {
      const li = document.createElement("li");
      li.innerHTML = `
        <span>${filename}</span>
        <button class="btn-delete" data-filename="${filename}">${I18n.t("delete_button")}</button>
      `;
      docListEl.appendChild(li);
    }
    docListEl.querySelectorAll(".btn-delete").forEach((btn) => {
      btn.addEventListener("click", () => handleDeleteDocument(btn.dataset.filename));
    });
  }

  async function handleUpload() {
    const file = fileInput.files[0];
    if (!file) {
      docStatusMsg.textContent = I18n.t("upload_error_no_file");
      docStatusMsg.className = "status-msg error";
      return;
    }

    docStatusMsg.textContent = I18n.t("uploading_status");
    docStatusMsg.className = "status-msg";

    try {
      await adminUploadDocument(AppState.token, file);
      docStatusMsg.textContent = I18n.t("upload_success");
      docStatusMsg.className = "status-msg success";
      fileInput.value = "";
      loadDocuments();
    } catch (err) {
      docStatusMsg.textContent = err.message;
      docStatusMsg.className = "status-msg error";
    }
  }

  async function handleDeleteDocument(filename) {
    if (!confirm(I18n.t("confirm_delete_doc", { name: filename }))) return;

    try {
      await adminDeleteDocument(AppState.token, filename);
      docStatusMsg.textContent = I18n.t("document_deleted");
      docStatusMsg.className = "status-msg success";
      loadDocuments();
    } catch (err) {
      docStatusMsg.textContent = err.message;
      docStatusMsg.className = "status-msg error";
    }
  }

  uploadBtn.addEventListener("click", handleUpload);

  return {
    load() {
      resetForm();
      loadUsers();
      loadDocuments();
    },
  };
}