# DentaFlow Desktop Synchronization Contract

> **Integration Status:** Architecture & API contract prepared. **Not live-connected yet.**
> The actual Electron + React + TypeScript DentaFlow repository was not accessible inside this workspace, so no existing DentaFlow API is assumed or faked.

## Target Architecture

```text
Dentelia Website (React/Vite)
        │  HTTPS / Supabase RPC
        ▼
Supabase PostgreSQL Cloud API  ◄────►  DentaFlow Sync Service (Edge Function / Secure Worker)
                                                │  Bearer Token + HMAC / Scoped Service Key
                                                │  Offline Queue + Idempotency Keys
                                                ▼
                                     DentaFlow Desktop (Electron + SQLite local)
```

**Rule:** Never connect the public website directly to the local SQLite database. Never expose sync secrets in `VITE_*` frontend variables.

## Proposed Secure Endpoints (to implement as Supabase Edge Functions or API routes)

### 1. Pull pending web bookings
`GET /functions/v1/dentaflow-sync/appointments?since=<ISO8601>&status=pending`

Headers:
- `Authorization: Bearer <DENTAFLOW_SERVICE_TOKEN>`
- `X-Clinic-Slug: dentelia-main`

Response:
```json
{
  "cursor": "2026-12-23T21:30:00.000Z",
  "appointments": [
    {
      "id": "uuid",
      "reference_code": "DTL-261223-A9F2C",
      "clinic_id": "uuid",
      "external_dentaflow_id": null,
      "idempotency_key": "web-...",
      "doctor_id": "uuid",
      "doctor_external_id": "doc-01",
      "service_id": "uuid",
      "starts_at": "2026-12-24T09:00:00+01:00",
      "ends_at": "2026-12-24T09:30:00+01:00",
      "status": "pending",
      "patient": {
        "first_name": "Example",
        "last_name": "Patient",
        "phone": "+213...",
        "email": null
      },
      "patient_note": "...",
      "updated_at": "2026-12-23T21:25:00.000Z"
    }
  ]
}
```

### 2. Push status updates / confirmations from DentaFlow Desktop
`POST /functions/v1/dentaflow-sync/appointments/ack`

Headers:
- `Authorization: Bearer <DENTAFLOW_SERVICE_TOKEN>`
- `Idempotency-Key: <unique-uuid-per-operation>`

Body:
```json
{
  "changes": [
    {
      "appointment_id": "uuid",
      "external_dentaflow_id": "local-sqlite-4812",
      "status": "confirmed",
      "starts_at": "2026-12-24T09:00:00+01:00",
      "ends_at": "2026-12-24T09:30:00+01:00",
      "client_updated_at": "2026-12-23T21:40:00+01:00"
    }
  ]
}
```

## Offline Resilience Rules
1. Every booking carries both a globally unique `id` and an `idempotency_key` to prevent duplicates across retries.
2. When DentaFlow Desktop is offline, status changes and local blocks queue inside SQLite (`sync_outbox`).
3. On reconnection, the worker replays the outbox chronologically; server rejects overlapping slot changes using the PostgreSQL `no_overlapping_doctor_appointments` exclusion constraint.
4. Conflicts return `409 Conflict` with the server snapshot for manual reception resolution.

## Next Steps After Inspecting DentaFlow Repository
1. Map local SQLite dentist/service IDs to `external_dentaflow_id` columns.
2. Provision dedicated Supabase Edge Functions with scoped JWT/API-key verification and rate limiting.
3. Add a lightweight outbox worker inside DentaFlow's Electron main process.

