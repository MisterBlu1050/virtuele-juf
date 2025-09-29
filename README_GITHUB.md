# 🎓 Virtuele Juf - Virtual Dutch Teacher

> **Une application web intelligente pour l'apprentissage du néerlandais dans les écoles primaires de Bruxelles**

[![Node.js](https://img.shields.io/badge/Node.js-v16+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-9+-orange.svg)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌟 Aperçu

**Virtuele Juf** est une application éducative révolutionnaire qui combine l'intelligence artificielle et les technologies modernes pour créer une expérience d'apprentissage du néerlandais interactive et personnalisée pour les enfants de 6 à 9 ans.

### ✨ Fonctionnalités principales

- 📚 **Upload de leçons PDF** - Les enseignants peuvent facilement télécharger du matériel pédagogique
- 🔊 **Synthèse vocale en néerlandais** - Audio de haute qualité avec prononciation native
- 🤖 **Génération d'exercices par IA** - Exercices adapés à l'âge et au niveau
- ✍️ **Correction automatique** - OCR et IA pour corriger les devoirs manuscrits
- 📊 **Suivi des progrès** - Tableau de bord pour monitorer l'évolution
- 📱 **Design responsive** - Fonctionne sur tablettes, ordinateurs et téléphones

## 🎯 Pour qui ?

- **Élèves** : 1ère, 2ème et 3ème année primaire (6-9 ans)
- **Enseignants** : Écoles néerlandophones de Bruxelles
- **Parents** : Soutien scolaire à domicile

## 🚀 Démarrage rapide

### Prérequis

- Node.js (v16 ou supérieur)
- Compte Firebase
- Compte Google Cloud Platform avec APIs activées

### Installation

```bash
# Cloner le projet
git clone https://github.com/votre-username/virtuele-juf.git
cd virtuele-juf

# Installer toutes les dépendances
npm run install-all

# Configurer les variables d'environnement
cp server/.env.example server/.env
cp client/.env.example client/.env
# Éditer les fichiers .env avec vos clés API

# Lancer l'application
npm run dev
```

### 📖 Documentation complète

- [📋 Guide de configuration détaillé](SETUP.md)
- [🏗️ Architecture du projet](PROJECT_STATUS.md)

## 🛠️ Technologies utilisées

### Backend
- **Node.js** & **Express.js** - Serveur web rapide et sécurisé
- **Firebase** - Base de données et stockage cloud
- **Google Cloud APIs** :
  - Text-to-Speech - Synthèse vocale en néerlandais
  - Vision API - Reconnaissance de caractères (OCR)
  - Gemini AI - Génération d'exercices intelligents

### Frontend
- **React 18** - Interface utilisateur moderne
- **Material-UI** - Design system Google
- **React Router** - Navigation fluide
- **Firebase SDK** - Authentification et temps réel

## 🎓 Flux pédagogique

1. **📝 Sélection du niveau** - L'élève choisit son année (1ère, 2ème, 3ème)
2. **📄 Upload de leçon** - L'enseignant télécharge un PDF
3. **👂 Écoute active** - L'élève écoute la leçon lue en néerlandais
4. **🧩 Exercices personnalisés** - L'IA génère des questions adaptées
5. **✏️ Travail manuscrit** - L'élève complète sur papier
6. **📸 Soumission photo** - Upload d'une photo des réponses
7. **🎯 Feedback instantané** - Correction et conseils automatiques

## 🌍 Impact éducatif

- **Personnalisé** : Adapté à chaque niveau et rythme d'apprentissage
- **Accessible** : Disponible 24/7, sur tous les appareils
- **Engageant** : Combine audio, visuel et interactivité
- **Efficace** : Feedback immédiat pour un apprentissage optimal
- **Inclusif** : Supporte différents styles d'apprentissage

## 🤝 Contribution

Les contributions sont les bienvenues ! 

### Pour contribuer :

1. Fork le projet
2. Créez votre branche (`git checkout -b feature/AmazingFeature`)
3. Commitez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Équipe

Créé avec ❤️ pour l'éducation néerlandophone à Bruxelles.

## 📞 Support

- 💬 Issues GitHub : [Créer un ticket](https://github.com/votre-username/virtuele-juf/issues)
- 📚 Documentation : [Wiki du projet](https://github.com/votre-username/virtuele-juf/wiki)

---

<div align="center">

**🇳🇱 Gemaakt voor Nederlandse onderwijs in Brussel 🇧🇪**

*Samen maken we leren leuker en effectiever!*

</div>