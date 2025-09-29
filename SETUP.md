# Virtual Juf App Setup Guide

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Firebase Account** 
3. **Google Cloud Platform Account** with the following APIs enabled:
   - Text-to-Speech API
   - Vision API (for OCR)
   - Generative AI API (Gemini)

## Quick Setup

### 1. Environment Configuration

#### Server Environment (server/.env)
Copy `server/.env.example` to `server/.env` and fill in your values:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_STORAGE_BUCKET=your-storage-bucket.appspot.com

# Google Cloud APIs
GOOGLE_CLOUD_PROJECT_ID=your-gcp-project-id
GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account-key.json
GOOGLE_TTS_API_KEY=your-tts-api-key
GOOGLE_VISION_API_KEY=your-vision-api-key
GOOGLE_GEMINI_API_KEY=your-gemini-api-key
```

#### Client Environment (client/.env)
Copy `client/.env.example` to `client/.env` and fill in your Firebase config:

```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef
```

### 2. Firebase Setup

1. Create a new Firebase project at https://console.firebase.google.com
2. Enable Authentication (Anonymous sign-in)
3. Enable Firestore Database
4. Enable Storage
5. Generate a service account key and download the JSON file
6. Place the service account key in the `server/` directory

### 3. Google Cloud Setup

1. Go to Google Cloud Console
2. Enable the following APIs:
   - Cloud Text-to-Speech API
   - Cloud Vision API  
   - Generative Language API (Gemini)
3. Create API keys or use service account authentication
4. Update your environment variables

### 4. Install Dependencies

```bash
# Install all dependencies
npm run install-all
```

### 5. Run the Application

```bash
# Start both frontend and backend
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
cd client
npm start
```

## Application Features

### For Students:
- Upload PDF lessons
- Listen to lessons with Dutch text-to-speech
- Generate AI-powered exercises
- Upload handwritten answers for automatic grading
- Receive immediate feedback

### For Teachers/Parents:
- Monitor student progress
- View exercise results
- Manage lesson content

## Usage Flow

1. **Upload Lesson**: Start by uploading a PDF lesson file
2. **Listen**: The virtual teacher reads the lesson aloud in Dutch
3. **Practice**: AI generates grade-appropriate exercises
4. **Submit**: Upload photos of handwritten answers
5. **Learn**: Receive automated feedback and corrections

## Troubleshooting

### Common Issues:

**Audio not playing:**
- Check Google Text-to-Speech API is enabled
- Verify API keys are correct
- Ensure browser allows audio playback

**PDF upload fails:**
- Check file size (max 10MB)
- Ensure PDF contains extractable text
- Verify Firebase Storage is configured

**Exercise generation fails:**
- Check Gemini API key is valid
- Ensure lesson text is not empty
- Try with shorter text content

**OCR not working:**
- Verify Google Vision API is enabled
- Check image quality and text clarity
- Ensure handwriting is legible

## Development

### Project Structure
```
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   └── config/
├── server/          # Express backend
│   ├── routes/
│   ├── config/
│   └── middleware/
└── package.json     # Root dependencies
```

### Adding New Features

1. **New API Endpoints**: Add to `server/routes/`
2. **New Components**: Add to `client/src/components/`
3. **New Pages**: Add routes in `client/src/App.js`

## Support

For issues or questions:
1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure all Google Cloud APIs are enabled
4. Check Firebase console for any configuration issues

## Security Notes

- Never commit API keys to version control
- Use environment variables for all sensitive data
- Implement proper authentication for production use
- Set up Firebase security rules appropriately