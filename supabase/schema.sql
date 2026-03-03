-- ============================================================
-- Dynamic QR Code Platform - Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Main table
-- ============================================================
CREATE TABLE IF NOT EXISTS qr_codes (
  id          UUID          DEFAULT gen_random_uuid() PRIMARY KEY,
  short_code  VARCHAR(12)   UNIQUE NOT NULL,
  target_url  TEXT          NOT NULL,
  edit_token  VARCHAR(64)   NOT NULL,
  scan_count  INTEGER       DEFAULT 0,
  label       TEXT          DEFAULT NULL,
  created_at  TIMESTAMPTZ   DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   DEFAULT NOW(),
  expires_at  TIMESTAMPTZ   DEFAULT NULL
);

-- Index for fast short_code lookups
CREATE INDEX IF NOT EXISTS idx_qr_codes_short_code ON qr_codes(short_code);

-- ============================================================
-- Trigger: auto-update updated_at on row update
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_qr_codes_updated_at
  BEFORE UPDATE ON qr_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

-- Allow anonymous reads (needed for redirect lookups)
CREATE POLICY "Allow public read" ON qr_codes
  FOR SELECT USING (true);

-- Allow anonymous inserts (QR creation without auth)
CREATE POLICY "Allow public insert" ON qr_codes
  FOR INSERT WITH CHECK (true);

-- Allow anonymous updates (token validated at app layer)
CREATE POLICY "Allow public update" ON qr_codes
  FOR UPDATE USING (true);

-- ============================================================
-- RPC: Increment scan count atomically
-- ============================================================
CREATE OR REPLACE FUNCTION increment_scan_count(p_short_code VARCHAR)
RETURNS void AS $$
BEGIN
  UPDATE qr_codes
  SET scan_count = scan_count + 1
  WHERE short_code = p_short_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
