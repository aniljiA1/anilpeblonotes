const express = require('express');
const router = express.Router();
const { getInsights } = require('../controllers/insight.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getInsights);

module.exports = router;
