# CareerBoost AI - Resume & Job Application Assistant

An AI-powered full-stack SaaS tool that helps students and early-career professionals optimize their resumes, track job applications, and get personalized feedback.

## 🚀 Features

- **Resume Upload & Parsing** - Upload PDF/DOCX resumes with automatic text extraction
- **ATS Score & Keyword Analysis** - Get compatibility scores with detailed explanations
- **Tailored Resume Generator** - Generate optimized resumes for specific job descriptions
- **Application Tracker** - CRUD operations with status workflow
- **Dashboard & Insights** - Visualize application stats and ATS trends

## 🛠 Tech Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui components
- **State Management:** Zustand + React Query
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod

### Backend
- **Framework:** FastAPI (Python)
- **Database:** SQLite (local dev) / PostgreSQL (production)
- **ORM:** SQLAlchemy
- **Auth:** JWT + bcrypt

## 📦 Project Structure

```
careerboost-ai/
├── frontend/           # Next.js frontend
│   ├── src/
│   │   ├── app/        # Pages and routes
│   │   ├── components/ # UI components
│   │   ├── lib/        # Utilities and API client
│   │   ├── stores/     # Zustand state stores
│   │   └── types/      # TypeScript types
│   └── package.json
│
├── backend/            # FastAPI backend
│   ├── app/
│   │   ├── api/        # API routes
│   │   ├── core/       # Config, database, security
│   │   ├── models/     # SQLAlchemy models
│   │   ├── schemas/    # Pydantic schemas
│   │   └── services/   # Business logic
│   ├── requirements.txt
│   └── .env
│
└── uploads/            # Uploaded resume files
```

## 🏃 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+

### Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload --port 8000
```

The API will be available at http://localhost:8000
API docs at http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at http://localhost:3000

## 📝 API Endpoints

### Auth
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Sign in
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile

### Resumes
- `POST /api/resumes/upload` - Upload resume
- `GET /api/resumes/` - List resumes
- `GET /api/resumes/{id}` - Get resume
- `DELETE /api/resumes/{id}` - Delete resume

### Analysis
- `POST /api/analysis/ats` - Analyze resume vs JD
- `GET /api/analysis/history` - Get analysis history

### Generator
- `POST /api/generator/tailor` - Generate tailored resume

### Applications
- `POST /api/applications/` - Create application
- `GET /api/applications/` - List applications
- `PUT /api/applications/{id}` - Update application
- `DELETE /api/applications/{id}` - Delete application

### Dashboard
- `GET /api/dashboard/` - Get dashboard stats

## 🎯 Success Metrics (MVP)

- Help users improve ATS match score by ≥15%
- Achieve ≥40% weekly active usage
- Get ≥50 active users with ≥100 resumes analyzed

## 📄 License

MIT
