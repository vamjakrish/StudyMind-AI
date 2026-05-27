const mongoose = require('mongoose');

const studyStatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  studyTime: { type: Number, default: 0 }, // minutes
  notesGenerated: { type: Number, default: 0 },
  flashcardsStudied: { type: Number, default: 0 },
  quizzesTaken: { type: Number, default: 0 },
  quizScore: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 0 }
});

studyStatSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('StudyStat', studyStatSchema);
