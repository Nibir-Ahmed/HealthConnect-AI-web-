# HealthConnect — Team Code Ownership & Viva Guide

This document maps every file in the refactored `src/` architecture to its team owner from `role.md` and provides clear explanations and Viva Q&A preparation for each member.

---

## Quick File Ownership Summary

| Team Member | Module / Role | Files to Explain in Code |
| :--- | :--- | :--- |
| **1. Nibir Ahmed**<br>*(Team Leader & Lead Developer)* | AI Triage, Patient Dashboard, App Shell & Feedback Portal | `src/modules/triage/DiagnosisPage.jsx`<br>`src/modules/triage/PatientDashboard.jsx`<br>`src/modules/triage/aiTriageService.js`<br>`src/modules/triage/symptom_knowledge_base.json`<br>`src/shared/Landingpage.jsx`, `Navbar.jsx`, `Footer.jsx`<br>`src/shared/DashboardLayout.jsx`, `Sidebar.jsx`, `TopBar.jsx`, `FeedbackPage.jsx`<br>`src/Router/Route.jsx`, `src/App.jsx`, `vercel.json` |
| **2. MD Tanvir Hossain Rumon**<br>*(Full-Stack Developer)* | Admin Governance, Doctor Verification, Problem Reports & Blog CMS | `src/modules/admin/AdminDashboard.jsx`<br>`src/modules/admin/DoctorVerificationPage.jsx`<br>`src/modules/admin/UserDirectoryPage.jsx`<br>`src/modules/admin/BlogManagerPage.jsx`<br>`src/modules/admin/AdminReportsPage.jsx`<br>`src/modules/admin/AdminSettingsPage.jsx` |
| **3. Nahid Hasan Nibir**<br>*(Full-Stack Developer)* | Telemedicine, Doctor Booking, Real-Time Chat & Digital Prescriptions | `src/modules/telemedicine/DoctorListPage.jsx`<br>`src/modules/telemedicine/DoctorProfilePage.jsx`<br>`src/modules/telemedicine/AppointmentsPage.jsx`<br>`src/modules/telemedicine/ChatPage.jsx`<br>`src/modules/telemedicine/DoctorDashboard.jsx`<br>`src/modules/telemedicine/DoctorAppointmentsPage.jsx`<br>`src/modules/telemedicine/DoctorChatPage.jsx`<br>`src/modules/telemedicine/PrescriptionPage.jsx`<br>`src/modules/telemedicine/DoctorSettingsPage.jsx` |
| **4. Rimon Kumar Das**<br>*(Full-Stack Developer)* | Authentication, RBAC, Health Vault, Emergency Card & Database Security | `src/modules/vault-auth/Login.jsx`<br>`src/modules/vault-auth/Register.jsx`<br>`src/modules/vault-auth/AuthContext.jsx`<br>`src/modules/vault-auth/ProtectedRoute.jsx`<br>`src/modules/vault-auth/HealthVaultPage.jsx`<br>`src/modules/vault-auth/ProfilePage.jsx`<br>`src/shared/firebase.js`, `db.js`, `api.js`, `avatar.js`, `firestore.rules` |

---

## 1. Nibir Ahmed — AI Triage, Patient Dashboard, App Shell & Feedback Portal

### Files You Will Explain

- **`src/modules/triage/aiTriageService.js`** *(Core AI Triage Engine)*
  - Evaluates patient symptoms in **English**, **Banglish**, and **Bangla** using a 4-layer pipeline:
    1. `EMERGENCY_PATTERNS`: Regex safety circuit breaker that detects critical red-flag keywords (e.g., chest pain, stroke, `buke betha`, `শ্বাসকষ্ট`, `বুকে ব্যথা`) and immediately triggers a Critical `999` alert without waiting for an API call.
    2. `matchKnowledgeBase(userText)`: Matches user input against `src/modules/triage/symptom_knowledge_base.json` using multilingual aliases and calculates a match score and confidence percentage.
    3. `evaluateSymptomsWithAI(symptomText)`: Sends the matched clinical context + user input to the Groq Cloud LLM API and parses structured JSON (`urgencyLevel`, `severityScore`, `suggestedSpecialty`, `matchedConditions`, `precautions`, `warningSigns`).
    4. `generateLocalTriageResponse()`: Offline fallback engine — if the API is unreachable or fails, it returns structured guidance from the local knowledge base.

- **`src/modules/triage/symptom_knowledge_base.json`** *(Clinical Dataset)*
  - Stores conditions with English and Bengali names, severity scores (`1–7`), recommended specialists, precautions, warning signs, and Banglish/Bengali symptom aliases.

- **`src/modules/triage/DiagnosisPage.jsx`** *(Symptom Checker UI)*
  - Interactive chat-like intake screen with quick symptom chips, urgency badge, condition match bars, precautions checklist, warning signs, 1-click **Find Doctor** button (`/patient/doctors?specialty=...`), and **Save to Records** (`health_records`).

- **`src/modules/triage/PatientDashboard.jsx`** *(Patient Home Dashboard)*
  - Displays live counts for Upcoming Visits, clickable **Digital Prescriptions** (`/patient/vault?tab=prescriptions`), Vault Documents, Upcoming Appointments, health articles, and the Emergency Medical Card snapshot.

- **`src/shared/FeedbackPage.jsx`** *(Problem & Feedback Portal — All Users)*
  - Works both publicly at `/feedback` (for guests, wrapped with `Navbar` + `Footer`) and inside the authenticated portals at `/patient/feedback` and `/doctor/feedback` (inside `DashboardLayout`).
  - Auto-fills `name`, `email`, and `role` when signed in; asks guests for Name and Email; submits to `feedback_reports` via `await db.addAsync(...)`; and lists logged-in users' past reports with live status (`Open`, `In Progress`, `Resolved`) and any admin reply.

- **`src/Router/Route.jsx`, `src/App.jsx`, `vercel.json` & `src/shared/` Shell (`Landingpage.jsx`, `Navbar.jsx`, `Footer.jsx`, `DashboardLayout.jsx`, `Sidebar.jsx`, `TopBar.jsx`)**
  - Organizes routing by role (`/patient/*`, `/doctor/*`, `/admin/*`, `/feedback`), updates browser tab titles (`PageMetaUpdater`), enforces global `MaintenanceBanner`, and configures `vercel.json` SPA rewrites for production refreshes on Vercel.

### Viva Q&A for Nibir

1. **Q: How does your system understand Banglish and Bangla?**
   - **A:** Each condition in `symptom_knowledge_base.json` has multilingual aliases in English, Banglish, and Bangla (e.g., `jor`, `matha batha`, `জ্বর`). `matchKnowledgeBase()` matches those locally first and passes that clinical context to the Groq LLM with a multilingual prompt.
2. **Q: What happens if a patient types "chest pain" or if the AI API is offline?**
   - **A:** `EMERGENCY_PATTERNS` checks for critical symptoms before calling the API and immediately displays the `999` emergency alert banner. If the Groq API fails or there is no internet, the `catch` block automatically falls back to `generateLocalTriageResponse()`.
3. **Q: How does the Problem/Feedback Portal work for guests, patients, and doctors?**
   - **A:** `FeedbackPage.jsx` supports a `standalone` mode for `/feedback` (guests) and an embedded dashboard mode for `/patient/feedback` and `/doctor/feedback`. Logged-in users get their identity auto-filled and can track real-time status updates and admin replies below the form.
4. **Q: Why did you divide `src/` into `src/modules/` and `src/shared/`?**
   - **A:** Each folder under `src/modules/` maps directly to one team member's feature area (`triage`, `admin`, `telemedicine`, `vault-auth`), while `src/shared/` holds the common UI shell and Firestore/API services. This makes ownership clear and avoids merge conflicts.

---

## 2. MD Tanvir Hossain Rumon — Admin Governance, Reports & Blog CMS

### Files You Will Explain

- **`src/modules/admin/AdminDashboard.jsx`** *(Executive Admin Dashboard)*
  - Subscribes to `users`, `doctors`, `appointments`, and `system_config` via `db.subscribe()`. Displays live counts for Active Patients, Registered/Verified Doctors, Pending Audits, Total Appointments, and urgent license audit cards.

- **`src/modules/admin/DoctorVerificationPage.jsx`** *(Doctor License Audit & Approval)*
  - Lists doctors across `Pending Review`, `Verified Doctors`, and `All Doctors` tabs, with filtering by name, specialty, or BMDC number.
  - Supports approving/revoking `isVerified`, editing specialty/BMDC/fee/experience, and rejecting/removing invalid profiles.

- **`src/modules/admin/UserDirectoryPage.jsx`** *(User & Role Management)*
  - Displays all registered users, filters by role (`patient`, `doctor`, `admin`), searches by name/email, and allows changing a user's role.

- **`src/modules/admin/BlogManagerPage.jsx`** *(Health Blog CMS)*
  - Full CRUD (Create, Read, Update, Delete) for health articles (`title`, `category`, `readTime`, `author`, `image`, `content`) that appear live on the Landing Page and Patient Dashboard.

- **`src/modules/admin/AdminReportsPage.jsx`** *(Problem & Feedback Reports Queue)*
  - Subscribes to `feedback_reports` with tabs for `All`, `Open`, `In Progress`, and `Resolved`.
  - Lets the Admin update report status (`open`, `in_progress`, `resolved`), write and save an `adminNote` reply (visible live to the reporter), or delete reports.

- **`src/modules/admin/AdminSettingsPage.jsx`** *(System Configuration & Maintenance Mode)*
  - Updates `system_config` to toggle `maintenanceMode`, configure the emergency hotline (`emergencyPhone`, default `999`), and manage platform announcements.

### Viva Q&A for Tanvir

1. **Q: Can an unverified doctor take appointments from patients?**
   - **A:** No. Newly registered doctors have `isVerified: false`. `DoctorListPage.jsx` filters strictly for `doc.isVerified === true`, so patients only see and book doctors after an Admin verifies them in `DoctorVerificationPage.jsx`. Also, `firestore.rules` prevents doctors from modifying their own `isVerified` field.
2. **Q: How does the Admin manage user/doctor problem reports?**
   - **A:** `AdminReportsPage.jsx` subscribes to `feedback_reports`. The Admin can filter by status, change a report to `in_progress` or `resolved`, and save an `adminNote` reply via `db.update('feedback_reports', id, ...)`. The reporter sees the updated status and reply in real time on their Feedback page.
3. **Q: What happens when you turn on Maintenance Mode in `AdminSettingsPage.jsx`?**
   - **A:** It sets `maintenanceMode: true` in `system_config`. In `src/App.jsx`, `MaintenanceBanner` listens to `system_config` and locks out all non-admin routes while keeping the Admin portal accessible and displaying the `999` emergency hotline.

---

## 3. Nahid Hasan Nibir — Telemedicine, Doctor Booking, Chat & Prescriptions

### Files You Will Explain

- **`src/modules/telemedicine/DoctorListPage.jsx`** *(Verified Doctor Directory)*
  - Subscribes to `doctors`, deduplicates and filters for `doc.isVerified === true`, shows an **Active** label only when `isDoctorActive(doc)` is true, supports text search and specialty chips, and reads `?specialty=` from the Symptom Checker redirect.

- **`src/modules/telemedicine/DoctorProfilePage.jsx`** *(Slot Selection & Appointment Booking)*
  - Displays a doctor's profile, real-time **Active** status (`isDoctorActive(doctor)`), BMDC number, experience, fee, date picker, and available time slots.
  - `handleBooking()` checks `db.list('appointments', ...)` to reject duplicate bookings for the same doctor, date, and slot before creating an `upcoming` appointment.

- **`src/modules/telemedicine/AppointmentsPage.jsx`** & **`src/modules/telemedicine/DoctorAppointmentsPage.jsx`** *(Appointment Management)*
  - Patient view: `Upcoming`, `Completed`, and `Cancelled` tabs, cancel booking, **Consultation Chat** link, and inline **View Rx** button to expand any issued prescription right inside the appointment card.
  - Doctor view: Patient queue with **Join Chat**, **Write Rx**, mark completed, and cancel actions.

- **`src/modules/telemedicine/ChatPage.jsx`** & **`src/modules/telemedicine/DoctorChatPage.jsx`** *(Real-Time Consultation Chat)*
  - Groups appointments into unified doctor–patient threads and displays **Active** in the patient chat header when `isDoctorActive()` is true. Patients can attach documents from their Health Vault (`handleAttachRecord`), and Doctors see a right-hand Medical Profile panel showing the patient's Blood Group, Known Allergies, and Shared Vault records.

- **`src/modules/telemedicine/PrescriptionPage.jsx`** *(Digital Prescription Authoring)*
  - Lets the doctor select a patient consultation, dynamically add/remove medication rows (`name`, `dosage`, `frequency`, `duration`), add medical advice, and submit via `await db.addAsync('prescriptions', ...)` with `doctorId: user.id`.
  - Automatically marks the consultation `completed` on success, shows real Firestore errors if rejected, and includes a **Print** button (`printPrescription`).

- **`src/modules/telemedicine/DoctorDashboard.jsx`** & **`src/modules/telemedicine/DoctorSettingsPage.jsx`**
  - `DoctorDashboard.jsx` shows verification status, a manual **Status: Active / Offline** toggle button, Queue Ahead, Completed Visits, Issued Prescriptions, and Earned Revenue.
  - `DoctorSettingsPage.jsx` lets the doctor update availability slots, fee, specialty, experience, BMDC number, and bio without touching `isVerified`.

### Viva Q&A for Nahid

1. **Q: How do you prevent a patient from booking the same time slot twice?**
   - **A:** Inside `handleBooking()` in `DoctorProfilePage.jsx`, we query `db.list('appointments')` for any non-cancelled appointment with the same `patientId`, doctor (`doctor.userId || doctor.id`), `date`, and `time`. If found, it blocks the submission and displays an error.
2. **Q: How does a Doctor send a prescription and how does the Patient receive it?**
   - **A:** In `PrescriptionPage.jsx`, the form validates all medication fields and writes the prescription with `doctorId: user.id` (required by `firestore.rules`) and `patientId: currentApt.patientId` using `await db.addAsync('prescriptions', ...)`. On success, the appointment status becomes `'completed'`, and the patient immediately sees the prescription in `AppointmentsPage.jsx` (**View Rx**) and `HealthVaultPage.jsx` (**Doctor Prescriptions** with **Print**).
3. **Q: How do you know when a Doctor is actually Active instead of showing everyone online?**
   - **A:** `isDoctorActive(doc)` in `db.js` checks both `doc.isOnline === true` and that `doc.lastActiveAt` was updated within the last 2 minutes. `AuthContext.jsx` refreshes `lastActiveAt` every 60 seconds while a doctor is signed in and sets `isOnline: false` on logout, and doctors can also toggle `Status: Active / Offline` manually on `DoctorDashboard.jsx`.
4. **Q: How does real-time chat work between Doctor and Patient?**
   - **A:** When a message is sent via `db.add('messages', ...)`, it is synced into the parent `appointments` document's `chatMessages` array using Firestore `arrayUnion`. Both `ChatPage.jsx` and `DoctorChatPage.jsx` subscribe to `appointments` in real time, so messages and vault attachments appear on both sides immediately.

---

## 4. Rimon Kumar Das — Authentication, RBAC, Health Vault & Database Security

### Files You Will Explain

- **`src/modules/vault-auth/Login.jsx`** & **`src/modules/vault-auth/Register.jsx`** *(Auth UI)*
  - Role-tabbed (`Patient`, `Doctor`, `Admin`) Login and Registration pages. `Register.jsx` validates password confirmation, requires BMDC Number and Specialty for doctors, and requires the Admin Authorization Key (`HC-ADMIN-ROOT-2026`) for admin accounts.

- **`src/modules/vault-auth/AuthContext.jsx`** & **`src/modules/vault-auth/ProtectedRoute.jsx`** *(Session State & RBAC)*
  - `AuthContext.jsx` syncs Firebase Auth (`onAuthStateChanged`), supports Google Sign-In (explicitly blocked for Admin), provides `updateSessionUser()` so profile edits reflect across the app immediately, and runs a 60-second `lastActiveAt` heartbeat for signed-in doctors (marking `isOnline: false` on logout).
  - `ProtectedRoute.jsx` checks `user` and `allowedRoles.includes(user.role)` and redirects unauthorized users to their own portal.

- **`src/modules/vault-auth/HealthVaultPage.jsx`** *(Medical Records & Prescription Viewer)*
  - Subscribes to both `health_records` and `prescriptions` (`patientId === user.id`), supports `?tab=prescriptions`, lets patients print doctor prescriptions, and validates uploaded files in `handleFileChange()`:
    - Allowed MIME types only: `application/pdf`, `image/jpeg`, `image/png`
    - Max file size: `10 MB` (`10 * 1024 * 1024` bytes)

- **`src/modules/vault-auth/ProfilePage.jsx`** *(Emergency Medical ID Card)*
  - Saves Blood Group, Phone Number, Allergies, and Emergency Contact to `users` and updates React session state immediately via `updateSessionUser()`. Exports a printable Emergency Card via `window.print()`.

- **`src/shared/firebase.js`, `src/shared/api.js`, `src/shared/db.js`, `src/shared/avatar.js` & `firestore.rules`**
  - `firebase.js`: Initializes Firebase Auth, Google Provider, and Cloud Firestore (with `experimentalForceLongPolling: true`).
  - `api.js`: Handles `login`, `register` (creating both `users` and `doctors` docs), and role mismatch checks.
  - `db.js`: Provides reactive `subscribe`, `list`, `get`, `add`, `addAsync` (awaits Firestore `setDoc` and rolls back local state if Firestore rejects), `update`, `remove`, and `isDoctorActive()` (2-minute freshness check), backed by Firestore `onSnapshot` listeners + `localStorage` cache.
  - `firestore.rules`: Server-side security rules enforcing authentication, role helpers (`isAdmin()`, `isDoctor()`), ownership checks, field immutability (`isVerified` protected on `doctors`), and strict schema validation for `feedback_reports`.

### Viva Q&A for Rimon

1. **Q: How is Role-Based Access Control (RBAC) enforced on both frontend and backend?**
   - **A:** On the frontend, `ProtectedRoute.jsx` wraps `/patient/*`, `/doctor/*`, and `/admin/*` routes and redirects anyone whose `user.role` doesn't match, and `api.js` checks the selected login role tab against the Firestore user document. On the backend, `firestore.rules` enforces `isAdmin()`, `isDoctor()`, and `request.auth.uid` checks on every collection.
2. **Q: How do you make sure critical writes like prescriptions or problem reports don't fail silently?**
   - **A:** We added `db.addAsync()` in `db.js`, which awaits Firestore's `setDoc()`. If Firestore rejects the write (for example `permission-denied`), `addAsync()` rolls back the optimistic local cache entry and rethrows the error so the UI displays the real error instead of fake success.
3. **Q: How does `firestore.rules` allow guests to submit feedback while keeping reports private?**
   - **A:** On `feedback_reports`, `allow create` validates required fields, string length bounds, allowed enum values (`category`, `priority`, `reporterRole`), `status == 'open'`, and binds `userId` to `request.auth.uid` (or `null` for guests). `allow read` only permits the report owner or an Admin, and `allow update, delete` is restricted to Admins.
4. **Q: How do you validate files uploaded to the Health Vault?**
   - **A:** `handleFileChange()` in `HealthVaultPage.jsx` checks `ALLOWED_MIME_TYPES` (`application/pdf`, `image/jpeg`, `image/png`) and `MAX_FILE_SIZE_BYTES` (`10 MB`), rejecting invalid files with an error message before saving.
