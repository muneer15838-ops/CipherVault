/**
 * server.js
 * ---------
 * CipherVault — Caesar Cipher Security Suite
 * Entry point: wires up sessions, static assets, API routes, and page
 * serving for the SPA-style vanilla-JS frontend.
 */

const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const cipherRoutes = require('./routes/cipher');
const fileRoutes = require('./routes/file');
const historyRoutes = require('./routes/history');
const profileRoutes = require('./routes/profile');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure runtime directories exist (uploads temp dir, database JSON files).
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

/* --------------------------- Core middleware ----------------------------- */

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'ciphervault-dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day by default; extended on "remember me"
    },
  })
);

/* ------------------------------ API routes ------------------------------- */

app.use('/api/auth', authRoutes);
app.use('/api/cipher', cipherRoutes);
app.use('/api/file', fileRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/profile', profileRoutes);

/* --------------------------- Static frontend ----------------------------- */

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// Friendly clean-URL routes for each page (all served from /views).
const pages = [
  'login',
  'register',
  'encrypt',
  'decrypt',
  'bruteforce',
  'file-encryption',
  'history',
  'profile',
];
pages.forEach((page) => {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, 'views', `${page}.html`));
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'home.html'));
});

/* ------------------------------ 404 handler ------------------------------ */

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' });
  }
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

/* --------------------------- Error handler -------------------------------- */

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Something went wrong on our end.' });
});

app.listen(PORT, () => {
  console.log(`\n  CipherVault running → http://localhost:${PORT}\n`);
});
