const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const fileController = require('../controllers/fileController');

const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (!file.originalname.toLowerCase().endsWith('.txt')) {
      return cb(new Error('Only .txt files are supported.'));
    }
    cb(null, true);
  },
});

function handleUpload(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'Upload failed.' });
    }
    next();
  });
}

router.post('/encrypt', handleUpload, fileController.encryptFile);
router.post('/decrypt', handleUpload, fileController.decryptFile);

module.exports = router;
