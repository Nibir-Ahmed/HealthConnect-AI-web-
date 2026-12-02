# Lab Experiment: 08
**Lab Title:** Applying Risk Management  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Md. Nibir Ahmed  
**Student ID:** 20245103146  

---

## 1. Objective
* To apply knowledge of Software Engineering **Risk Management** on the project titled **HealthConnect AI**.
* To identify potential **Project**, **Technical**, and **Business** risks across the system's architecture, clinical triage AI, security rules, and team workflow.
* To construct a prioritized **Risk Table** with probability and impact estimates and formulate actionable **RMMM (Risk Mitigation, Monitoring, and Management)** plans.

---

## 2. Theory
* **What is Risk Management?**
  * A software risk is a potential future problem that may or may not occur, characterized by two fundamental traits: **uncertainty** (it has a probability less than 100%) and **loss** (if it materializes, unwanted consequences such as schedule delays, security breaches, or clinical errors occur).
  * **Reactive vs. Proactive Risk Management:** Reactive management waits until a failure occurs and relies on crisis firefighting, whereas **proactive risk management** anticipates threats early, prioritizes them by exposure, and prepares structured responses before development or deployment is disrupted.
* **Categories of Software Risks (Pressman):**
  * **Project Risks:** Threaten the project plan and delivery (e.g., schedule slippage, cross-team integration delays, scope creep, resource limits).
  * **Technical Risks:** Threaten the quality, security, and timeliness of the software (e.g., design flaws, security vulnerabilities, third-party API failures, concurrency races, network latency).
  * **Business Risks:** Threaten the viability and compliance of the product (e.g., regulatory/BMDC compliance gaps, cloud cost overruns, low user trust and adoption).
* **Risk Management Procedure:**
  1. **Risk Identification:** Systematically catalog potential risks through risk checklists, architecture and source-code reviews, and stakeholder analysis.
  2. **Risk Projection (Analysis):** Estimate each risk's **Probability** (0%–100%) and **Impact** using the standard 4-point scale: `1 = Catastrophic`, `2 = Critical`, `3 = Marginal`, `4 = Negligible`.
  3. **Risk Refinement & Prioritization (Risk Table):** Sort all identified risks by impact severity and probability in a **Risk Table** to establish a clear cutoff line for high-priority risks.
  4. **RMMM Planning:** Define three structured actions for each significant risk:
     * **Mitigation (Avoidance):** Proactive steps taken before the risk occurs to lower its probability or reduce its potential impact.
     * **Monitoring:** Observable indicators tracked continuously to detect whether the risk is becoming more likely.
     * **Management (Contingency):** Contingency response executed immediately if the risk actually materializes.
  5. **Monitoring & Review:** Continuously revisit and update the Risk Table and RMMM status throughout every development sprint.

---

## 3. List of Possible Risks of “HealthConnect AI”

* **R1 — Hardcoded Client-Side Admin Access Key & Privilege Escalation:** Admin registration key (`HC-ADMIN-ROOT-2026`) and bootstrap credentials are exposed in client-side source (`Register.jsx`, `api.js`), and `firestore.rules` permits `users/{userId}` owners to update their own document without locking the `role` field.
* **R2 — AI Triage Misdiagnosis or Missed Emergency Red Flag:** Multilingual symptom inputs (Bangla, Banglish, English) outside `EMERGENCY_PATTERNS` in `aiTriageService.js` or LLM hallucination could delay emergency `999` escalation for acute conditions.
* **R3 — Fraudulent or Unverified Doctor Onboarding (BMDC Compliance):** Uncertified individuals could register with fabricated BMDC license numbers if manual admin verification is delayed, bypassed, or insufficiently audited.
* **R4 — Unauthorized Access or Leakage of Patient Health Vault & Medical Records:** Sensitive diagnostic files, prescriptions, and `localStorage`-cached records (`healthconnect_app_*` in `db.js`) could be exposed on shared devices or via overly permissive authenticated reads on `users/{userId}`.
* **R5 — Accidental Data Loss or Faulty Security-Rule / Maintenance-Mode Deployment:** Unverified `firestore.rules` updates, accidental document/collection deletion, or uncoordinated toggles of `system_config/global` (`maintenanceMode`) could disrupt live consultations or lose clinical history.
* **R6 — Unstable or High-Latency Mobile Networks Disrupting Real-Time Consultation Chat:** Spotty cellular connections can interrupt Firestore snapshot listeners and cause delayed or unsynced doctor-patient messages (`firebase.js`, `db.js`).
* **R7 — Schedule Slippage & Cross-Module Integration Delays:** Interdependent modules owned by 4 developers (Auth/Vault, AI Triage, Doctor Booking/Chat, Admin/CMS in `role.md`) risk integration bottlenecks and missed semester deadlines.
* **R8 — Groq Cloud LLM API Outage, Rate Limiting, or Client-Side Key Exposure:** Calling Groq directly from the SPA with `VITE_GROQ_API_KEY` exposes the key to abuse and creates dependency on external API uptime and token quotas.
* **R9 — Firebase Quota Exhaustion & Unexpected Cloud Cost Overrun:** Unfiltered collection-level `onSnapshot` listeners (`db.js`) scale reads rapidly with active users, risking Spark/Blaze quota exhaustion or surprise billing.
* **R10 — Concurrent Appointment Double-Booking & Sync Race Conditions:** Optimistic local writes and non-transactional `setDoc` calls (`api.js`, `db.js`) with silently caught errors (`.catch(() => {})`) can allow two patients to book the same doctor/date/slot or silently drop updates.
* **R11 — Scope Creep & Architecture/Stack Documentation Drift:** Uncontrolled feature additions and inconsistencies across project specs (e.g., Expo/MongoDB/AWS S3 mentions in `architecture.md`/`role.md` vs. actual React 19 + Vite 8 + Firebase codebase) cause confusion and rework.
* **R12 — Low Patient Trust & Adoption of AI-Assisted Medical Triage:** Patients may distrust automated clinical guidance or hesitate to upload private medical reports online, limiting platform engagement.

---

## 4. Risk Table for “HealthConnect AI”

*Impact Scale: `1 = Catastrophic`, `2 = Critical`, `3 = Marginal`, `4 = Negligible`*

| Risk Number | Risk Description | Risk Category | Probability of Risk | Impact of Risk | Possible RMMM |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R1** | Hardcoded client-side admin key (`HC-ADMIN-ROOT-2026`) and role privilege escalation | Technical | 40% | 1 (Catastrophic) | **Mitigation:** Remove hardcoded keys from client JS, use Firebase Custom Claims via Admin SDK, and enforce `role` immutability in `firestore.rules`. **Monitoring:** Audit admin account creations, role edits, and failed admin login attempts. **Management:** Revoke compromised sessions, rotate credentials, and deploy patched security rules immediately. |
| **R2** | AI triage misdiagnosis or missed critical emergency red flag in Bangla/Banglish/English | Technical | 35% | 1 (Catastrophic) | **Mitigation:** Maintain Layer-1 deterministic regex circuit breaker (`EMERGENCY_PATTERNS`), expand multilingual red-flag lexicons, and show prominent medical disclaimers. **Monitoring:** Log unmatched symptom phrases and clinician feedback on triage accuracy. **Management:** Fail safe to Urgent/Critical escalation with `DIAL 999` banner and route immediately to a General Physician. |
| **R3** | Fraudulent or unverified doctor registration (fake BMDC license) | Business | 35% | 1 (Catastrophic) | **Mitigation:** Enforce `isVerified: false` quarantine in Firestore rules and directory queries; cross-check BMDC numbers against the official registry before approval. **Monitoring:** Track pending verification queue age, rejection rates, and patient complaints. **Management:** Immediately revoke verification or delete fraudulent accounts and notify affected patients. |
| **R4** | Unauthorized access or leakage of Patient Health Vault records and cached PHI | Technical | 30% | 1 (Catastrophic) | **Mitigation:** Enforce least-privilege Firestore/Storage rules, clear `localStorage` cache on logout, require TLS 1.3, and validate MIME types/size (≤ 10 MB). **Monitoring:** Monitor Firestore rule denials and unusual read spikes in Firebase logs. **Management:** Enable `maintenanceMode`, lock affected accounts, patch rules, and notify impacted users. |
| **R5** | Accidental data loss or faulty security-rule / maintenance-mode deployment | Technical | 20% | 1 (Catastrophic) | **Mitigation:** Schedule automated Firestore exports/backups, test rules in Firebase Emulator Suite, and use a staging environment before production deploys. **Monitoring:** Track post-deploy error rates, rule evaluation failures, and config changes. **Management:** Enable `maintenanceMode`, roll back to last known-good build/rules, and restore from latest backup. |
| **R6** | High-latency or unstable mobile networks interrupting real-time consultation chat | Technical | 60% | 2 (Critical) | **Mitigation:** Keep Firestore forced long-polling (`experimentalForceLongPolling: true`), local offline message queuing, and visible connection status indicators. **Monitoring:** Track reconnect frequency, message sync lag, and failed write retries. **Management:** Queue unsent messages locally, notify users of offline status, and auto-reconcile chat history on reconnect. |
| **R7** | Schedule slippage and cross-module integration delays across the 4-member team | Project | 55% | 2 (Critical) | **Mitigation:** Maintain shared Firestore schema contracts (`SRS.md`/`architecture.md`), weekly sprint standups, and PR code reviews by the Team Lead. **Monitoring:** Track sprint burn-down, open PR age, and milestone slippage weekly. **Management:** Reassign developers to bottleneck modules and defer non-essential enhancements (e.g., extra CMS widgets) to post-MVP. |
| **R8** | Groq Cloud LLM API downtime, rate limits, or client-side API key exposure | Technical | 50% | 2 (Critical) | **Mitigation:** Proxy LLM calls through a serverless backend/Firebase Function, enforce per-user rate limits, and retain the deterministic offline fallback (`generateLocalTriageResponse`). **Monitoring:** Monitor Groq HTTP 429/5xx error rates, token usage, and response latency. **Management:** Rotate leaked keys immediately and serve triage seamlessly via the local fallback engine. |
| **R9** | Firebase read/write/storage quota exhaustion and cloud cost overrun | Business | 50% | 2 (Critical) | **Mitigation:** Replace unfiltered whole-collection `onSnapshot` listeners with paginated, role-scoped queries (`where`, `limit`) and configure billing alerts. **Monitoring:** Inspect daily Firestore read/write and Storage bandwidth dashboards in Firebase Console. **Management:** Throttle non-essential real-time listeners, enable client caching, or apply hard quota caps/plan upgrade. |
| **R10** | Concurrent appointment double-booking and optimistic client-cloud sync races | Technical | 45% | 2 (Critical) | **Mitigation:** Use Firestore `runTransaction` with deterministic slot keys (`doctorId_date_slot`) and surface write failures instead of silent `.catch(() => {})`. **Monitoring:** Track unresolved local override entries (`healthconnect_app_local_overrides`) and slot collision logs. **Management:** Automatically cancel conflicting duplicate reservations, notify the patient, and suggest the nearest open slot. |
| **R11** | Scope creep and architecture/stack documentation drift | Project | 45% | 3 (Marginal) | **Mitigation:** Freeze MVP scope in `SRS.md`, standardize all modules on React 19 + Vite 8 + Firebase, and require Team Lead sign-off on requirement changes. **Monitoring:** Audit PR scope and doc-vs-code alignment at each sprint review. **Management:** Move unapproved additions to a post-release backlog and reconcile conflicting docs (`architecture.md`, `role.md`). |
| **R12** | Low patient trust and adoption of AI-assisted medical triage | Business | 40% | 3 (Marginal) | **Mitigation:** Display clear non-diagnostic disclaimers, visible BMDC verification badges, natural Bangla/Banglish UX, and run pilot usability testing. **Monitoring:** Track triage-to-appointment conversion rates, return visits, and user feedback. **Management:** Refine clinical copy/UI clarity, publish educational articles via Blog CMS, and onboard trusted local doctors. |

---

## 5. Conclusion
This lab provided a clear understanding of risk management in software engineering and demonstrated how to identify risks and apply risk management for a real-life project. For **HealthConnect AI**, **12 project-specific risks** spanning **Technical**, **Business**, and **Project** categories were systematically identified from the codebase and SRS, evaluated by probability and impact severity in a prioritized Risk Table, and paired with concrete **RMMM** plans to safeguard clinical emergency detection, patient data privacy, system uptime, and team delivery timelines.
