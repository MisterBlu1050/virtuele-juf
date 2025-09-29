const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { initializeFirebase } = require('../config/firebase');
const router = express.Router();

// Initialize Firebase
const admin = initializeFirebase();
const bucket = admin.storage().bucket();
const db = admin.firestore();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// Upload lesson PDF
router.post('/uploadLessonPdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const { gradeLevel = '1', title = 'Untitled Lesson' } = req.body;
    
    // Parse PDF to extract text
    const pdfData = await pdfParse(req.file.buffer);
    const lessonText = pdfData.text;

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `lessons/${gradeLevel}/${timestamp}_${req.file.originalname}`;
    
    // Upload to Firebase Storage
    const file = bucket.file(filename);
    await file.save(req.file.buffer, {
      metadata: {
        contentType: req.file.mimetype,
      },
    });

    // Get download URL
    const [downloadURL] = await file.getSignedUrl({
      action: 'read',
      expires: '03-01-2500', // Far future date
    });

    // Save lesson metadata to Firestore
    const lessonData = {
      title,
      gradeLevel: parseInt(gradeLevel),
      pdfUrl: downloadURL,
      lessonText,
      filename,
      uploadedAt: admin.firestore.FieldValue.serverTimestamp(),
      wordCount: lessonText.split(' ').length,
    };

    const docRef = await db.collection('lessons').add(lessonData);

    res.json({
      success: true,
      lessonId: docRef.id,
      ...lessonData,
      uploadedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error uploading lesson:', error);
    res.status(500).json({ error: 'Failed to upload lesson PDF' });
  }
});

// Get lesson text
router.get('/getLessonText/:lessonId', async (req, res) => {
  try {
    const { lessonId } = req.params;
    
    const doc = await db.collection('lessons').doc(lessonId).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const lessonData = doc.data();
    
    // Split text into paragraphs for better TTS handling
    const paragraphs = lessonData.lessonText
      .split('\n\n')
      .filter(p => p.trim().length > 0)
      .map(p => p.trim());

    res.json({
      lessonId,
      title: lessonData.title,
      gradeLevel: lessonData.gradeLevel,
      paragraphs,
      wordCount: lessonData.wordCount,
    });

  } catch (error) {
    console.error('Error getting lesson text:', error);
    res.status(500).json({ error: 'Failed to get lesson text' });
  }
});

// List lessons by grade level
router.get('/list/:gradeLevel?', async (req, res) => {
  try {
    const { gradeLevel } = req.params;
    
    let query = db.collection('lessons').orderBy('uploadedAt', 'desc');
    
    if (gradeLevel) {
      query = query.where('gradeLevel', '==', parseInt(gradeLevel));
    }

    const snapshot = await query.limit(20).get();
    
    const lessons = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      lessons.push({
        id: doc.id,
        title: data.title,
        gradeLevel: data.gradeLevel,
        wordCount: data.wordCount,
        uploadedAt: data.uploadedAt?.toDate?.()?.toISOString() || data.uploadedAt,
      });
    });

    res.json({ lessons });

  } catch (error) {
    console.error('Error listing lessons:', error);
    res.status(500).json({ error: 'Failed to list lessons' });
  }
});

// Delete lesson
router.delete('/:lessonId', async (req, res) => {
  try {
    const { lessonId } = req.params;
    
    // Get lesson data first
    const doc = await db.collection('lessons').doc(lessonId).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const lessonData = doc.data();
    
    // Delete file from storage
    if (lessonData.filename) {
      try {
        await bucket.file(lessonData.filename).delete();
      } catch (storageError) {
        console.warn('Error deleting file from storage:', storageError);
      }
    }

    // Delete document from Firestore
    await db.collection('lessons').doc(lessonId).delete();

    res.json({ success: true, message: 'Lesson deleted successfully' });

  } catch (error) {
    console.error('Error deleting lesson:', error);
    res.status(500).json({ error: 'Failed to delete lesson' });
  }
});

module.exports = router;