-- =============================================================================
-- Dentelia Dental Center — Initial PostgreSQL / Supabase Migration
-- Covers: normalized schema, multi-clinic tenant column, double-booking
-- prevention via exclusion constraint, RLS policies, availability RPC,
-- server-side booking validation RPC, and DentaFlow sync metadata.
--
-- Data minimization note:
--   This platform intentionally omits clinical diagnoses, prescriptions, and
--   radiographs. Those belong in a separate compliant EMR module.
-- =============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- -----------------------------------------------------------------------------
-- 1. Clinics / Settings (multi-tenant ready)
-- -----------------------------------------------------------------------------
create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  timezone text not null default 'Africa/Algiers',
  booking_horizon_days integer not null default 60 check (booking_horizon_days between 7 and 365),
  cancellation_notice_hours integer not null default 24 check (cancellation_notice_hours between 0 and 168),
  slot_step_minutes integer not null default 15 check (slot_step_minutes in (10, 15, 20, 30)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Staff Profiles (linked to Supabase Auth users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  clinic_id uuid references public.clinics(id) on delete set null,
  full_name text not null,
  role text not null default 'receptionist' check (role in ('admin', 'receptionist', 'doctor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper: returns current authenticated staff role
create or replace function public.current_staff_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Helper: returns true when caller is authenticated clinic staff
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'receptionist', 'doctor')
  );
$$;

-- Helper: returns true when caller is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- 3. Patients (minimal contact info only — no clinical records)
-- -----------------------------------------------------------------------------
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  first_name text not null check (char_length(trim(first_name)) between 1 and 80),
  last_name text not null check (char_length(trim(last_name)) between 1 and 80),
  phone text not null check (char_length(trim(phone)) between 6 and 30),
  email text,
  external_dentaflow_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, phone)
);

create index if not exists idx_patients_clinic_phone on public.patients(clinic_id, phone);
create index if not exists idx_patients_name on public.patients(clinic_id, last_name, first_name);

-- -----------------------------------------------------------------------------
-- 4. Doctors
-- -----------------------------------------------------------------------------
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  title_fr text not null,
  title_en text not null,
  title_ar text not null,
  specialty_fr text not null,
  specialty_en text not null,
  specialty_ar text not null,
  bio_fr text not null default '',
  bio_en text not null default '',
  bio_ar text not null default '',
  photo_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  external_dentaflow_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_doctors_clinic_active on public.doctors(clinic_id, is_active);

-- -----------------------------------------------------------------------------
-- 5. Services / Treatments
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  slug text not null,
  category text not null,
  name_fr text not null,
  name_en text not null,
  name_ar text not null,
  description_fr text not null,
  description_en text not null,
  description_ar text not null,
  benefits_fr text[] not null default '{}',
  benefits_en text[] not null default '{}',
  benefits_ar text[] not null default '{}',
  duration_minutes integer not null default 30 check (duration_minutes between 10 and 240),
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, slug)
);

create index if not exists idx_services_clinic_active on public.services(clinic_id, is_active);

-- -----------------------------------------------------------------------------
-- 6. Doctor <-> Services assignment
-- -----------------------------------------------------------------------------
create table if not exists public.doctor_services (
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (doctor_id, service_id)
);

-- -----------------------------------------------------------------------------
-- 7. Doctor Weekly Working Schedules
--    day_of_week follows ISO / JS convention: 0 = Sunday ... 6 = Saturday
-- -----------------------------------------------------------------------------
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  is_working boolean not null default true,
  start_time time not null default '09:00',
  end_time time not null default '17:00',
  break_start time,
  break_end time,
  unique (doctor_id, day_of_week),
  check (end_time > start_time),
  check (
    (break_start is null and break_end is null)
    or (break_start is not null and break_end is not null and break_end > break_start and break_start >= start_time and break_end <= end_time)
  )
);

create index if not exists idx_schedules_doctor on public.schedules(doctor_id, day_of_week);

-- -----------------------------------------------------------------------------
-- 8. Blocked Slots & Clinic Holidays
--    doctor_id NULL means clinic-wide holiday/closure.
-- -----------------------------------------------------------------------------
create table if not exists public.blocked_slots (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index if not exists idx_blocked_slots_range on public.blocked_slots(clinic_id, starts_at, ends_at);
create index if not exists idx_blocked_slots_doctor on public.blocked_slots(doctor_id, starts_at, ends_at);

-- -----------------------------------------------------------------------------
-- 9. Appointments (with exclusion constraint against double bookings)
-- -----------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  reference_code text not null unique,
  patient_id uuid not null references public.patients(id) on delete restrict,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  patient_note text,
  source text not null default 'website' check (source in ('website', 'admin', 'dentaflow')),
  idempotency_key text unique,
  external_dentaflow_id text unique,
  sync_status text not null default 'pending' check (sync_status in ('pending', 'synced', 'failed')),
  synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- PostgreSQL exclusion constraint: guarantees no overlapping active appointments per dentist
  constraint no_overlapping_doctor_appointments
    exclude using gist (
      doctor_id with =,
      tstzrange(starts_at, ends_at, '[)') with &&
    )
    where (status in ('pending', 'confirmed'))
);

create index if not exists idx_appointments_clinic_date on public.appointments(clinic_id, starts_at);
create index if not exists idx_appointments_doctor_date on public.appointments(doctor_id, starts_at);
create index if not exists idx_appointments_status on public.appointments(clinic_id, status);
create index if not exists idx_appointments_sync on public.appointments(sync_status, updated_at);

-- -----------------------------------------------------------------------------
-- 10. Notifications Queue / Audit Log (no fake sent statuses)
-- -----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp', 'sms')),
  event_type text not null check (
    event_type in (
      'booking_requested',
      'booking_confirmed',
      'appointment_reminder',
      'appointment_cancelled',
      'appointment_modified'
    )
  ),
  recipient text not null,
  status text not null default 'not_configured' check (status in ('queued', 'not_configured', 'sent', 'failed')),
  provider_error text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_notifications_status on public.notifications(status, created_at);

-- -----------------------------------------------------------------------------
-- 11. Public Contact Form Messages
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  phone text,
  email text,
  subject text,
  message text not null check (char_length(trim(message)) between 5 and 2000),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Updated-at Trigger Helper
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_clinics_updated_at on public.clinics;
create trigger trg_clinics_updated_at before update on public.clinics
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_patients_updated_at on public.patients;
create trigger trg_patients_updated_at before update on public.patients
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_doctors_updated_at on public.doctors;
create trigger trg_doctors_updated_at before update on public.doctors
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at before update on public.services
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at before update on public.appointments
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Server-Side RPC: Compute Available Slots for a Doctor / Service / Local Date
-- -----------------------------------------------------------------------------
create or replace function public.get_available_slots(
  p_doctor_id uuid,
  p_service_id uuid,
  p_date date
)
returns table (slot_start timestamptz, slot_end timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_clinic public.clinics%rowtype;
  v_service_duration integer;
  v_schedule public.schedules%rowtype;
  v_dow smallint;
  v_cursor timestamptz;
  v_day_end timestamptz;
  v_break_start timestamptz;
  v_break_end timestamptz;
  v_candidate_end timestamptz;
begin
  select c.* into v_clinic
  from public.doctors d
  join public.clinics c on c.id = d.clinic_id
  where d.id = p_doctor_id and d.is_active = true;

  if not found then
    return;
  end if;

  select duration_minutes into v_service_duration
  from public.services
  where id = p_service_id and clinic_id = v_clinic.id and is_active = true;

  if v_service_duration is null then
    return;
  end if;

  if not exists (
    select 1 from public.doctor_services
    where doctor_id = p_doctor_id and service_id = p_service_id
  ) then
    return;
  end if;

  v_dow := extract(dow from p_date)::smallint;

  select * into v_schedule
  from public.schedules
  where doctor_id = p_doctor_id and day_of_week = v_dow and is_working = true;

  if not found then
    return;
  end if;

  v_cursor := ((p_date + v_schedule.start_time) at time zone v_clinic.timezone);
  v_day_end := ((p_date + v_schedule.end_time) at time zone v_clinic.timezone);

  if v_schedule.break_start is not null and v_schedule.break_end is not null then
    v_break_start := ((p_date + v_schedule.break_start) at time zone v_clinic.timezone);
    v_break_end := ((p_date + v_schedule.break_end) at time zone v_clinic.timezone);
  end if;

  while v_cursor + make_interval(mins => v_service_duration) <= v_day_end loop
    v_candidate_end := v_cursor + make_interval(mins => v_service_duration);

    if v_cursor > now()
       and not (
         v_break_start is not null
         and tstzrange(v_cursor, v_candidate_end, '[)') && tstzrange(v_break_start, v_break_end, '[)')
       )
       and not exists (
         select 1 from public.blocked_slots b
         where b.clinic_id = v_clinic.id
           and (b.doctor_id is null or b.doctor_id = p_doctor_id)
           and tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(v_cursor, v_candidate_end, '[)')
       )
       and not exists (
         select 1 from public.appointments a
         where a.doctor_id = p_doctor_id
           and a.status in ('pending', 'confirmed')
           and tstzrange(a.starts_at, a.ends_at, '[)') && tstzrange(v_cursor, v_candidate_end, '[)')
       )
    then
      slot_start := v_cursor;
      slot_end := v_candidate_end;
      return next;
    end if;

    v_cursor := v_cursor + make_interval(mins => v_clinic.slot_step_minutes);
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- Server-Side RPC: Atomic Public Booking with Full Validation & Idempotency
-- -----------------------------------------------------------------------------
create or replace function public.create_public_booking(
  p_service_id uuid,
  p_doctor_id uuid,
  p_starts_at timestamptz,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_email text default null,
  p_note text default null,
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clinic public.clinics%rowtype;
  v_duration integer;
  v_ends_at timestamptz;
  v_patient_id uuid;
  v_appointment public.appointments%rowtype;
  v_local_date date;
  v_ref text;
  v_slot_valid boolean;
begin
  -- Return existing booking if caller retried with same idempotency key
  if p_idempotency_key is not null then
    select * into v_appointment
    from public.appointments
    where idempotency_key = p_idempotency_key;
    if found then
      return jsonb_build_object(
        'appointment_id', v_appointment.id,
        'reference_code', v_appointment.reference_code,
        'starts_at', v_appointment.starts_at,
        'ends_at', v_appointment.ends_at,
        'status', v_appointment.status
      );
    end if;
  end if;

  if char_length(trim(coalesce(p_first_name, ''))) < 2
     or char_length(trim(coalesce(p_last_name, ''))) < 2
     or char_length(trim(coalesce(p_phone, ''))) < 8 then
    raise exception 'INVALID_PATIENT_INPUT';
  end if;

  select c.* into v_clinic
  from public.doctors d
  join public.clinics c on c.id = d.clinic_id
  where d.id = p_doctor_id and d.is_active = true;

  if not found then
    raise exception 'DOCTOR_NOT_AVAILABLE';
  end if;

  select duration_minutes into v_duration
  from public.services
  where id = p_service_id and clinic_id = v_clinic.id and is_active = true;

  if v_duration is null then
    raise exception 'SERVICE_NOT_AVAILABLE';
  end if;

  v_ends_at := p_starts_at + make_interval(mins => v_duration);
  v_local_date := (p_starts_at at time zone v_clinic.timezone)::date;

  if v_local_date > (now() at time zone v_clinic.timezone)::date + v_clinic.booking_horizon_days then
    raise exception 'DATE_OUT_OF_RANGE';
  end if;

  -- Confirm requested slot is genuinely open
  select exists (
    select 1 from public.get_available_slots(p_doctor_id, p_service_id, v_local_date) s
    where s.slot_start = p_starts_at
  ) into v_slot_valid;

  if not v_slot_valid then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  -- Upsert minimal patient contact record
  insert into public.patients (clinic_id, first_name, last_name, phone, email)
  values (
    v_clinic.id,
    trim(p_first_name),
    trim(p_last_name),
    trim(p_phone),
    nullif(trim(coalesce(p_email, '')), '')
  )
  on conflict (clinic_id, phone) do update
    set first_name = excluded.first_name,
        last_name = excluded.last_name,
        email = coalesce(excluded.email, public.patients.email)
  returning id into v_patient_id;

  v_ref := 'DTL-' || to_char(now() at time zone v_clinic.timezone, 'YYMMDD') || '-' ||
           upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));

  insert into public.appointments (
    clinic_id,
    reference_code,
    patient_id,
    doctor_id,
    service_id,
    starts_at,
    ends_at,
    status,
    patient_note,
    source,
    idempotency_key,
    sync_status
  ) values (
    v_clinic.id,
    v_ref,
    v_patient_id,
    p_doctor_id,
    p_service_id,
    p_starts_at,
    v_ends_at,
    'pending',
    nullif(trim(coalesce(p_note, '')), ''),
    'website',
    p_idempotency_key,
    'pending'
  ) returning * into v_appointment;

  -- Record notification intent explicitly as not_configured until Edge provider is wired
  insert into public.notifications (
    clinic_id,
    appointment_id,
    channel,
    event_type,
    recipient,
    status,
    payload
  ) values (
    v_clinic.id,
    v_appointment.id,
    case when nullif(trim(coalesce(p_email, '')), '') is not null then 'email' else 'whatsapp' end,
    'booking_requested',
    coalesce(nullif(trim(coalesce(p_email, '')), ''), trim(p_phone)),
    'not_configured',
    jsonb_build_object('reference_code', v_ref, 'starts_at', p_starts_at)
  );

  return jsonb_build_object(
    'appointment_id', v_appointment.id,
    'reference_code', v_appointment.reference_code,
    'starts_at', v_appointment.starts_at,
    'ends_at', v_appointment.ends_at,
    'status', v_appointment.status
  );
end;
$$;

grant execute on function public.get_available_slots(uuid, uuid, date) to anon, authenticated;
grant execute on function public.create_public_booking(uuid, uuid, timestamptz, text, text, text, text, text, text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.clinics enable row level security;
alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.doctors enable row level security;
alter table public.services enable row level security;
alter table public.doctor_services enable row level security;
alter table public.schedules enable row level security;
alter table public.blocked_slots enable row level security;
alter table public.appointments enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_messages enable row level security;

-- Clinics
create policy "Public can read clinic metadata" on public.clinics
  for select to anon, authenticated using (true);
create policy "Admins manage clinics" on public.clinics
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Profiles
create policy "Staff can read own profile" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "Admins manage profiles" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Services (public reads active only)
create policy "Public reads active services" on public.services
  for select to anon, authenticated using (is_active = true or public.is_staff());
create policy "Admins manage services" on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Doctors (public reads active only)
create policy "Public reads active doctors" on public.doctors
  for select to anon, authenticated using (is_active = true or public.is_staff());
create policy "Admins manage doctors" on public.doctors
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Doctor Services
create policy "Public reads doctor services" on public.doctor_services
  for select to anon, authenticated using (true);
create policy "Admins manage doctor services" on public.doctor_services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Schedules
create policy "Public reads schedules" on public.schedules
  for select to anon, authenticated using (true);
create policy "Staff manage schedules" on public.schedules
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Blocked Slots (staff-only direct read; anon accesses availability via RPC)
create policy "Staff manage blocked slots" on public.blocked_slots
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Patients (strictly staff-only — never publicly readable)
create policy "Staff read and manage patients" on public.patients
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Appointments (strictly staff-only direct access; public writes via RPC)
create policy "Staff read and manage appointments" on public.appointments
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Notifications (staff read; admins manage)
create policy "Staff read notifications" on public.notifications
  for select to authenticated using (public.is_staff());
create policy "Admins manage notifications" on public.notifications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Contact Messages (anon can insert; staff can read)
create policy "Public submits contact message" on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy "Staff read contact messages" on public.contact_messages
  for select to authenticated using (public.is_staff());

