/**
 * history.js
 * ----------
 * Loads, searches, filters, and manages the logged-in user's operation
 * history. Requires auth (server-enforced via requireAuth middleware).
 */

(function () {
  'use strict';

  const tableBody = document.getElementById('history-body');
  const emptyState = document.getElementById('history-empty');
  const searchInput = document.getElementById('history-search');
  const filterSelect = document.getElementById('history-filter');
  const deleteAllBtn = document.getElementById('delete-all-btn');
  const exportBtn = document.getElementById('export-csv-btn');

  if (!tableBody) return;

  const badgeClass = {
    Encrypt: 'badge-encrypt',
    Decrypt: 'badge-decrypt',
    'Brute Force': 'badge-bruteforce',
    'File Encrypt': 'badge-file',
    'File Decrypt': 'badge-file',
  };

  function renderRows(entries) {
    tableBody.innerHTML = '';
    emptyState.classList.toggle('hidden', entries.length > 0);

    entries.forEach((e) => {
      const tr = document.createElement('tr');
      tr.className = 'fade-in';
      tr.innerHTML = `
        <td>${new Date(e.timestamp).toLocaleString()}</td>
        <td><span class="badge ${badgeClass[e.operation] || 'badge-encrypt'}">${e.operation}</span></td>
        <td>${e.shift}</td>
        <td class="mono">${e.originalMasked}</td>
        <td class="mono">${e.resultMasked}</td>
        <td><button class="btn btn-ghost btn-sm" data-delete="${e.id}">Delete</button></td>
      `;
      tableBody.appendChild(tr);
    });

    tableBody.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => deleteEntry(btn.getAttribute('data-delete')));
    });
  }

  async function loadHistory() {
    const params = new URLSearchParams({
      search: searchInput.value.trim(),
      operation: filterSelect.value,
    });
    const res = await window.api(`/api/history?${params.toString()}`);
    if (res.success) {
      renderRows(res.entries);
    } else {
      window.toast(res.message || 'Could not load history.', 'error');
    }
  }

  async function deleteEntry(id) {
    const res = await window.api(`/api/history/${id}`, { method: 'DELETE' });
    if (res.success) {
      window.toast('Entry deleted.', 'success');
      loadHistory();
    } else {
      window.toast(res.message || 'Could not delete entry.', 'error');
    }
  }

  deleteAllBtn.addEventListener('click', async () => {
    if (!confirm('Delete your entire history? This cannot be undone.')) return;
    const res = await window.api('/api/history/all', { method: 'DELETE' });
    if (res.success) {
      window.toast(`Cleared ${res.deleted} entries.`, 'success');
      loadHistory();
    } else {
      window.toast(res.message || 'Could not clear history.', 'error');
    }
  });

  exportBtn.addEventListener('click', () => {
    window.location.href = '/api/history/export';
  });

  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadHistory, 300);
  });
  filterSelect.addEventListener('change', loadHistory);

  document.addEventListener('ciphervault:auth-ready', (e) => {
    if (e.detail.success) loadHistory();
  });
})();
