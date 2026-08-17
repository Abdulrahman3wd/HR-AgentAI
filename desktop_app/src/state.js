/**
 * state.js
 * ========
 * Simple in-memory application state: current auth token and user info.
 * Also persists the theme preference to localStorage.
 */

const AppState = {
  token: null,
  currentUser: null, // { employee_id, full_name, department, role }

  setSession(token, user) {
    this.token = token;
    this.currentUser = user;
  },

  clearSession() {
    this.token = null;
    this.currentUser = null;
  },

  isLoggedIn() {
    return !!this.token;
  },

  isAdmin() {
    return this.currentUser?.role === "admin";
  },
};