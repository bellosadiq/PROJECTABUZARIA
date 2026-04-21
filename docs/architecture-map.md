# Architecture Map

## Monorepo Shape

- `apps/api` owns authentication, business rules, persistence, and role enforcement.
- `apps/web` owns route rendering, session state, and role-aware presentation.
- `docs` keeps the implementation map close to the code so scope decisions stay visible.

## Backend Layers

### Entry

- `src/server.js` starts the API process.
- `src/app.js` wires middleware and top-level routes.

### Configuration

- `src/config/env.js` normalizes environment variables.
- `src/config/database.js` manages the MongoDB connection.

### HTTP

- `src/routes` maps URL paths to controllers.
- `src/controllers` receives requests and shapes responses.
- `src/middleware` handles authentication, authorization, and error formatting.

### Domain

- `src/services` contains multi-step business logic.
- `src/models` defines Mongo schemas.
- `src/utils` contains cross-cutting helpers like JWT and grading.
- `src/validators` protects service/controller entry points.

## Frontend Layers

### App Shell

- `src/App.jsx` defines routes.
- `src/components/AppShell.jsx` provides the secured workspace shell.
- `src/components/ProtectedRoute.jsx` blocks unauthenticated access.

### Session

- `src/context/AuthContext.jsx` restores, stores, and clears auth state.
- `src/lib/api.js` centralizes API access and auth headers.

### Screens

- `src/pages/LoginPage.jsx` handles sign-in.
- `src/pages/DashboardPage.jsx` provides the phase-1 role-aware landing surface.
- `src/pages/PlaceholderPage.jsx` marks routes reserved for later phases.

## Request Flow

1. User submits login form in the frontend.
2. Frontend posts credentials to `POST /api/auth/login`.
3. Backend validates payload, checks bcrypt password, signs JWT, and returns user metadata.
4. Frontend stores the token and bootstraps the session through `GET /api/auth/me`.
5. Protected routes render only when `AuthContext` holds a valid authenticated user.

## Expansion Path

- Phase 2 adds student, course, and registration models plus CRUD APIs.
- Phase 3 adds result workflow services and state transitions.
- Phase 4 adds reports, audit visibility, and operational controls.

