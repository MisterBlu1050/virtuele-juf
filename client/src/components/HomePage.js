import React, { useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { School, Upload, PlayArrow, Assignment } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const HomePage = () => {
  const { user, userProfile, signInAsGuest } = useAuth();
  const [selectedGrade, setSelectedGrade] = useState(userProfile?.gradeLevel || 1);

  const handleGetStarted = async () => {
    if (!user) {
      await signInAsGuest();
    }
  };

  const gradeOptions = [
    { value: 1, label: '1e leerjaar (6-7 jaar)', description: 'Basis lezen en schrijven' },
    { value: 2, label: '2e leerjaar (7-8 jaar)', description: 'Verhalen en eenvoudige teksten' },
    { value: 3, label: '3e leerjaar (8-9 jaar)', description: 'Complexere teksten en spelling' },
  ];

  const features = [
    {
      icon: <Upload sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Les Uploaden',
      description: 'Upload PDF lessen die de virtuele juf zal voorlezen',
    },
    {
      icon: <PlayArrow sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Luisteren',
      description: 'Luister naar de les met Nederlandse spraak',
    },
    {
      icon: <Assignment sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Oefeningen',
      description: 'Maak oefeningen en krijg automatische feedback',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box textAlign="center" mb={6}>
        <School sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
        <Typography variant="h2" component="h1" gutterBottom color="primary">
          Virtuele Juf
        </Typography>
        <Typography variant="h5" color="text.secondary" mb={4}>
          Nederlandse lessen voor de legereschool
        </Typography>
        
        {!user && (
          <Box mb={4}>
            <Typography variant="body1" mb={2}>
              Welkom bij de virtuele Nederlandse juf! Begin nu met leren.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={handleGetStarted}
              sx={{ px: 4, py: 1.5 }}
            >
              Start met Leren
            </Button>
          </Box>
        )}

        {user && (
          <Box mb={4}>
            <Typography variant="h6" mb={2}>
              Kies je leerjaar:
            </Typography>
            <FormControl sx={{ minWidth: 300 }}>
              <InputLabel>Leerjaar</InputLabel>
              <Select
                value={selectedGrade}
                label="Leerjaar"
                onChange={(e) => setSelectedGrade(e.target.value)}
              >
                {gradeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.secondary" mt={1}>
              {gradeOptions.find(g => g.value === selectedGrade)?.description}
            </Typography>
          </Box>
        )}
      </Box>

      <Grid container spacing={4} mb={6}>
        {features.map((feature, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 3 }}>
              <CardContent>
                <Box mb={2}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {user && (
        <Box textAlign="center">
          <Typography variant="h6" mb={2}>
            Begin je les!
          </Typography>
          <Button
            variant="contained"
            size="large"
            href={`/lessons?grade=${selectedGrade}`}
            sx={{ px: 4, py: 1.5, mr: 2 }}
          >
            Les Uploaden
          </Button>
          <Button
            variant="outlined"
            size="large"
            href="/lessons"
            sx={{ px: 4, py: 1.5 }}
          >
            Bestaande Lessen
          </Button>
        </Box>
      )}

      <Box mt={8} textAlign="center">
        <Typography variant="body2" color="text.secondary">
          Deze app helpt leerlingen van 6-9 jaar met Nederlandse lessen in Brussel.
          <br />
          Upload een les, luister naar de uitleg, en oefen met automatische correctie.
        </Typography>
      </Box>
    </Container>
  );
};

export default HomePage;