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
  Paper,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Divider,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowBack, 
  Assignment, 
  ExpandMore, 
  Upload,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';

import ExerciseUploader from './ExerciseUploader';
import api from '../config/api';

const ExercisesPage = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  
  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingExercises, setGeneratingExercises] = useState(false);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [showUploader, setShowUploader] = useState(false);

  useEffect(() => {
    fetchLessonAndExercises();
  }, [lessonId]);

  const fetchLessonAndExercises = async () => {
    try {
      setLoading(true);
      
      // Fetch lesson data first
      const lessonResponse = await api.get(`/lessons/getLessonText/${lessonId}`);
      setLesson(lessonResponse.data);

      // Try to fetch existing exercises
      // Note: You might want to add an endpoint to get exercises by lesson ID
      // For now, we'll generate new ones
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Kon lesgegevens niet laden');
    } finally {
      setLoading(false);
    }
  };

  const generateExercises = async () => {
    try {
      setGeneratingExercises(true);
      setError(null);

      const response = await api.post('/exercises/generateExercises', {
        lessonText: lesson.paragraphs.join('\n\n'),
        gradeLevel: lesson.gradeLevel,
        lessonId: lessonId,
      });

      setExercises(response.data.exercises);
      
    } catch (error) {
      console.error('Error generating exercises:', error);
      setError('Kon oefeningen niet genereren');
    } finally {
      setGeneratingExercises(false);
    }
  };

  const handleAnswerChange = (questionType, index, value) => {
    setAnswers(prev => ({
      ...prev,
      [`${questionType}_${index}`]: value,
    }));
  };

  const handleUploadSuccess = (submissionData) => {
    // Navigate to results or show feedback
    alert(`Oefeningen ingediend! Score: ${submissionData.evaluation.overallScore}/100`);
    setShowUploader(false);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Gegevens laden...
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
          onClick={() => navigate(`/lesson/${lessonId}`)}
          sx={{ mt: 2 }}
        >
          Terug naar les
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/lesson/${lessonId}`)}
          sx={{ mb: 2 }}
        >
          Terug naar les
        </Button>
        
        <Typography variant="h4" gutterBottom>
          Oefeningen: {lesson?.title}
        </Typography>
        
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Leerjaar {lesson?.gradeLevel}
        </Typography>
      </Box>

      {!exercises ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Assignment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Oefeningen genereren
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Er zijn nog geen oefeningen voor deze les. 
              Klik op de knop om automatisch oefeningen te maken.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={generateExercises}
              disabled={generatingExercises}
              startIcon={generatingExercises ? <CircularProgress size={20} /> : <Assignment />}
            >
              {generatingExercises ? 'Oefeningen maken...' : 'Maak Oefeningen'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box>
          {/* Multiple Choice Questions */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <CheckCircle sx={{ mr: 1, color: 'success.main' }} />
                Meerkeuzevragen
              </Typography>
              
              {exercises.multipleChoice?.map((question, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    {index + 1}. {question.question}
                  </Typography>
                  
                  <FormControl component="fieldset">
                    <RadioGroup
                      value={answers[`mc_${index}`] || ''}
                      onChange={(e) => handleAnswerChange('mc', index, e.target.value)}
                    >
                      {question.options?.map((option, optionIndex) => (
                        <FormControlLabel
                          key={optionIndex}
                          value={option.charAt(0)} // A, B, C, D
                          control={<Radio />}
                          label={option}
                        />
                      ))}
                    </RadioGroup>
                  </FormControl>
                  
                  {index < exercises.multipleChoice.length - 1 && <Divider sx={{ mt: 2 }} />}
                </Box>
              ))}
            </CardContent>
          </Card>

          {/* Open Questions */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <Assignment sx={{ mr: 1, color: 'primary.main' }} />
                Open vragen
              </Typography>
              
              {exercises.openQuestions?.map((question, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    {index + 1}. {question.question}
                  </Typography>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Typ hier je antwoord..."
                    value={answers[`open_${index}`] || ''}
                    onChange={(e) => handleAnswerChange('open', index, e.target.value)}
                    variant="outlined"
                  />
                  
                  {index < exercises.openQuestions.length - 1 && <Divider sx={{ mt: 2 }} />}
                </Box>
              ))}
            </CardContent>
          </Card>

          {/* Upload Section */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <Upload sx={{ mr: 1, color: 'warning.main' }} />
                Antwoorden opsturen
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Heb je de oefeningen op papier gemaakt? Upload een foto of scan van je antwoorden.
                De virtuele juf zal ze automatisch nakijken!
              </Typography>

              {!showUploader ? (
                <Button
                  variant="contained"
                  startIcon={<Upload />}
                  onClick={() => setShowUploader(true)}
                >
                  Upload Antwoorden
                </Button>
              ) : (
                <ExerciseUploader
                  exerciseId="temp-id" // You'll need to save the exercise first
                  onUploadSuccess={handleUploadSuccess}
                />
              )}
            </CardContent>
          </Card>
        </Box>
      )}
    </Container>
  );
};

export default ExercisesPage;