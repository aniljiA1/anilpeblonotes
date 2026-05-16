const Note = require('../models/Note.model');
const User = require('../models/User.model');

// GET /api/insights
const getInsights = async (req, res) => {
  try {
    const userId = req.user._id;

    // Date ranges
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const dayStarts = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });

    const [
      totalNotes,
      archivedNotes,
      publicNotes,
      recentNotes,
      tagAggregation,
      categoryAggregation,
      weeklyActivity,
      aiSummaryCount,
      user,
    ] = await Promise.all([
      // Total active notes
      Note.countDocuments({ owner: userId, isArchived: false }),

      // Archived notes count
      Note.countDocuments({ owner: userId, isArchived: true }),

      // Public notes
      Note.countDocuments({ owner: userId, isPublic: true }),

      // Recently edited (last 5)
      Note.find({ owner: userId, isArchived: false })
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('title updatedAt tags category wordCount'),

      // Most used tags
      Note.aggregate([
        { $match: { owner: userId, isArchived: false } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Notes by category
      Note.aggregate([
        { $match: { owner: userId, isArchived: false } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Weekly activity (notes created per day)
      Note.aggregate([
        {
          $match: {
            owner: userId,
            createdAt: { $gte: weekAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // AI summaries generated
      Note.countDocuments({ owner: userId, aiSummary: { $ne: null } }),

      // User info
      User.findById(userId).select('aiUsageCount createdAt'),
    ]);

    // Build weekly chart data with zeros for missing days
    const weeklyData = dayStarts.map((d) => {
      const dateStr = d.toISOString().split('T')[0];
      const found = weeklyActivity.find((w) => w._id === dateStr);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      return { date: dateStr, day: dayName, count: found ? found.count : 0 };
    });

    res.json({
      overview: {
        totalNotes,
        archivedNotes,
        publicNotes,
        aiSummariesGenerated: aiSummaryCount,
        aiUsageCount: user?.aiUsageCount || 0,
      },
      recentNotes,
      topTags: tagAggregation.map((t) => ({ tag: t._id, count: t.count })),
      categories: categoryAggregation.map((c) => ({ category: c._id, count: c.count })),
      weeklyActivity: weeklyData,
    });
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ error: 'Failed to fetch insights.' });
  }
};

module.exports = { getInsights };
