/**
 * main.js
 * -------
 * Shared boot logic loaded on every page: hides the loading screen, wires
 * up the navbar (mobile toggle + user dropdown + auth-aware links), exposes
 * a global toast() helper, and registers the Ctrl+Enter / Ctrl+Shift+Enter
 * keyboard shortcuts described in the brief.
 */

(function () {
  'use strict';

  /* ------------------------------ Loading screen ------------------------------ */

  window.addEventListener('load', () => {
    const loader = document.getElementById('loading-screen');
    if (loader) {
      setTimeout(() => loader.classList.add('hidden'), 400);
    }
  });

  /* --------------------------------- Toasts ------------------------------------ */

  function ensureToastStack() {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  window.toast = function toast(message, type = 'success', duration = 3200) {
    const stack = ensureToastStack();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);

    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 250);
    }, duration);
  };

  /* ------------------------------ API helper ------------------------------------ */

  window.api = async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      ...options,
    });
    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = { success: false, message: 'Unexpected server response.' };
    }
    if (!res.ok && !data.message) {
      data.message = `Request failed (${res.status}).`;
    }
    return data;
  };

  /* --------------------------------- Navbar -------------------------------------- */

  function initNavbar() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', () => links.classList.toggle('open'));
    }

    // Highlight the active page link.
    const path = window.location.pathname.replace(/\/$/, '') || '/';
    document.querySelectorAll('.nav-links a').forEach((a) => {
      const href = a.getAttribute('href');
      if (href === path || (path === '/' && href === '/')) {
        a.classList.add('active');
      }
    });

    const chipBtn = document.querySelector('.user-chip-btn');
    const dropdown = document.querySelector('.dropdown');
    if (chipBtn && dropdown) {
      chipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });
      document.addEventListener('click', () => dropdown.classList.remove('open'));
    }

    const logoutBtns = document.querySelectorAll('[data-logout]');
    logoutBtns.forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        await window.api('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
      });
    });
  }

  /** Populate the navbar user-chip with the logged-in user's initial + name. */
  async function initAuthState() {
    const chip = document.getElementById('user-chip');
    const guestLinks = document.getElementById('guest-links');
    const protectedNav = document.querySelectorAll('[data-requires-auth]');

    const res = await window.api('/api/auth/me');

    if (res.success) {
      window.currentUser = res.user;
      if (chip) {
        chip.classList.remove('hidden');
        const initial = chip.querySelector('.user-avatar');
        const name = chip.querySelector('.user-name');
        if (initial) initial.textContent = res.user.username[0].toUpperCase();
        if (name) name.textContent = res.user.username;
      }
      if (guestLinks) guestLinks.classList.add('hidden');
    } else {
      if (chip) chip.classList.add('hidden');
      if (guestLinks) guestLinks.classList.remove('hidden');

      // If this page requires auth, bounce to login.
      if (document.body.dataset.requiresAuth === 'true') {
        window.location.href = '/login';
      }
    }
    document.dispatchEvent(new CustomEvent('ciphervault:auth-ready', { detail: res }));
  }

  /* ---------------------------- Keyboard shortcuts -------------------------------- */

  document.addEventListener('keydown', (e) => {
    const ctrlOrCmd = e.ctrlKey || e.metaKey;
    if (!ctrlOrCmd || e.key !== 'Enter') return;

    if (e.shiftKey) {
      const decryptBtn = document.getElementById('decrypt-btn');
      if (decryptBtn) {
        e.preventDefault();
        decryptBtn.click();
      }
    } else {
      const encryptBtn = document.getElementById('encrypt-btn');
      if (encryptBtn) {
        e.preventDefault();
        encryptBtn.click();
      }
    }
  });

  /* ------------------------------- Copy helper ------------------------------------ */

  window.copyToClipboard = async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      window.toast('Copied to clipboard.', 'success');
    } catch (err) {
      window.toast('Could not copy. Please copy manually.', 'error');
    }
  };

  window.downloadTextFile = function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initAuthState();
  });
})();
