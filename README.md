# Dentelia Dental Center – Website & Appointment Platform

**Ecosystem:** DentaFlow

A modern, multilingual (`FR` default, `AR` RTL, `EN`) dental clinic platform combining a public-facing website, a 6-step online appointment booking system, an administrative dashboard (`/admin`), Supabase PostgreSQL migrations with RLS & exclusion-constraint double-booking prevention, extensible notification architecture, and a DentaFlow Desktop synchronization contract.

## Architecture Overview

- **Frontend:** React 19, TypeScript (strict), Vite 8, Tailwind CSS v4, Radix UI, Framer Motion, React Hook Form + Zod, React Router, React Helmet Async.
- **Backend (`supabase/`):**
  - `supabase/migrations/202612230001_initial_schema.sql` — 11 normalized tables (`clinics`, `profiles`, `patients`, `doctors`, `services`, `doctor_services`, `schedules`, `blocked_slots`, `appointments`, `notifications`, `contact_messages`), `btree_gist` exclusion constraint blocking overlapping active appointments per dentist, atomic server-side RPCs (`get_available_slots`, `create_public_booking`), and strict Row Level Security policies.
  - `supabase/migrations/202612230002_seed_reference.sql` — Initial configurable treatment catalogue (to be confirmed by the clinic).
  - `supabase/DENTAFLOW_SYNC_CONTRACT.md` — API & idempotency specification for future integration with DentaFlow Desktop (Electron + SQLite local).
- **Local Preview Mode:** When `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are omitted, the platform runs transparently in browser-persisted Local Preview Mode so booking, conflict detection, admin management, and scheduling can be reviewed immediately without inventing fake backend delivery.

## Quick Start

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Client Information Still Required Before Launch

Populate these in `.env` (see `.env.example`) and replace assets in `public/`:

- Official clinic logo (`public/logo/`)
- Authentic clinic & team photographs (`public/images/` and `/admin/doctors`)
- Verified clinic address, phone, WhatsApp, email, working hours, Google Maps embed URL, and social links
- Confirmed list of offered treatments & practitioners (names, titles, specialties, schedules)
- Written authorization before enabling patient testimonials (`VITE_ENABLE_TESTIMONIALS=true`)
- Applicable Algerian personal-data compliance review (Law 18-07) prior to production deployment

## Security & Privacy Highlights

- Data minimization: no clinical diagnoses, prescriptions, or radiographs are stored on this booking platform.
- Never connect the public site directly to DentaFlow's local SQLite database.
- Never expose Supabase service-role keys, DentaFlow sync secrets, or notification provider secrets in `VITE_*` variables.
- Notification delivery is never simulated: unconfigured channels explicitly record `status: 'not_configured'`.
