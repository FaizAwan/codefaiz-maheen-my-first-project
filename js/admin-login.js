/**
 * Login page logic: form submit + show/hide password (eye icon).
 */
document.addEventListener('DOMContentLoaded', () => {
    // If already logged in, go straight to dashboard
    if (AdminAuth.isLoggedIn()) {
        window.location.href = 'dashboard.html';
        return;
    }

    const form = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('toggle-password');
    const errorBox = document.getElementById('login-error');

    // ---- Show / Hide password eye toggle ----
    toggleBtn.addEventListener('click', () => {
        const isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';

        // Swap the eye icon: open eye = show, eye-off = hide
        const iconName = isHidden ? 'eye-off' : 'eye';
        toggleBtn.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4"></i>`;

        toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
        toggleBtn.setAttribute('aria-pressed', String(isHidden));
        toggleBtn.setAttribute('title', isHidden ? 'Hide password' : 'Show password');

        if (window.lucide) lucide.createIcons();
        passwordInput.focus();
    });

    // ---- Form submit ----
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (!username || !password) {
            showError('Please enter both username and password.');
            return;
        }

        if (AdminAuth.login(username, password)) {
            window.location.href = 'dashboard.html';
        } else {
            showError('Invalid username or password. Please try again.');
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    function showError(message) {
        errorBox.textContent = message;
        errorBox.classList.remove('hidden');
    }
});