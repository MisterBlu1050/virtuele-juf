# 🚀 Guide pour pousser vers GitHub

## Option 1: Utiliser GitHub CLI (Recommandé)

Si vous avez GitHub CLI installé :

```bash
# Créer un nouveau repository et le pousser
gh repo create virtuele-juf --public --description "🎓 Application web intelligente pour l'apprentissage du néerlandais - Virtual Dutch Teacher for Brussels elementary schools"

# Pousser le code
git remote add origin https://github.com/VOTRE-USERNAME/virtuele-juf.git
git branch -M main
git push -u origin main
```

## Option 2: Via l'interface GitHub (Manuel)

### Étape 1: Créer le repository sur GitHub
1. Aller sur https://github.com
2. Cliquer sur "New repository" (bouton vert)
3. Nom du repository : `virtuele-juf`
4. Description : `🎓 Application web intelligente pour l'apprentissage du néerlandais - Virtual Dutch Teacher for Brussels elementary schools`
5. Choisir "Public" 
6. **NE PAS** cocher "Add a README file" (on en a déjà un)
7. **NE PAS** cocher "Add .gitignore" (on en a déjà un)
8. Choisir "MIT License" si proposé
9. Cliquer "Create repository"

### Étape 2: Connecter le repository local
```bash
# Remplacer VOTRE-USERNAME par votre nom d'utilisateur GitHub
git remote add origin https://github.com/VOTRE-USERNAME/virtuele-juf.git
git branch -M main
git push -u origin main
```

## Option 3: Via GitHub Desktop

1. Ouvrir GitHub Desktop
2. File > Add Local Repository
3. Choisir le dossier du projet
4. Publish repository to GitHub
5. Nom : `virtuele-juf`
6. Description : comme ci-dessus
7. Public
8. Publish

## Après la publication

### 1. Vérifier le repository
- Aller sur votre repository GitHub
- Vérifier que tous les fichiers sont présents
- Vérifier que le README s'affiche correctement

### 2. Activer GitHub Pages (optionnel)
Pour héberger la documentation :
1. Settings > Pages
2. Source : Deploy from a branch
3. Branch : main / (root)
4. Save

### 3. Configurer les issues templates
1. Settings > Features > Issues > Set up templates
2. Ajouter "Bug report" et "Feature request"

### 4. Ajouter des topics
1. Aller sur la page principale du repository
2. Cliquer sur l'icône ⚙️ à côté de "About"
3. Ajouter ces topics :
   - `education`
   - `dutch-language`
   - `ai`
   - `react`
   - `nodejs`
   - `firebase`
   - `text-to-speech`
   - `ocr`
   - `elementary-school`
   - `brussels`

## Commandes utiles pour la suite

```bash
# Vérifier le statut
git status

# Ajouter des modifications
git add .
git commit -m "Description des changements"
git push

# Créer une nouvelle branche pour une fonctionnalité
git checkout -b feature/nom-fonctionnalite

# Fusionner une branche
git checkout main
git merge feature/nom-fonctionnalite
git push
```

## URL de votre repository

Votre repository sera accessible à :
`https://github.com/VOTRE-USERNAME/virtuele-juf`

Remplacez `VOTRE-USERNAME` par votre nom d'utilisateur GitHub.

## Prochaines étapes recommandées

1. **Configurer les APIs** selon `SETUP.md`
2. **Tester l'application** localement
3. **Déployer** sur Vercel/Netlify pour le frontend
4. **Déployer** sur Google Cloud Run pour le backend
5. **Créer une démo** en ligne

Bon développement ! 🚀