const express = require('express');
const router = express.Router();
const cipherController = require('../controllers/cipherController');

// Guest use is allowed for encrypt/decrypt/brute-force (per brief: the home
// page markets these as core features). History logging simply becomes a
// no-op when there is no logged-in session (see cipherController).
router.post('/encrypt', cipherController.encryptText);
router.post('/decrypt', cipherController.decryptText);
router.post('/bruteforce', cipherController.bruteForce);

module.exports = router;
