/**
 * auth.js
 * -------
 * Handles the login and register forms: client-side validation, password
 * visibility toggles, and posting to the /api/auth endpoints.
 */

(function () {
  'use strict';

  function wirePasswordToggle(toggleBtn, input) {
    if (!toggleBtn || !input) return;
    toggleBtn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      toggleBtn.textContent = isPassword ? 'Hide' : 'Show';
    });
  }

  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    const targetId = btn.getAttribute('data-toggle-password');
    wirePasswordToggle(btn, document.getElementById(targetId));
  });

  function setError(fieldId, message) {
    const el = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (el) el.textContent = message || '';
  }

  function setLoading(button, isLoading, label) {
    if (!button) return;
    button.disabled = isLoading;
    button.innerHTML = isLoading
      ? '<span class="spinner"></span> Please wait…'
      : label;
  }

  /* --------------------------------- Login form ---------------------------------- */

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setError('username', '');
      setError('password', '');

      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const rememberMe = document.getElementById('remember-me')?.checked || false;

      if (!username) return setError('username', 'Username is required.');
      if (!password) return setError('password', 'Password is required.');

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      setLoading(submitBtn, true, 'Log In');

      const res = await window.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password, rememberMe }),
      });

      setLoading(submitBtn, false, 'Log In');

      if (res.success) {
        window.toast(`Welcome back, ${res.user.username}.`, 'success');
        setTimeout(() => (window.location.href = '/'), 500);
      } else {
        window.toast(res.message || 'Login failed.', 'error');
        setError('password', res.message);
      }
    });
  }

  /* -------------------------------- Register form --------------------------------- */

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      ['username', 'email', 'password', 'confirm-password'].forEach((f) => setError(f, ''));

      const username = document.getElementById('register-username').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const confirm = document.getElementById('register-confirm-password').value;

      let hasError = false;
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        setError('username', '3-20 characters: letters, numbers, underscore.');
        hasError = true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('email', 'Enter a valid email address.');
        hasError = true;
      }
      if (password.length < 8) {
        setError('password', 'At least 8 characters.');
        hasError = true;
      }
      if (password !== confirm) {
        setError('confirm-password', 'Passwords do not match.');
        hasError = true;
      }
      if (hasError) return;

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      setLoading(submitBtn, true, 'Create Account');

      const res = await window.api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
      });

      setLoading(submitBtn, false, 'Create Account');

      if (res.success) {
        window.toast('Account created. Welcome to CipherVault.', 'success');
        setTimeout(() => (window.location.href = '/'), 500);
      } else {
        window.toast(res.message || 'Registration failed.', 'error');
      }
    });
  }
})();
