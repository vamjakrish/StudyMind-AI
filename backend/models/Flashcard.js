const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'File' },
  deck: { type: String, default: 'General' },
  front: { type: String, required: true },
  back: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  timesStudied: { type: Number, default: 0 },
  lastStudied: { type: Date },
  nextReview: { type: Date, default: Date.now },
  interval: { type: Number, default: 1 }, // days for spaced repetition
  easeFactor: { type: Number, default: 2.5 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Flashcard', flashcardSchema);
