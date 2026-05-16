const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const aiSummarySchema = new mongoose.Schema(
  {
    summary: { type: String, default: '' },
    actionItems: [{ type: String }],
    suggestedTitle: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    noteId: {
      type: String,
      default: () => `NOTE_${uuidv4().split('-')[0].toUpperCase()}`,
      unique: true,
    },
    title: {
      type: String,
      default: 'Untitled Note',
      maxlength: 300,
    },
    content: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    shareId: {
      type: String,
      default: null,
      sparse: true,
    },
    aiSummary: {
      type: aiSummarySchema,
      default: null,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search performance
noteSchema.index({ owner: 1, updatedAt: -1 });
noteSchema.index({ owner: 1, tags: 1 });
noteSchema.index({ shareId: 1 });
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Update word count before saving
noteSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    const text = this.content.replace(/<[^>]*>/g, ' ').trim();
    this.wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
  }
  next();
});

module.exports = mongoose.model('Note', noteSchema);
