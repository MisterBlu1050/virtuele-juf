const express = require('express');
const { initializeFirebase } = require('../config/firebase');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const router = express.Router();

// Initialize Firebase
const admin = initializeFirebase();
const db = admin.firestore();

// Get user profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const { uid, email, name } = req.user;
    
    // Get or create user document
    const userRef = db.collection('users').doc(uid);
    const doc = await userRef.get();
    
    if (!doc.exists) {
      // Create new user document
      const userData = {
        email,
        name: name || email.split('@')[0],
        role: 'student', // default role
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      
      await userRef.set(userData);
      
      res.json({
        uid,
        ...userData,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      });
    } else {
      // Update last login
      await userRef.update({
        lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      
      const userData = doc.data();
      res.json({
        uid,
        ...userData,
        createdAt: userData.createdAt?.toDate?.()?.toISOString() || userData.createdAt,
        lastLoginAt: new Date().toISOString(),
      });
    }
    
  } catch (error) {
    console.error('Error getting user profile:', error);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// Update user profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { name, gradeLevel, preferences } = req.body;
    
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    if (name) updateData.name = name;
    if (gradeLevel) updateData.gradeLevel = parseInt(gradeLevel);
    if (preferences) updateData.preferences = preferences;
    
    await db.collection('users').doc(uid).update(updateData);
    
    res.json({ 
      success: true, 
      message: 'Profile updated successfully',
      updatedAt: new Date().toISOString(),
    });
    
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// Get user statistics
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const { uid } = req.user;
    
    // Get submissions count
    const submissionsSnapshot = await db.collection('submissions')
      .where('userId', '==', uid)
      .get();
    
    const submissions = [];
    submissionsSnapshot.forEach(doc => {
      const data = doc.data();
      submissions.push({
        score: data.evaluation?.overallScore || 0,
        submittedAt: data.submittedAt,
      });
    });
    
    // Calculate statistics
    const totalSubmissions = submissions.length;
    const averageScore = totalSubmissions > 0 
      ? submissions.reduce((sum, s) => sum + s.score, 0) / totalSubmissions 
      : 0;
    
    const recentSubmissions = submissions
      .sort((a, b) => b.submittedAt - a.submittedAt)
      .slice(0, 5);
    
    res.json({
      totalSubmissions,
      averageScore: Math.round(averageScore * 10) / 10,
      recentSubmissions: recentSubmissions.map(s => ({
        score: s.score,
        submittedAt: s.submittedAt?.toDate?.()?.toISOString() || s.submittedAt,
      })),
    });
    
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({ error: 'Failed to get user statistics' });
  }
});

module.exports = router;