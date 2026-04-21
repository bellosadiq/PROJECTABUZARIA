# Phase Plan

## Phase 1 - Foundation And Authentication

Goal: establish the technical base and the first usable end-to-end flow.

Deliverables:

- monorepo workspace with web and API apps
- Mongo connection and environment conventions
- `users` model and auth service
- JWT login and authenticated user bootstrap endpoint
- role-based route guards on backend and frontend
- dashboard shell per role
- grading and validation utilities with Jest coverage

Exit criteria:

- a seeded admin can log in
- protected routes redirect unauthenticated users
- API health and auth endpoints run locally
- test suite passes

## Phase 2 - Academic Records And Registration

Goal: deliver the institutional data layer needed before results can flow.

Deliverables:

- student CRUD and filtering
- course CRUD and lecturer assignment
- course registration model and endpoints
- credit-limit validation and session checks
- student profile and registration pages

Exit criteria:

- registry can maintain students and courses
- students can register courses within configured limits
- frontend pages are wired to live APIs

## Phase 3 - Result Workflow Core

Goal: implement the heart of the system from draft score entry to publication.

Deliverables:

- lecturer score entry grid
- server-side score validation and grade computation
- submission, verification, approval, and rejection flows
- per-course result views
- student approved-result pages
- approval sequencing and result locking

Exit criteria:

- lecturer to HOD to registry workflow works without step skipping
- approved results are visible to the student
- edits on approved results require explicit override logic

## Phase 4 - Reporting And Administration

Goal: operationalize the system for registry and admin usage.

Deliverables:

- result sheet PDF
- semester statement and transcript generation
- class summaries and analytics
- admin user management
- audit log APIs and screens
- academic session configuration

Exit criteria:

- registry can generate official outputs
- admins can manage users and inspect audit history

## Phase 5 - Hardening And Deployment

Goal: move from feature completeness to release readiness.

Deliverables:

- broader API and UI test coverage
- Postman collection and smoke checks
- PM2 and Nginx deployment guides
- backup and restore runbook
- error logging, observability, and release checklist

Exit criteria:

- staging deployment is repeatable
- operational procedures are documented
- critical happy-path and access-control cases are covered

