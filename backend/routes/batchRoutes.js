const express = require('express');
const router = express.Router();
const { createBatch, getBatches } = require('../controllers/batchController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, admin, createBatch);
router.get('/', protect, admin, getBatches);

module.exports = router;
