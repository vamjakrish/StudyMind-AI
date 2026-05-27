const express = require('express');
const { protect } = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, quizzes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/submit', protect, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    
    let score = 0;
    const gradedAnswers = quiz.questions.map((q, i) => {
      const correct = answers[i]?.toLowerCase().trim() === q.answer.toLowerCase().trim();
      if (correct) score++;
      return { questionIndex: i, answer: answers[i], correct };
    });
    
    const percentage = Math.round((score / quiz.questions.length) * 100);
    
    quiz.attempts.push({ score, total: quiz.questions.length, percentage, timeTaken, answers: gradedAnswers });
    if (percentage > quiz.bestScore) quiz.bestScore = percentage;
    await quiz.save();
    
    const xpEarned = Math.round(percentage / 10) * 10;
    await User.findByIdAndUpdate(req.user._id, { $inc: { quizzesTaken: 1, xp: xpEarned } });
    
    res.json({ success: true, score, total: quiz.questions.length, percentage, xpEarned, gradedAnswers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Quiz.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
