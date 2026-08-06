const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', historyController.listHistory);
router.get('/export', historyController.exportCsv);
router.delete('/all', historyController.deleteAll);
router.delete('/:id', historyController.deleteOne);

module.exports = router;
