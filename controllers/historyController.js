/**
 * controllers/historyController.js
 * ---------------------------------
 * Lists, searches, filters, deletes, and CSV-exports a user's operation
 * history. All history is scoped to req.session.userId — a user can never
 * see or delete another user's entries.
 */

const db = require('../database/db');

function listHistory(req, res) {
  try {
    const { search = '', operation = '' } = req.query;
    let entries = db.getHistoryForUser(req.session.userId);

    if (operation && operation !== 'all') {
      entries = entries.filter((e) => e.operation === operation);
    }
    if (search) {
      const q = search.toLowerCase();
      entries = entries.filter(
        (e) =>
          e.originalMasked.toLowerCase().includes(q) ||
          e.resultMasked.toLowerCase().includes(q) ||
          e.operation.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, entries });
  } catch (err) {
    console.error('listHistory error:', err);
    return res.status(500).json({ success: false, message: 'Could not load history.' });
  }
}

function deleteOne(req, res) {
  try {
    const removed = db.deleteHistoryEntry(req.session.userId, req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'History entry not found.' });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error('deleteOne error:', err);
    return res.status(500).json({ success: false, message: 'Could not delete entry.' });
  }
}

function deleteAll(req, res) {
  try {
    const count = db.deleteAllHistoryForUser(req.session.userId);
    return res.json({ success: true, deleted: count });
  } catch (err) {
    console.error('deleteAll error:', err);
    return res.status(500).json({ success: false, message: 'Could not clear history.' });
  }
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportCsv(req, res) {
  try {
    const entries = db.getHistoryForUser(req.session.userId);
    const header = ['Date', 'Operation', 'Shift', 'Original (masked)', 'Result (masked)'];
    const rows = entries.map((e) => [
      new Date(e.timestamp).toLocaleString(),
      e.operation,
      e.shift,
      e.originalMasked,
      e.resultMasked,
    ]);

    const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="ciphervault-history.csv"');
    return res.send(csv);
  } catch (err) {
    console.error('exportCsv error:', err);
    return res.status(500).json({ success: false, message: 'Could not export history.' });
  }
}

module.exports = { listHistory, deleteOne, deleteAll, exportCsv };
