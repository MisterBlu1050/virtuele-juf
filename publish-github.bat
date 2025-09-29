@echo off
echo 🚀 Publication sur GitHub - Virtuele Juf
echo ========================================

echo.
echo Vérification de l'état du repository...
git status

echo.
echo Options disponibles:
echo 1. Connecter à un repository GitHub existant
echo 2. Afficher les instructions complètes
echo 3. Vérifier la configuration Git
echo 4. Quitter

echo.
set /p choice=Choisissez une option (1-4): 

if "%choice%"=="1" goto connect
if "%choice%"=="2" goto instructions
if "%choice%"=="3" goto config
if "%choice%"=="4" goto end

:connect
echo.
set /p username=Entrez votre nom d'utilisateur GitHub: 
set /p reponame=Entrez le nom du repository (par défaut: virtuele-juf): 

if "%reponame%"=="" set reponame=virtuele-juf

echo.
echo Configuration de la remote...
git remote add origin https://github.com/%username%/%reponame%.git
git branch -M main
echo.
echo Publication sur GitHub...
git push -u origin main

if %errorlevel% equ 0 (
    echo ✅ Succès! Votre projet est maintenant sur GitHub:
    echo 🔗 https://github.com/%username%/%reponame%
) else (
    echo ❌ Erreur lors de la publication.
    echo Vérifiez que:
    echo - Le repository existe sur GitHub
    echo - Votre nom d'utilisateur est correct
    echo - Vous êtes connecté à Git
)
goto end

:instructions
echo.
echo 📖 Instructions complètes dans GITHUB_SETUP.md
echo.
echo Résumé rapide:
echo 1. Créez un nouveau repository sur GitHub.com
echo 2. Nom: virtuele-juf
echo 3. Description: Application web intelligente pour l'apprentissage du néerlandais
echo 4. Public, sans README ni .gitignore
echo 5. Puis utilisez l'option 1 de ce script
echo.
pause
goto end

:config
echo.
echo Configuration Git actuelle:
git config user.name
git config user.email
echo.
echo Repository remote:
git remote -v
echo.
pause
goto end

:end
echo.
echo 👋 À bientôt!
pause