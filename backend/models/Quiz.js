const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  type: { type: String, enum: ['mcq', 'truefalse', 'fillblank', 'oneword'] },
  question: String,
  options: [String],
  answer: String,
  explanation: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
});

const quizSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'File' },
  title: { type: String, required: true },
  questions: [questionSchema],
  difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'mixed'], default: 'mixed' },
  
  attempts: [{
    score: Number,
    total: Number,
    percentage: Number,
    timeTaken: Number,
    answers: [{ questionIndex: Number, answer: String, correct: Boolean }],
    completedAt: { type: Date, default: Date.now }
  }],
  
  bestScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', quizSchema);
