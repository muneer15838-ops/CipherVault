/**
 * controllers/authController.js
 * ------------------------------
 * Handles registration, login, logout, and "who am I" for the session-based
 * authentication system. Passwords are hashed with bcryptjs (pure JS, no
 * native build step) before ever touching disk.
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../database/db');

const SALT_ROUNDS = 10;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitize(str) {
  // Basic HTML-escape so any echoed-back field can never break out of markup.
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function publicUser(user) {
  // Never send the password hash to the client.
  const { password, ...rest } = user;
  return rest;
}

function register(req, res) {
  try {
    const username = sanitize((req.body.username || '').trim());
    const email = sanitize((req.body.email || '').trim());
    const { password } = req.body;

    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-20 characters (letters, numbers, underscore only).',
      });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }
    if (db.findUserByUsername(username)) {
      return res.status(409).json({ success: false, message: 'That username is already taken.' });
    }
    if (db.findUserByEmail(email)) {
      return res.status(409).json({ success: false, message: 'An account with that email already exists.' });
    }

    const hashed = bcrypt.hashSync(password, SALT_ROUNDS);
    const user = {
      id: crypto.randomUUID(),
      username,
      email,
      password: hashed,
      createdAt: new Date().toISOString(),
      stats: { encryptions: 0, decryptions: 0, filesProcessed: 0, attacksRun: 0 },
      darkMode: true,
    };
    db.createUser(user);

    req.session.userId = user.id;
    return res.status(201).json({ success: true, user: publicUser(user) });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
}

function login(req, res) {
  try {
    const username = (req.body.username || '').trim();
    const { password, rememberMe } = req.body;

    const user = db.findUserByUsername(username);
    if (!user || !bcrypt.compareSync(password || '', user.password)) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    req.session.userId = user.id;
    if (rememberMe) {
      // Extend the session cookie to 30 days when "remember me" is checked.
      req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    }

    return res.json({ success: true, user: publicUser(user) });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error('logout error:', err);
      return res.status(500).json({ success: false, message: 'Could not log out. Please try again.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ success: true });
  });
}

function me(req, res) {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }
  const user = db.findUserById(req.session.userId);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Session user no longer exists.' });
  }
  return res.json({ success: true, user: publicUser(user) });
}

module.exports = { register, login, logout, me, publicUser };
