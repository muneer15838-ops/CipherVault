# CipherVault — Caesar Cipher Security Suite

A premium, dark-themed cybersecurity web app demonstrating Caesar cipher
encryption, decryption, brute-force attacks, and secure `.txt` file
encryption — built with vanilla HTML/CSS/JS on the frontend and Node.js +
Express on the backend.

![tech](https://img.shields.io/badge/node-%3E%3D18-00ff9d) ![tech](https://img.shields.io/badge/express-4.x-00d9ff)

## Features

- 🔒 **Encrypt** — shift plaintext by 1–25 with a live slider, character-by-character reveal animation, and execution timer.
- 🔓 **Decrypt** — reverse a known shift with a mirrored reveal animation.
- ⚡ **Brute Force Attack** — tests all 25 shifts at once, auto-highlights the most likely plaintext using a simple English-word dictionary check, and explains why Caesar ciphers are cryptographically weak.
- 📁 **File Encryption** — drag-and-drop `.txt` upload (max 2MB), preview, encrypt/decrypt, and download the result.
- 🕓 **History** — every operation is logged per-user with original/result text masked for privacy; supports search, filter by operation type, delete one/all, and CSV export.
- 👤 **Profile** — lifetime stats (encryptions, decryptions, files processed, attacks run), member-since date, and a dark-mode preference toggle.
- 🔐 **Authentication** — register/login/logout with bcrypt-hashed passwords, "remember me" (extends session to 30 days), password visibility toggles, and full client + server-side validation.
- ⌨️ **Keyboard shortcuts** — `Ctrl+Enter` to encrypt, `Ctrl+Shift+Enter` to decrypt.
- 🎨 Glassmorphism cards, animated particle background, glowing buttons, toast notifications, loading screen, and full mobile responsiveness.

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | HTML5 / CSS3 / vanilla JS | No framework, per project spec |
| Backend | Node.js + Express | Simple, well-known REST layer |
| Auth | `express-session` + `bcryptjs` | Session cookies; **bcryptjs** (pure JS) is used instead of native `bcrypt` so `npm install` never requires a C++ build toolchain |
| Storage | Flat JSON files (`database/users.json`, `database/history.json`) | Zero-dependency, zero-config persistence — swap for a real DB later without touching controllers |
| File uploads | `multer` | Handles multipart `.txt` uploads for the File Encryption page |

## Getting Started

```bash
cd ciphervault
npm install
npm start
```

Then open **http://localhost:3000**.

> The first run will automatically create `database/users.json` and
> `database/history.json`. Nothing to configure.

Optional environment variables:

```bash
PORT=4000 SESSION_SECRET="your-long-random-secret" npm start
```

## Project Structure

```
ciphervault/
├── server.js                 # Express app entry point
├── package.json
├── routes/                   # Thin route definitions per feature
│   ├── auth.js
│   ├── cipher.js
│   ├── file.js
│   ├── history.js
│   └── profile.js
├── controllers/               # Request handling + business logic
│   ├── authController.js
│   ├── cipherController.js
│   ├── fileController.js
│   ├── historyController.js
│   └── profileController.js
├── middleware/
│   └── auth.js                # requireAuth session guard
├── utils/
│   └── caesarCipher.js        # Pure cipher + brute-force + validation logic
├── database/
│   ├── db.js                  # JSON-file data access layer
│   ├── users.json             # created at runtime
│   └── history.json           # created at runtime
├── public/
│   ├── css/                   # style.css (design system) + auth.css
│   └── js/                    # one script per page/concern
├── views/                     # Static HTML pages (served by Express)
└── uploads/                   # Transient multer temp dir (auto-cleaned)
```

## API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Log in |
| POST | `/api/auth/logout` | ✓ | Log out |
| GET | `/api/auth/me` | — | Current session user (or 401) |
| POST | `/api/cipher/encrypt` | optional | Encrypt text (logs history if logged in) |
| POST | `/api/cipher/decrypt` | optional | Decrypt text |
| POST | `/api/cipher/bruteforce` | optional | Try all 25 shifts, rank by readability |
| POST | `/api/file/encrypt` | optional | Upload + encrypt a `.txt` file |
| POST | `/api/file/decrypt` | optional | Upload + decrypt a `.txt` file |
| GET | `/api/history?search=&operation=` | ✓ | List/search/filter history |
| DELETE | `/api/history/:id` | ✓ | Delete one entry |
| DELETE | `/api/history/all` | ✓ | Clear all history |
| GET | `/api/history/export` | ✓ | Download history as CSV |
| GET | `/api/profile` | ✓ | Profile + stats |
| POST | `/api/profile/dark-mode` | ✓ | Toggle dark-mode preference |

## Security Notes

- Passwords are hashed with **bcryptjs** (10 salt rounds) — plaintext passwords are never stored or logged.
- All user-supplied text is HTML-escaped before storage/echo to prevent injection.
- Shift values are strictly validated server-side as integers between 1–25.
- History stores only **masked** previews of original/result text (first 3 + last 2 characters), never the full plaintext, so a database leak doesn't expose message contents.
- File uploads are restricted to `.txt`, capped at 2MB, and the temp file is deleted immediately after processing — nothing is retained on disk beyond the request lifecycle.
- Session cookies are `httpOnly`; set `SESSION_SECRET` to a strong random value in production and serve over HTTPS.

## Why Caesar Ciphers Are Weak (and that's the point)

This project is intentionally built around a **historically important but
cryptographically weak** cipher to teach core security concepts: keyspace
size, brute-force feasibility, and frequency analysis. The Brute Force page
calls this out explicitly. Do not use Caesar cipher for anything that needs
real confidentiality — use a modern authenticated cipher (e.g., AES-GCM)
instead.

## License

MIT — built for educational / competition demonstration purposes.
