# CareSync Frontend

CareSync is a responsive telehealth and specialist care interface built with Next.js App Router, React, TypeScript, and Tailwind CSS. It connects to the CareSync Express API and uses the backend’s HttpOnly authentication cookie.

## Requirements

- Node.js 20 or newer
- npm
- A running CareSync backend, or the deployed API

## Setup

Install dependencies and create a local environment file:

```bash
npm install
```

Create `.env.local` in this directory:

```env
NEXT_PUBLIC_API_URL=https://care-sync-a10-backend.vercel.app/api
```

For a local backend, use its local API origin, for example `http://localhost:5000/api`. The backend must allow the frontend origin in CORS and credentialed requests. Keep private API keys in the backend environment; `NEXT_PUBLIC_*` values are visible to browsers.

## Development and production checks

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm start
```

The development server defaults to `http://localhost:3000`.

## Main routes

- `/` — landing page and featured directory content
- `/doctors` and `/doctors/[doctorId]` — searchable specialists and profiles
- `/departments` — active care departments
- `/login` and `/register` — patient and doctor account access
- `/dashboard/patient` — appointments and payment history
- `/dashboard/operator` — schedule, patient queue, and analytics
- `/dashboard/admin` — platform overview and doctor applications
- `/ai-assistant` — patient-only general health information assistant
- `/profile` — authenticated account profile and photo
- `/about` and `/contact` — information and support request pages

Private API calls include browser credentials so the backend can read its HttpOnly session cookie. The browser never reads or stores the JWT. Dashboard components fetch private data after the session check.

## Deployment

Deploy the project as a Next.js application (Vercel works with the current App Router configuration). Set `NEXT_PUBLIC_API_URL` to the backend API base URL in the deployment environment, then rebuild. Configure the backend CORS allowlist to include the deployed frontend origin and keep cookie credentials enabled. Configure database, payment, AI, and image hosting secrets only in the backend environment.

## Current backend contract limits

- Payment history is available at the authenticated `GET /api/payments/my` endpoint.
- Admin transaction and user account management use admin-only `GET /api/payments/admin` and `GET/PATCH /api/users/admin` routes.
- The backend does not expose license document uploads or medical history/symptom records.
- Payment records do not include a backend-generated receipt file; CareSync invoice downloads are generated from the authenticated patient’s payment record in the frontend.

