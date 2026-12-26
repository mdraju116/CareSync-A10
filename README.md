# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

CareSync is a responsive telehealth and specialist care interface built with Next.js App Router, React, TypeScript, and Tailwind CSS. It connects to the CareSync Express API for directory data, authentication, appointments, payments, and role-specific workflows.

## Project links

- **Live site:** [caresync-healthcare.vercel.app](https://caresync-healthcare.vercel.app)
- **Backend:** [care-sync-a10-backend.vercel.app](https://care-sync-a10-backend.vercel.app)
- **GitHub repository:** [mdraju116/CareSync-A10](https://github.com/mdraju116/CareSync-A10)

## Routes

| Route | Access | Features |
| --- | --- | --- |
| `/` | Public | Landing page, featured directory content, and a carousel of latest patient reviews |
| `/doctors` | Public | Search, filters, and pagination |
| `/doctors/[doctorId]` | Public | Doctor profile, availability, and save control for patients |
| `/reviews` | Public | Paginated patient reviews from completed appointments |
| `/departments` | Public | Active departments with links to filtered doctors |
| `/login`, `/register` | Public | Patient and doctor account access |
| `/dashboard/patient` | Patient | Booking analytics and saved specialists |
| `/dashboard/patient/appointments` | Patient | Upcoming, completed, and cancelled visits with doctor search and status filtering |
| `/dashboard/patient/payment-history` | Patient | Payment history and invoice downloads |
| `/dashboard/operator` | Doctor | Appointment analytics |
| `/dashboard/operator/payment-history` | Doctor | Appointment transactions |
| `/dashboard/operator/my-patient` | Doctor | Upcoming and completed patient visits with patient search and status filtering, appointment rescheduling, consultation notes, prescriptions, and downloads for completed online visits |
| `/dashboard/video-consultation/:appointmentId` | Appointment patient or assigned doctor | Authenticated JaaS video consultation for an active paid online appointment |
| `/dashboard/operator/reviews` | Doctor | Approved patient reviews and rating summary for the signed-in doctor |
| `/dashboard/admin` | Admin | Doctor application review, pending doctor, open support, and pending review counts, verification, analytics, and top specialist rankings by verified paid appointments |
| `/dashboard/admin/departments` | Admin | Add, edit, and remove doctor departments |
| `/dashboard/admin/appointments` | Admin | Total, active, completed, and cancelled appointment counts, plus per-doctor counts of backend-verified paid appointments |
| `/dashboard/admin/transactions` | Admin | Paginated transaction audit, global paid revenue, and successful transaction count (paid only) |
| `/dashboard/admin/support` | Admin | Paginated support inbox with manual refresh and request closing |
| `/dashboard/admin/reviews` | Admin | Paginated patient review requests with approval and rejection controls |
| `/ai-assistant` | Patient | General health information and directory suggestions |
| `/profile` | Signed in | Profile details and photo management |
| `/about`, `/contact` | Public | Product information and support requests |

## Project structure

```text
care-sync/
|-- documentation/        # Assignment brief and development plans
|-- public/               # Static assets
|-- src/
|   |-- app/              # App Router routes, layouts, and contact API route
|   |   |-- (auth)/       # Login and registration
|   |   |-- (dashboard)/  # Patient, doctor, and admin dashboards
|   |   `-- (public)/     # Homepage, directory, reviews, and public pages
|   |-- components/       # Shared auth, layout, UI, and state components
|   |-- features/         # Domain workflows and feature interfaces
|   |-- lib/              # API clients, utilities, and document helpers
|   |-- providers/        # Authentication and theme providers
|   `-- types/            # Shared TypeScript types
|-- .env.example          # Environment variable template
|-- caresync_demo_doctors.json
|-- components.json       # UI component configuration
|-- eslint.config.mjs
|-- next.config.ts
|-- package.json
|-- package-lock.json
|-- tsconfig.json
`-- README.md
```

App Router files define routes and compose feature components. Reusable UI belongs in `src/components`, domain workflows in `src/features`, and shared API clients and utilities in `src/lib`.



## Requirements

- Node.js 20 or newer
- npm
- A running CareSync backend or the deployed API

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` in this directory. For local development with the backend running on port 5000, use:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

To use the deployed backend from local development, change the value to `https://care-sync-a10-backend.vercel.app/api`. Set the same variable in the deployment environment to use the deployed API. The frontend uses one API base URL per dev server or build; restart the dev server after changing `.env.local`. The backend must allow the frontend origin in its credentialed CORS allowlist. Values prefixed with `NEXT_PUBLIC_` are exposed to browsers. Keep the `EMAIL_*` Nodemailer values in the frontend server environment, and never prefix them with `NEXT_PUBLIC_`.

For Google sign-in and patient registration, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in the frontend and the matching `GOOGLE_CLIENT_ID` in the backend. Add each frontend origin, such as `http://localhost:3000` and the deployed site, to the Google OAuth client’s authorized JavaScript origins. Google sign-up creates patient accounts; doctor registration still requires the doctor profile form.

## Development and checks

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm start
```

The development server defaults to `http://localhost:3000`. Run typecheck, lint, and build sequentially because Next.js generates type files during builds.


## API and authentication

Public server-rendered reads use `getApiData` from `src/lib/api-client.ts`. Browser requests use `requestAuth` from `src/lib/auth-client.ts`, which sets `credentials: "include"` so the browser sends the backend's HttpOnly `caresync_session` cookie. The frontend never reads or stores the JWT. The backend remains responsible for authorization on every private route.

The backend uses the roles `User` (patient), `Operator` (doctor), and `Admin` (administrator). Relevant private API routes include:

- Patient appointments: `GET /appointments/my/upcoming`, `GET /appointments/my/completed`, and `GET /appointments/my/cancelled`. A booking is confirmed after successful payment verification. Patients can cancel their own confirmed appointments; paid cancellations appear under Cancelled appointments. Unpaid pending and cancelled checkout attempts are hidden from patient appointment lists. Doctors see confirmed, in-progress, and completed visits in My Patients; unpaid Pending bookings are excluded. Doctors reschedule confirmed appointments from My Patients.
- Patient payments: `GET /payments/my` for paid and failed transactions/invoices; pending and cancelled checkout attempts are hidden. Failed attempts are labeled “Payment failed.” `POST /payments/initiate` starts SSLCommerz checkout, and `POST /payments/:appointmentId/abandon` releases an unpaid booking when the patient returns from checkout.
- Operator availability: `GET /slots/me`, `POST /slots`, `PATCH /slots/:slotId`, and `DELETE /slots/:slotId`. The private slot list includes each booked slot's appointment status.
- Operator appointments: `GET /appointments/operator/queue` returns upcoming and completed visits. Doctors can reschedule confirmed visits with `PATCH /appointments/:appointmentId/reschedule`; progress, attendance, consultation, and prescription routes manage visits. Doctors can issue up to two prescriptions per active or completed consultation, each with multiple medicines. Patient and doctor appointment cards offer prescription downloads for completed online visits.
- Operator analytics: appointment totals and monthly counts exclude unpaid Pending bookings and unpaid checkout cancellations. Paid cancellations remain included in the status totals.
- Online video consultations: the assigned doctor starts a paid online visit with `POST /appointments/:appointmentId/video/start`; the patient and assigned doctor receive room-scoped credentials through `POST /appointments/:appointmentId/video/access`. Only the assigned doctor can end the meeting with `POST /appointments/:appointmentId/video/end`. The backend requires a verified paid appointment and keeps the JaaS private key and JWT signing on the server.
- Consultation records: doctors save notes with PATCH /appointments/:appointmentId/consultation and upload PDF/JPG/JPEG/PNG attachments (up to 4 MB each) with POST /appointments/:appointmentId/consultation/attachments. The owning doctor can download attachments with GET and remove them with DELETE on /appointments/:appointmentId/consultation/attachments/:attachmentId; patient appointment responses omit notes and attachment metadata.
- Reviews: patients can submit one 1–5 star review per completed appointment with `POST /reviews`; reviews remain private until approved. `GET /reviews/my` identifies appointments already reviewed. Public review listings use paginated `GET /reviews` or `GET /reviews/doctor/:doctorId`.
- Review moderation: admins load pending reviews with `GET /reviews/admin/requests` and approve or reject with `PATCH /reviews/admin/:reviewId/status`.
- Payments and analytics: `GET /payments/operator` and `GET /analytics/operator` for doctors; `GET /payments/admin` and `GET /analytics/admin` for admins.
- Support: public contact submissions use `POST /contact`; admins load the paginated inbox with `GET /contact/admin` and close requests with `PATCH /contact/admin/:ticketId/close`.
- Admin review and account management: doctor application/status/verification routes, `GET /users/admin`, and `PATCH /users/:userId/admin`
- Profile: `GET /users/me`, `PATCH /users/me`, and `POST /users/me/avatar`

API responses use `{ success, message, data }`. Data-driven pages handle loading, empty, and error states. Check the backend route, controller, validation, and service before changing a request or response shape.

## Persistence and data limits

- Saved specialists are stored in this browser's local storage. They are not synchronized across devices.
- Downloadable invoices are generated from the authenticated patient's backend payment record and are available for records marked `Paid`. Missing doctor details are labeled in the invoice.
- The backend does not currently expose license document uploads or patient medical-history/symptom records. The interface does not claim to display those records.

## Deployment

Deploy as a Next.js application. Set `NEXT_PUBLIC_API_URL` to the backend API base URL in the deployment environment and rebuild. Add the deployed frontend origin to backend CORS configuration and keep cookie credentials enabled. Database, payment, AI, and image-hosting secrets belong only in the backend environment.

