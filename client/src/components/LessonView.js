import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowBack, Assignment } from '@mui/icons-material';

import LessonPlayer from './LessonPlayer';
import api from '../config/api';

const LessonView = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLesson();
  }, [lessonId]);

  const fetchLesson = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/lessons/getLessonText/${lessonId}`);
      setLesson(response.data);
    } catch (error) {
      console.error('Error fetching lesson:', error);
      setError('Kon les niet laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Les laden...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/lessons')}
          sx={{ mt: 2 }}
        >
          Terug naar lessen
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/lessons')}
          sx={{ mb: 2 }}
        >
          Terug naar lessen
        </Button>
        
        <Typography variant="h4" gutterBottom>
          {lesson?.title}
        </Typography>
        
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Leerjaar {lesson?.gradeLevel} • {lesson?.wordCount} woorden
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <LessonPlayer lessonId={lessonId} lessonData={lesson} />
        </CardContent>
      </Card>

      <Divider sx={{ my: 3 }} />

      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Klaar met luisteren?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Maak nu oefeningen bij deze les!
        </Typography>
        <Button
          variant="contained"
          size="large"
          startIcon={<Assignment />}
          onClick={() => navigate(`/lesson/${lessonId}/exercises`)}
        >
          Start Oefeningen
        </Button>
      </Box>
    </Container>
  );
};

export default LessonView;