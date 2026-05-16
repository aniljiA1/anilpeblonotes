const Note = require('../models/Note.model');
const User = require('../models/User.model');
const { generateNoteSummary } = require('../services/ai.service');
const { v4: uuidv4 } = require('uuid');

// GET /api/notes
const getNotes = async (req, res) => {
  try {
    const {
      search,
      tags,
      category,
      archived,
      sort = '-updatedAt',
      page = 1,
      limit = 50,
    } = req.query;

    const query = { owner: req.user._id };

    // Archive filter
    query.isArchived = archived === 'true';

    // Tag filter
    if (tags) {
      const tagArray = tags.split(',').map((t) => t.trim()).filter(Boolean);
      if (tagArray.length) query.tags = { $in: tagArray };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [notes, total] = await Promise.all([
      Note.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-content'),
      Note.countDocuments(query),
    ]);

    res.json({ notes, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Failed to fetch notes.' });
  }
};

// POST /api/notes
const createNote = async (req, res) => {
  try {
    const { title, content, tags, category } = req.body;

    const note = await Note.create({
      title: title || 'Untitled Note',
      content: content || '',
      tags: tags || [],
      category: category || 'General',
      owner: req.user._id,
    });

    res.status(201).json({ note });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Failed to create note.' });
  }
};

// GET /api/notes/:id
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ error: 'Failed to fetch note.' });
  }
};

// PATCH /api/notes/:id
const updateNote = async (req, res) => {
  try {
    const { title, content, tags, category, isArchived } = req.body;

    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    if (category !== undefined) note.category = category;
    if (isArchived !== undefined) note.isArchived = isArchived;

    await note.save();
    res.json({ note });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ error: 'Failed to update note.' });
  }
};

// DELETE /api/notes/:id
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    res.json({ message: 'Note deleted successfully.' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Failed to delete note.' });
  }
};

// POST /api/notes/:id/generate-summary
const generateSummary = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    const summaryData = await generateNoteSummary(note.title, note.content);

    note.aiSummary = summaryData;
    await note.save();

    // Increment user's AI usage count
    await User.findByIdAndUpdate(req.user._id, { $inc: { aiUsageCount: 1 } });

    res.json({
      summary: summaryData.summary,
      action_items: summaryData.actionItems,
      suggested_title: summaryData.suggestedTitle,
      generated_at: summaryData.generatedAt,
    });
  } catch (error) {
    console.error('Generate summary error:', error);
    if (error.message.includes('too short')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to generate AI summary. Please check your API key.' });
  }
};

// POST /api/notes/:id/share
const shareNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    if (!note.shareId) {
      note.shareId = uuidv4();
    }
    note.isPublic = true;
    await note.save();

    res.json({
      shareId: note.shareId,
      shareUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/shared/${note.shareId}`,
    });
  } catch (error) {
    console.error('Share note error:', error);
    res.status(500).json({ error: 'Failed to share note.' });
  }
};

// DELETE /api/notes/:id/share (unshare)
const unshareNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    note.isPublic = false;
    note.shareId = null;
    await note.save();

    res.json({ message: 'Note is now private.' });
  } catch (error) {
    console.error('Unshare note error:', error);
    res.status(500).json({ error: 'Failed to unshare note.' });
  }
};

module.exports = {
  getNotes,
  createNote,
  getNoteById,
  updateNote,
  deleteNote,
  generateSummary,
  shareNote,
  unshareNote,
};
