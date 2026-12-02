# HealthConnect

Web-based telehealth and symptom-triage platform built with React, Vite, Tailwind CSS, and Firebase (Auth + Cloud Firestore).

Live deployment: https://health-connect-ai-nine.vercel.app

## Features

- **Multilingual Symptom Checker**: Accepts symptoms in English, Banglish, and Bangla, combines a local clinical knowledge base with Groq LLM inference, and triggers an immediate `999` emergency banner on critical red-flag symptoms.
- **Verified Doctor Directory & Booking**: Patients browse admin-verified doctors, see live **Active** status (2-minute heartbeat), and book non-overlapping time slots.
- **Real-Time Consultation Chat**: Two-way doctor–patient messaging with Health Vault document sharing and patient medical profile inspection (blood group and allergies).
- **Digital Prescriptions**: Doctors issue prescriptions directly from consultations; patients view and print them in **My Records** (`?tab=prescriptions`) and inline via **View Rx** in **My Appointments**.
- **Digital Health Vault & Emergency Medical ID**: Upload/categorize medical records (PDF, JPEG, PNG up to 10MB) and export a printable emergency medical card.
- **Problem & Feedback Portal**: Guests, patients, and doctors can report issues (`/feedback`, `/patient/feedback`, `/doctor/feedback`); admins triage, reply, and resolve reports in `/admin/reports`.
- **Admin Governance**: BMDC doctor license verification, user role management, health blog CMS, problem reports queue, and global maintenance mode.

## Project Structure (`role.md` Modules)

```text
src/
├── modules/
│   ├── triage/         # Nibir Ahmed — Symptom Checker, Knowledge Base, Patient Dashboard
│   ├── admin/          # MD Tanvir Hossain Rumon — Admin Dashboard, Verifications, Users, Blogs, Reports, Settings
│   ├── telemedicine/   # Nahid Hasan Nibir — Doctor Directory, Booking, Chat, Prescriptions, Doctor Portal
│   └── vault-auth/     # Rimon Kumar Das — Login, Register, AuthContext, RBAC, Health Vault, Emergency Card
├── shared/             # App layout, Navbar, Footer, FeedbackPage, Firebase/Firestore & API services
├── Router/Route.jsx    # Role-based routing
└── App.jsx             # Meta title updater & Maintenance Mode guard
```

Documentation and team guides live in `docs/`:
- [Team Roles & Responsibilities](role.md)
- [Team Code Ownership & Viva Guide](docs/VIVA_AND_CODE_OWNERSHIP.md)
- `docs/specs/` (`SRS.md`, `architecture.md`, `context.md`, `design.md`)

## Local Setup

```bash
npm install
```

Create a `.env` file with your Firebase and Groq keys:

```env
VITE_GROQ_API_KEY=
VITE_GROQ_MODEL=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Run locally or build for production:

```bash
npm run dev
npm run build
```

Deploy Firestore security rules:

```bash
npx firebase-tools deploy --only firestore:rules
```
