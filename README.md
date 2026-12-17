# Portfolio: Jireh Keith P. Delideli

Next.js 16 portfolio with a violet/black Liquid Glass theme and a private admin dashboard. See `PRD.md`.

## Stack

- Postgres (`DATABASE_URL`). In development, if unset, an embedded PGlite database is used (`.data/`).
- Photos: Vercel Blob (`BLOB_READ_WRITE_TOKEN`). In development, if unset, files go to `public/uploads/`.
- Auth: bcrypt password hash, signed HTTP-only session cookie (2 h sliding expiry), DB-backed login rate limit.

## Setup

1. Copy `.env.example` to `.env.local` and fill it in (`SESSION_SECRET` is required: `openssl rand -hex 32`).
2. Create the admin account (the only way to create one; there is no sign-up):

   ```powershell
   $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a-long-password"; npm run seed
   ```

   Tables are created automatically on first connection. Re-running `seed` updates the admin's email and password.
3. `npm run dev`, then sign in at `/login`.

## Deploy to Vercel

Add a Postgres integration (for example Neon) and a Blob store (public) to the project so `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` are set, add `SESSION_SECRET`, deploy, then run `npm run seed` locally against the production `DATABASE_URL`.
