const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const { protect } = require('../middleware/auth');
const File = require('../models/File');
const { detectTopics } = require('../utils/aiService');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|doc|docx|txt|png|jpg|jpeg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype) || file.mimetype.includes('pdf') || file.mimetype.includes('word') || file.mimetype.includes('text');
    if (ext || mime) cb(null, true);
    else cb(new Error('File type not supported'));
  }
});

router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    
    const fileRecord = await File.create({
      user: req.user._id,
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      status: 'processing'
    });
    
    processFile(fileRecord._id, req.file);
    
    res.json({ success: true, file: fileRecord });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

async function processFile(fileId, uploadedFile) {
  try {
    let extractedText = '';
    let pageCount = 0;
    
    if (uploadedFile.mimetype === 'application/pdf' || uploadedFile.originalname.endsWith('.pdf')) {
      const dataBuffer = fs.readFileSync(uploadedFile.path);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
      pageCount = pdfData.numpages;
    } else if (uploadedFile.mimetype === 'text/plain') {
      extractedText = fs.readFileSync(uploadedFile.path, 'utf8');
    } else {
      extractedText = `File uploaded: ${uploadedFile.originalname}`;
    }
    
    let detectedTopics = [];
    if (extractedText.length > 100) {
      try {
        detectedTopics = await detectTopics(extractedText);
      } catch { detectedTopics = ['General']; }
    }
    
    await File.findByIdAndUpdate(fileId, {
      extractedText,
      pageCount,
      detectedTopics,
      status: 'ready'
    });
  } catch (err) {
    await File.findByIdAndUpdate(fileId, { status: 'error' });
    console.error('File processing error:', err);
  }
}

router.get('/', protect, async (req, res) => {
  try {
    const files = await File.find({ user: req.user._id }).sort('-uploadedAt');
    res.json({ success: true, files });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    res.json({ success: true, file });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    await file.deleteOne();
    
    res.json({ success: true, message: 'File deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
