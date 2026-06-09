-- init.sql
-- Run this in your Supabase SQL editor or psql to create the study_logs table

CREATE TABLE IF NOT EXISTS public.study_logs (
  id text PRIMARY KEY,
  subject text,
  duration integer,
  date date,
  start_time text,
  end_time text,
  goal text,
  notes text,
  completed boolean,
  ai_critique text,
  created_at timestamptz DEFAULT now()
);

-- Helpful indexes for common queries
CREATE INDEX IF NOT EXISTS idx_study_logs_date ON public.study_logs (date DESC);
CREATE INDEX IF NOT EXISTS idx_study_logs_subject ON public.study_logs (subject);

-- Example: grant minimal privileges (adjust for your project role)
-- For Supabase, you can use the SQL editor and keep RLS rules as desired.
