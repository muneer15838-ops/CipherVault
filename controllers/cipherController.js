/**
 * controllers/cipherController.js
 * --------------------------------
 * Handles the three text-based cipher operations: encrypt, decrypt, and
 * brute-force attack. Every successful operation is logged to the user's
 * history (with the raw text masked, see maskText) and their profile stats
 * are incremented.
 */

const cipher = require('../utils/caesarCipher');
const db = require('../database/db');
const crypto = require('crypto');

const MAX_TEXT_LENGTH = 5000;

/** Escape HTML so stored/echoed text can never inject markup. */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Mask a string for privacy in history views: show first 3 + last 2 chars. */
function maskText(text) {
  const t = String(text);
  if (t.length <= 6) return '*'.repeat(t.length);
  return `${t.slice(0, 3)}${'*'.repeat(Math.max(t.length - 5, 3))}${t.slice(-2)}`;
}

function logHistory(userId, operation, shift, original, result) {
  db.addHistoryEntry({
    id: crypto.randomUUID(),
    userId,
    operation, // 'Encrypt' | 'Decrypt' | 'Brute Force'
    shift,
    originalMasked: maskText(original),
    resultMasked: maskText(result),
    timestamp: new Date().toISOString(),
  });
}

function bumpStat(userId, statKey) {
  const user = db.findUserById(userId);
  if (!user) return;
  const stats = { ...user.stats, [statKey]: (user.stats?.[statKey] || 0) + 1 };
  db.updateUser(userId, { stats });
}

function encryptText(req, res) {
  const start = process.hrtime.bigint();
  try {
    const { text, shift } = req.body;

    if (typeof text !== 'string' || text.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide text to encrypt.' });
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return res.status(400).json({ success: false, message: `Text must be under ${MAX_TEXT_LENGTH} characters.` });
    }
    if (!cipher.isValidShift(shift)) {
      return res.status(400).json({ success: false, message: 'Shift must be a whole number between 1 and 25.' });
    }

    const safeText = escapeHtml(text);
    const result = cipher.encrypt(text, Number(shift));
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;

    if (req.session.userId) {
      logHistory(req.session.userId, 'Encrypt', Number(shift), safeText, result);
      bumpStat(req.session.userId, 'encryptions');
    }

    return res.json({ success: true, result, elapsedMs: elapsedMs.toFixed(3) });
  } catch (err) {
    console.error('encryptText error:', err);
    return res.status(500).json({ success: false, message: 'Encryption failed.' });
  }
}

function decryptText(req, res) {
  const start = process.hrtime.bigint();
  try {
    const { text, shift } = req.body;

    if (typeof text !== 'string' || text.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide text to decrypt.' });
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return res.status(400).json({ success: false, message: `Text must be under ${MAX_TEXT_LENGTH} characters.` });
    }
    if (!cipher.isValidShift(shift)) {
      return res.status(400).json({ success: false, message: 'Shift must be a whole number between 1 and 25.' });
    }

    const safeText = escapeHtml(text);
    const result = cipher.decrypt(text, Number(shift));
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;

    if (req.session.userId) {
      logHistory(req.session.userId, 'Decrypt', Number(shift), safeText, result);
      bumpStat(req.session.userId, 'decryptions');
    }

    return res.json({ success: true, result, elapsedMs: elapsedMs.toFixed(3) });
  } catch (err) {
    console.error('decryptText error:', err);
    return res.status(500).json({ success: false, message: 'Decryption failed.' });
  }
}

function bruteForce(req, res) {
  const start = process.hrtime.bigint();
  try {
    const { text } = req.body;

    if (typeof text !== 'string' || text.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide ciphertext to attack.' });
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return res.status(400).json({ success: false, message: `Text must be under ${MAX_TEXT_LENGTH} characters.` });
    }

    const safeText = escapeHtml(text);
    const { results, bestShift } = cipher.bruteForce(text);
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;

    if (req.session.userId) {
      const best = results.find((r) => r.shift === bestShift);
      logHistory(req.session.userId, 'Brute Force', bestShift, safeText, best.text);
      bumpStat(req.session.userId, 'attacksRun');
    }

    return res.json({ success: true, results, bestShift, elapsedMs: elapsedMs.toFixed(3) });
  } catch (err) {
    console.error('bruteForce error:', err);
    return res.status(500).json({ success: false, message: 'Brute-force attack failed.' });
  }
}

module.exports = { encryptText, decryptText, bruteForce, maskText, escapeHtml };
