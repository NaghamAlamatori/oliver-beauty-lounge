-- OLIVER BEAUTY LOUNGE — Initial PostgreSQL Schema
-- All tables use UUID primary keys, strict constraints, indexes, and RLS enabled.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Helper function: normalize phone digits (converts Arabic-Indic digits to ASCII and strips non-digits)
CREATE OR REPLACE FUNCTION public.normalize_phone_digits(input_phone TEXT)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
SET search_path = public, pg_catalog
AS $$
  SELECT regexp_replace(
    translate(coalesce(input_phone, ''), '٠١٢٣٤٥٦٧٨٩', '0123456789'),
    '[^0-9]',
    '',
    'g'
  );
$$;

-- 2. Helper trigger function: auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Staff table (business records, NOT application users)
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  date_of_birth DATE,
  date_of_joining DATE,
  mobile_number TEXT,
  email TEXT,
  notes TEXT,
  calendar_color TEXT NOT NULL DEFAULT '#A77A43' CHECK (calendar_color ~ '^#[0-9A-Fa-f]{6}$'),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_staff_active_name ON public.staff (is_active, full_name);

CREATE TRIGGER trg_staff_updated_at
  BEFORE UPDATE ON public.staff
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Clients table
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  mobile_number TEXT NOT NULL CHECK (length(trim(mobile_number)) > 0),
  normalized_mobile TEXT GENERATED ALWAYS AS (public.normalize_phone_digits(mobile_number)) STORED,
  email TEXT,
  date_of_birth DATE,
  notes TEXT,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_clients_normalized_mobile UNIQUE (normalized_mobile)
);

CREATE INDEX IF NOT EXISTS idx_clients_mobile ON public.clients (mobile_number);
CREATE INDEX IF NOT EXISTS idx_clients_full_name ON public.clients (full_name);
CREATE INDEX IF NOT EXISTS idx_clients_email ON public.clients (email);
CREATE INDEX IF NOT EXISTS idx_clients_archived ON public.clients (is_archived, created_at DESC);

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Services table
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  description TEXT,
  default_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (default_price >= 0),
  duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_active_name ON public.services (is_active, name);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Staff Off Days table
CREATE TABLE IF NOT EXISTS public.staff_off_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_off_days_date_range CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_staff_off_days_lookup
  ON public.staff_off_days (staff_id, start_date, end_date);

CREATE TRIGGER trg_staff_off_days_updated_at
  BEFORE UPDATE ON public.staff_off_days
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. Appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE RESTRICT,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_price >= 0),
  discount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  final_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (final_price >= 0),
  notes TEXT,
  future_plan TEXT,
  hair_length TEXT CHECK (hair_length IS NULL OR hair_length IN ('short', 'medium', 'long', 'very_long')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_appointments_time_range CHECK (end_time > start_time),
  CONSTRAINT chk_appointments_final_price CHECK (final_price = GREATEST(0, total_price - discount))
);

CREATE INDEX IF NOT EXISTS idx_appointments_date_staff
  ON public.appointments (appointment_date, staff_id, start_time);
CREATE INDEX IF NOT EXISTS idx_appointments_client
  ON public.appointments (client_id, appointment_date DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_status_date
  ON public.appointments (status, appointment_date);

CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 8. Database-level appointment conflict & off-day guard
CREATE OR REPLACE FUNCTION public.validate_appointment_availability()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_catalog
AS $$
BEGIN
  -- Only enforce overlap & off-day rules for active scheduled appointments
  IF NEW.status <> 'scheduled' THEN
    RETURN NEW;
  END IF;

  -- Check staff off days
  IF EXISTS (
    SELECT 1
    FROM public.staff_off_days o
    WHERE o.staff_id = NEW.staff_id
      AND NEW.appointment_date BETWEEN o.start_date AND o.end_date
  ) THEN
    RAISE EXCEPTION 'STAFF_OFF_DAY_CONFLICT: الموظفة في يوم عطلة خلال التاريخ المحدد.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Check overlapping scheduled appointments for the same staff
  IF EXISTS (
    SELECT 1
    FROM public.appointments a
    WHERE a.staff_id = NEW.staff_id
      AND a.appointment_date = NEW.appointment_date
      AND a.status = 'scheduled'
      AND a.id <> NEW.id
      AND a.start_time < NEW.end_time
      AND a.end_time > NEW.start_time
  ) THEN
    RAISE EXCEPTION 'STAFF_TIME_CONFLICT: يوجد تعارض مع موعد آخر لنفس الموظفة في هذا الوقت.'
      USING ERRCODE = 'P0002';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_appointments_validate_availability
  BEFORE INSERT OR UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_appointment_availability();

-- 9. Appointment Services table (historical snapshots)
CREATE TABLE IF NOT EXISTS public.appointment_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name_snapshot TEXT NOT NULL CHECK (length(trim(service_name_snapshot)) > 0),
  price_snapshot NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price_snapshot >= 0),
  duration_snapshot INTEGER NOT NULL DEFAULT 30 CHECK (duration_snapshot > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointment_services_appointment
  ON public.appointment_services (appointment_id);

-- 10. Salon Settings table (single-row configuration)
CREATE TABLE IF NOT EXISTS public.salon_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  lounge_name TEXT NOT NULL DEFAULT 'OLIVER BEAUTY LOUNGE',
  currency_code TEXT NOT NULL DEFAULT 'SAR',
  currency_symbol TEXT NOT NULL DEFAULT 'ر.س',
  timezone TEXT NOT NULL DEFAULT 'Asia/Riyadh',
  work_start_time TIME NOT NULL DEFAULT '09:00:00',
  work_end_time TIME NOT NULL DEFAULT '21:00:00',
  default_duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (default_duration_minutes > 0),
  default_calendar_view TEXT NOT NULL DEFAULT 'timeGridWeek' CHECK (default_calendar_view IN ('timeGridDay', 'timeGridWeek', 'dayGridMonth')),
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30 CHECK (slot_interval_minutes IN (15, 30, 60)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_salon_work_hours CHECK (work_end_time > work_start_time)
);

CREATE TRIGGER trg_salon_settings_updated_at
  BEFORE UPDATE ON public.salon_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.salon_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 11. Security: Enable RLS on all tables and restrict public anon/authenticated direct access
-- All application access goes through Next.js server-side routes/actions using service_role.
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_off_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salon_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.staff FROM anon, authenticated;
REVOKE ALL ON public.clients FROM anon, authenticated;
REVOKE ALL ON public.services FROM anon, authenticated;
REVOKE ALL ON public.staff_off_days FROM anon, authenticated;
REVOKE ALL ON public.appointments FROM anon, authenticated;
REVOKE ALL ON public.appointment_services FROM anon, authenticated;
REVOKE ALL ON public.salon_settings FROM anon, authenticated;
