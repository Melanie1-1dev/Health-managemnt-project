# HealthConnect Rwanda

**AI-powered healthcare platform for community wellbeing and access to healthcare services in Rwanda.**

Built for the **Cursor HACKATHON 2026**.

## Features

| Module | Description |
|--------|-------------|
| **Authentication** | Role-based login for Patients, CHWs, Providers, and Admins, with password reset |
| **AI Symptom Checker** | Suggests possible conditions and recommended next steps |
| **Health Chatbot** | Bilingual (English & Kinyarwanda) health Q&A |
| **Appointments** | Book clinics/hospitals with reminders |
| **Medications** | Reminder system with in-app notifications |
| **Maternal & Child** | Pregnancy tracking, vaccinations, nutrition |
| **Mental Health** | Mood tracking, breathing exercises, stress tips |
| **Telemedicine** | Online consultations and chat |
| **Disease Reporting** | Community outbreak reporting & early warning |
| **Analytics** | Real-time dashboard with charts and trends |
| **Facilities** | Nearby health facility finder & emergency contacts |
| **Health Tips** | Personalized educational resources |

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, Recharts
- **Backend:** Node.js, Express, TypeScript, Prisma ORM
- **Database:** SQLite (easily swappable to PostgreSQL)
- **Auth:** JWT with bcrypt password hashing
- **AI:** Modular side integration (Mock + OpenAI providers)

## Quick Start

### Prerequisites
- Node.js 18+

### Setup & Run

```bash
# Install all dependencies, setup DB, and seed demo data
npm run setup

# Start both frontend and backend
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

In development, use **Forgot password?** on the sign-in page. The reset link appears on screen and expires after 30 minutes. Production password resets require an email delivery provider; the endpoint returns a setup message until one is configured.

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@healthconnect.rw | password123 |
| Provider | dr.kagame@healthconnect.rw | password123 |
| CHW | chw@healthconnect.rw | password123 |
| Admin | admin@healthconnect.rw | password123 |

## AI Integration (Side Module)

AI is intentionally separated in `backend/src/services/ai/`:

```
services/ai/
├── index.ts          # Types & interfaces
├── factory.ts        # Provider factory (switch via AI_PROVIDER env)
└── providers/
    ├── mock.ts       # Default — works without API keys
    └── openai.ts     # OpenAI GPT integration
```

To enable OpenAI, set in `backend/.env`:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your-key-here
OPENAI_MODEL=gpt-4o-mini
```

The mock provider handles symptom checking, chat, and personalized tips out of the box for demos.

## Project Structure

```
healthconnect-rwanda/
├── backend/
│   ├── prisma/          # Database schema & seed
│   └── src/
│       ├── routes/      # REST API endpoints
│       ├── services/ai/ # Modular AI layer
│       └── middleware/  # Auth middleware
├── frontend/
│   └── src/
│       ├── pages/       # Feature pages
│       ├── components/  # Layout, routing
│       └── context/     # Auth state
└── package.json         # Root scripts
```

## API Endpoints

| Route | Description |
|-------|-------------|
| `POST /api/auth/register` | User registration |
| `POST /api/auth/login` | Login |
| `POST /api/auth/forgot-password` | Request a password reset link (development only until email delivery is configured) |
| `POST /api/auth/reset-password` | Set a new password using a one-use reset token |
| `POST /api/ai/symptom-check` | AI symptom analysis |
| `POST /api/ai/chat` | Health chatbot |
| `GET/POST /api/appointments` | Appointment management |
| `GET/POST /api/medications` | Medication reminders |
| `GET/POST /api/maternal/*` | Maternal & child health |
| `GET/POST /api/mental/*` | Mental health & mood |
| `GET/POST /api/telemedicine/*` | Online consultations |
| `GET/POST /api/reports` | Disease reporting |
| `GET /api/analytics/dashboard` | Admin analytics |
| `GET /api/facilities` | Health facility search |
| `GET /api/tips` | Health education |

## License

MIT — Built for educational and hackathon purposes.
