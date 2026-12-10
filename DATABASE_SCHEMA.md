# OLIVER BEAUTY LOUNGE — DATABASE SCHEMA

## 1. Entity Overview

All tables live in PostgreSQL (`public` schema) and use UUID primary keys (`gen_random_uuid()`), strict foreign keys, check constraints, indexes, and automatic `updated_at` triggers. No `auth.users` or user profile tables are created because the application has a single operator and no in-app login.

---

## 2. Tables

### `staff`
Business records for salon specialists (not application users).
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `full_name`: `TEXT NOT NULL` (trimmed non-empty)
- `date_of_birth`: `DATE`
- `date_of_joining`: `DATE`
- `mobile_number`: `TEXT`
- `email`: `TEXT`
- `notes`: `TEXT`
- `calendar_color`: `TEXT NOT NULL DEFAULT '#A77A43'` (hex color validated)
- `is_active`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

### `clients`
Salon clients with duplicate protection and archived support.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `full_name`: `TEXT NOT NULL`
- `mobile_number`: `TEXT NOT NULL`
- `normalized_mobile`: `TEXT GENERATED ALWAYS AS (...) STORED` (digits only for duplicate detection & search)
- `email`: `TEXT`
- `date_of_birth`: `DATE`
- `notes`: `TEXT`
- `is_archived`: `BOOLEAN NOT NULL DEFAULT false`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Indexes & Constraints:**
  - `UNIQUE (normalized_mobile)` to prevent accidental duplicate clients by mobile number.
  - `INDEX` on `full_name`, `mobile_number`, `email`.

### `services`
Salon services catalog.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `name`: `TEXT NOT NULL`
- `description`: `TEXT`
- `default_price`: `NUMERIC(10, 2) NOT NULL CHECK (default_price >= 0)`
- `duration_minutes`: `INTEGER NOT NULL CHECK (duration_minutes > 0)`
- `is_active`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

### `appointments`
Scheduled salon appointments.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `client_id`: `UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT`
- `staff_id`: `UUID NOT NULL REFERENCES staff(id) ON DELETE RESTRICT`
- `appointment_date`: `DATE NOT NULL`
- `start_time`: `TIME NOT NULL`
- `end_time`: `TIME NOT NULL` (`CHECK (end_time > start_time)`)
- `total_price`: `NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_price >= 0)`
- `discount`: `NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0)`
- `final_price`: `NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (final_price >= 0 AND final_price = GREATEST(0, total_price - discount))`
- `notes`: `TEXT`
- `future_plan`: `TEXT`
- `hair_length`: `TEXT CHECK (hair_length IN ('short', 'medium', 'long', 'very_long') OR hair_length IS NULL)`
- `status`: `TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show'))`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Indexes:**
  - `(appointment_date, staff_id)` for fast calendar queries and conflict checks.
  - `(client_id, appointment_date DESC)` for client history.
  - `(status, appointment_date)` for reports.

### `appointment_services`
Immutable historical snapshots of services booked per appointment.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `appointment_id`: `UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE`
- `service_id`: `UUID REFERENCES services(id) ON DELETE SET NULL`
- `service_name_snapshot`: `TEXT NOT NULL`
- `price_snapshot`: `NUMERIC(10, 2) NOT NULL CHECK (price_snapshot >= 0)`
- `duration_snapshot`: `INTEGER NOT NULL CHECK (duration_snapshot > 0)`
- **Index:** `(appointment_id)`.

### `staff_off_days`
Single-day or multi-day staff leave intervals.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `staff_id`: `UUID NOT NULL REFERENCES staff(id) ON DELETE RESTRICT`
- `start_date`: `DATE NOT NULL`
- `end_date`: `DATE NOT NULL` (`CHECK (end_date >= start_date)`)
- `notes`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Index:** `(staff_id, start_date, end_date)`.

### `salon_settings`
Single-row configuration table (`id = 1`) for configurable currency, timezone, working hours, and calendar defaults.
- `id`: `INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1)`
- `lounge_name`: `TEXT NOT NULL DEFAULT 'OLIVER BEAUTY LOUNGE'`
- `currency_code`: `TEXT NOT NULL DEFAULT 'SAR'`
- `currency_symbol`: `TEXT NOT NULL DEFAULT 'ر.س'`
- `timezone`: `TEXT NOT NULL DEFAULT 'Asia/Riyadh'`
- `work_start_time`: `TIME NOT NULL DEFAULT '09:00:00'`
- `work_end_time`: `TIME NOT NULL DEFAULT '21:00:00'`
- `default_duration_minutes`: `INTEGER NOT NULL DEFAULT 60 CHECK (default_duration_minutes > 0)`
- `default_calendar_view`: `TEXT NOT NULL DEFAULT 'timeGridWeek' CHECK (default_calendar_view IN ('timeGridDay', 'timeGridWeek', 'dayGridMonth'))`
- `slot_interval_minutes`: `INTEGER NOT NULL DEFAULT 30 CHECK (slot_interval_minutes IN (15, 30, 60))`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

---

## 3. Security & RLS Model
Because the application has **no in-app login** and accesses Supabase exclusively via server-side Next.js code using `SUPABASE_SERVICE_ROLE_KEY`:
- Row-Level Security (RLS) is **enabled on every table** in `public`.
- Public `anon` and `authenticated` roles are **not** granted permissive write policies — blocking direct unauthenticated PostgREST access from the browser.
- Only safe, explicit server-side queries execute reads and writes.
- Any Realtime channel is scoped carefully or paired with server-side revalidation so PII is never leaked over public client endpoints unless behind the private deployment boundary.

---

## 4. Backup & Export Strategy
- **Logical Exports:** Built-in CSV/Excel exports in Reports and full JSON/CSV data export from Settings/API.
- **Database Backups:** Scheduled `pg_dump` backups (via Supabase Dashboard / CLI / automated GitHub Action or local backup script) documented in `DEPLOYMENT.md`.
