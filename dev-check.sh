#!/bin/bash

echo "🎓 Virtual Juf App - Development Setup"
echo "====================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing root dependencies..."
    npm install
fi

if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing server dependencies..."
    cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing client dependencies..."
    cd client && npm install && cd ..
fi

echo ""
echo "🔧 Setup Status:"

# Check environment files
if [ -f "server/.env" ]; then
    echo "✅ Server environment file exists"
else
    echo "⚠️  Server .env file missing - copy from server/.env.example"
fi

if [ -f "client/.env" ]; then
    echo "✅ Client environment file exists"  
else
    echo "⚠️  Client .env file missing - copy from client/.env.example"
fi

echo ""
echo "🚀 Ready to start!"
echo "   npm run dev    - Start both frontend and backend"
echo "   npm run server - Start only backend"
echo "   npm run client - Start only frontend"
echo ""
echo "📚 See SETUP.md for detailed configuration instructions"