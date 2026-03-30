# DoseCare

DoseCare is a full-stack medicine tracking starter built with Angular `21.2.x`, Node.js + Express, and Supabase Postgres. It gives you a solid portfolio-ready baseline for authentication, family member management, medicines, schedules, dose tracking, and caregiver invite preparation.

## Stack

- Frontend: Angular 21 standalone app
- Backend: Node.js + Express 5
- Database: Supabase Postgres
- Auth: JWT
- Styling: Custom responsive SCSS

## Project Structure

```text
DoseTrack/
├── frontend/   # Angular app
└── backend/    # Express API + SQL schema
```

## Features Included

- Register and login with JWT
- Protected Angular routes with auth interceptor
- Family member CRUD starter
- Medicine inventory starter
- Schedule creation and daily schedule view
- Dose tracking with taken/missed/skipped states
- Dashboard summary endpoint
- Caregiver invite token storage
- Supabase-friendly SQL schema

## Quick Start

### 1. Backend setup

```bash
cd backend
copy .env.example .env
```

Update `.env` with your Supabase Postgres connection string and JWT secret.

Run the database schema:

```bash
npm install
npm run db:init
```

Start the API:

```bash
npm run dev
```

The health check is available at `http://localhost:4000/health`.

### 2. Frontend setup

```bash
cd frontend
npm install
npm start
```

The Angular app runs at `http://localhost:4200`.

## Environment Setup

Frontend environment files:

- `src/environments/environment.local.ts`
  Use for your local machine and local backend like `http://localhost:4000/api`
- `src/environments/environment.development.ts`
  Use for a shared development server or deployed dev API
- `src/environments/environment.ts`
  Use for production values

Frontend commands:

```bash
npm run start:local
npm run start:development
npm run build:local
npm run build:development
```

Backend template:

- `backend.env.example`
  Copy this into your future backend project as `.env`

## Main API Routes

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/members
POST   /api/members

GET    /api/medicines
POST   /api/medicines

GET    /api/schedules/today
POST   /api/schedules

POST   /api/doses/mark-taken
GET    /api/doses/history

GET    /api/dashboard/summary
POST   /api/invites/caregiver
```

## Supabase Notes

- Use the direct Postgres connection string from your Supabase project.
- SSL is automatically enabled in the backend when the connection string contains `supabase.co`.
- The SQL schema lives in [backend/src/db/schema.sql](/d:/New_clone/DoseTrack/backend/src/db/schema.sql).

## Verification Completed

- Frontend build: `npm run build`
- Backend syntax check: `npm run check`
- Backend health check: `GET /health`

## Good Next Steps

- Add reminder notifications
- Add real email delivery with Resend or SMTP
- Convert caregiver invites into acceptance flows
- Add PWA support and offline caching
- Add analytics charts and adherence reports
