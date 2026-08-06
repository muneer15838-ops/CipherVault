/**
 * decrypt.js
 * ----------
 * Mirrors encrypt.js but reveals the result in reverse (right-to-left) to
 * visually distinguish "unlocking" ciphertext from "locking" plaintext.
 */

(function () {
  'use strict';

  const textInput = document.getElementById('decrypt-input');
  const shiftSlider = document.getElementById('shift-slider');
  const shiftValue = document.getElementById('shift-value');
  const decryptBtn = document.getElementById('decrypt-btn');
  const copyBtn = document.getElementById('copy-btn');
  const clearBtn = document.getElementById('clear-btn');
  const downloadBtn = document.getElementById('download-btn');
  const outputBox = document.getElementById('output-box');
  const execTime = document.getElementById('exec-time');

  if (!decryptBtn) return;

  let lastResult = '';

  shiftSlider.addEventListener('input', () => {
    shiftValue.textContent = shiftSlider.value;
  });

  function typeOutReverse(el, text) {
    const chars = text.split('');
    const slots = new Array(chars.length).fill(' ');
    el.textContent = slots.join('');
    let i = chars.length - 1;
    const speed = text.length > 200 ? 4 : 16;

    function tick() {
      if (i >= 0) {
        slots[i] = chars[i];
        el.textContent = slots.join('');
        i -= 1;
        setTimeout(tick, speed);
      } else {
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        el.appendChild(cursor);
      }
    }
    tick();
  }

  async function runDecrypt() {
    const text = textInput.value;
    const shift = Number(shiftSlider.value);

    if (!text.trim()) {
      window.toast('Enter ciphertext to decrypt.', 'error');
      return;
    }

    decryptBtn.disabled = true;
    decryptBtn.innerHTML = '<span class="spinner"></span> Decrypting…';

    const res = await window.api('/api/cipher/decrypt', {
      method: 'POST',
      body: JSON.stringify({ text, shift }),
    });

    decryptBtn.disabled = false;
    decryptBtn.innerHTML = '🔓 Decrypt';

    if (res.success) {
      lastResult = res.result;
      typeOutReverse(outputBox, res.result);
      execTime.textContent = `Executed in ${res.elapsedMs} ms · shift ${shift}`;
      window.toast('Message decrypted successfully.', 'success');
    } else {
      window.toast(res.message || 'Decryption failed.', 'error');
    }
  }

  decryptBtn.addEventListener('click', runDecrypt);

  copyBtn.addEventListener('click', () => {
    if (!lastResult) return window.toast('Nothing to copy yet.', 'error');
    window.copyToClipboard(lastResult);
  });

  clearBtn.addEventListener('click', () => {
    textInput.value = '';
    outputBox.textContent = '';
    execTime.textContent = '';
    lastResult = '';
    textInput.focus();
  });

  downloadBtn.addEventListener('click', () => {
    if (!lastResult) return window.toast('Nothing to download yet.', 'error');
    window.downloadTextFile('ciphervault-decrypted.txt', lastResult);
    window.toast('Download started.', 'success');
  });
})();
