# Daybook frontend

React + TypeScript frontend for the NestJS notes API in `../nestjs`.

## Features

- Email-first registration with verification, resendable setup links, and JWT sign-in
- Forgot-password and token-based password-reset flows
- Protected routes for authenticated users and an admin-only dashboard
- Create, search, edit, and delete personal notes
- Redux Toolkit slice and async thunks for notes, with a live total-notes header badge
- Admin user directory with total, member, and administrator counts
- Responsive layout for desktop and mobile

## Run locally

1. Start the NestJS API from `../nestjs` (default: `http://localhost:3000`).
2. Install and start this frontend:

   ```powershell
   npm install
   npm run dev
   ```

3. Open the Vite URL shown in the terminal (default: `http://localhost:5173`).

The API base URL defaults to `http://localhost:3000/api`. To override it, add a
`.env` file in this directory:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

The API must allow the frontend origin through CORS. Registration creates a
regular `USER`; administrator access must be assigned through the backend.

Email-based registration and password recovery require the backend SMTP settings
to be configured (`MAIL_HOST` and `MAIL_FROM`, plus provider credentials when
required). Set the backend `FRONTEND_URL` to this app's origin so emailed
registration and reset links return to the correct frontend. The default local
origin is `http://localhost:5173`.

The registration flow starts with an email request, then completes from the
emailed link at `/complete-registration?token=...`. Password recovery sends a
reset link to `/reset-password?token=...`; the app also supports resending
pending registration links. Registration and password reset do not sign users
in automatically; sign in after completing either flow.
