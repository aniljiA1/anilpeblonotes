const express = require('express');
const router = express.Router();
const {
  getNotes,
  createNote,
  getNoteById,
  updateNote,
  deleteNote,
  generateSummary,
  shareNote,
  unshareNote,
} = require('../controllers/note.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/', getNotes);
router.post('/', createNote);
router.get('/:id', getNoteById);
router.patch('/:id', updateNote);
router.delete('/:id', deleteNote);
router.post('/:id/generate-summary', generateSummary);
router.post('/:id/share', shareNote);
router.delete('/:id/share', unshareNote);

module.exports = router;
