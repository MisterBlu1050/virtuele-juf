import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  TextField,
} from '@mui/material';
import { CloudUpload, Person } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import api from '../config/api';

const ExerciseUploader = ({ exerciseId, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [studentName, setStudentName] = useState('');

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!studentName.trim()) {
      setError('Vul je naam in voordat je uploadt');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('exerciseId', exerciseId);
      formData.append('studentName', studentName.trim());

      const response = await api.post('/exercises/uploadExercisesScan', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Antwoorden succesvol geüpload en nagekeken!');
      
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

    } catch (error) {
      console.error('Upload error:', error);
      setError(
        error.response?.data?.error || 
        'Er ging iets mis bij het uploaden van je antwoorden.'
      );
    } finally {
      setUploading(false);
    }
  }, [exerciseId, studentName, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp']
    },
    multiple: false,
    disabled: uploading,
  });

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Je naam"
          variant="outlined"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Vul hier je naam in..."
          InputProps={{
            startAdornment: <Person sx={{ mr: 1, color: 'action.active' }} />,
          }}
          disabled={uploading}
        />
      </Box>

      <Paper
        {...getRootProps()}
        sx={{
          p: 4,
          textAlign: 'center',
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: uploading ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        
        <CloudUpload 
          sx={{ 
            fontSize: 48, 
            color: 'primary.main', 
            mb: 2,
            opacity: uploading ? 0.5 : 1,
          }} 
        />
        
        <Typography variant="h6" gutterBottom>
          {uploading ? 'Bezig met uploaden en nakijken...' : 'Upload je antwoorden'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" mb={2}>
          {isDragActive
            ? 'Laat de afbeelding hier vallen...'
            : 'Sleep een foto hierheen of klik om een bestand te selecteren'
          }
        </Typography>
        
        <Typography variant="caption" color="text.secondary">
          Ondersteunde formaten: JPG, PNG, GIF (max 5MB)
          <br />
          💡 Tip: Zorg dat je handschrift goed leesbaar is voor de beste resultaten
        </Typography>

        {uploading && (
          <Box mt={2}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              De virtuele juf bekijkt je antwoorden...
            </Typography>
          </Box>
        )}
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}
    </Box>
  );
};

export default ExerciseUploader;