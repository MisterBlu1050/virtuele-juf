# Juf App - Virtual Dutch Teacher

A web application for elementary school Dutch language learning with AI-powered features.

## Features

- PDF lesson upload and text extraction
- Real-time text-to-speech using Google Live Audio API
- AI-generated exercises using Google Gemini
- Automatic exercise correction with OCR
- Grade-level specific content (1st, 2nd, 3rd grade)
- Firebase authentication and storage

## Setup

1. Install dependencies:
```bash
npm run install-all
```

2. Set up environment variables (see `.env.example`)

3. Configure Firebase project

4. Run development server:
```bash
npm run dev
```

## Environment Variables

Create `.env` files in both `server` and `client` directories with the required API keys and configuration.

## Project Structure

```
├── client/          # React frontend
├── server/          # Express backend  
├── prompt_juf.md    # Original requirements
└── package.json     # Root package.json
```