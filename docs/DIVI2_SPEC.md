# DIVI 2.0 build spec (single source of truth for every contributor)

Read this whole file before touching anything. If something here conflicts with your task prompt, the task prompt wins for scope, this file wins for architecture and rules.

## 0. Product owner's brief (condensed, binding)

DIVI Speciality Clinics (Chanda Nagar, Hyderabad) already has a custom public website in this repo. Do NOT redesign it. Evolve it into a healthcare platform with four experiences:

1. Public website (exists, keep intact)
2. Patient portal
3. Doctor portal
4. Hospital admin dashboard

Existing homepage features that must keep working exactly as they do now: 3D speciality orbit, 3D skin anatomy explainer (scroll-driven), animated laser skin repair scene, speciality quiz, doctor profiles, before/after slider, gallery + lightbox, EN/Telugu/Hindi switcher, WhatsApp appointment form, feedback form (PeekRating), open/closed status, stats count-up.

Design to preserve: WHITE-ONLY theme (no dark mode, no theme toggle, ever), plum accent palette, Cormorant Garamond display type, Noto Sans body type, premium editorial layout, existing 3D identity, smooth polished motion, responsive. No generic card templates, no excessive gradients, no childish effects.

Admin dashboard: premium white SaaS interface with minimal sidebar, plum accent, sophisticated typography, elegant tables, interactive charts, beautiful calendar, subtle transitions, command palette, global search, responsive layouts. Modules: dashboard overview, appointment management, patient directory, patient 360 profiles, medical records, prescriptions, doctor management, department management, doctor scheduling, staff management, reports and analytics, notifications, website content management, system settings. Plus an audit log viewer.

Appointments: online bookings, manual bookings, calendar view, daily and weekly schedules, doctor availability, status tracking, rescheduling, cancellation, search and filters, duplicate booking prevention.

Patient records: personal details, medical history, appointment history, consultation notes, prescriptions, allergies, uploaded reports, documents, follow-up history. Role-based access.

Doctor portal: daily appointments, assigned patients, authorised patient records, add consultation notes, create prescriptions, manage availability, consultation history.

Patient portal: register and log in, book appointments, upcoming appointments, request rescheduling, previous appointments, shared prescriptions, uploaded reports, update profile.

Functional: authentication, CRUD, role-based permissions, form validation, secure document access, audit logs, error handling. Fictional demo records.

Owner's rules: inspect before modifying; preserve all working sections; never delete an existing feature; reuse existing design tokens and CSS variables; keep the homepage intact unless an improvement is necessary; build dashboard routes separately; keep the app modular; existing interactions keep working; optimise 3D animations and image performance; test desktop, tablet and mobile.

## 1. Decisions already made by the owner (do not re-litigate)

- **No database yet.** The portals run on a LOCAL data layer (browser storage) with fictional demo data. Sign-in is simulated. The data layer sits behind one interface so a Supabase/PostgreSQL provider can be added later without touching feature code. Do not call any remote backend. Do not use the Supabase MCP tools.
- **Portals are a separate React app**: Vite + React + TypeScript + Tailwind CSS v4 + shadcn/ui, in `/platform`. The homepage stays plain HTML/CSS/JS at the repo root.
- **White theme only.** Never add `dark:` variants, a `.dark` class, a theme provider or a theme toggle. Strip dark-mode blocks that shadcn generates.
- The repo is PUBLIC on GitHub. Never write secrets. Demo passwords are fine (they protect nothing in demo mode).

## 2. Repo layout and ownership

```
/index.html styles.css script.js fx.js i18n.js peek-rating.js images/   public site (owner: homepage task only)
/tokens.css                shared brand tokens (palette, fonts, shadows, easing) used by BOTH apps
/site-bridge.js            tiny homepage script: CMS overrides + queues public requests (homepage task)
/platform/                 the React app (served at /app/)
  index.html  package.json  vite.config.ts  tsconfig*.json  components.json
  src/
    main.tsx
    app/                   router, providers, layouts (AdminLayout, DoctorLayout, PatientLayout, AuthLayout), route guards
    styles/globals.css     Tailwind v4 entry, shadcn variables mapped from /tokens.css
    components/ui/         shadcn components (generated, do not hand-edit unless theming requires)
    components/shared/     PageHeader, DataTable, StatCard, EmptyState, OrbitLoader, StatusBadge, ConfirmDialog,
                           CommandPalette, CalendarBoard, charts/*, FileDropzone, Timeline, DateRangePicker ...
    data/                  types.ts, rbac.ts, provider.ts (interface), local/* (implementation), seed/*, hooks/* (React Query)
    lib/                   utils, dates (IST helpers), format, ids
    features/
      auth/
      appointments-shared/ clinical-shared/ scheduling-shared/ patient-360/
      admin/<module>/      overview appointments patients records prescriptions doctors departments scheduling
                           staff reports notifications website settings audit
      doctor/<page>/       today schedule patients consultation history availability profile
      patient/<page>/      home book appointments prescriptions reports profile
  e2e/                     Playwright tests (system Edge, no browser download)
/docs/                     DIVI2_SPEC.md (this), DESIGN_SYSTEM.md, PLATFORM.md (how to add a module, component catalogue, data API)
/package.json              root: npm workspaces ["platform"], scripts dev/build/preview/test
```

Ownership rule: each task owns specific folders named in its prompt. Do NOT edit files outside your ownership. If you need a change elsewhere, report it in your final answer under "Requests for other owners" and work around it locally. Never run `git commit`, `git push`, `git stash`, `git checkout --` or `git reset`.

## 3. Runtime architecture

- URL space: `/` = public homepage (static). `/app/` = React app with HASH routing: `/app/#/login`, `/app/#/register`, `/app/#/admin/...`, `/app/#/doctor/...`, `/app/#/patient/...`.
- Dev: `npm run dev` at repo root starts ONE Vite server (port 5173) with `base: '/app/'`. A small Vite plugin serves the repo root's static homepage files for every request outside `/app/` (so `/`, `/styles.css`, `/images/...` work on the same origin). Same origin matters: homepage and app share `localStorage`.
- Build: `npm run build` produces `/dist-site/` = copy of the static homepage files + the built app under `dist-site/app/`. `npm run preview` serves `dist-site`. `/dist-site`, `/platform/dist`, `node_modules` are gitignored. A GitHub Pages workflow file deploys `dist-site`.
- Libraries (check current stable versions with `npm view <pkg> version` before installing): react, react-dom, react-router (hash router), @tanstack/react-query, @tanstack/react-table, recharts (via shadcn chart), react-hook-form + zod + @hookform/resolvers, date-fns + @date-fns/tz, lucide-react, sonner, cmdk (shadcn command), idb, vitest + fake-indexeddb, @playwright/test (channel `msedge`; never run `playwright install`).
- State: server-state style. All reads/writes go through `DataProvider` wrapped by React Query hooks in `src/data/hooks`. No feature imports `local/*` directly.

## 4. Data layer

### 4.1 Provider seam
`src/data/provider.ts` exports `interface DataProvider` grouped by domain: `auth, appointments, patients, clinical, documents, doctors, departments, scheduling, staff, notifications, content, feedback, settings, audit, analytics, search`. `src/data/index.ts` exports the active provider (`LocalProvider` now). Every method is async, takes plain objects, returns plain serialisable objects, throws typed `DataError` (`code`: `unauthenticated | forbidden | not_found | conflict | validation | unknown`, plus `message` safe to show). A future `SupabaseProvider` must be able to implement the same interface, so: no method may depend on browser-only objects in its signature except `File`/`Blob` for uploads.

### 4.2 Local implementation
- In-memory collections loaded at startup, persisted to IndexedDB (library `idb`): one object store per collection plus `blobs` for uploaded files. App shows the orbit loader until the store is ready.
- Simulated latency 120 to 350 ms per call (0 in tests). Deterministic seed (seeded PRNG) generated relative to the first-run date so dashboards always look alive. Seed version key; "Reset demo data" action re-seeds.
- Cross-tab sync through `BroadcastChannel('divi-data')`: after every mutation, other tabs invalidate React Query caches. This lets a patient tab book and an admin tab see it.
- The provider enforces RBAC itself (it plays the role RLS will play later): every method checks the current session against `rbac.ts` and filters rows. UI gating is a convenience, never the only check.
- Every mutation, sign-in, sign-out, failed sign-in, document open and patient-record open appends an `AuditEntry`.
- Homepage bridge ingestion: on startup and on the `storage` event, the provider drains `localStorage['divi.publicRequests.v1']` (array of public booking requests and feedback written by the homepage) into its own collections.
- Published site content is mirrored to `localStorage['divi.siteContent.v1']` on publish so the homepage can read it.

### 4.3 Simulated auth (demo mode)
- Accounts live in the local store: email, password hash (PBKDF2 via WebCrypto, per-user salt), role, profile link, `isActive`. Session in `localStorage` (`divi.session.v1`: userId, issuedAt, expiresAt), idle timeout from settings (default 30 min, sliding), sign-out everywhere via BroadcastChannel.
- Patient self-registration creates account + profile + patient record (new MRN). Staff and doctor accounts are created by an admin (Staff / Doctor management) with a temporary password and `mustChangePassword`.
- Forgot password: simulated. The reset code is shown on screen with a "demo mode" note, because no email can be sent.
- Login screen offers a clearly labelled "Demo accounts" quick-pick (admin, front desk, each doctor, two patients). Demo password for all seeded accounts: `divi-demo-2026`.
- A persistent, quiet "Demo mode: data is stored only in this browser. Records are fictional." notice appears in every shell.

### 4.4 Roles and permission matrix (`src/data/rbac.ts` is the single source)
Roles: `admin`, `staff` (front desk), `doctor`, `patient`.

| Capability | admin | staff | doctor | patient |
|---|---|---|---|---|
| Admin area access | all modules | overview, appointments, patients, records (documents only), prescriptions (read/print), doctors (read), departments (read), scheduling, notifications (own) | no | no |
| Appointments: read | all | all | own (as doctor) | own |
| Appointments: create | yes (manual) | yes (manual) | follow-up for an assigned patient | own (online) |
| Appointments: reschedule | yes | yes | no (may propose via note) | request only |
| Appointments: cancel | yes | yes | no | own, until the cutoff (default 2 h before) |
| Appointments: status changes | yes | yes | own: start, complete, no-show | no |
| Patients: read | all | all demographics | assigned patients only (has or had an appointment with this doctor) | self |
| Patients: create/update | yes | yes (demographics) | no | self (contact, address, emergency contact) |
| Medical history, consultation notes: read | yes | NO | assigned | no (notes are clinician-private) |
| Consultation notes: write | no | no | own, for assigned patients | no |
| Allergies: read / write | read | read | read + write for assigned | read own |
| Prescriptions: read | yes | yes | assigned | own, only `issued` and `sharedWithPatient` |
| Prescriptions: create/void | no | no | own | no |
| Documents: read | yes | yes | assigned | own, only `sharedWithPatient` |
| Documents: upload / share toggle | yes | yes | assigned | no |
| Doctors, departments: manage | yes | read | read | read (public directory) |
| Availability / time off | all doctors | all doctors | own | no |
| Staff and accounts | yes | no | no | no |
| Reports and analytics | yes | no | own stats only (in doctor portal) | no |
| Notifications | own + broadcast | own | own | own |
| Website content, feedback inbox | yes | no | no | no |
| Settings | yes | no | no | no |
| Audit log | yes | no | no | no |

### 4.5 Entities (authoritative TypeScript types will be `src/data/types.ts`; keep these names)
All ids are strings (`crypto.randomUUID()`), all timestamps ISO 8601 strings, clinic timezone is `Asia/Kolkata` for every date computation and display regardless of the browser timezone.

- `Account` (id, email, passwordHash, salt, role, profileId, isActive, mustChangePassword, lastLoginAt)
- `Profile` (id, role, fullName, phone, email, avatarColor)
- `Department` (id, slug, name, description, icon, isActive, sortOrder). Seed the 7 real ones: dermatology, cosmetology, hair-and-scalp, gynaecology, pregnancy-care, fertility-and-ivf, paediatrics.
- `Doctor` (id, profileId?, fullName, qualifications, roleTitle, departmentIds[], bio, experienceYears, photoUrl, calendlyUrl?, consultationMinutes, isActive, sortOrder). Seed the 3 real doctors exactly as on the homepage: Dr. Sritheja (gynaecology, pregnancy-care, fertility-and-ivf; MBBS, MS (Obstetrics & Gynaecology); 10 years), Dr. Mallikarjun (dermatology, cosmetology, hair-and-scalp; MBBS, DDVL; 11 years), Dr. Ganaboina Prathyusha (paediatrics; MBBS, DCH, DNB Paediatrics; 6 years). Photos: `/images/site/doc-extra.jpg`, `/images/site/dr-mallikarjun.png`, `/images/site/dr-prathyusha.png`.
- `StaffMember` (id, profileId, jobTitle, departmentId?, isActive, joinedOn)
- `Patient` (id, profileId?, mrn `DIVI-000123`, fullName, dateOfBirth, gender, phone, email?, address?, bloodGroup?, emergencyContactName?, emergencyContactPhone?, adminNotes?, createdAt, createdBy)
- `Allergy` (id, patientId, allergen, reaction, severity `mild|moderate|severe`, notedBy, notedAt)
- `MedicalHistoryItem` (id, patientId, kind `condition|surgery|medication|family|other`, title, status `active|resolved`, onsetDate?, notes?, recordedBy, recordedAt)
- `Appointment` (id, reference `DV-XXXXX`, patientId, doctorId, departmentId, startsAt, endsAt, status, source `online|manual|public_form|walk_in`, reason?, internalNotes?, createdBy, cancelledReason?, cancelledBy?, checkedInAt?, startedAt?, completedAt?, createdAt, updatedAt)
  - status: `requested | confirmed | checked_in | in_consultation | completed | cancelled | no_show`
- `AppointmentEvent` (id, appointmentId, type `created|confirmed|checked_in|started|completed|cancelled|no_show|rescheduled|note`, fromStartsAt?, toStartsAt?, actorId, note?, at)
- `PublicBookingRequest` (id, reference, name, phone, departmentName, preferredDate, note?, status `new|converted|dismissed`, convertedAppointmentId?, createdAt): from the homepage form.
- `RescheduleRequest` (id, appointmentId, requestedBy, preferredStartsAt, note?, status `pending|approved|declined`, handledBy?, handledAt?, responseNote?, createdAt)
- `AvailabilityRule` (id, doctorId, weekday 0-6, startTime `HH:mm`, endTime, slotMinutes, isActive)
- `TimeOff` (id, doctorId, startsAt, endsAt, reason?)
- `Consultation` (id, appointmentId?, patientId, doctorId, visitDate, chiefComplaint, history?, examination?, vitals? {heightCm, weightKg, bpSystolic, bpDiastolic, pulse, tempC, spo2}, diagnosis, plan, followUpDate?, followUpNotes?, createdAt, updatedAt)
- `FollowUp` (id, patientId, doctorId, consultationId, dueDate, status `due|scheduled|done|missed`, appointmentId?, notes?)
- `Prescription` (id, patientId, doctorId, consultationId?, issuedAt, status `draft|issued|void`, advice?, sharedWithPatient, items: PrescriptionItem[])
- `PrescriptionItem` (id, medicine, dosage, frequency, duration, route?, instructions?)
- `PatientDocument` (id, patientId, uploadedBy, kind `lab_report|imaging|prescription_scan|consent|other`, title, fileName, mimeType, sizeBytes, blobKey, sharedWithPatient, notes?, createdAt)
- `Notification` (id, userProfileId, kind, title, body, link?, readAt?, createdAt)
- `SiteContent` (draft and published snapshots: announcement {enabled, text, linkLabel?, linkHref?}, heroSlides[3] {headline, subtext}, stats[4] {value, suffix, label}, clinic {phone, email, address, hoursText}, testimonials[] {id, name, text, rating, visible}, faq[] {id, question, answer, visible}; plus `publishedAt`, `publishedBy`, version history)
- `FeedbackEntry` (id, rating 1-5, name?, message?, createdAt, source `homepage`)
- `Settings` (clinic profile, working hours per weekday, appointment rules {defaultSlotMinutes, bookingWindowDays, minLeadMinutes, autoConfirmOnline, cancelCutoffHours, allowSameDayDuplicate}, session {idleTimeoutMinutes}, notification toggles)
- `AuditEntry` (id, at, actorProfileId?, actorRole?, action, entity, entityId?, summary, meta?)

### 4.6 Appointment rules (enforced in the provider, covered by unit tests)
- Slots for a doctor on a date = availability rules for that weekday, cut into `slotMinutes`, minus time off, minus slots overlapping an active appointment (`requested, confirmed, checked_in, in_consultation`), minus past slots and slots inside `minLeadMinutes` (lead time applies to online bookings only), inside clinic working hours, within `bookingWindowDays`.
- Duplicate prevention: (a) no overlapping active appointments for the same doctor; (b) no overlapping active appointments for the same patient; (c) one active appointment per patient per doctor per day unless staff/admin explicitly confirm an override. Violations throw `DataError('conflict')` with a human message.
- Online patient booking: status `confirmed` when `autoConfirmOnline`, else `requested`.
- Allowed status transitions: requested→confirmed|cancelled; confirmed→checked_in|cancelled|no_show; checked_in→in_consultation|cancelled|no_show; in_consultation→completed. Anything else is a `validation` error.
- Reschedule keeps the appointment id, changes the time, appends a `rescheduled` event, re-runs conflict checks, notifies patient and doctor.
- Every status change appends an `AppointmentEvent` and notifications to the affected patient and doctor.

### 4.7 Seed data (fictional)
About 48 patients with plausible Indian names (Telugu, Hindi, Urdu, Tamil mix), ages across children to seniors, Hyderabad addresses; 2 of them have portal accounts. About 320 appointments spread over the last 90 days and next 14 days with a realistic status mix, weighted toward dermatology; consultations for most completed visits with speciality-appropriate, clearly generic notes; about 120 prescriptions; allergies for roughly 1 in 5 patients; history items; follow-ups in all states; 30 documents with small generated placeholder files; public requests (6 new), reschedule requests (3 pending), feedback entries (25), notifications, 400+ audit entries. Staff: 1 admin, 2 front desk. All patient and staff names are invented. Doctor schedules are demo guesses and labelled as such in Scheduling.

## 5. Homepage bridge contract (plain JS, no build)
- `localStorage['divi.publicRequests.v1']` = JSON array of `{type:'booking'|'feedback', id, createdAt, payload}`. The homepage appends when the appointment form or feedback form is submitted successfully. The existing WhatsApp / mailto behaviour stays exactly as is.
- `localStorage['divi.siteContent.v1']` = published `SiteContent` JSON. `site-bridge.js` applies it after `i18n.js` runs: English text of mapped `[data-i18n]` elements (and their stored English fallback), stat numbers, announcement bar (new, hidden unless enabled), testimonials. Telugu/Hindi stay from `i18n.js` unless the key is not overridden. If the key is missing or invalid, the homepage renders exactly as today.
- Homepage gets two small entry points only: a "Patient login" link in the top bar and "Book online" wording where appropriate, both pointing to `app/#/login` and `app/#/patient/book`. No section may be removed or restyled.

## 6. Module acceptance criteria (short form)

Admin
- Overview: today KPIs (appointments, waiting, in consultation, completed, new patients this week, pending requests), today's timeline by doctor, live queue, items needing action (public requests, reschedule requests, due follow-ups), 14-day trend, department mix, quick actions.
- Appointments: table with search, filters (date range, doctor, department, status, source), sort, pagination, CSV export; calendar with day (doctor columns), week and month views; manual booking dialog (find or create patient, department, doctor, date, slot picker); detail drawer with timeline and status actions; reschedule; cancel with reason; requests inbox for public requests (convert to appointment or dismiss) and reschedule requests (approve or decline); conflict errors shown clearly.
- Patients: directory (search by name, MRN, phone; filters; sort; pagination; add patient with validation and duplicate-phone warning). Patient 360: header with key facts and allergy flags; tabs for overview, appointments, consultations, prescriptions, history and allergies, documents, follow-ups, activity (audit for this patient); role-aware (staff do not see clinical notes).
- Records: cross-patient browser for documents and consultations with filters, upload with drag and drop, share toggle, secure open (provider checks access, logs to audit).
- Prescriptions: list with filters, view, print layout with clinic letterhead, void (doctor only), share toggle.
- Doctors: list and profile editor, department assignment, activate/deactivate, create portal account.
- Departments: CRUD, ordering, active toggle, doctor counts.
- Scheduling: weekly availability editor per doctor, time off, coverage overview across doctors, conflict warnings against booked appointments.
- Staff: CRUD, roles, activate/deactivate, reset password, last login.
- Reports: date range, appointments trend, by department, by status, by source, hour-of-day heatmap, doctor utilisation, new vs returning, no-show and cancellation rates, demographics, follow-up compliance, feedback rating trend; chart interactions (tooltips, legend toggle, click through to filtered appointments); CSV export.
- Notifications: inbox, mark read, broadcast composer (audience by role), delivery log, toggles.
- Website: edit draft content (see `SiteContent`), preview against the real homepage, publish, version history with restore, feedback inbox with rating summary.
- Settings: clinic profile, working hours, appointment rules, session settings, read-only permission matrix, demo data reset and JSON export.
- Audit: filterable, searchable, paginated log with detail view and CSV export.
- Shell: collapsible minimal sidebar, breadcrumb, global search, command palette (Ctrl/Cmd+K: navigation, actions, patient/appointment/doctor search), notification bell, account menu, keyboard focus styles.

Doctor portal
- Today: schedule timeline, queue, start consultation, mark no-show, daily stats.
- Schedule: day and week calendar of own appointments.
- Patients: assigned patients list, authorised Patient 360 (no admin-only data).
- Consultation workspace: notes editor (complaint, history, exam, vitals, diagnosis, plan, follow-up), allergies in view, prescription builder (rows, common-medicine suggestions, advice, share with patient), complete visit, print.
- History: searchable past consultations.
- Availability: own weekly hours and time off.

Patient portal (mobile first)
- Register, log in, forgot password.
- Home: next appointment, quick actions, recent prescriptions and reports, notifications.
- Book: department → doctor → date → slot → confirm, with duplicate and conflict handling, link to the homepage quiz.
- Appointments: upcoming (request reschedule, cancel until cutoff), past with visit outcome.
- Prescriptions: shared prescriptions, view and print.
- Reports: shared documents, view and download.
- Profile: personal details, emergency contact, allergies (read only), change password.

## 7. Quality bar
- TypeScript strict. `npm run typecheck`, `npm run lint`, `npm run test` (vitest) and `npm run build` pass at the end of every task for the files you own.
- Forms: react-hook-form + zod, inline errors, disabled submit while pending, toast on success, readable message on `DataError`.
- Every list has loading, empty and error states. Destructive actions confirm.
- Accessibility: semantic landmarks, labelled controls, visible focus, keyboard-operable dialogs/menus/calendar, contrast AA on white.
- Responsive: 1440, 1024, 768, 390 px. No horizontal page scroll. Tables collapse sensibly (priority columns, row detail) on small screens.
- Motion: subtle (150 to 250 ms, ease from tokens), respects `prefers-reduced-motion`. Nothing bounces.
- Copy: plain, sentence case, no filler, no exclamation marks. Buttons say what they do.
- Follow `docs/DESIGN_SYSTEM.md` for all visual decisions and `docs/PLATFORM.md` for code conventions once they exist.

## 8. Working environment notes
- Windows 11. Node 24, npm 11, Python 3 (no PIL), Git Bash and PowerShell. Microsoft Edge is installed (use it for headless checks and Playwright `channel: 'msedge'`).
- When several contributors work at once: use the dev-server port given in your prompt with `--strictPort`, stop any server you start, do not run `npm install` unless your prompt says you own dependencies, and when `tsc` reports errors in files you do not own, ignore them (a peer may be mid-edit) and re-check later.
- Bash heredocs with complex quoting are unreliable here: write helper scripts to files and run them.
