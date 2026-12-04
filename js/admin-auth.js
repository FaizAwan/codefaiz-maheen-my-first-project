/**
 * Shared admin auth helpers.
 * Demo only: credentials and session live in localStorage.
 * A real app must check login on a secure server.
 */
const ADMIN_CREDENTIALS = { username: 'admin', password: 'admin123' };
const ADMIN_SESSION_KEY = 'aura_admin_session';

const AdminAuth = {
    login(username, password) {
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
                username,
                loggedInAt: new Date().toISOString()
            }));
            return true;
        }
        return false;
    },

    getSession() {
        try {
            return JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY));
        } catch (e) {
            return null;
        }
    },

    isLoggedIn() {
        return this.getSession() !== null;
    },

    logout() {
        localStorage.removeItem(ADMIN_SESSION_KEY);
    },

    // Redirect to login if not signed in (call on dashboard pages)
    requireLogin() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
        }
    }
};