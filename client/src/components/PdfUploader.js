import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  LinearProgress,
  Alert,
  CircularProgress,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import api from '../config/api';

const PdfUploader = ({ onUploadSuccess, gradeLevel = 1 }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('gradeLevel', gradeLevel.toString());
      formData.append('title', file.name.replace('.pdf', ''));

      const response = await api.post('/lessons/uploadLessonPdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(`Les "${response.data.title}" succesvol geüpload!`);
      
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

    } catch (error) {
      console.error('Upload error:', error);
      setError(
        error.response?.data?.error || 
        'Er ging iets mis bij het uploaden van de les.'
      );
    } finally {
      setUploading(false);
    }
  }, [gradeLevel, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: false,
    disabled: uploading,
  });

  return (
    <Box>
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
          {uploading ? 'Bezig met uploaden...' : 'Upload een PDF les'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" mb={2}>
          {isDragActive
            ? 'Laat de PDF hier vallen...'
            : 'Sleep een PDF hierheen of klik om een bestand te selecteren'
          }
        </Typography>
        
        <Typography variant="caption" color="text.secondary">
          Ondersteunde formaten: PDF (max 10MB)
          <br />
          Leerjaar: {gradeLevel}
        </Typography>

        {uploading && (
          <Box mt={2}>
            <CircularProgress size={24} />
            <LinearProgress sx={{ mt: 1 }} />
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

export default PdfUploader;