const express = require('express');

const router = express.Router();

router.get('/dashboard', async (req, res) => {
  try {

    res.json({
      success: true,

      stats: {
        totalNotes: 12,
        totalFlashcards: 25,
        totalQuizzes: 8,
        totalFiles: 6,
        avgQuizScore: 92,

        last7Days: [
          { date: new Date(), studyTime: 45, notesGenerated: 2 },
          { date: new Date(), studyTime: 60, notesGenerated: 3 },
          { date: new Date(), studyTime: 30, notesGenerated: 1 },
          { date: new Date(), studyTime: 90, notesGenerated: 5 },
          { date: new Date(), studyTime: 40, notesGenerated: 2 },
          { date: new Date(), studyTime: 75, notesGenerated: 4 },
          { date: new Date(), studyTime: 55, notesGenerated: 3 }
        ],

        recentQuizzes: []
      }
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

module.exports = router;