# Auth Flow Map

## Current Phase-1 Flow

### Login

- Frontend form collects `identifier`, `password`, and `role`.
- Backend validates payload shape and role membership.
- Backend checks:
  - user exists
  - user is active
  - password matches
  - selected role matches stored role
- Student role resolves identity by `matricNumber`.
- Staff roles resolve identity by `username`.
- Backend returns:
  - signed JWT
  - serialized user object

### Session Restore

- Frontend reads token from local storage on boot.
- Frontend requests `GET /api/auth/me` with `Authorization: Bearer <token>`.
- Backend verifies JWT, loads the user, and rejects inactive accounts.

### Logout

- Frontend calls `POST /api/auth/logout`.
- Frontend clears local token and user state regardless of network outcome.
- Backend currently acknowledges logout without token revocation persistence.

## Security Rules Already Applied

- passwords are expected to be bcrypt hashes in storage
- JWT verification happens server-side
- route access is protected by backend middleware
- role checks are separate from authentication checks
- user serialization excludes password hashes from responses

## Next Auth Steps

- forgot-password token flow
- reset-password endpoint
- optional token blacklist or refresh-token strategy
- audit logging for authentication events
