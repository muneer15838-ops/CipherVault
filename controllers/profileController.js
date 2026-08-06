/**
 * controllers/profileController.js
 * ---------------------------------
 * Returns profile stats and handles the dark-mode preference toggle.
 */

const db = require('../database/db');
const { publicUser } = require('./authController');

function getProfile(req, res) {
  const user = db.findUserById(req.session.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  return res.json({ success: true, user: publicUser(user) });
}

function toggleDarkMode(req, res) {
  const user = db.findUserById(req.session.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  const updated = db.updateUser(user.id, { darkMode: !user.darkMode });
  return res.json({ success: true, darkMode: updated.darkMode });
}

module.exports = { getProfile, toggleDarkMode };
