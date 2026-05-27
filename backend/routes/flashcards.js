const express = require('express');
const { protect } = require('../middleware/auth');
const Flashcard = require('../models/Flashcard');
const User = require('../models/User');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { deck, difficulty } = req.query;
    const query = { user: req.user._id };
    if (deck) query.deck = deck;
    if (difficulty) query.difficulty = difficulty;
    const flashcards = await Flashcard.find(query).sort('-createdAt');
    res.json({ success: true, flashcards });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { front, back, difficulty, deck } = req.body;
    const flashcard = await Flashcard.create({ user: req.user._id, front, back, difficulty: difficulty || 'medium', deck: deck || 'General' });
    res.status(201).json({ success: true, flashcard });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/:id/review', protect, async (req, res) => {
  try {
    const { quality } = req.body; // 0-5 rating
    const card = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
    if (!card) return res.status(404).json({ success: false, message: 'Flashcard not found' });
    
    const q = Math.min(5, Math.max(0, quality));
    card.easeFactor = Math.max(1.3, card.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    if (q < 3) {
      card.interval = 1;
    } else if (card.interval === 1) {
      card.interval = 6;
    } else {
      card.interval = Math.round(card.interval * card.easeFactor);
    }
    card.nextReview = new Date(Date.now() + card.interval * 86400000);
    card.timesStudied += 1;
    card.lastStudied = new Date();
    await card.save();
    
    await User.findByIdAndUpdate(req.user._id, { $inc: { flashcardsStudied: 1, xp: 5 } });
    
    res.json({ success: true, flashcard: card });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Flashcard deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/due', protect, async (req, res) => {
  try {
    const cards = await Flashcard.find({ user: req.user._id, nextReview: { $lte: new Date() } });
    res.json({ success: true, flashcards: cards });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
