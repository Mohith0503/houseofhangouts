-- Chinna Viramam — Row Level Security Policies
-- Run AFTER 001_initial_schema.sql

-- ─── Enable RLS ──────────────────────────────────────────────────────────────
ALTER TABLE events         ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- ─── EVENTS ──────────────────────────────────────────────────────────────────
-- Public: read non-cancelled events
CREATE POLICY "public_read_events"
  ON events FOR SELECT
  TO anon, authenticated
  USING (status <> 'cancelled');

-- Admin: full access
CREATE POLICY "admin_all_events"
  ON events FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ─── BOOKINGS ────────────────────────────────────────────────────────────────
-- Public: read a single booking by id (used on confirmation page)
CREATE POLICY "public_read_own_booking"
  ON bookings FOR SELECT
  TO anon
  USING (true); -- filtered by id in the API route; no user-identifying session on anon

-- Admin: full access to all bookings
CREATE POLICY "admin_all_bookings"
  ON bookings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Note: bookings INSERT for anon is done via the create_booking() RPC which is
-- SECURITY DEFINER — the function runs as the DB owner, bypassing RLS.
-- Direct INSERT from anon is blocked below.
CREATE POLICY "block_direct_anon_insert"
  ON bookings FOR INSERT
  TO anon
  WITH CHECK (false);

-- ─── ADMIN SETTINGS ──────────────────────────────────────────────────────────
-- Public: read (UPI ID, refund policy visible on public pages)
CREATE POLICY "public_read_settings"
  ON admin_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admin: update only (row already seeded in migration 001)
CREATE POLICY "admin_update_settings"
  ON admin_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
