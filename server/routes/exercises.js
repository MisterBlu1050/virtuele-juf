const express = require('express');
const multer = require('multer');
const vision = require('@google-cloud/vision');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { initializeFirebase } = require('../config/firebase');
const router = express.Router();

// Initialize services
const admin = initializeFirebase();
const db = admin.firestore();
const bucket = admin.storage().bucket();
const visionClient = new vision.ImageAnnotatorClient();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Generate exercises based on lesson content
router.post('/generateExercises', async (req, res) => {
  try {
    const { lessonText, gradeLevel = 1, lessonId } = req.body;

    if (!lessonText || lessonText.trim().length === 0) {
      return res.status(400).json({ error: 'Lesson text is required' });
    }

    // Get Gemini model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
Maak oefeningen voor Nederlandse leerlingen van leerjaar ${gradeLevel} (${gradeLevel === 1 ? '6-7' : gradeLevel === 2 ? '7-8' : '8-9'} jaar oud) gebaseerd op deze lestekst:

"${lessonText}"

Genereer EXACT 5 meerkeuzevragen en 5 open vragen. Gebruik eenvoudige woorden en zinnen die geschikt zijn voor dit leerjaar.

Antwoord in dit JSON-formaat:
{
  "multipleChoice": [
    {
      "question": "vraag hier",
      "options": ["A. optie 1", "B. optie 2", "C. optie 3", "D. optie 4"],
      "correctAnswer": "A",
      "explanation": "uitleg waarom dit juist is"
    }
  ],
  "openQuestions": [
    {
      "question": "open vraag hier",
      "sampleAnswer": "voorbeeldantwoord",
      "keywords": ["belangrijk", "woord1", "woord2"]
    }
  ]
}

Zorg ervoor dat de vragen DIRECT gerelateerd zijn aan de lestekst en het niveau geschikt is voor leerjaar ${gradeLevel}.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let exercisesText = response.text();

    // Clean up the response and parse JSON
    exercisesText = exercisesText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let exercises;
    try {
      exercises = JSON.parse(exercisesText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Response text:', exercisesText);
      throw new Error('Failed to parse AI response');
    }

    // Validate the structure
    if (!exercises.multipleChoice || !exercises.openQuestions) {
      throw new Error('Invalid exercise structure from AI');
    }

    // Save exercises to Firestore
    const exerciseData = {
      lessonId,
      gradeLevel: parseInt(gradeLevel),
      exercises,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('exercises').add(exerciseData);

    res.json({
      success: true,
      exerciseId: docRef.id,
      exercises,
      createdAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error generating exercises:', error);
    res.status(500).json({ 
      error: 'Failed to generate exercises',
      details: error.message 
    });
  }
});

// Upload and process exercise answers
router.post('/uploadExercisesScan', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const { exerciseId, studentName = 'Anoniem' } = req.body;

    if (!exerciseId) {
      return res.status(400).json({ error: 'Exercise ID is required' });
    }

    // Get exercise data
    const exerciseDoc = await db.collection('exercises').doc(exerciseId).get();
    if (!exerciseDoc.exists) {
      return res.status(404).json({ error: 'Exercise not found' });
    }

    const exerciseData = exerciseDoc.data();

    // Upload image to storage
    const timestamp = Date.now();
    const filename = `exercise-submissions/${exerciseId}/${timestamp}_${req.file.originalname}`;
    const file = bucket.file(filename);
    await file.save(req.file.buffer, {
      metadata: { contentType: req.file.mimetype },
    });

    // Perform OCR on the image
    const [result] = await visionClient.textDetection({
      image: { content: req.file.buffer },
    });
    const detectedText = result.textAnnotations[0]?.description || '';

    // Use Gemini to evaluate answers
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const evaluationPrompt = `
Je bent een Nederlandse juf die de antwoorden van een leerling nakijkt.

OEFENINGEN:
${JSON.stringify(exerciseData.exercises, null, 2)}

ANTWOORDEN VAN DE LEERLING (via OCR):
"${detectedText}"

Evalueer de antwoorden en geef voor elke vraag:
1. Of het antwoord juist of fout is
2. Een score (0-10)
3. Vriendelijke feedback voor de leerling
4. Tips voor verbetering indien nodig

Antwoord in dit JSON-formaat:
{
  "overallScore": 85,
  "multipleChoiceResults": [
    {
      "questionIndex": 0,
      "isCorrect": true,
      "score": 10,
      "feedback": "Goed gedaan!"
    }
  ],
  "openQuestionResults": [
    {
      "questionIndex": 0,
      "score": 8,
      "feedback": "Bijna goed! Je hebt de hoofdpunten genoemd.",
      "tips": "Probeer ook ... te vermelden."
    }
  ],
  "generalFeedback": "Je hebt goed gewerkt! Blijf oefenen met..."
}`;

    const evaluationResult = await model.generateContent(evaluationPrompt);
    const evaluationResponse = await evaluationResult.response;
    let evaluationText = evaluationResponse.text();

    // Clean and parse evaluation
    evaluationText = evaluationText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let evaluation;
    try {
      evaluation = JSON.parse(evaluationText);
    } catch (parseError) {
      console.error('Evaluation parse error:', parseError);
      // Fallback evaluation
      evaluation = {
        overallScore: 50,
        generalFeedback: "Er was een probleem bij het nakijken. Probeer opnieuw.",
        multipleChoiceResults: [],
        openQuestionResults: []
      };
    }

    // Save submission to Firestore
    const submissionData = {
      exerciseId,
      studentName,
      imageUrl: filename,
      detectedText,
      evaluation,
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const submissionRef = await db.collection('submissions').add(submissionData);

    res.json({
      success: true,
      submissionId: submissionRef.id,
      evaluation,
      detectedText: detectedText.substring(0, 200) + '...', // Truncate for response
      submittedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error processing exercise submission:', error);
    res.status(500).json({ 
      error: 'Failed to process exercise submission',
      details: error.message 
    });
  }
});

// Get exercise by ID
router.get('/:exerciseId', async (req, res) => {
  try {
    const { exerciseId } = req.params;
    
    const doc = await db.collection('exercises').doc(exerciseId).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'Exercise not found' });
    }

    const exerciseData = doc.data();
    
    res.json({
      exerciseId,
      ...exerciseData,
      createdAt: exerciseData.createdAt?.toDate?.()?.toISOString() || exerciseData.createdAt,
    });

  } catch (error) {
    console.error('Error getting exercise:', error);
    res.status(500).json({ error: 'Failed to get exercise' });
  }
});

// Get submissions for an exercise
router.get('/:exerciseId/submissions', async (req, res) => {
  try {
    const { exerciseId } = req.params;
    
    const snapshot = await db.collection('submissions')
      .where('exerciseId', '==', exerciseId)
      .orderBy('submittedAt', 'desc')
      .get();
    
    const submissions = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      submissions.push({
        id: doc.id,
        studentName: data.studentName,
        overallScore: data.evaluation?.overallScore || 0,
        submittedAt: data.submittedAt?.toDate?.()?.toISOString() || data.submittedAt,
      });
    });

    res.json({ submissions });

  } catch (error) {
    console.error('Error getting submissions:', error);
    res.status(500).json({ error: 'Failed to get submissions' });
  }
});

module.exports = router;