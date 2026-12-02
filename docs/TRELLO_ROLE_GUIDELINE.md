# HealthConnect AI — Live Trello Board Recovery & Role-Based Update Guideline

**Board URL:** `https://trello.com/b/QbJoHeaF/healthconnect-ai`  
**Project:** HealthConnect AI (`HealthConnect-Web`)  
**Department:** CSE | **Section:** 53 | **Team Size:** 4 Members  
**Purpose:** Fix current live board red flags and assign exact card-by-card update tasks across all 4 Trello accounts before instructor review.

---

## 1. Live Board Audit Summary (Issues to Fix Before Ma'am Reviews)

A direct inspection of `https://trello.com/b/QbJoHeaF/healthconnect-ai` (`HealthConnect-AI`, `Workspace visible`, 23 cards across `To Do`, `Doing`, `Done`) found **four critical issues** that Ma'am will immediately spot if left unchanged:

1. **Single-Account Activity Log:** All 23 cards were created, moved, assigned, and marked complete by **`mdnibirahmed`** in a ~2-minute burst on **Oct 8, 2026 (`12:07–12:09 AM`)**—before teammates were even added at `12:47 AM`—with zero activity for 7 weeks. **`nahidhassan1`** and **`user52182540`** have **0 actions**; **`tanvirrumon`** only changed the board background once.
2. **Zero Card Details Across All 23 Cards:** There are **0 descriptions**, **0 checklists**, **0 comments**, **0 due dates**, **0 attachments/screenshots**, and an **empty board description**.
3. **Outdated & Misaligned Cards vs. Repo:**
   * Card **`#18`** (`Connect Live Groq Cloud LLM endpoint with local fallback failover`) is still stuck in `Doing` even though it is implemented in `src/services/aiTriageService.js`.
   * Card **`#17`** (`Cloud Firestore security rules with strict RBAC`) is assigned to **`tanvirrumon`**, whereas Auth/RBAC/Firestore rules belong to **`user52182540` (Rimon)** in `role.md`.
   * Recent team work—such as `symptom_knowledge_base.json`, Patient `Dashboard.jsx`, UI color harmonization (`0d70bf0`), `AdminDashboard.jsx`, `ProtectedRoute.jsx`, and Lab 06–08 reports—is missing from the board.
   * No `In Review / Testing` or `Risks & Blockers` lists exist.
4. **Visibility Check:** Board is currently `Workspace visible`. Confirm Ma'am is invited or has view access before sharing the board link.

---

## 2. Board-Level Setup (Team Lead `mdnibirahmed` First)

Before teammates update their individual cards, **`mdnibirahmed`** should perform these 4 quick board setup actions:

1. **Add Board Description** (paste into *About this board*):
   > HealthConnect AI (`HealthConnect-Web`) — Full-stack telemedicine, multilingual AI clinical triage, verified doctor booking, real-time consultation chat, and digital health vault platform built with React 19, Vite 8, Firebase Auth/Firestore, and Groq LLM. Team: Md. Nibir Ahmed (20245103146), Md. Tanvir Hossain Rumon (20245103137), Nahid Hassan Nibir (20245103145), Rimon Kumar Das (20245103155).
2. **Add Two Missing Lists:** Keep `To Do`, `Doing`, and `Done`, then add **`In Review / Testing`** (between `Doing` and `Done`) and **`Risks & Blockers`** (after `Done`, linked to Lab 08).
3. **Add Two Shared Labels:** Keep the 4 member labels (`Green: Nibir (AI & Lead)`, `Purple: Tanvir (Admin & CMS)`, `Blue: Nahid (Telemedicine)`, `Orange: Rimon (Vault & Auth)`) and add **`Teal: Docs & QA`** and **`Red: Security / Risk`**.
4. **Reassign Card `#17`:** Move Card `#17` (`Cloud Firestore security rules with strict RBAC`) from `tanvirrumon` → **`user52182540` (Rimon)** and place it in `In Review / Testing` for Lab 08 hardening.

---

## 3. Role-Based Action Plans (Live Cards `#1`–`#23` + New Cards `#24`–`#31`)

> **Golden Rule:** Every teammate **must log into their own Trello account** (`mdnibirahmed`, `tanvirrumon`, `nahidhassan1`, `user52182540`) to edit descriptions, add & tick checklists, post proof comments, and create/move their cards. Never have one person update cards for someone else.

### 3.1 Md. Nibir Ahmed (`mdnibirahmed` | ID: `20245103146`) — Team Lead & AI Triage
* **Existing Cards:** `#3`, `#18`, `#22`, `#23` | **New Cards to Create:** `#24`, `#25`, `#26`

| Card # & Title | Action & Target List | Copy-Paste Description | Checklist Items | Proof Comment / Files |
| :--- | :--- | :--- | :--- | :--- |
| **`#3`** `[Patient] Multilingual AI Clinical Triage with 999 emergency takeover` | Update in **`Done`** | Built the multilingual symptom triage intake supporting English, Banglish, and Bengali with instant Layer-1 emergency detection (`DIAL 999` banner). | 1. Implement `EMERGENCY_PATTERNS` regex<br>2. Build `SeverityBanner.jsx` `999` alert<br>3. Wire `DiagnosisPage.jsx` intake & precautions | `Verified in src/services/aiTriageService.js & DiagnosisPage.jsx (commit f6fcebc).` |
| **`#18`** `[Infra] Connect Live Groq Cloud LLM endpoint with local fallback failover` | Move **`Doing` → `In Review / Testing`** (or `Done` after peer check) | Connected Groq Cloud chat completions endpoint with strict JSON parsing and zero-downtime deterministic local fallback (`generateLocalTriageResponse`). | 1. Configure `VITE_GROQ_API_KEY` REST call<br>2. Parse structured differential diagnoses<br>3. Verify offline fallback on API error | `Verified in src/services/aiTriageService.js. Proxy key to backend tracked as follow-up.` |
| **`#22`** `[Testing] End-to-end clinical workflow automated test suite (Playwright/Vitest)` | Update in **`To Do`** (add due date) | Add automated E2E regression tests covering patient triage, booking, chat, and admin approval flows. | 1. Configure test runner & Firebase emulator<br>2. Add triage & auth specs<br>3. Run CI pass check | `Scheduled for final QA verification sprint.` |
| **`#23`** `[Polish] Dynamic route code-splitting & production bundle optimization` | Update in **`To Do`** (add due date) | Apply `React.lazy` and `Suspense` route-level splitting in `Route.jsx` to reduce initial JS bundle size. | 1. Split Patient/Doctor/Admin routes<br>2. Verify `vite build` chunk sizes<br>3. Test fallback loader | `Planned optimization task.` |
| **`#24`** `[AI & Data] Multi-dataset Clinical Knowledge Base (Bangla/Banglish/English)` *(NEW)* | Create in **`Done`** (`Green`) | Curated multi-dataset clinical knowledge base merging Symptom2Disease, SymCat, and Bangla/Banglish symptom aliases for grounded triage. | 1. Merge condition datasets<br>2. Add Banglish & Bengali aliases<br>3. Integrate `matchKnowledgeBase()` | `Verified in src/data/symptom_knowledge_base.json & aiTriageService.js.` |
| **`#25`** `[UI & Core] Patient Dashboard, Public Landing & Brand Color Harmonization` *(NEW)* | Create in **`Done`** (`Green`) | Built patient home dashboard, public landing layout, and harmonized brand palette by eliminating DaisyUI purple overrides. | 1. Build `Dashboard.jsx` & `layouts/*`<br>2. Harmonize brand palette & chat contrast<br>3. Verify responsive mobile/desktop UI | `Verified in src/Pages/Patient/Dashboard.jsx & commit 0d70bf0.` |
| **`#26`** `[Docs & QA] SRS, Architecture, Basic Path Testing & Risk Management (Lab 06–08)` *(NEW)* | Create in **`In Review / Testing`** (`Teal`, `Red`) | Authored codebase-validated SRS/Architecture docs plus Black-Box EP (Lab 06), Basic Path Testing CFG/V(G) (Lab 07), and 12-risk RMMM plan (Lab 08). | 1. Finalize `SRS.md` & `architecture.md`<br>2. Complete Lab 06 EP & Lab 07 BPT (V(G)=6,5,7)<br>3. Complete Lab 08 RMMM & Trello guide | `Verified in SRS.md & lab_reports/nibir_20245103146/Lab_06.md–Lab_08.md.` |

---

### 3.2 Tanvir Rumon (`tanvirrumon` | ID: `20245103137`) — Admin Governance & Blog CMS
* **Existing Cards:** `#13`, `#14`, `#15`, `#16` *(plus hand off `#17`)* | **New Cards to Create:** `#27`, `#28`

| Card # & Title | Action & Target List | Copy-Paste Description | Checklist Items | Proof Comment / Files |
| :--- | :--- | :--- | :--- | :--- |
| **`#13`** `[Admin] Doctor license & BMDC verification studio (Approve/Reject/Edit)` | Update in **`Done`** (from `tanvirrumon`) | Built the admin practitioner verification panel to inspect pending BMDC license submissions, edit consultation fees, and approve or reject accounts. | 1. Query unverified `doctors` records<br>2. Implement Approve (`isVerified: true`) & Reject<br>3. Validate non-negative fee & BMDC inputs | `Updated by Tanvir: verified in src/Pages/Admin/DoctorVerificationPage.jsx.` |
| **`#14`** `[Admin] User directory governance & dynamic role elevation` | Update in **`Done`** (from `tanvirrumon`) | Implemented searchable user directory allowing administrators to inspect registered accounts, filter by role, and update role assignments. | 1. Render live `users` table<br>2. Add search & role filter controls<br>3. Persist role changes to Firestore | `Updated by Tanvir: verified in src/Pages/Admin/UserDirectoryPage.jsx.` |
| **`#15`** `[Admin] Health Articles CMS (Publish, edit, and delete medical blogs)` | Update in **`Done`** (from `tanvirrumon`) | Built full CRUD Health Articles CMS enabling admins to publish, edit, and remove educational medical blogs in Firestore `blogs`. | 1. Build blog composer & edit modal<br>2. Wire `blogs` collection CRUD<br>3. Verify public article rendering | `Updated by Tanvir: verified in src/Pages/Admin/BlogManagerPage.jsx.` |
| **`#16`** `[Admin] Global Platform Maintenance Interceptor & Emergency Hotline toggle` | Update in **`Done`** (from `tanvirrumon`) | Implemented real-time `maintenanceMode` and emergency hotline controls in `system_config/global` with instant non-admin route interception. | 1. Build `AdminSettingsPage.jsx` toggles<br>2. Sync `system_config/global` in real time<br>3. Test non-admin lockout vs. admin bypass | `Updated by Tanvir: verified in AdminSettingsPage.jsx & src/Router/Route.jsx.` |
| **`#17`** `[Database] Cloud Firestore security rules with strict RBAC` | **Handoff** to `user52182540` | Reassigned from Tanvir to Rimon (`user52182540`) per `role.md` Auth/DB ownership. | *(Rimon owns checklist)* | `Tanvir comments: "Handing #17 to @user52182540 (Rimon) per role.md."` |
| **`#27`** `[Admin] Executive Dashboard & Platform Stat Metrics` *(NEW)* | Create in **`Done`** (`Purple`) | Built executive Admin Dashboard displaying live platform totals for users, verified/pending doctors, appointments, and blogs. | 1. Build `StatCard.jsx` summary tiles<br>2. Connect Firestore collection listeners<br>3. Add quick navigation to Admin tools | `Created by Tanvir: verified in src/Pages/Admin/AdminDashboard.jsx.` |
| **`#28`** `[QA] Doctor Verification Equivalence Partitioning & Audit Trail Prep` *(NEW)* | Create in **`In Review / Testing`** (`Teal`, `Purple`) | Executed Equivalence Partitioning tests for BMDC number and fee (`min="0"`) validation (Lab 06) and prepared audit-log requirements (Lab 08 R3). | 1. Run 4 EP test cases (VEC-1..2, IEC-1..2)<br>2. Attach validation screenshots<br>3. Draft admin approval audit-log spec | `Verified in lab_reports/tanvir_20245103137/Lab_06.md.` |

---

### 3.3 Nahid Hassan (`nahidhassan1` | ID: `20245103145`) — Telemedicine, Booking & Prescriptions
* **Existing Cards:** `#4`, `#5`, `#6`, `#7`, `#10`, `#11`, `#12`, `#20`, `#21` | **New Card to Create:** `#29`

| Card # & Title | Action & Target List | Copy-Paste Description | Checklist Items | Proof Comment / Files |
| :--- | :--- | :--- | :--- | :--- |
| **`#4`** `[Patient] Verified Doctor Directory with specialty filtering & search` | Update in **`Done`** (from `nahidhassan1`) | Implemented public verified physician directory (`isVerified == true`) with live specialty chips, search, and detailed doctor profile pages. | 1. Filter `doctors` by `isVerified == true`<br>2. Build `DoctorCard.jsx` & specialty filter<br>3. Build `DoctorProfilePage.jsx` | `Updated by Nahid: verified in DoctorListPage.jsx & DoctorProfilePage.jsx.` |
| **`#5`** `[Patient] Appointment slot booking with duplicate timestamp prevention` | Update in **`Done`** (from `nahidhassan1`) | Built interactive date and time-slot reservation flow (`TimeSlotPicker.jsx`) preventing duplicate bookings for the same doctor, date, and slot. | 1. Build `TimeSlotPicker.jsx`<br>2. Validate available vs. booked slots<br>3. Persist booking in `appointments` | `Updated by Nahid: verified in AppointmentsPage.jsx & TimeSlotPicker.jsx.` |
| **`#6`** `[Patient] Patient appointments lifecycle management (Upcoming/Completed/Cancelled)` | Update in **`Done`** (from `nahidhassan1`) | Created patient appointment tracker displaying `upcoming`, `completed`, and `cancelled` consultations with quick chat access. | 1. Build `AppointmentCard.jsx`<br>2. Group appointments by status<br>3. Wire cancellation & chat links | `Updated by Nahid: verified in src/Pages/Patient/AppointmentsPage.jsx.` |
| **`#7`** `[Patient] Consultation chat channel with health vault attachment sharing` | Update in **`Done`** (from `nahidhassan1`) | Built Meta Messenger-style real-time two-way consultation chat between Patient and Doctor with shared Health Vault attachments. | 1. Build `ChatBubble.jsx` & `ChatInput.jsx`<br>2. Sync messages via Firestore `appointments`<br>3. Support vault record sharing | `Updated by Nahid: verified in ChatPage.jsx & DoctorChatPage.jsx (commit f6fcebc).` |
| **`#10`** `[Doctor] Practice configuration (Availability slots, consultation fees, BMDC)` | Update in **`Done`** (from `nahidhassan1`) | Built Doctor Settings screen allowing practitioners to manage bio, specialty, consultation fee, and daily availability slot arrays. | 1. Build `DoctorSettingsPage.jsx` form<br>2. Update `doctors/{uid}` via `doctorsApi`<br>3. Sync slots with patient booking | `Updated by Nahid: verified in src/Pages/Doctor/DoctorSettingsPage.jsx.` |
| **`#11`** `[Doctor] Patient queue management with deterministic status transitions` | Update in **`Done`** (from `nahidhassan1`) | Implemented Doctor Dashboard and Appointment Queue enabling clinicians to review patient notes and mark visits `completed` or `cancelled`. | 1. Build `DoctorDashboard.jsx` summary<br>2. Build `DoctorAppointmentsPage.jsx` queue<br>3. Wire `appointmentsApi.updateStatus` | `Updated by Nahid: verified in DoctorDashboard.jsx & DoctorAppointmentsPage.jsx.` |
| **`#12`** `[Doctor] Digital Prescription Studio with structured medication rows & print` | Update in **`Done`** (from `nahidhassan1`) | Built structured prescription composer capturing medication `name`, `dosage`, `frequency`, and `duration` with printable output. | 1. Build dynamic medication row builder<br>2. Validate required Rx fields<br>3. Save to `prescriptions` & support print | `Updated by Nahid: verified in src/Pages/Doctor/PrescriptionPage.jsx.` |
| **`#20`** `[Feature] WebRTC & Audio tele-consultation stream` | Update in **`To Do`** (add due date) | Add live WebRTC audio/video calling capability inside active appointment consultation rooms. | 1. Design signaling via Firestore<br>2. Build call controls UI<br>3. Test peer audio/video stream | `Future sprint feature.` |
| **`#21`** `[Feature] Automated Email/SMS appointment confirmation notifications` | Update in **`To Do`** (add due date) | Send automated confirmation & reminder notifications upon appointment booking and status updates. | 1. Integrate notification trigger<br>2. Format appointment details payload<br>3. Test delivery alerts | `Future sprint feature.` |
| **`#29`** `[QA & Risk] Appointment Slot EP Testing & Firestore runTransaction Lock (R10)` *(NEW)* | Create in **`In Review / Testing`** (`Teal`, `Red`) | Completed Lab 06 Equivalence Partitioning tests for slot reservation and planned atomic `runTransaction` slot lock to eliminate double-booking races (Lab 08 R10). | 1. Verify valid, past-date & duplicate-slot EP cases<br>2. Attach booking test screenshots<br>3. Implement `doctorId_date_slot` transaction lock | `Lab 06 verified in lab_reports/nahid_20245103145/Lab_06.md; transaction lock in progress.` |

---

### 3.4 Rimon Kumar Das (`user52182540` | ID: `20245103155`) — Auth, RBAC & Digital Health Vault
* **Existing Cards:** `#1`, `#2`, `#8`, `#9`, `#19` *(plus `#17` reassigned from Tanvir)* | **New Cards to Create:** `#30`, `#31`

| Card # & Title | Action & Target List | Copy-Paste Description | Checklist Items | Proof Comment / Files |
| :--- | :--- | :--- | :--- | :--- |
| **`#1`** `[Auth & RBAC] Firebase Auth & Firestore user profile synchronization` | Update in **`Done`** (from `user52182540`) | Implemented Email/Password & Google OAuth registration/login backed by Firebase Auth and Firestore `users/{uid}` synchronization. | 1. Build `Login.jsx` & `Register.jsx`<br>2. Wire `AuthContext.jsx` & `api.js`<br>3. Configure Firestore long-polling (`firebase.js`) | `Updated by Rimon: verified in Login.jsx, Register.jsx & AuthContext.jsx.` |
| **`#2`** `[Security] Admin single-factor perimeter (Google OAuth blocked for Admin)` | Update in **`Done`** (from `user52182540`) | Enforced strict RBAC route protection (`ProtectedRoute.jsx`) and blocked Google OAuth for Administrator accounts. | 1. Enforce email/password-only Admin login<br>2. Implement `ProtectedRoute` role redirects<br>3. Configure role routes in `Route.jsx` | `Updated by Rimon: verified in ProtectedRoute.jsx & Route.jsx.` |
| **`#8`** `[Patient] Personal Health Vault with 10MB limit & PDF/Image validation` | Update in **`Done`** (from `user52182540`) | Built Digital Health Vault allowing patients to upload, categorize, view, and delete medical PDF/JPEG/PNG files up to 10 MB. | 1. Build `FileUploader.jsx` & `DocumentCard.jsx`<br>2. Enforce MIME & 10 MB size checks<br>3. Persist metadata in `health_records` | `Updated by Rimon: verified in HealthVaultPage.jsx & FileUploader.jsx.` |
| **`#9`** `[Patient] Emergency Medical Profile Card with browser print-to-PDF` | Update in **`Done`** (from `user52182540`) | Built Patient Profile and print-formatted Emergency Medical Card displaying blood group, allergies, and emergency contact via `window.print()`. | 1. Build `ProfilePage.jsx` medical fields<br>2. Format print-media Emergency Card<br>3. Test PDF export & print layout | `Updated by Rimon: verified in src/Pages/Patient/ProfilePage.jsx.` |
| **`#17`** `[Database] Cloud Firestore security rules with strict RBAC` | Move to **`In Review / Testing`** (owned by `user52182540`) | Authored Firestore rules governing `users`, `doctors`, `appointments`, `prescriptions`, `health_records`, `blogs`, and `system_config`; currently auditing `role` immutability. | 1. Write collection RBAC rules (`firestore.rules`)<br>2. Block non-admin `isVerified` edits<br>3. Lock `users.role` self-modification (Lab 08 R1) | `Updated by Rimon: base rules in firestore.rules; hardening users.role rule next.` |
| **`#19`** `[Infra] Wire Firebase Cloud Storage bucket for permanent Health Vault uploads` | Update in **`Doing`** (from `user52182540`, add due date) | Connect Firebase Cloud Storage resumable upload streams for persistent binary file URLs in `health_records` instead of local fallback. | 1. Enable `getStorage()` in `firebase.js`<br>2. Upload binary blobs & save `downloadURL`<br>3. Add Storage security rules (`<= 10 MB`) | `In Progress by Rimon: configuring Firebase Storage bucket & rules.` |
| **`#30`** `[QA] Health Vault File Type & 10MB Limit Equivalence Partitioning` *(NEW)* | Create in **`In Review / Testing`** (`Teal`, `Orange`) | Executed Black-Box Equivalence Partitioning tests for valid (`PDF/JPG/PNG <= 10 MB`) and invalid (`.exe`, `> 10 MB`) Health Vault uploads (Lab 06). | 1. Run valid MIME & size test cases<br>2. Verify `.exe` & `12 MB` rejection alerts<br>3. Attach QA screenshots | `Verified in lab_reports/rimon_20245103155/Lab_06.md.` |
| **`#31`** `[Security] Remove Hardcoded Admin Key & Clear localStorage Cache on Logout (Lab 08 R1/R4)` *(NEW)* | Create in **`Risks & Blockers`** (`Red`, `Orange`) | High-priority security hardening from Lab 08: remove `HC-ADMIN-ROOT-2026` from client JS, scope Firestore listeners, and purge `localStorage` PHI cache on logout. | 1. Remove hardcoded admin key from `Register.jsx`/`api.js`<br>2. Replace broad `onSnapshot` with scoped queries (`db.js`)<br>3. Clear `healthconnect_app_*` on logout | `Tracked from Lab 08 risks R1, R4, and R9.` |

---

## 4. Exact Execution Order & Copy-Paste Proof Comment Template

Follow this exact sequence so Trello's **Activity Feed** cleanly shows authentic 4-member collaboration:

1. **Step 1 — Team Lead Setup (`mdnibirahmed`):** Add the board description, create `In Review / Testing` and `Risks & Blockers` lists, add `Docs & QA` and `Security / Risk` labels, reassign `#17` to `user52182540`, and update cards `#3`, `#18`, `#22`, `#23` + create `#24`, `#25`, `#26`.
2. **Step 2 — Tanvir (`tanvirrumon`):** Log into **Tanvir's own Trello account**, update `#13`–`#16` (descriptions, checklists, screenshots/proof comments), comment handoff on `#17`, and create `#27` & `#28`.
3. **Step 3 — Nahid (`nahidhassan1`):** Log into **Nahid's own Trello account**, update `#4`–`#7`, `#10`–`#12`, `#20`, `#21` (descriptions, checklists, proof comments), and create `#29`.
4. **Step 4 — Rimon (`user52182540`):** Log into **Rimon's own Trello account**, update `#1`, `#2`, `#8`, `#9`, `#17`, `#19` (descriptions, checklists, proof comments), and create `#30` & `#31`.
5. **Step 5 — Final Team Lead Sign-Off (`mdnibirahmed`):** Review the `In Review / Testing` cards (`#17`, `#18`, `#26`, `#28`, `#29`, `#30`), post a short verification comment on teammates' cards, and verify board visibility / invite Ma'am.

### Copy-Pasteable Proof Comment Template
```text
Status Update — [YYYY-MM-DD]
• Completed: [What was implemented or tested]
• Files / Commit: [e.g., src/Pages/Admin/DoctorVerificationPage.jsx | commit 0d70bf0]
• Verification: [How it was tested / screenshot attached]
• Next Step: [Ready for Team Lead review / Next checklist item]
```

### Pre-Inspection Checklist (Before Sending Link to Ma'am)
- [ ] Board description is filled in and `In Review / Testing` + `Risks & Blockers` lists are visible.
- [ ] Activity Feed shows recent card edits, checklist ticks, and proof comments from **all 4 distinct usernames** (`mdnibirahmed`, `tanvirrumon`, `nahidhassan1`, `user52182540`).
- [ ] Every card `#1`–`#31` has a description, 3+ item checklist, member badge, and label(s).
- [ ] Card `#17` is reassigned to `user52182540` (Rimon) and `#18` is no longer stale in `Doing`.
- [ ] Board sharing/visibility allows Ma'am to view `https://trello.com/b/QbJoHeaF/healthconnect-ai` without access errors.
