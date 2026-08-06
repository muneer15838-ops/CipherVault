/**
 * controllers/fileController.js
 * ------------------------------
 * Handles .txt file upload + Caesar cipher encrypt/decrypt, returning the
 * processed content directly to the client (no long-term file storage
 * beyond the transient multer temp write, which we clean up immediately).
 */

const fs = require('fs');
const crypto = require('crypto');
const cipher = require('../utils/caesarCipher');
const db = require('../database/db');

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB, mirrors multer limit in routes/file.js

function bumpFilesProcessed(userId) {
  const user = db.findUserById(userId);
  if (!user) return;
  const stats = { ...user.stats, filesProcessed: (user.stats?.filesProcessed || 0) + 1 };
  db.updateUser(userId, { stats });
}

function cleanup(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) console.error('Failed to clean up temp upload:', err);
  });
}

function processFile(mode) {
  return (req, res) => {
    const start = process.hrtime.bigint();

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a .txt file.' });
    }

    const { path: tempPath, originalname, size } = req.file;
    const { shift } = req.body;

    if (!originalname.toLowerCase().endsWith('.txt')) {
      cleanup(tempPath);
      return res.status(400).json({ success: false, message: 'Only .txt files are supported.' });
    }
    if (size > MAX_FILE_SIZE) {
      cleanup(tempPath);
      return res.status(400).json({ success: false, message: 'File must be under 2MB.' });
    }
    if (!cipher.isValidShift(shift)) {
      cleanup(tempPath);
      return res.status(400).json({ success: false, message: 'Shift must be a whole number between 1 and 25.' });
    }

    fs.readFile(tempPath, 'utf-8', (err, content) => {
      cleanup(tempPath);

      if (err) {
        console.error('processFile read error:', err);
        return res.status(500).json({ success: false, message: 'Could not read the uploaded file.' });
      }

      const result = mode === 'encrypt'
        ? cipher.encrypt(content, Number(shift))
        : cipher.decrypt(content, Number(shift));

      const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;

      if (req.session.userId) {
        bumpFilesProcessed(req.session.userId);
        db.addHistoryEntry({
          id: crypto.randomUUID(),
          userId: req.session.userId,
          operation: mode === 'encrypt' ? 'File Encrypt' : 'File Decrypt',
          shift: Number(shift),
          originalMasked: `[file] ${originalname}`,
          resultMasked: `[file] ${originalname} (${mode}ed)`,
          timestamp: new Date().toISOString(),
        });
      }

      return res.json({
        success: true,
        filename: originalname,
        originalSize: size,
        preview: content.slice(0, 500),
        result,
        elapsedMs: elapsedMs.toFixed(3),
      });
    });
  };
}

module.exports = {
  encryptFile: processFile('encrypt'),
  decryptFile: processFile('decrypt'),
};
