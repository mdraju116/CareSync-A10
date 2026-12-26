<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## CareSync project conventions

- Keep App Router pages focused on route composition. Put reusable UI and client-side workflows in `src/features/` and shared primitives in `src/components/`.
- Inspect the backend route, controller, validation, and service contract before adding or changing API calls. Use `getApiData` for public server-side reads and `requestAuth` for browser requests that need the backend session cookie.
- API responses use `{ success, message, data }`. Handle loading, empty, and failure states in data-driven pages.
- Authentication is held in the backend's HttpOnly `caresync_session` cookie. Include credentials through `requestAuth`; never read, store, or expose a JWT in browser code.
- Keep role checks aligned with backend roles: `User` is a patient, `Operator` is a doctor, and `Admin` is an administrator. The backend remains the authority for access control.
- Consultation notes and attachments are doctor-only. Use the owning doctor's authenticated Operator routes: PATCH /appointments/:appointmentId/consultation, POST /appointments/:appointmentId/consultation/attachments, and the matching attachment GET and DELETE routes. Uploads support PDF, JPG, JPEG, and PNG files up to 4 MiB each. Never expose consultation notes, attachment metadata, or file links in patient-facing responses or UI; rely on backend ownership checks for access.
- Prescriptions are separate from consultation notes. Doctors issue them through POST /appointments/:appointmentId/prescription during an active or completed consultation, up to two per appointment, with one or more medicines per prescription. Fetch them through GET /appointments/:appointmentId/prescription, using authenticated requests and backend ownership checks. Show prescription downloads only for completed online appointments in patient and doctor appointment cards.
- Video consultations require a confirmed, paid Online appointment. The assigned doctor starts with POST /appointments/:appointmentId/video/start; the patient and assigned doctor get short-lived room credentials from POST /appointments/:appointmentId/video/access; only the assigned doctor ends the meeting with POST /appointments/:appointmentId/video/end. Use requestAuth, never expose JaaS signing secrets or room names in appointment cards, and show the patient a waiting state until the doctor starts.
- Do not invent fields or capabilities when the backend does not provide them. Explain missing data in the UI or ask before changing the backend contract.
- Keep the README aligned with the current backend routes and user workflows when appointment, payment, analytics, or dashboard features change. Patients can cancel their own confirmed appointments; paid cancellations appear in Cancelled appointments. Returning from SSLCommerz checkout abandons a pending unpaid booking and releases its slot. Unpaid pending and cancelled checkout attempts stay hidden from patient appointment lists and payment history, and Pending bookings are excluded from the doctor’s My Patients queue and analytics totals. Doctors reschedule confirmed appointments from My Patients.
- Keep patient appointment history at `/dashboard/patient/appointments`, with doctor-name search and Upcoming, Completed, and Cancelled filters. Keep patient payment history at `/dashboard/patient/payment-history`.
- Keep doctor visits at `/dashboard/operator/my-patient`, with patient-name search and Upcoming/Completed filters. Doctor transactions belong at `/dashboard/operator/payment-history`; keep My Slots directly below My Patients in the doctor navigation.
- Admin department management belongs at `/dashboard/admin/departments`, linked directly below User Management. Admin appointment analytics use `totalAppointments` and `activeAppointments` from `GET /analytics/admin`; the total counts all appointment records and active follows the backend status definition. The admin transaction card labeled Successful Transactions counts paid payments only.
- Admin dashboard request counts use existing admin routes: Open support tickets from `GET /contact/admin` and pending reviews from `GET /reviews/admin/requests`. Do not expose these admin-only counts to patient or doctor dashboards.
- The homepage review carousel displays the latest reviews returned by the first page of `GET /reviews` (the backend sorts newest first). Keep the carousel count out of the homepage UI.
- Slot cards should keep the visit mode (`Online` or `In-Person`) distinct from availability/booking and appointment status. Use `appointmentStatus` returned by the operator slots API for the booked-slot `Upcoming` or `Completed` badge.
- Saved specialists use browser-local storage and are not synchronized across devices. Keep this limitation clear in product copy.
- Before committing application changes, run `npm run typecheck`, `npm run lint`, and `npm run build` sequentially from this directory.
