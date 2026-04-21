# Student Result Management System

Web-based Student Result Management System for a Nigerian tertiary institution, based on the supplied NITT specification.

## Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + MongoDB (Mongoose)
- Auth: JWT + RBAC
- Testing: Jest

## Repository Layout

- `apps/web` - React frontend
- `apps/api` - Express API
- `docs` - project maps, architecture, and phased delivery plan

## Phase Status

This repo now contains the first four implementation phases:

- workspace and app scaffolding
- API bootstrap with auth, JWT middleware, RBAC helpers, academic records, result workflow, reporting, PDF export, audit logs, and admin/config APIs
- React app shell with login flow, route protection, role-aware dashboards, result views, reports, user management, audit logs, and settings pages
- documentation map and phased implementation plan

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

3. Start MongoDB locally, then seed everything in one command:

```bash
npm run seed:all
```

This runs the default admin seed first, then the sample academic data chain.

4. If you want to run them separately:

```bash
npm run seed:admin --workspace @srms/api
npm run seed:demo --workspace @srms/api
```

You can also run the seeds individually with `seed:staff`, `seed:departments`, `seed:courses`, `seed:lecturers`, `seed:students`, `seed:registrations`, and `seed:results`.

5. Run both apps:

```bash
npm run dev
```

## Default Admin Seed

- Username: `admin`
- Password: `ChangeMe123!`
- Role: `admin`

## Sample Seed Accounts

- Lecturer login example: username `fatima.bello`, password `Lecturer123!`
- Registry login example: username `registry.office`, password `Registry123!`
- HOD login example: username `hod.transport`, password `HodOffice123!`
- Student login example: matric number generated during seed, password `Student123!`

Change these values in `apps/api/.env` before using this outside local development.

## Docs

- [Document Map](/Users/ahmadyusuf/Desktop/Personal/SB/docs/document-map.md)
- [Architecture Map](/Users/ahmadyusuf/Desktop/Personal/SB/docs/architecture-map.md)
- [Auth Flow Map](/Users/ahmadyusuf/Desktop/Personal/SB/docs/auth-flow-map.md)
- [Phase Plan](/Users/ahmadyusuf/Desktop/Personal/SB/docs/phase-plan.md)
- [Phase 01 Foundation](/Users/ahmadyusuf/Desktop/Personal/SB/docs/phase-01-foundation.md)
- [Phase 02 Records And Registration](/Users/ahmadyusuf/Desktop/Personal/SB/docs/phase-02-records-and-registration.md)
- [Phase 03 Result Workflow](/Users/ahmadyusuf/Desktop/Personal/SB/docs/phase-03-result-workflow.md)
- [Phase 04 Reporting And Administration](/Users/ahmadyusuf/Desktop/Personal/SB/docs/phase-04-reporting-and-administration.md)
# PROJECTABUZARIA
# PROJECTABUZARIA
