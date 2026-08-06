/**
 * bruteforce.js
 * -------------
 * Runs all 25 possible Caesar shifts against a ciphertext, renders each as
 * a card, and highlights the server's best guess (highest English-word
 * likelihood score).
 */

(function () {
  'use strict';

  const input = document.getElementById('bruteforce-input');
  const attackBtn = document.getElementById('attack-btn');
  const progressBar = document.getElementById('attack-progress');
  const progressWrap = document.getElementById('progress-wrap');
  const resultsGrid = document.getElementById('bruteforce-results');
  const execTime = document.getElementById('exec-time');

  if (!attackBtn) return;

  function renderResults(results, bestShift) {
    resultsGrid.innerHTML = '';
    results.forEach((r, idx) => {
      const card = document.createElement('div');
      card.className = 'glass-card bf-card fade-in';
      card.style.animationDelay = `${idx * 0.02}s`;
      if (r.shift === bestShift) card.classList.add('bf-best');

      card.innerHTML = `
        <div class="flex-between mb-8">
          <span class="badge badge-bruteforce">Shift ${r.shift}</span>
          ${r.shift === bestShift ? '<span class="badge badge-encrypt">Best match</span>' : ''}
        </div>
        <div class="bf-text"></div>
      `;
      card.querySelector('.bf-text').textContent = r.text;
      resultsGrid.appendChild(card);
    });
  }

  async function animateProgress(durationMs) {
    progressWrap.classList.remove('hidden');
    progressBar.style.width = '0%';
    const steps = 20;
    for (let i = 1; i <= steps; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, durationMs / steps));
      progressBar.style.width = `${(i / steps) * 100}%`;
    }
  }

  async function runAttack() {
    const text = input.value;
    if (!text.trim()) {
      window.toast('Enter ciphertext to attack.', 'error');
      return;
    }

    attackBtn.disabled = true;
    attackBtn.innerHTML = '<span class="spinner"></span> Attacking…';
    resultsGrid.innerHTML = '';

    const progressPromise = animateProgress(700);

    const res = await window.api('/api/cipher/bruteforce', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });

    await progressPromise;
    progressWrap.classList.add('hidden');

    attackBtn.disabled = false;
    attackBtn.innerHTML = '⚡ Start Attack';

    if (res.success) {
      renderResults(res.results, res.bestShift);
      execTime.textContent = `25 shifts tested in ${res.elapsedMs} ms`;
      window.toast(`Attack complete — likely shift: ${res.bestShift}.`, 'success');
    } else {
      window.toast(res.message || 'Brute-force attack failed.', 'error');
    }
  }

  attackBtn.addEventListener('click', runAttack);
})();
