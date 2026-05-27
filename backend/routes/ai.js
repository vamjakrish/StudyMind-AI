const express = require('express');
const { protect } = require('../middleware/auth');
const File = require('../models/File');
const Note = require('../models/Note');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { generateSummary, generateFlashcards, generateQuiz, chatWithPDF, callAI } = require('../utils/aiService');

const router = express.Router();

const addXP = async (userId, amount) => {
  const user = await User.findById(userId);
  user.xp += amount;
  user.level = Math.floor(user.xp / 500) + 1;
  await user.save();
};

router.post('/generate-notes', protect, async (req, res) => {
  try {
    const { fileId, type, mode } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    if (!file.extractedText) return res.status(400).json({ success: false, message: 'File still processing' });
    
    const content = await generateSummary(file.extractedText, mode || 'detailed');
    
    const note = await Note.create({
      user: req.user._id,
      file: fileId,
      title: `${type || 'Notes'} - ${file.originalName}`,
      content,
      type: type || 'detailed',
      mode: mode || 'detailed',
      subject: file.detectedTopics[0] || 'General',
      tags: file.detectedTopics
    });
    
    await addXP(req.user._id, 50);
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/generate-flashcards', protect, async (req, res) => {
  try {
    const { fileId, count } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    const cards = await generateFlashcards(file.extractedText, count || 10);
    
    const flashcards = await Flashcard.insertMany(
      cards.map(c => ({
        user: req.user._id,
        file: fileId,
        deck: file.detectedTopics[0] || file.originalName,
        front: c.front,
        back: c.back,
        difficulty: c.difficulty || 'medium'
      }))
    );
    
    await addXP(req.user._id, 30);
    res.json({ success: true, flashcards });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/generate-quiz', protect, async (req, res) => {
  try {
    const { fileId, difficulty, count } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    const questions = await generateQuiz(file.extractedText, 'mixed', difficulty || 'medium', count || 10);
    
    const quiz = await Quiz.create({
      user: req.user._id,
      file: fileId,
      title: `Quiz - ${file.originalName}`,
      questions,
      difficulty: difficulty || 'mixed'
    });
    
    await addXP(req.user._id, 20);
    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/chat', protect, async (req, res) => {
  try {
    const { fileId, question, chatHistory } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    const response = await chatWithPDF(file.extractedText, question, chatHistory || []);
    res.json({ success: true, response });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/cheatsheet', protect, async (req, res) => {
  try {
    const { fileId } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    const prompt = `Create a concise cheat sheet from this content. Include: key formulas, important facts, definitions, and quick reference points. Format clearly.\n\nContent:\n${file.extractedText.substring(0, 6000)}`;
    const content = await callAI(prompt, 'You are an expert at creating study cheat sheets.');
    
    const note = await Note.create({
      user: req.user._id,
      file: fileId,
      title: `Cheat Sheet - ${file.originalName}`,
      content,
      type: 'cheatsheet',
      subject: file.detectedTopics[0] || 'General',
      tags: file.detectedTopics
    });
    
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/predict-topics', protect, async (req, res) => {
  try {
    const { fileId } = req.body;
    const file = await File.findOne({ _id: fileId, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    const prompt = `Analyze this content and predict the most likely exam topics and important areas. Return as JSON array: [{"topic":"...","importance":"high|medium|low","reason":"..."}]\n\nContent:\n${file.extractedText.substring(0, 5000)}`;
    const result = await callAI(prompt, 'You are an expert exam predictor. Return only valid JSON.');
    
    try {
      const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      res.json({ success: true, topics: JSON.parse(cleaned) });
    } catch {
      res.json({ success: true, topics: [] });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
