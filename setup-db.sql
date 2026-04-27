-- Run this once in your Neon SQL editor after creating the database

CREATE TABLE IF NOT EXISTS subscriptions (
  id         SERIAL PRIMARY KEY,
  endpoint   TEXT UNIQUE NOT NULL,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id        SERIAL PRIMARY KEY,
  content   TEXT NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);
