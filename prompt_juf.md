# Prompt voor App Builder: Virtuele “Juf” voor Nederlands op de Lagereschool

**Doel:** Bouw een webapplicatie waarin een virtuele “juf” in realtime Nederlandse lessen geeft, oefeningen genereert en corrigeert, met gebruik van Google Live Audio-API.

---

## 1. Algemeen Overzicht  
Ontwikkel een webgebaseerde leeromgeving voor leerlingen van 1e, 2e en 3e leerjaar (7–9 jaar) in het Nederlandstalig onderwijs van Brussel. De app moet:

- PDF-lesmateriaal inladen  
- Leerstof voorlezen met Google Live Text-to-Speech in realtime  
- Oefeningen aanmaken op basis van de les  
- Ingezonden oefeningen automatisch nakijken en feedback geven

---

## 2. Architectuur & Technologieën

1. **Frontend:**  
   - Framework: React of Vue.js  
   - Componenten:  
     - PDF-uploader  
     - Audio-player (realtime TTS)  
     - Oefenmodule met formulier voor handgeschreven upload  
     - Feedbackpaneel

2. **Backend:**  
   - Node.js met Express  
   - Opslag: Firebase Storage voor PDF’s en ingescande oefeningen  
   - Database: Firestore voor metadata (les, oefeningen, scores)

3. **Authenticatie:**  
   - Firebase Auth (optioneel voor ouder/leerlingaccount)

4. **API-integraties:**  
   - Google AI Logic Live API (realtime audio)  
   - Google Gemini Live Tools voor NLP-taken

---

## 3. Workflow en API-aanroepen

### 3.1 PDF Upload  
- Component: `<PdfUploader />`  
- Endpoint: `POST /api/uploadLessonPdf`  
- Actie:  
  1. Upload PDF naar Firebase Storage  
  2. Sla download-URL en metadata op in Firestore

### 3.2 Lesvoorstelling (TTS)  
- Component: `<LessonPlayer lessonId gradeLevel />`  
- Backend-functie: `GET /api/getLessonText` → returns gestructureerde paragrafen  
- Realtime Audio-API:  
  ```http
  POST https://us-central1-aiplatform.googleapis.com/v1/projects/{project}/locations/{loc}/endpoints/{endpoint}:streamingPredict
  {
    "instances": [{ "content": "<tekst uit PDF>" }],
    "parameters": {
      "voice": "nl-NL-Wavenet-A",
      "audioConfig": { "audioEncoding": "MP3", "speakingRate": 0.9 }
    }
  }
  ```  
- UI: start/stop-knoppen, volumeregeling

### 3.3 Oefeningen Genereren  
- Trigger: na voltooiing lesvoorstelling of knop “Oefeningen ophalen”  
- Endpoint: `POST /api/generateExercises`  
- Payload:  
  ```json
  {
    "lessonText": "<tekst uit PDF>",
    "gradeLevel": 1 | 2 | 3
  }
  ```  
- Google Gemini Live Tools call:  
  ```http
  POST https://gemini.googleapis.com/v1/liveTools:generate
  {
    "prompt": "Maak 5 meerkeuze- en 5 open oefeningen voor leerjaar {gradeLevel} gebaseerd op deze tekst: {lessonText}"
  }
  ```  
- Response: JSON-array van oefeningen

### 3.4 Oefeningen Upload & Correctie  
- Component: `<ExerciseUploader />`  
- Endpoint: `POST /api/uploadExercisesScan`  
- Acties:  
  1. Ontvang afbeelding/PDF van ingevulde oefeningen  
  2. OCR-proces (Google Vision API)  
  3. Vergelijk antwoorden met gegenereerde antwoorden  
  4. Genereren van feedback en score

- Correctie API-flow:  
  ```http
  POST https://gemini.googleapis.com/v1/liveTools:evaluate
  {
    "prompt": "Evalueer volgende antwoorden en geef feedback:\nLesID: {lessonId}\nLeerlingenAntwoorden: {ocrResult}\nJuisteAntwoorden: {exerciseKey}"
  }
  ```  
- Sla scores en feedback op in Firestore

---

## 4. UI / UX-Richtlijnen

- **Homepagina:** keuze leerjaar + knop “Les uploaden”  
- **Lespagina:**  
  - PDF-viewer  
  - Knop “Les afspelen”  
  - Wijs duidelijk tijdsindicator en voortgang  
- **Oefenpagina:**  
  - Toon gegenereerde oefeningen met vakjes om in te vullen  
  - Uploadknop scanner/foto  
- **Feedbackpagina:**  
  - Scorebalk en gedetailleerde feedback  
  - Mogelijkheid om opnieuw te oefenen

---

## 5. Configuratie & Beveiliging

- **API-sleutels:** veilig opslaan in environment variables  
- **CORS-beleid:** alleen eigen domein/localhost toestaan  
- **Rate-limiting:** voorkom misbruik van realtime API-calls  
- **Privacy:** leerlinggegevens anoniem of pseudoniem opslaan

---

## 6. Uitrol & Testplan

1. **Development:** lokale Firebase‐emulator + mock data  
2. **Staging:** gedeeld testdomein met Google API-quotum  
3. **Productie:** SSL-beveiligd, monitoring via Google Cloud Console  
4. **Gebruikerstesten:** met 2–3 leerlingen, feedback verzamelen, performance-optimalisatie  

---

**Einde prompt**