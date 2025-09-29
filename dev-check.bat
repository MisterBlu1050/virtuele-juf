@echo off
echo 🎓 Virtual Juf App - Development Setup
echo =====================================

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Node.js version:
node --version

:: Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ npm version:
npm --version

:: Check if dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

if not exist "server\node_modules" (
    echo 📦 Installing server dependencies...
    cd server
    npm install
    cd ..
)

if not exist "client\node_modules" (
    echo 📦 Installing client dependencies...
    cd client
    npm install
    cd ..
)

echo.
echo 🔧 Setup Status:

:: Check environment files
if exist "server\.env" (
    echo ✅ Server environment file exists
) else (
    echo ⚠️  Server .env file missing - copy from server\.env.example
)

if exist "client\.env" (
    echo ✅ Client environment file exists
) else (
    echo ⚠️  Client .env file missing - copy from client\.env.example
)

echo.
echo 🚀 Ready to start!
echo    npm run dev    - Start both frontend and backend
echo    npm run server - Start only backend  
echo    npm run client - Start only frontend
echo.
echo 📚 See SETUP.md for detailed configuration instructions
echo.
pause