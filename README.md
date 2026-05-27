# StudyMind AI — Full Stack MERN App

## FOLDER STRUCTURE

```
studymind/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── File.js
│   │   ├── Note.js
│   │   ├── Flashcard.js
│   │   ├── Quiz.js
│   │   └── StudyStat.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── files.js
│   │   ├── ai.js
│   │   ├── notes.js
│   │   ├── flashcards.js
│   │   ├── quiz.js
│   │   └── analytics.js
│   ├── utils/
│   │   └── aiService.js
│   ├── uploads/          (auto-created)
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   │   └── layout/
    │   │       └── DashboardLayout.jsx
    │   ├── contexts/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── UploadPage.jsx
    │   │   ├── NotesPage.jsx
    │   │   ├── FlashcardsPage.jsx
    │   │   ├── QuizPage.jsx
    │   │   ├── ChatPDFPage.jsx
    │   │   ├── PomodoroPage.jsx
    │   │   ├── AchievementsPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## SETUP

### 1. Backend .env
```
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.mongodb.net/studymind?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_minimum_32_chars
JWT_EXPIRE=7d
GROK_API_KEY=xai-your-grok-api-key-here
GROK_API_URL=https://api.x.ai/v1
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 2. Run Backend
```bash
cd backend
npm install
npm run dev
```
Server starts at http://localhost:5000

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
App starts at http://localhost:5173

## API ENDPOINTS

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/password | Change password |
| POST | /api/files/upload | Upload file |
| GET | /api/files | Get all files |
| DELETE | /api/files/:id | Delete file |
| POST | /api/ai/generate-notes | Generate AI notes |
| POST | /api/ai/generate-flashcards | Generate flashcards |
| POST | /api/ai/generate-quiz | Generate quiz |
| POST | /api/ai/chat | Chat with PDF |
| POST | /api/ai/cheatsheet | Generate cheat sheet |
| POST | /api/ai/predict-topics | Predict exam topics |
| GET | /api/notes | Get all notes |
| POST | /api/notes | Create note |
| PUT | /api/notes/:id | Update note |
| DELETE | /api/notes/:id | Delete note |
| PATCH | /api/notes/:id/favorite | Toggle favorite |
| GET | /api/flashcards | Get flashcards |
| POST | /api/flashcards | Create flashcard |
| PATCH | /api/flashcards/:id/review | SM-2 review |
| DELETE | /api/flashcards/:id | Delete flashcard |
| GET | /api/quiz | Get all quizzes |
| GET | /api/quiz/:id | Get single quiz |
| POST | /api/quiz/:id/submit | Submit quiz |
| DELETE | /api/quiz/:id | Delete quiz |
| GET | /api/analytics/dashboard | Dashboard stats |
| POST | /api/analytics/track | Track study activity |

## TECH STACK
- **Frontend**: React 18, Vite, Tailwind CSS v4, Framer Motion, Recharts, React Router v6, Lucide Icons, React Hot Toast
- **Backend**: Node.js, Express 4, MongoDB, Mongoose, JWT, Multer, pdf-parse
- **AI**: Grok API (xAI) — OpenAI-compatible endpoint
- **Deploy**: Frontend → Vercel, Backend → Render, DB → MongoDB Atlas
