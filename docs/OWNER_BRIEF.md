# DIVI 2.0: EXISTING WEBSITE EVOLUTION (owner's brief, verbatim)

You are working on an EXISTING, CUSTOM-BUILT website for DIVI Speciality Clinics.

IMPORTANT: Do not redesign the entire website from scratch.

First inspect the existing codebase, HTML, CSS, JavaScript, assets, interactions and design system.

The current website already includes:
- Interactive 3D speciality orbit.
- 3D skin anatomy explainer.
- Animated laser skin repair visualization.
- Interactive speciality quiz.
- Doctor profiles.
- Before/after comparison slider.
- Gallery and lightbox.
- Multilingual support.
- Appointment booking through WhatsApp.
- Patient feedback system.

Preserve these features and their existing functionality.

## DESIGN PRESERVATION

Maintain:
- White-only visual theme.
- Existing plum accent palette.
- Cormorant Garamond display typography.
- Noto Sans body typography.
- Premium editorial layout.
- Existing 3D visual identity.
- Smooth, polished motion.
- Responsive behaviour.

Do not replace existing sections with generic cards or templates.

Do not introduce unnecessary dark themes, excessive gradients or childish visual effects.

## THE BIG UPGRADE

Transform DIVI into a complete healthcare digital platform.

Add four new experiences:

1. Public website.
2. Patient portal.
3. Doctor portal.
4. Hospital admin dashboard.

## ADMIN DASHBOARD DESIGN

Create a premium white-theme SaaS interface.

Use:
- Minimal sidebar navigation.
- Plum accent colour.
- Sophisticated typography.
- Elegant tables.
- Interactive charts.
- Beautiful calendar.
- Subtle transitions.
- Command palette.
- Global search.
- Responsive layouts.

Build these modules:

- Dashboard overview.
- Appointment management.
- Patient directory.
- Patient 360 profiles.
- Medical records.
- Prescriptions.
- Doctor management.
- Department management.
- Doctor scheduling.
- Staff management.
- Reports and analytics.
- Notifications.
- Website content management.
- System settings.

## APPOINTMENTS

Create a complete appointment system with:
- Online bookings.
- Manual bookings.
- Calendar view.
- Daily and weekly schedules.
- Doctor availability.
- Appointment status tracking.
- Rescheduling.
- Cancellation.
- Search and filters.
- Duplicate booking prevention.

## PATIENT RECORDS

Create individual patient profiles with:
- Personal details.
- Medical history.
- Appointment history.
- Consultation notes.
- Prescriptions.
- Allergies.
- Uploaded reports.
- Documents.
- Follow-up history.

Use secure, role-based access.

## DOCTOR PORTAL

Doctors should be able to:
- View daily appointments.
- View assigned patients.
- Access authorized patient records.
- Add consultation notes.
- Create prescriptions.
- Manage availability.
- View consultation history.

## PATIENT PORTAL

Patients should be able to:
- Register and log in.
- Book appointments.
- View upcoming appointments.
- Request rescheduling.
- View previous appointments.
- Access shared prescriptions.
- View uploaded reports.
- Update profile information.

## FUNCTIONAL REQUIREMENTS

Implement real authentication, database integration, CRUD operations, role-based permissions, form validation, secure document access, audit logs and error handling.

Use PostgreSQL/Supabase where suitable.

Use fictional demo records during development.

## DEVELOPMENT RULES

1. Inspect the existing project before modifying anything.
2. Preserve all existing working sections.
3. Never delete an existing feature without explicit approval.
4. Reuse the existing design tokens and CSS variables.
5. Keep the current homepage intact unless an improvement is necessary.
6. Build new dashboard routes separately.
7. Keep the application modular.
8. Ensure existing interactions continue working.
9. Optimize 3D animations and image performance.
10. Test desktop, tablet and mobile layouts.

The objective is not to create another hospital template.

The objective is to evolve DIVI into a premium, distinctive healthcare technology platform while preserving the creative identity of the existing website.

---

## Owner's later answers (binding)

- Database: "No database yet". Build the portals against local mock data only. No real login or saved records until a database is added later.
- Portal stack: React + shadcn/ui in a separate `/platform` folder (Vite, React, TypeScript). Homepage stays plain HTML/CSS/JS.
- Theme: white only. Do not add a dark theme option.
