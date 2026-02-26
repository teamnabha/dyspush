# DyslexiaScreen - AI-Powered Dyslexia Screening Platform

A comprehensive, production-ready full-stack web application for AI-based dyslexia screening.

## Features

### Core Functionality
- **AI-Powered Screening**: Assesses phonological awareness, reading fluency, word decoding, spelling patterns, and pronunciation
- **Audio Analysis**: Records and analyzes reading aloud for fluency and pronunciation assessment
- **Risk Assessment**: Generates dyslexia risk scores (Low, Moderate, High) based on multiple factors
- **Personalized Reports**: AI-generated assessment reports with detailed breakdowns and recommendations
- **Progress Tracking**: Track improvement over time with visual charts and history

### User Roles
- **Student/Child**: Take assessments, view results, access learning activities
- **Parent**: Monitor child's progress, view reports, link children accounts
- **Teacher**: Track student assessments, manage class progress
- **Admin**: Full system access, user management, support tickets

### Accessibility Features
- Dyslexia-friendly font toggle (OpenDyslexic)
- Adjustable text size (Normal, Large, Extra Large)
- Text-to-speech support
- High contrast mode
- Clean, minimal UI with good spacing and soft colors

### Interactive Modules
1. **Phonological Awareness**: Rhyming, sound recognition, syllable counting
2. **Reading Fluency**: Timed reading passages with audio recording
3. **Word Decoding**: Real and nonsense word pronunciation
4. **Spelling Patterns**: Spelling recognition and patterns
5. **Pronunciation**: Word pronunciation clarity assessment

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM (easily switchable to PostgreSQL)
- **Authentication**: JWT-based with bcrypt password hashing
- **Audio Processing**: Librosa for speech analysis
- **ML Features**: Scikit-learn for risk scoring

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with react-chartjs-2
- **Routing**: React Router v6
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Icons**: Lucide React

## Project Structure

```
MP1-DYSLEXIA/
├── backend/
│   ├── app/
│   │   ├── api/routes/      # API endpoints
│   │   ├── core/            # Config, security, database
│   │   ├── models/          # SQLAlchemy models & Pydantic schemas
│   │   ├── ml/              # Audio analysis & screening content
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── uploads/             # Audio file storage
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── context/         # React Context providers
    │   ├── hooks/           # Custom React hooks
    │   ├── pages/           # Page components
    │   ├── services/        # API service layer
    │   └── styles/          # CSS styles
    ├── public/              # Static assets
    └── package.json         # Node dependencies
```

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at http://localhost:8000
API documentation at http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will be available at http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update user profile

### Assessments
- `POST /api/assessments/start` - Start new assessment
- `GET /api/assessments/current` - Get current incomplete assessment
- `GET /api/assessments/history` - Get assessment history
- `GET /api/assessments/{id}` - Get assessment details
- `POST /api/assessments/{id}/complete` - Complete assessment
- `POST /api/assessments/{id}/upload/audio` - Upload audio recording

### Questions
- `GET /api/assessments/questions/phonological` - Get phonological questions
- `GET /api/assessments/questions/word-decoding` - Get word decoding questions
- `GET /api/assessments/questions/spelling` - Get spelling questions
- `GET /api/assessments/reading/passage` - Get reading passage
- `GET /api/assessments/pronunciation/words` - Get pronunciation words

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/children` - Get linked children (parent)
- `GET /api/dashboard/students` - Get linked students (teacher)

### Learning
- `GET /api/learning/activities` - Get learning activities
- `GET /api/learning/recommendations` - Get personalized recommendations
- `GET /api/learning/progress` - Get learning progress

### Support
- `GET /api/support/faq` - Get FAQ
- `GET /api/support/info` - Get dyslexia information
- `POST /api/support/contact` - Submit contact form

## Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key-here
DEBUG=True
DATABASE_URL=sqlite+aiosqlite:///./dyslexia_screening.db
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api
```

## Deployment

### Backend (Production)
```bash
# Use gunicorn with uvicorn workers
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### Frontend (Production)
```bash
# Build for production
npm run build

# Serve the dist folder with any static file server
```

## Security Considerations

- JWT tokens with configurable expiration
- Password hashing with bcrypt
- CORS configuration for allowed origins
- Input validation with Pydantic
- SQL injection prevention with SQLAlchemy ORM

## License

MIT License

## Disclaimer

This is a screening tool, not a diagnostic instrument. For formal diagnosis, please consult with a qualified educational psychologist or learning specialist.
