const Note = require('../models/Note.model');

// GET /api/shared/:shareId
const getSharedNote = async (req, res) => {
  try {
    const { shareId } = req.params;

    const note = await Note.findOne({ shareId, isPublic: true })
      .select('title content tags category aiSummary updatedAt createdAt wordCount')
      .populate('owner', 'name');

    if (!note) {
      return res.status(404).json({ error: 'Shared note not found or is no longer public.' });
    }

    res.json({
      note: {
        title: note.title,
        content: note.content,
        tags: note.tags,
        category: note.category,
        aiSummary: note.aiSummary,
        updatedAt: note.updatedAt,
        createdAt: note.createdAt,
        wordCount: note.wordCount,
        authorName: note.owner?.name || 'Anonymous',
      },
    });
  } catch (error) {
    console.error('Get shared note error:', error);
    res.status(500).json({ error: 'Failed to fetch shared note.' });
  }
};

module.exports = { getSharedNote };
