const express = require('express');
const textToSpeech = require('@google-cloud/text-to-speech');
const router = express.Router();

// Initialize Google Text-to-Speech client
const ttsClient = new textToSpeech.TextToSpeechClient();

// Generate speech from text
router.post('/generateSpeech', async (req, res) => {
  try {
    const { text, voice = 'nl-NL-Wavenet-A', speakingRate = 0.9 } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Construct the request
    const request = {
      input: { text: text },
      voice: { 
        languageCode: 'nl-NL', 
        name: voice,
        ssmlGender: 'FEMALE'
      },
      audioConfig: { 
        audioEncoding: 'MP3',
        speakingRate: speakingRate,
        pitch: 0,
        volumeGainDb: 0,
      },
    };

    // Perform the text-to-speech request
    const [response] = await ttsClient.synthesizeSpeech(request);

    // Set appropriate headers
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': response.audioContent.length,
      'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    });

    // Send the audio content
    res.send(response.audioContent);

  } catch (error) {
    console.error('Error generating speech:', error);
    res.status(500).json({ error: 'Failed to generate speech' });
  }
});

// Stream speech (for real-time audio)
router.post('/streamSpeech', async (req, res) => {
  try {
    const { text, voice = 'nl-NL-Wavenet-A', speakingRate = 0.9 } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Set headers for streaming
    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    });

    // Split text into smaller chunks for streaming
    const sentences = text.match(/[^\.!?]+[\.!?]+/g) || [text];
    
    for (const sentence of sentences) {
      if (sentence.trim().length === 0) continue;

      const request = {
        input: { text: sentence.trim() },
        voice: { 
          languageCode: 'nl-NL', 
          name: voice,
          ssmlGender: 'FEMALE'
        },
        audioConfig: { 
          audioEncoding: 'MP3',
          speakingRate: speakingRate,
        },
      };

      const [response] = await ttsClient.synthesizeSpeech(request);
      res.write(response.audioContent);
    }

    res.end();

  } catch (error) {
    console.error('Error streaming speech:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream speech' });
    } else {
      res.end();
    }
  }
});

// Get available voices
router.get('/voices', async (req, res) => {
  try {
    const [response] = await ttsClient.listVoices({
      languageCode: 'nl-NL'
    });

    const voices = response.voices.map(voice => ({
      name: voice.name,
      ssmlGender: voice.ssmlGender,
      naturalSampleRateHertz: voice.naturalSampleRateHertz,
    }));

    res.json({ voices });

  } catch (error) {
    console.error('Error getting voices:', error);
    res.status(500).json({ error: 'Failed to get available voices' });
  }
});

module.exports = router;