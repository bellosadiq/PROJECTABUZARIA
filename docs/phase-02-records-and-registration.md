# Phase 02 Records And Registration

## Scope

This phase extends the foundation into academic record management by introducing departments, students, courses, and semester registration.

## Added In Code

- `students` model, validation, service, controller, and routes
- `courses` model, validation, service, controller, and routes
- `departments` model, validation, service, controller, and routes
- `registrations` model, validation, service, controller, and routes
- student matric number auto-generation with NITT-style identifiers
- `system config` bootstrap for active session and semester credit limits
- repeatable seed scripts for departments, courses, lecturers, students, and registrations
- frontend pages for:
  - department management
  - student records overview
  - course catalogue
  - student course registration
  - record creation and editing surfaces for students and courses

## What This Enables

- registry and admin users can manage student records through live endpoints
- registry and admin users can maintain courses and assign lecturers
- student records no longer require manual usernames or manual matric entry
- students can register courses against active-session and credit-limit rules
- local development can be bootstrapped with realistic academic demo data
- later result entry can now rely on registered courses and student records

## Still Pending Inside Phase 02

- create and edit forms in the frontend for students and courses
- richer filtering and search controls
- registry registration management tools
- dedicated system config screens for opening or closing registration
