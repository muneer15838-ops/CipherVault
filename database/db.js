/**
 * db.js
 * -----
 * Lightweight JSON-file-backed data store.
 *
 * We intentionally avoid a native database engine (e.g. sqlite3) so the
 * project runs anywhere `npm install` succeeds, with zero native build
 * dependencies. Data is persisted to flat JSON files inside /database.
 *
 * Two collections are managed:
 *   - users.json    : registered accounts (hashed passwords only)
 *   - history.json  : per-user operation history (encrypt/decrypt/file ops)
 *
 * All reads/writes are synchronous. This is perfectly fine for a small
 * competition/demo project (single-process, low concurrency) and keeps
 * the code easy to follow. For a production system you would swap this
 * module out for a real database without touching the controllers, since
 * controllers only ever call the functions exported here.
 */

const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');
const HISTORY_FILE = path.join(__dirname, 'history.json');

/** Ensure a JSON file exists, seeding it with an empty array if missing. */
function ensureFile(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf-8');
  }
}

function readJSON(filePath) {
  ensureFile(filePath);
  const raw = fs.readFileSync(filePath, 'utf-8');
  try {
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error(`Failed to parse ${filePath}, resetting to empty array.`, err);
    return [];
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

/* ------------------------------- Users ---------------------------------- */

function getAllUsers() {
  return readJSON(USERS_FILE);
}

function findUserByUsername(username) {
  const users = getAllUsers();
  return users.find(
    (u) => u.username.toLowerCase() === String(username).toLowerCase()
  );
}

function findUserByEmail(email) {
  const users = getAllUsers();
  return users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
}

function findUserById(id) {
  const users = getAllUsers();
  return users.find((u) => u.id === id);
}

function createUser(user) {
  const users = getAllUsers();
  users.push(user);
  writeJSON(USERS_FILE, users);
  return user;
}

function updateUser(id, patch) {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  writeJSON(USERS_FILE, users);
  return users[idx];
}

/* ------------------------------ History ---------------------------------- */

function getAllHistory() {
  return readJSON(HISTORY_FILE);
}

function getHistoryForUser(userId) {
  return getAllHistory().filter((h) => h.userId === userId);
}

function addHistoryEntry(entry) {
  const history = getAllHistory();
  history.unshift(entry); // newest first
  writeJSON(HISTORY_FILE, history);
  return entry;
}

function deleteHistoryEntry(userId, entryId) {
  const history = getAllHistory();
  const next = history.filter((h) => !(h.userId === userId && h.id === entryId));
  const removed = next.length !== history.length;
  writeJSON(HISTORY_FILE, next);
  return removed;
}

function deleteAllHistoryForUser(userId) {
  const history = getAllHistory();
  const next = history.filter((h) => h.userId !== userId);
  writeJSON(HISTORY_FILE, next);
  return history.length - next.length;
}

module.exports = {
  getAllUsers,
  findUserByUsername,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  getAllHistory,
  getHistoryForUser,
  addHistoryEntry,
  deleteHistoryEntry,
  deleteAllHistoryForUser,
};
