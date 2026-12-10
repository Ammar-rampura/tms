-- Add new registration fields to musaeden table
ALTER TABLE musaeden
  ADD COLUMN IF NOT EXISTS age INTEGER,
  ADD COLUMN IF NOT EXISTS sanad_year TEXT,
  ADD COLUMN IF NOT EXISTS batches TEXT[],
  ADD COLUMN IF NOT EXISTS since_khidmat TEXT;
