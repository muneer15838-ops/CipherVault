/**
 * profile.js
 * ----------
 * Loads and renders the logged-in user's profile stats, and wires up the
 * dark-mode toggle preference.
 */

(function () {
  'use strict';

  const usernameEl = document.getElementById('profile-username');
  const emailEl = document.getElementById('profile-email');
  const memberSinceEl = document.getElementById('profile-member-since');
  const avatarEl = document.getElementById('profile-avatar');
  const statEncrypt = document.getElementById('stat-encrypt');
  const statDecrypt = document.getElementById('stat-decrypt');
  const statFiles = document.getElementById('stat-files');
  const statAttacks = document.getElementById('stat-attacks');
  const darkModeToggle = document.getElementById('dark-mode-toggle');

  if (!usernameEl) return;

  async function loadProfile() {
    const res = await window.api('/api/profile');
    if (!res.success) {
      window.toast(res.message || 'Could not load profile.', 'error');
      return;
    }

    const u = res.user;
    usernameEl.textContent = u.username;
    emailEl.textContent = u.email;
    avatarEl.textContent = u.username[0].toUpperCase();
    memberSinceEl.textContent = new Date(u.createdAt).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric',
    });
    statEncrypt.textContent = u.stats?.encryptions ?? 0;
    statDecrypt.textContent = u.stats?.decryptions ?? 0;
    statFiles.textContent = u.stats?.filesProcessed ?? 0;
    statAttacks.textContent = u.stats?.attacksRun ?? 0;
    darkModeToggle.checked = u.darkMode !== false;
  }

  darkModeToggle.addEventListener('change', async () => {
    const res = await window.api('/api/profile/dark-mode', { method: 'POST' });
    if (res.success) {
      window.toast(`Dark mode ${res.darkMode ? 'enabled' : 'disabled'}.`, 'success');
      // Note: CipherVault's cybersecurity theme is dark-first by design;
      // this toggle is stored as a preference for future light-mode support.
    }
  });

  document.addEventListener('ciphervault:auth-ready', (e) => {
    if (e.detail.success) loadProfile();
  });
})();
