-- Chinna Viramam — Initial Schema
-- Run this in Supabase SQL editor or via `supabase db push`

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── EVENTS ──────────────────────────────────────────────────────────────────
CREATE TABLE events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT NOT NULL,
  description       TEXT,
  date              DATE NOT NULL,
  time              TIME NOT NULL,
  venue             TEXT NOT NULL,
  capacity          INTEGER NOT NULL CHECK (capacity > 0),
  tickets_sold      INTEGER NOT NULL DEFAULT 0 CHECK (tickets_sold >= 0),
  price             NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  status            TEXT NOT NULL DEFAULT 'upcoming'
                      CHECK (status IN ('upcoming', 'sold_out', 'past', 'cancelled')),
  poster_image_url  TEXT,
  video_embed_url   TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- DB-level guard: sold tickets never exceed capacity
  CONSTRAINT tickets_not_exceed_capacity CHECK (tickets_sold <= capacity)
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── BOOKINGS ────────────────────────────────────────────────────────────────
CREATE TABLE bookings (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id                 UUID NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
  customer_name            TEXT NOT NULL,
  phone                    TEXT NOT NULL,
  email                    TEXT NOT NULL,
  num_tickets              INTEGER NOT NULL CHECK (num_tickets >= 1 AND num_tickets <= 10),
  amount                   NUMERIC(10, 2) NOT NULL,
  payment_screenshot_url   TEXT,
  utr_reference            TEXT,
  status                   TEXT NOT NULL DEFAULT 'pending_verification'
                             CHECK (status IN ('pending_verification', 'confirmed', 'rejected')),
  rejection_reason         TEXT,
  qr_code_data             TEXT,
  qr_code_url              TEXT,
  checked_in               BOOLEAN NOT NULL DEFAULT FALSE,
  checked_in_at            TIMESTAMPTZ,
  is_manual_entry          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Unique index on UTR — NULL is allowed (manual/cash), but non-NULL must be unique
CREATE UNIQUE INDEX bookings_utr_unique ON bookings (utr_reference)
  WHERE utr_reference IS NOT NULL;

-- ─── ADMIN SETTINGS (singleton row) ─────────────────────────────────────────
CREATE TABLE admin_settings (
  id                     INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  upi_id                 TEXT NOT NULL DEFAULT '',
  upi_qr_image_url       TEXT,
  refund_policy_text     TEXT NOT NULL DEFAULT 'All sales are final. In case of event cancellation, full refund will be issued within 7 business days.',
  contact_info           TEXT,
  instagram_url          TEXT DEFAULT 'https://www.instagram.com/chinna_viramam',
  whatsapp_community_url TEXT,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed with one settings row
INSERT INTO admin_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ─── ATOMIC TICKET CLAIM (prevents overselling under concurrent requests) ────
-- Called from API route as RPC. SECURITY DEFINER so anon role can invoke it.
CREATE OR REPLACE FUNCTION create_booking(
  p_event_id             UUID,
  p_customer_name        TEXT,
  p_phone                TEXT,
  p_email                TEXT,
  p_num_tickets          INTEGER,
  p_amount               NUMERIC,
  p_payment_screenshot_url TEXT,
  p_utr_reference        TEXT
) RETURNS bookings AS $$
DECLARE
  v_available INTEGER;
  v_booking   bookings;
BEGIN
  -- Lock the event row for this transaction
  SELECT (capacity - tickets_sold) INTO v_available
  FROM events
  WHERE id = p_event_id AND status = 'upcoming'
  FOR UPDATE;

  IF v_available IS NULL THEN
    RAISE EXCEPTION 'Event is not available for booking';
  END IF;

  IF v_available < p_num_tickets THEN
    RAISE EXCEPTION 'Only % ticket(s) remaining', v_available;
  END IF;

  -- Reserve tickets immediately (decrement on rejection via trigger below)
  UPDATE events
  SET
    tickets_sold = tickets_sold + p_num_tickets,
    status = CASE
      WHEN tickets_sold + p_num_tickets >= capacity THEN 'sold_out'
      ELSE 'upcoming'
    END
  WHERE id = p_event_id;

  -- Insert the booking
  INSERT INTO bookings (
    event_id, customer_name, phone, email,
    num_tickets, amount, payment_screenshot_url, utr_reference
  )
  VALUES (
    p_event_id, p_customer_name, p_phone, p_email,
    p_num_tickets, p_amount, p_payment_screenshot_url, p_utr_reference
  )
  RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── TRIGGER: release tickets on rejection ───────────────────────────────────
CREATE OR REPLACE FUNCTION handle_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'rejected' AND OLD.status <> 'rejected' THEN
    UPDATE events
    SET
      tickets_sold = GREATEST(0, tickets_sold - OLD.num_tickets),
      status = CASE
        WHEN status = 'sold_out' AND tickets_sold - OLD.num_tickets < capacity THEN 'upcoming'
        ELSE status
      END
    WHERE id = OLD.event_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_booking_rejected
  AFTER UPDATE OF status ON bookings
  FOR EACH ROW EXECUTE FUNCTION handle_booking_status_change();

-- ─── STORAGE BUCKETS (run in Supabase Storage UI or CLI) ─────────────────────
-- Create two public buckets: 'event-posters' and 'payment-screenshots'
-- File size limits enforced at app layer (2 MB posters, 5 MB screenshots)
