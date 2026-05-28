# InternLink – Full Stack Internship Management System

A production-ready internship management platform connecting companies with students, featuring Google Meet integration, automated email notifications, and real-time application tracking.

---

## 🏗️ Tech Stack

| Layer       | Technology                                               |
|-------------|----------------------------------------------------------|
| Backend     | FastAPI, SQLAlchemy, SQLite/PostgreSQL, JWT Auth         |
| Frontend    | React 18, TypeScript, TailwindCSS, Framer Motion         |
| State       | Zustand + TanStack Query                                 |
| Forms       | React Hook Form + Zod validation                         |
| Charts      | Recharts                                                 |
| Email       | SMTP (Gmail) with HTML templates                         |
| Meetings    | Google Meet via Calendar API (mock fallback)             |

---

## 📁 Project Structure

```
internship-system/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── database.py              # SQLAlchemy engine & session
│   ├── models.py                # All ORM models
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── auth.py                  # JWT auth utilities
│   ├── requirements.txt
│   ├── .env.example
│   ├── routers/
│   │   ├── auth.py              # Login, register (company + student)
│   │   ├── companies.py         # Company profile & dashboard stats
│   │   ├── students.py          # Student profile & dashboard stats
│   │   ├── internships.py       # Full CRUD with filters & search
│   │   ├── applications.py      # Apply, withdraw, status updates
│   │   ├── interviews.py        # Schedule Google Meet interviews
│   │   └── admin.py             # Platform-wide stats
│   └── services/
│       ├── email_service.py     # HTML email templates (selection, rejection, interview)
│       └── google_meet_service.py  # Google Calendar API + Meet link generation
│
└── frontend/
    ├── src/
    │   ├── App.tsx              # Router with protected routes
    │   ├── main.tsx
    │   ├── index.css            # TailwindCSS + custom utilities
    │   ├── store/
    │   │   └── authStore.ts     # Zustand auth store (persisted)
    │   ├── services/
    │   │   └── api.ts           # Axios client + all API calls
    │   ├── pages/
    │   │   ├── LandingPage.tsx
    │   │   ├── auth/
    │   │   │   ├── LoginPage.tsx
    │   │   │   └── RegisterPage.tsx
    │   │   ├── company/
    │   │   │   ├── CompanyDashboard.tsx    # Stats + charts
    │   │   │   ├── CompanyInternships.tsx  # List + toggle/delete
    │   │   │   ├── CreateInternship.tsx    # Full form with skills
    │   │   │   ├── CompanyApplications.tsx # Table + status update modal
    │   │   │   ├── CompanyInterviews.tsx   # Schedule + Google Meet
    │   │   │   └── CompanyProfile.tsx
    │   │   └── student/
    │   │       ├── StudentDashboard.tsx    # Stats + upcoming interviews
    │   │       ├── BrowseInternships.tsx   # Search + filter grid
    │   │       ├── InternshipDetail.tsx    # Apply with cover letter
    │   │       ├── StudentApplications.tsx # Track all applications
    │   │       ├── StudentInterviews.tsx   # View meet links + tips
    │   │       └── StudentProfile.tsx      # Edit skills, links, education
    │   └── components/
    │       ├── company/CompanyLayout.tsx
    │       └── student/StudentLayout.tsx
    ├── tailwind.config.js
    ├── package.json
    └── vite.config.ts
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings (SMTP, Google OAuth, etc.)

# Start backend (auto-creates SQLite DB on first run)
python main.py
# → Running on http://localhost:8000
# → Docs: http://localhost:8000/docs
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# → Running on http://localhost:5173
```

---

## ⚙️ Environment Configuration

Copy `backend/.env.example` to `backend/.env` and configure:

```env
DATABASE_URL=sqlite:///./internlink.db
SECRET_KEY=your-super-secret-key

# Gmail SMTP (for email notifications)
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-gmail-app-password   # NOT your Gmail password — use App Password

# Google OAuth2 (optional — for real Google Meet links)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords.
> **Without SMTP config**: emails are logged to console only (mock mode).

---

## 🔐 Setting Up Google Meet (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → Enable **Google Calendar API**
3. Create OAuth 2.0 credentials → Web application
4. Add `http://localhost:8000/api/auth/google/callback` as redirect URI
5. Copy Client ID and Secret to your `.env`

Without these, the system auto-generates mock Google Meet links (format: `meet.google.com/xxx-xxxx-xxx`) which still work for testing.

---

## 🗺️ Feature Overview

### Company Features
- ✅ Register & login
- ✅ Create / edit / delete internship listings
- ✅ Toggle listing active/closed
- ✅ View all applications with student profiles
- ✅ Update application status (pending → shortlisted → selected/rejected)
- ✅ Schedule Google Meet interviews (email auto-sent to student)
- ✅ Dashboard with charts (Recharts)
- ✅ Company profile management

### Student Features
- ✅ Register & login
- ✅ Browse & search internships (filter by domain, location, remote, stipend)
- ✅ Apply with cover letter
- ✅ Track application statuses in real-time
- ✅ View scheduled interviews with Meet links
- ✅ Receive HTML emails on selection / rejection / interview
- ✅ Profile with skills, education, resume, GitHub, LinkedIn
- ✅ Profile completion indicator

### Email Notifications (Auto-triggered)
| Event                  | Recipient | Template               |
|------------------------|-----------|------------------------|
| Application selected   | Student   | Congratulations email 🎉 |
| Application rejected   | Student   | Professional decline email |
| Interview scheduled    | Student   | Meeting details + tips  |

---

## 📡 API Endpoints

| Method | Endpoint                              | Description                    |
|--------|---------------------------------------|--------------------------------|
| POST   | /api/auth/register/company            | Register company               |
| POST   | /api/auth/register/student            | Register student               |
| POST   | /api/auth/login                       | Login (both roles)             |
| GET    | /api/auth/me                          | Get current user               |
| GET    | /api/internships                      | List (with filters & search)   |
| POST   | /api/internships                      | Create (company only)          |
| PUT    | /api/applications/{id}/status         | Update status + send emails    |
| POST   | /api/interviews/schedule              | Schedule + create Meet link    |
| GET    | /api/admin/stats                      | Platform-wide statistics       |

Full interactive docs: **http://localhost:8000/docs**

---

## 🎨 Design System

- **Font**: DM Sans (Google Fonts)
- **Colors**: Indigo primary + Fuchsia accent + Zinc surfaces
- **Components**: Tailwind utility classes with custom `@layer components`
- **Animation**: Framer Motion (page transitions, card reveals, modals)
- **Icons**: Lucide React
- **Charts**: Recharts (bar, pie)

---

## 🔧 Production Deployment

### Backend
```bash
# Use PostgreSQL
DATABASE_URL=postgresql://user:password@host:5432/internlink

# Use Gunicorn
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend
```bash
npm run build
# dist/ folder can be served with Nginx, Vercel, or Netlify
```

---

## 📝 License
MIT — built for learning and production use.
