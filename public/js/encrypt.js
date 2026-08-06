/**
 * encrypt.js
 * ----------
 * Wires up the Encrypt page: live shift slider, encrypt/copy/clear/download
 * actions, and a character-by-character reveal animation for the result.
 */

(function () {
  'use strict';

  const textInput = document.getElementById('encrypt-input');
  const shiftSlider = document.getElementById('shift-slider');
  const shiftValue = document.getElementById('shift-value');
  const encryptBtn = document.getElementById('encrypt-btn');
  const copyBtn = document.getElementById('copy-btn');
  const clearBtn = document.getElementById('clear-btn');
  const downloadBtn = document.getElementById('download-btn');
  const outputBox = document.getElementById('output-box');
  const execTime = document.getElementById('exec-time');

  if (!encryptBtn) return; // not on this page

  let lastResult = '';

  shiftSlider.addEventListener('input', () => {
    shiftValue.textContent = shiftSlider.value;
  });

  function typeOut(el, text) {
    el.textContent = '';
    let i = 0;
    const speed = text.length > 200 ? 4 : 16;
    const cursor = document.createElement('span');
    cursor.className = 'cursor';

    function tick() {
      if (i < text.length) {
        el.textContent += text[i];
        i += 1;
        setTimeout(tick, speed);
      } else {
        el.appendChild(cursor);
      }
    }
    tick();
  }

  async function runEncrypt() {
    const text = textInput.value;
    const shift = Number(shiftSlider.value);

    if (!text.trim()) {
      window.toast('Enter a message to encrypt.', 'error');
      return;
    }

    encryptBtn.disabled = true;
    encryptBtn.innerHTML = '<span class="spinner"></span> Encrypting…';

    const res = await window.api('/api/cipher/encrypt', {
      method: 'POST',
      body: JSON.stringify({ text, shift }),
    });

    encryptBtn.disabled = false;
    encryptBtn.innerHTML = '🔒 Encrypt';

    if (res.success) {
      lastResult = res.result;
      typeOut(outputBox, res.result);
      execTime.textContent = `Executed in ${res.elapsedMs} ms · shift ${shift}`;
      window.toast('Message encrypted successfully.', 'success');
    } else {
      window.toast(res.message || 'Encryption failed.', 'error');
    }
  }

  encryptBtn.addEventListener('click', runEncrypt);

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
    window.downloadTextFile('ciphervault-encrypted.txt', lastResult);
    window.toast('Download started.', 'success');
  });
})();
