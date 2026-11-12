-- ==============================================================================
-- Migration: Attendance Table for Students and Musaedeen
-- SAFE MIGRATION: Creates a brand new table. Does NOT modify or touch any existing
-- students, fee_records, staff, musaeden, or app_settings tables.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_type text NOT NULL CHECK (user_type IN ('student', 'musaeden')),
  user_id text NOT NULL,                    -- Student ID (e.g. STD0001) or Musaed ID (e.g. MSD0001)
  name text NOT NULL,
  its text NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,   -- YYYY-MM-DD
  time time without time zone NOT NULL DEFAULT CURRENT_TIME, -- HH:MM:SS
  scanned_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  status text NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Late', 'Excused')),
  notes text,
  CONSTRAINT unique_attendance_per_day UNIQUE (user_id, date)
);

-- Indexes for lightning fast queries & calendar lookups
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_user_id ON public.attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user_type ON public.attendance(user_type);

-- Disable Row Level Security to match project's custom auth pattern
ALTER TABLE public.attendance DISABLE ROW LEVEL SECURITY;

