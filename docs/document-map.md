# Document Map

## Product Map

The system replaces manual result processing with a role-driven web workflow across five actors:

- `student` views approved results, GPA/CGPA, transcript, and course registration state.
- `lecturer` enters scores and submits results.
- `hod` reviews submitted departmental results.
- `registry` manages records, performs final approvals, and generates reports.
- `admin` manages users, audit visibility, backups, and system configuration.

## Domain Map

### Core entities

- `users` stores login identity, role, activation state, and audit-facing metadata.
- `departments` stores canonical department identity, code, faculty, and activation state.
- `students` extends a user with matric number, programme, department, level, and biodata.
- `courses` defines the academic offering, ownership, and semester metadata.
- `registrations` links students to courses per session and semester.
- `results` stores CA, exam score, computed totals, grade metadata, and approval state.
- `audit logs` records high-risk actions such as approvals, overrides, updates, and deletes.
- `system config` controls active session, credit limits, and result-entry windows.

### Workflow spine

1. Registry opens an academic session and maintains base records.
2. Students register courses within credit limits.
3. Lecturers enter and validate scores as drafts.
4. Lecturers submit results to HOD review.
5. HOD verifies or rejects.
6. Registry approves or rejects.
7. Approved results become visible and immutable except via admin override.

## Repo Map

- `apps/api`
  - `src/config` environment and database connection
  - `src/middleware` auth, RBAC, and error pipeline
  - `src/models` Mongo models
  - `src/routes` HTTP endpoints
  - `src/services` domain logic
  - `src/utils` shared helpers like grading and JWT
  - `tests` Jest coverage for core rules
- `apps/web`
  - `src/components` route and layout primitives
  - `src/context` authentication state
  - `src/lib` API client
  - `src/pages` route-level screens
- `docs`
  - phased roadmap
  - implementation maps
  - current phase scope

## Implementation Map

### Phase 1

- Repo setup
- Express + React app scaffolds
- JWT auth foundation
- Protected routing and role-aware dashboard shell
- grading utilities and first backend tests

### Phase 2

- student CRUD
- department CRUD
- course CRUD
- course registration
- student academic history views

### Phase 3

- lecturer score entry
- score validation
- result submission, HOD verification, and registry approval
- published student result views
- audit-backed locking and override rules

### Phase 4

- reports and transcript generation
- admin management surfaces
- session configuration
- audit log exploration

### Phase 5

- full test expansion
- deployment hardening
- backup/restore workflow
- production monitoring and release readiness

## Current Working Agreement

The codebase starts with a monorepo shape so each phase adds modules into an already-stable foundation instead of forcing a later restructure.
