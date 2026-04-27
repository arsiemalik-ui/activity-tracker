-- Run this in your Neon SQL editor to add category and energy tracking
ALTER TABLE activity_logs
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS energy   TEXT;
