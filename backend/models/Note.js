const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'File' },
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['summary', 'detailed', 'bullets', 'definitions', 'exam', 'formulas', 'cheatsheet', 'manual'],
    default: 'manual'
  },
  subject: { type: String, default: 'General' },
  tags: [String],
  isFavorite: { type: Boolean, default: false },
  mode: { type: String, enum: ['beginner', 'exam', 'revision', 'detailed'], default: 'detailed' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

noteSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Note', noteSchema);
