import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  IconButton,
  Slider,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Stop,
  VolumeUp,
  VolumeDown,
  Refresh,
} from '@mui/icons-material';
import api from '../config/api';

const LessonPlayer = ({ lessonId, lessonData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentParagraph, setCurrentParagraph] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  
  const audioRef = useRef(null);

  const paragraphs = lessonData?.paragraphs || [];

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const generateAudio = async (text) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/audio/generateSpeech', {
        text,
        voice: 'nl-NL-Wavenet-A',
        speakingRate: 0.9,
      }, {
        responseType: 'blob',
      });

      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(audioBlob);
      
      return url;
    } catch (error) {
      console.error('Error generating audio:', error);
      throw new Error('Kon audio niet genereren');
    } finally {
      setLoading(false);
    }
  };

  const playParagraph = async (index) => {
    try {
      const text = paragraphs[index];
      if (!text) return;

      setCurrentParagraph(index);
      
      // Stop current audio if playing
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audioUrl = await generateAudio(text);
      setAudioUrl(audioUrl);

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.volume = volume;

      audio.onended = () => {
        setIsPlaying(false);
        // Auto-play next paragraph
        if (index < paragraphs.length - 1) {
          setTimeout(() => playParagraph(index + 1), 1000);
        }
      };

      audio.onerror = () => {
        setError('Fout bij het afspelen van audio');
        setIsPlaying(false);
      };

      await audio.play();
      setIsPlaying(true);

    } catch (error) {
      console.error('Error playing paragraph:', error);
      setError(error.message || 'Kon audio niet afspelen');
      setIsPlaying(false);
    }
  };

  const handlePlay = () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        playParagraph(currentParagraph);
      }
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentParagraph(0);
  };

  const handleVolumeChange = (event, newValue) => {
    setVolume(newValue / 100);
    if (audioRef.current) {
      audioRef.current.volume = newValue / 100;
    }
  };

  const handleRestart = () => {
    handleStop();
    setTimeout(() => playParagraph(0), 500);
  };

  if (!lessonData || paragraphs.length === 0) {
    return (
      <Alert severity="info">
        Geen lestekst beschikbaar
      </Alert>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        🎧 Luister naar de les
      </Typography>

      {/* Audio Controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1 }}>
        <IconButton
          onClick={handlePlay}
          disabled={loading}
          size="large"
          color="primary"
        >
          {loading ? (
            <Refresh className="animate-spin" />
          ) : isPlaying ? (
            <Pause />
          ) : (
            <PlayArrow />
          )}
        </IconButton>

        <IconButton onClick={handleStop} disabled={loading}>
          <Stop />
        </IconButton>

        <IconButton onClick={handleRestart} disabled={loading}>
          <Refresh />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', ml: 2, minWidth: 150 }}>
          <VolumeDown />
          <Slider
            value={volume * 100}
            onChange={handleVolumeChange}
            sx={{ mx: 1 }}
            size="small"
          />
          <VolumeUp />
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
          Paragraaf {currentParagraph + 1} van {paragraphs.length}
        </Typography>
      </Box>

      {loading && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Audio wordt gegenereerd...
          </Typography>
          <LinearProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Lesson Text */}
      <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
        {paragraphs.map((paragraph, index) => (
          <Paper
            key={index}
            sx={{
              p: 2,
              mb: 2,
              backgroundColor: currentParagraph === index 
                ? 'primary.50' 
                : 'background.paper',
              border: currentParagraph === index 
                ? '2px solid' 
                : '1px solid',
              borderColor: currentParagraph === index 
                ? 'primary.main' 
                : 'divider',
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
            onClick={() => !loading && playParagraph(index)}
          >
            <Typography
              variant="body1"
              sx={{
                fontWeight: currentParagraph === index ? 'bold' : 'normal',
                lineHeight: 1.6,
              }}
            >
              {paragraph}
            </Typography>
            
            {currentParagraph === index && isPlaying && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="primary.main">
                  🔊 Wordt nu voorgelezen...
                </Typography>
              </Box>
            )}
          </Paper>
        ))}
      </Box>

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Klik op een paragraaf om deze af te spelen
        </Typography>
      </Box>
    </Paper>
  );
};

export default LessonPlayer;