/**
 * fileEncrypt.js
 * --------------
 * Handles .txt file upload, preview, Caesar encrypt/decrypt, and downloading
 * the processed result. Uses FormData + fetch (not the shared window.api
 * helper, since this needs multipart/form-data rather than JSON).
 */

(function () {
  'use strict';

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const fileMeta = document.getElementById('file-meta');
  const previewBox = document.getElementById('file-preview');
  const shiftSlider = document.getElementById('shift-slider');
  const shiftValue = document.getElementById('shift-value');
  const encryptFileBtn = document.getElementById('encrypt-file-btn');
  const decryptFileBtn = document.getElementById('decrypt-file-btn');
  const resultBox = document.getElementById('file-result');
  const downloadBtn = document.getElementById('download-file-btn');
  const execTime = document.getElementById('exec-time');

  if (!dropZone) return;

  let selectedFile = null;
  let lastResult = '';
  let lastFilename = '';

  shiftSlider.addEventListener('input', () => {
    shiftValue.textContent = shiftSlider.value;
  });

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function setFile(file) {
    if (!file.name.toLowerCase().endsWith('.txt')) {
      window.toast('Only .txt files are supported.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      window.toast('File must be under 2MB.', 'error');
      return;
    }

    selectedFile = file;
    fileMeta.innerHTML = `
      <span class="badge badge-file">${file.name}</span>
      <span class="text-faint">${formatBytes(file.size)}</span>
    `;
    fileMeta.classList.remove('hidden');

    const reader = new FileReader();
    reader.onload = (e) => {
      previewBox.textContent = String(e.target.result).slice(0, 500);
      previewBox.classList.remove('hidden');
    };
    reader.readAsText(file);

    encryptFileBtn.disabled = false;
    decryptFileBtn.disabled = false;
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-active');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-active'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-active');
    if (e.dataTransfer.files.length) setFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) setFile(fileInput.files[0]);
  });

  async function processFile(mode) {
    if (!selectedFile) {
      window.toast('Please upload a .txt file first.', 'error');
      return;
    }

    const btn = mode === 'encrypt' ? encryptFileBtn : decryptFileBtn;
    const originalLabel = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Processing…';

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('shift', shiftSlider.value);

    try {
      const response = await fetch(`/api/file/${mode}`, {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      });
      const data = await response.json();

      btn.disabled = false;
      btn.innerHTML = originalLabel;

      if (data.success) {
        lastResult = data.result;
        lastFilename = `${mode}ed-${data.filename}`;
        resultBox.textContent = data.result.slice(0, 2000);
        resultBox.classList.remove('hidden');
        downloadBtn.disabled = false;
        execTime.textContent = `Processed ${formatBytes(data.originalSize)} in ${data.elapsedMs} ms`;
        window.toast(`File ${mode}ed successfully.`, 'success');
      } else {
        window.toast(data.message || 'File processing failed.', 'error');
      }
    } catch (err) {
      btn.disabled = false;
      btn.innerHTML = originalLabel;
      window.toast('Upload failed. Please try again.', 'error');
    }
  }

  encryptFileBtn.addEventListener('click', () => processFile('encrypt'));
  decryptFileBtn.addEventListener('click', () => processFile('decrypt'));

  downloadBtn.addEventListener('click', () => {
    if (!lastResult) return;
    window.downloadTextFile(lastFilename || 'ciphervault-result.txt', lastResult);
    window.toast('Download started.', 'success');
  });
})();
