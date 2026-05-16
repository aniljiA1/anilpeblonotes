const express = require('express');
const router = express.Router();
const { getSharedNote } = require('../controllers/shared.controller');

router.get('/:shareId', getSharedNote);

module.exports = router;
