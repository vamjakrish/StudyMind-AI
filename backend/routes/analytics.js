const express = require('express');

const router = express.Router();

router.get('/dashboard', async (req, res) => {
  try {

    res.json({
      success: true,

      analytics: {
        totalNotes: 0,
        totalFlashcards: 0,
        totalQuizzes: 0,
        totalFiles: 0,
        xp: 0,
        level: 1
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