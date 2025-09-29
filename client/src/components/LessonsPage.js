import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Add, PlayArrow, Assignment, Delete } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PdfUploader from './PdfUploader';
import api from '../config/api';

const LessonsPage = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gradeFilter, setGradeFilter] = useState('');
  const [showUploader, setShowUploader] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const gradeFromUrl = searchParams.get('grade');

  useEffect(() => {
    if (gradeFromUrl) {
      setGradeFilter(gradeFromUrl);
      setShowUploader(true);
    }
    fetchLessons();
  }, [gradeFromUrl]);

  const fetchLessons = async () => {
    try {
      setLoading(true);
      const endpoint = gradeFilter 
        ? `/lessons/list/${gradeFilter}` 
        : '/lessons/list';
      
      const response = await api.get(endpoint);
      setLessons(response.data.lessons);
    } catch (error) {
      console.error('Error fetching lessons:', error);
      setError('Kon lessen niet laden');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (lessonData) => {
    setLessons(prev => [lessonData, ...prev]);
    setShowUploader(false);
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Weet je zeker dat je deze les wilt verwijderen?')) {
      return;
    }

    try {
      await api.delete(`/lessons/${lessonId}`);
      setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
    } catch (error) {
      console.error('Error deleting lesson:', error);
      alert('Kon les niet verwijderen');
    }
  };

  const getGradeLabel = (grade) => {
    const labels = {
      1: '1e leerjaar',
      2: '2e leerjaar', 
      3: '3e leerjaar'
    };
    return labels[grade] || `Leerjaar ${grade}`;
  };

  const getGradeColor = (grade) => {
    const colors = {
      1: 'success',
      2: 'warning',
      3: 'error'
    };
    return colors[grade] || 'default';
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Lessen laden...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Nederlandse Lessen
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Filter op leerjaar</InputLabel>
            <Select
              value={gradeFilter}
              label="Filter op leerjaar"
              onChange={(e) => {
                setGradeFilter(e.target.value);
                fetchLessons();
              }}
            >
              <MenuItem value="">Alle leerjaren</MenuItem>
              <MenuItem value="1">1e leerjaar</MenuItem>
              <MenuItem value="2">2e leerjaar</MenuItem>
              <MenuItem value="3">3e leerjaar</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowUploader(!showUploader)}
          >
            Nieuwe Les
          </Button>
        </Box>

        {showUploader && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Upload een nieuwe les
            </Typography>
            <PdfUploader
              onUploadSuccess={handleUploadSuccess}
              gradeLevel={parseInt(gradeFilter) || 1}
            />
          </Box>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {lessons.length === 0 && !loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Geen lessen gevonden
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Upload je eerste les om te beginnen!
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowUploader(true)}
          >
            Upload Les
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {lessons.map((lesson) => (
            <Grid item xs={12} sm={6} md={4} key={lesson.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" noWrap sx={{ flexGrow: 1, mr: 1 }}>
                      {lesson.title}
                    </Typography>
                    <Chip
                      label={getGradeLabel(lesson.gradeLevel)}
                      color={getGradeColor(lesson.gradeLevel)}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    📚 {lesson.wordCount} woorden
                  </Typography>
                  
                  <Typography variant="caption" color="text.secondary">
                    Geüpload: {new Date(lesson.uploadedAt).toLocaleDateString('nl-NL')}
                  </Typography>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    size="small"
                    startIcon={<PlayArrow />}
                    onClick={() => navigate(`/lesson/${lesson.id}`)}
                  >
                    Afspelen
                  </Button>
                  <Button
                    size="small"
                    startIcon={<Assignment />}
                    onClick={() => navigate(`/lesson/${lesson.id}/exercises`)}
                  >
                    Oefeningen
                  </Button>
                  <Button
                    size="small"
                    startIcon={<Delete />}
                    color="error"
                    onClick={() => handleDeleteLesson(lesson.id)}
                  >
                    Verwijder
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default LessonsPage;