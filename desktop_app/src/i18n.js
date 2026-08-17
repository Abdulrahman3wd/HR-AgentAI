/**
 * i18n.js
 * =======
 * Simple internationalization (i18n) system.
 * Holds all UI text in both Arabic and English, and applies the
 * selected language to the DOM (text content + RTL/LTR direction).
 */

const translations = {
  ar: {
    // Login screen
    login_title: "تسجيل الدخول - HR Agent",
    employee_id_placeholder: "رقم الموظف (مثال: EMP002)",
    password_placeholder: "كلمة المرور",
    login_button: "دخول",
    login_loading: "...جاري الدخول",
    login_error_empty: "من فضلك أدخل رقم الموظف وكلمة المرور",
    login_error_invalid: "بيانات الدخول غير صحيحة",

    // App header
    welcome_message: "مرحبًا، {name} ({role})",
    role_admin: "أدمن",
    role_employee: "موظف",
    tab_chat: "الشات",
    tab_admin: "لوحة التحكم",
    logout_button: "تسجيل خروج",
    theme_dark: "🌙 الوضع الداكن",
    theme_light: "☀️ الوضع الفاتح",

    // Chat screen
    question_placeholder: "اكتب سؤالك هنا...",
    send_button: "إرسال",
    thinking: "...جاري التفكير",
    source_label: "المصدر",
    chat_error: "تعذر الاتصال بالسيرفر.",

    // Admin - user form
    add_user_title: "إضافة مستخدم جديد",
    edit_user_title: "تعديل المستخدم: {id}",
    full_name_placeholder: "الاسم الكامل",
    department_placeholder: "القسم",
    role_employee_option: "موظف",
    role_admin_option: "أدمن",
    annual_leave_placeholder: "رصيد الإجازة السنوية",
    sick_leave_placeholder: "رصيد الإجازة المرضية",
    add_user_button: "إضافة المستخدم",
    save_changes_button: "حفظ التعديلات",
    cancel_edit_button: "إلغاء التعديل",
    password_hint_edit: "اتركه فارغًا لعدم التغيير",
    user_added_success: "تم إضافة المستخدم بنجاح",
    user_updated_success: "تم تعديل المستخدم بنجاح",
    user_deleted_success: "تم حذف المستخدم",
    confirm_delete_user: "هل أنت متأكد من حذف المستخدم {id}؟",

    // Admin - users table
    users_list_title: "قائمة المستخدمين",
    th_employee_id: "رقم الموظف",
    th_name: "الاسم",
    th_department: "القسم",
    th_role: "الدور",
    th_annual_leave: "إجازة سنوية",
    th_sick_leave: "إجازة مرضية",
    th_actions: "إجراءات",
    edit_button: "تعديل",
    delete_button: "حذف",

    // Admin - documents
    documents_title: "ملفات سياسة الشركة",
    upload_button: "رفع الملف",
    uploading_status: "...جاري الرفع والفهرسة",
    upload_success: "تم رفع الملف وفهرسته بنجاح",
    upload_error_no_file: "اختر ملفًا أولاً",
    no_documents: "لا توجد ملفات مرفوعة بعد",
    document_deleted: "تم حذف الملف",
    confirm_delete_doc: "هل أنت متأكد من حذف الملف {name}؟",
    // Chat history
    tab_history: "السجل",
    history_empty: "لا يوجد سجل محادثات بعد",
    history_you_asked: "سؤالك",
    history_agent_answered: "الرد",
    history_filter_placeholder: "فلترة برقم الموظف (اختياري)",
    history_filter_button: "فلترة",
    history_clear_filter: "إلغاء الفلترة",
    // Leave requests
    tab_leave: "طلب إجازة",
    leave_new_request: "طلب إجازة جديد",
    leave_start_date: "تاريخ البداية",
    leave_end_date: "تاريخ النهاية",
    leave_reason: "السبب (اختياري)",
    leave_submit: "إرسال الطلب",
    leave_submitted_success: "تم إرسال طلب الإجازة بنجاح",
    leave_my_requests: "طلباتي",
    leave_no_requests: "لا توجد طلبات إجازة بعد",
    leave_status_pending: "قيد الانتظار",
    leave_status_approved: "تمت الموافقة",
    leave_status_rejected: "مرفوض",
    leave_days_label: "عدد الأيام",
    leave_all_requests: "جميع طلبات الإجازة",
    leave_approve: "موافقة",
    leave_reject: "رفض",
    leave_reviewed_by: "تمت المراجعة بواسطة",
    leave_filter_all: "الكل",
    leave_filter_pending: "قيد الانتظار",
    leave_filter_approved: "تمت الموافقة",
    leave_filter_rejected: "مرفوض",

    // Account
    tab_account: "حسابي",
    account_info_title: "بياناتي",
    account_field_id: "رقم الموظف",
    account_field_name: "الاسم الكامل",
    account_field_department: "القسم",
    account_field_role: "الدور",
    account_field_annual: "رصيد الإجازة السنوية",
    account_field_sick: "رصيد الإجازة المرضية",
    account_change_password_title: "تغيير كلمة المرور",
    account_current_password: "كلمة المرور الحالية",
    account_new_password: "كلمة المرور الجديدة",
    account_confirm_password: "تأكيد كلمة المرور الجديدة",
    account_change_password_button: "تغيير كلمة المرور",
    account_password_mismatch: "كلمتا المرور الجديدتان غير متطابقتين",
    account_password_too_short: "يجب أن تكون كلمة المرور 6 أحرف على الأقل",
    account_password_changed: "تم تغيير كلمة المرور بنجاح",

    // Dashboard
    tab_dashboard: "الإحصائيات",
    dashboard_total_users: "إجمالي المستخدمين",
    dashboard_employees: "موظفين",
    dashboard_admins: "أدمن",
    dashboard_total_leave_requests: "طلبات الإجازة",
    dashboard_pending: "قيد الانتظار",
    dashboard_approved: "تمت الموافقة",
    dashboard_rejected: "مرفوضة",
    dashboard_total_questions: "إجمالي الأسئلة",
    dashboard_policy_questions: "أسئلة سياسات",
    dashboard_personal_questions: "أسئلة شخصية",
    dashboard_top_users: "الأكثر استخدامًا",
    dashboard_no_activity: "لا يوجد نشاط بعد",
    dashboard_questions_count: "سؤال", 
    // Notifications
    notifications_title: "الإشعارات",
    notifications_empty: "لا توجد إشعارات",
    notifications_mark_all_read: "تحديد الكل كمقروء",

    // Leave calendar
    tab_calendar: "📅 تقويم الإجازات",
    calendar_month_names: "يناير,فبراير,مارس,أبريل,مايو,يونيو,يوليو,أغسطس,سبتمبر,أكتوبر,نوفمبر,ديسمبر",
    calendar_day_names: "أحد,اثنين,ثلاثاء,أربعاء,خميس,جمعة,سبت",
    calendar_legend_pending: "قيد الانتظار",
    calendar_legend_approved: "تمت الموافقة",
    calendar_legend_rejected: "مرفوض",
    // Language toggle
    lang_toggle: "English",
  },

  en: {
    // Login screen
    login_title: "HR Agent - Login",
    employee_id_placeholder: "Employee ID (e.g. EMP002)",
    password_placeholder: "Password",
    login_button: "Login",
    login_loading: "Logging in...",
    login_error_empty: "Please enter your employee ID and password",
    login_error_invalid: "Invalid login credentials",

    // App header
    welcome_message: "Welcome, {name} ({role})",
    role_admin: "Admin",
    role_employee: "Employee",
    tab_chat: "Chat",
    tab_admin: "Admin Panel",
    logout_button: "Logout",
    theme_dark: "🌙 Dark Mode",
    theme_light: "☀️ Light Mode",

    // Chat screen
    question_placeholder: "Type your question here...",
    send_button: "Send",
    thinking: "Thinking...",
    source_label: "Source",
    chat_error: "Could not reach the server.",

    // Admin - user form
    add_user_title: "Add New User",
    edit_user_title: "Edit User: {id}",
    full_name_placeholder: "Full Name",
    department_placeholder: "Department",
    role_employee_option: "Employee",
    role_admin_option: "Admin",
    annual_leave_placeholder: "Annual Leave Balance",
    sick_leave_placeholder: "Sick Leave Balance",
    add_user_button: "Add User",
    save_changes_button: "Save Changes",
    cancel_edit_button: "Cancel Editing",
    password_hint_edit: "Leave empty to keep unchanged",
    user_added_success: "User added successfully",
    user_updated_success: "User updated successfully",
    user_deleted_success: "User deleted",
    confirm_delete_user: "Are you sure you want to delete user {id}?",

    // Admin - users table
    users_list_title: "Users List",
    th_employee_id: "Employee ID",
    th_name: "Name",
    th_department: "Department",
    th_role: "Role",
    th_annual_leave: "Annual Leave",
    th_sick_leave: "Sick Leave",
    th_actions: "Actions",
    edit_button: "Edit",
    delete_button: "Delete",

    // Admin - documents
    documents_title: "Company Policy Documents",
    upload_button: "Upload File",
    uploading_status: "Uploading and indexing...",
    upload_success: "File uploaded and indexed successfully",
    upload_error_no_file: "Please select a file first",
    no_documents: "No documents uploaded yet",
    document_deleted: "Document deleted",
    confirm_delete_doc: "Are you sure you want to delete {name}?",
    // Chat history
    tab_history: "History",
    history_empty: "No chat history yet",
    history_you_asked: "You asked",
    history_agent_answered: "Answer",
    history_filter_placeholder: "Filter by employee ID (optional)",
    history_filter_button: "Filter",
    history_clear_filter: "Clear Filter",
    // Leave requests
    tab_leave: "Request Leave",
    leave_new_request: "New Leave Request",
    leave_start_date: "Start Date",
    leave_end_date: "End Date",
    leave_reason: "Reason (optional)",
    leave_submit: "Submit Request",
    leave_submitted_success: "Leave request submitted successfully",
    leave_my_requests: "My Requests",
    leave_no_requests: "No leave requests yet",
    leave_status_pending: "Pending",
    leave_status_approved: "Approved",
    leave_status_rejected: "Rejected",
    leave_days_label: "Days",
    leave_all_requests: "All Leave Requests",
    leave_approve: "Approve",
    leave_reject: "Reject",
    leave_reviewed_by: "Reviewed by",
    leave_filter_all: "All",
    leave_filter_pending: "Pending",
    leave_filter_approved: "Approved",
    leave_filter_rejected: "Rejected",

    // Account
    tab_account: "My Account",
    account_info_title: "My Information",
    account_field_id: "Employee ID",
    account_field_name: "Full Name",
    account_field_department: "Department",
    account_field_role: "Role",
    account_field_annual: "Annual Leave Balance",
    account_field_sick: "Sick Leave Balance",
    account_change_password_title: "Change Password",
    account_current_password: "Current Password",
    account_new_password: "New Password",
    account_confirm_password: "Confirm New Password",
    account_change_password_button: "Change Password",
    account_password_mismatch: "New passwords do not match",
    account_password_too_short: "Password must be at least 6 characters",
    account_password_changed: "Password changed successfully",
    // Dashboard
    tab_dashboard: "Dashboard",
    dashboard_total_users: "Total Users",
    dashboard_employees: "Employees",
    dashboard_admins: "Admins",
    dashboard_total_leave_requests: "Leave Requests",
    dashboard_pending: "Pending",
    dashboard_approved: "Approved",
    dashboard_rejected: "Rejected",
    dashboard_total_questions: "Total Questions",
    dashboard_policy_questions: "Policy Questions",
    dashboard_personal_questions: "Personal Questions",
    dashboard_top_users: "Most Active Users",
    dashboard_no_activity: "No activity yet",
    dashboard_questions_count: "questions",
    // Notifications
    notifications_title: "Notifications",
    notifications_empty: "No notifications",
    notifications_mark_all_read: "Mark all as read",
    // Leave calendar
    tab_calendar: "📅 Leave Calendar",
    calendar_month_names: "January,February,March,April,May,June,July,August,September,October,November,December",
    calendar_day_names: "Sun,Mon,Tue,Wed,Thu,Fri,Sat",
    calendar_legend_pending: "Pending",
    calendar_legend_approved: "Approved",
    calendar_legend_rejected: "Rejected",
    // Language toggle
    lang_toggle: "عربي",

  },
};

const I18n = {
  currentLang: "ar",

  t(key, params = {}) {
    let text = translations[this.currentLang][key] || key;
    for (const [param, value] of Object.entries(params)) {
      text = text.replace(`{${param}}`, value);
    }
    return text;
  },

  setLanguage(lang) {
    this.currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    this.applyStaticTexts();
  },

  init() {
    const savedLang = localStorage.getItem("lang") || "ar";
    this.setLanguage(savedLang);
  },

  /**
   * Applies translations to all static elements marked with
   * data-i18n (text content) or data-i18n-placeholder (placeholder attr).
   */
  applyStaticTexts() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = this.t(el.dataset.i18nPlaceholder);
    });
  },
};